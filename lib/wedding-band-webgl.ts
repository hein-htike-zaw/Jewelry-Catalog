import { weddingBandProfile } from './wedding-band-studio'
import type { WeddingBandRender } from './wedding-band-variants'

const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
uniform vec2 orbit;
varying vec3 surfaceNormal;
varying float studioHeight;
vec3 rotate(vec3 p) {
  float y = orbit.x;
  float x = orbit.y;
  vec3 q = vec3(p.x*cos(y)+p.z*sin(y), p.y, p.z*cos(y)-p.x*sin(y));
  vec3 tilted = vec3(q.x, q.y*cos(x)-q.z*sin(x), q.y*sin(x)+q.z*cos(x));
  return vec3(tilted.x*.9856+tilted.y*.1692, tilted.y*.9856-tilted.x*.1692, tilted.z);
}
void main() {
  vec3 p = rotate(position);
  surfaceNormal = rotate(normal);
  studioHeight = p.y / 12.15;
  gl_Position = vec4(p.xy / 12.15 + vec2(.04, 0.), -p.z / 18.0, 1.0);
}`

const fragmentSource = `
precision mediump float;
uniform vec3 metal;
varying vec3 surfaceNormal;
varying float studioHeight;
void main() {
  vec3 reflection = reflect(vec3(0., 0., -1.), normalize(surfaceNormal));
  float x = reflection.x;
  float y = reflection.y;
  float z = reflection.z;
  float key = x + .48 + .23*y;
  float fill = x - .57 - .15*y;
  float card = x + .20 + .16*y;
  float strip = z + .32;
  float light = .65 + .11*y + .14*smoothstep(-.15, .56, studioHeight)
    + .62*exp(-12.*key*key-1.5*(y-.31)*(y-.31))
    + .42*exp(-9.*fill*fill-2.1*(y+.17)*(y+.17))
    + .24*exp(-26.*strip*strip-6.*(y-.68)*(y-.68))
    - .26*exp(-75.*card*card-3.*(y-.13)*(y-.13));
  gl_FragColor = vec4(clamp(metal*light + max(0.,light-.76)*.45, 0., 1.), 1.);
}`

export function weddingBandMesh(variant: WeddingBandRender) {
  const profile = weddingBandProfile(variant.widthMm, variant.model)
  const steps = 128
  const vertices: number[] = []
  const indices: number[] = []
  for (let step = 0; step < steps; step++) {
    const angle = step * 2 * Math.PI / steps
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    for (const [index, [axis, offset]] of profile.entries()) {
      const before = profile[(index + profile.length - 1) % profile.length]
      const after = profile[(index + 1) % profile.length]
      const nx = before[1] - after[1]
      const radiusNormal = after[0] - before[0]
      const length = Math.hypot(nx, radiusNormal)
      const radius = variant.diameterMm / 2 + offset
      vertices.push(cos * radius, sin * radius, axis, cos * radiusNormal / length, sin * radiusNormal / length, nx / length)
      const offsetIndex = step * profile.length
      const next = ((step + 1) % steps) * profile.length
      const edge = (index + 1) % profile.length
      indices.push(offsetIndex + index, next + index, offsetIndex + edge, offsetIndex + edge, next + index, next + edge)
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
}

export function createWeddingBandViewer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true })
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(kind)
    if (!shader) { gl.deleteProgram(program); return }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return }
  const vertexBuffer = gl.createBuffer()
  const indexBuffer = gl.createBuffer()
  if (!vertexBuffer || !indexBuffer) {
    gl.deleteBuffer(vertexBuffer)
    gl.deleteBuffer(indexBuffer)
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
  for (const [name, offset] of [['position', 0], ['normal', 12]] as const) {
    const attribute = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(attribute)
    gl.vertexAttribPointer(attribute, 3, gl.FLOAT, false, 24, offset)
  }
  const orbit = gl.getUniformLocation(program, 'orbit')
  const metal = gl.getUniformLocation(program, 'metal')
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)
  let elementCount = 0
  let geometryKey = ''

  return {
    setVariant(variant: WeddingBandRender) {
      const key = `${variant.model}:${variant.widthMm}:${variant.diameterMm}`
      if (geometryKey !== key) {
        const { vertices, indices } = weddingBandMesh(variant)
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
        elementCount = indices.length
        geometryKey = key
      }
      if (variant.color === 'Yellow') gl.uniform3f(metal, 1, .84, .59)
      else gl.uniform3f(metal, .93, .95, .98)
    },
    draw(yaw: number, pitch: number) {
      const size = Math.max(1, Math.min(1200, Math.round(canvas.clientWidth * window.devicePixelRatio)))
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size
        canvas.height = size
      }
      gl.viewport(0, 0, size, size)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(orbit, yaw, pitch)
      gl.drawElements(gl.TRIANGLES, elementCount, gl.UNSIGNED_SHORT, 0)
    },
    dispose() {
      gl.deleteBuffer(vertexBuffer)
      gl.deleteBuffer(indexBuffer)
      gl.deleteProgram(program)
    },
  }
}
