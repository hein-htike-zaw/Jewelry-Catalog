import type { WeddingBandRender } from './wedding-band-variants'

export const studioResolution = 512
const pixelsPerMm = 17
const sampleCount = 120
const crownMm = 0.35
const edgeMm = 0.22
const cameraRoll = 0.19
const viewYaw = { Front: 0, Angled: 1.11, Side: Math.PI / 2 }
export type WeddingBandView = keyof typeof viewYaw

// Axial position and radial offset from the bore. The rim and crown heights
// are illustrative constants shared by every render.
export function weddingBandProfile(widthMm: number, model: WeddingBandRender['model']) {
  const wallMm = model === 'flat' ? 0.78 : 1.2
  const half = widthMm / 2
  const shoulder = half - edgeMm
  const outside = Array.from({ length: 21 }, (_, step) => {
    const x = (step / 10 - 1) * shoulder
    return [x, model === 'flat' ? wallMm : wallMm + crownMm * (1 - (x / shoulder) ** 2)]
  })
  return [
    [-shoulder, 0], [-half + 0.07, 0.06], [-half, 0.2],
    [-half, wallMm - edgeMm], [-half + 0.06, wallMm - 0.07],
    ...outside,
    [half - 0.06, wallMm - 0.07], [half, wallMm - edgeMm],
    [half, 0.2], [half - 0.07, 0.06], [shoulder, 0],
  ]
}

function metalReflection(nx: number, ny: number, nz: number, yellow: boolean) {
  const rx = 2 * nz * nx
  const ry = -2 * nz * ny
  const rz = 2 * nz * nz - 1
  // Fixed studio softboxes and dark reflection cards in camera space.
  const softbox = Math.exp(-((rx + 0.5 + ry * 0.23) ** 2 * 19 + (ry - 0.31) ** 2 * 1.8))
  const fill = Math.exp(-((rx - 0.58 - ry * 0.15) ** 2 * 12 + (ry + 0.17) ** 2 * 2.3))
  const rim = Math.exp(-((rz + 0.34) ** 2 * 26 + (ry - 0.68) ** 2 * 7))
  const card = Math.exp(-((rx + 0.2 + ry * 0.16) ** 2 * 95 + (ry - 0.13) ** 2 * 3))
  const light = 0.45 + 0.24 * (ry + 1) / 2 + 0.62 * softbox + 0.38 * fill + 0.26 * rim - 0.31 * card
  const tint = yellow ? [1, 0.78, 0.43] : [0.93, 0.95, 0.98]
  return tint.map((channel) => 255 * Math.min(1, light * channel + Math.max(0, light - 0.75) * 0.49))
}

interface Vertex {
  x: number
  y: number
  z: number
  rgb: number[]
}

function triangle(a: Vertex, b: Vertex, c: Vertex, pixels: Uint8ClampedArray, depth: Float32Array) {
  const denominator = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y)
  if (Math.abs(denominator) < 0.001) return
  const size = studioResolution
  const maxX = Math.min(size - 1, Math.ceil(Math.max(a.x, b.x, c.x)))
  const maxY = Math.min(size - 1, Math.ceil(Math.max(a.y, b.y, c.y)))
  for (let y = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y))); y <= maxY; y++) {
    for (let x = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x))); x <= maxX; x++) {
      const wa = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / denominator
      const wb = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / denominator
      const wc = 1 - wa - wb
      if (Math.min(wa, wb, wc) < -0.00001) continue
      const z = wa * a.z + wb * b.z + wc * c.z
      const index = y * size + x
      if (depth[index] >= z) continue
      depth[index] = z
      for (let channel = 0; channel < 3; channel++) {
        pixels[index * 4 + channel] = wa * a.rgb[channel] + wb * b.rgb[channel] + wc * c.rgb[channel]
      }
    }
  }
}

export function renderWeddingBand(variant: WeddingBandRender, view: WeddingBandView = 'Angled') {
  const size = studioResolution
  const pixels = new Uint8ClampedArray(size * size * 4)
  const depth = new Float32Array(size * size).fill(-Infinity)
  const profile = weddingBandProfile(variant.widthMm, variant.model)
  const yawSin = Math.sin(viewYaw[view])
  const yawCos = Math.cos(viewYaw[view])
  const rollSin = Math.sin(cameraRoll)
  const rollCos = Math.cos(cameraRoll)
  const camera = (x: number, y: number, z: number) => {
    const horizontal = x * yawCos + z * yawSin
    return [horizontal * rollCos - y * rollSin, horizontal * rollSin + y * rollCos, z * yawCos - x * yawSin]
  }
  const vertices = Array.from({ length: sampleCount }, (_, step) => {
    const angle = step * 2 * Math.PI / sampleCount
    const sine = Math.sin(angle)
    const cosine = Math.cos(angle)
    return profile.map(([axis, offset], index): Vertex => {
      const before = profile[(index + profile.length - 1) % profile.length]
      const after = profile[(index + 1) % profile.length]
      const axialNormal = before[1] - after[1]
      const radialNormal = after[0] - before[0]
      const length = Math.hypot(axialNormal, radialNormal)
      const normal = camera(radialNormal * sine / length, radialNormal * cosine / length, axialNormal / length)
      const radius = variant.diameterMm / 2 + offset
      const [x, y, z] = camera(radius * sine, radius * cosine, axis)
      return {
        x: size / 2 + x * pixelsPerMm,
        y: size * 0.47 + y * pixelsPerMm,
        z,
        rgb: metalReflection(normal[0], normal[1], normal[2], variant.color === 'Yellow'),
      }
    })
  })
  const bottom = Math.max(...vertices.flatMap((row) => row.map((vertex) => vertex.y)))
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4
      const texture = 1.4 * Math.sin(x * 12.9898 + y * 78.233) + 1.8 * Math.sin(x * 0.071 + y * 0.048)
      const ambient = texture - 8 * Math.hypot(x / size - 0.3, y / size - 0.25)
      const shadow = 27 * Math.exp(-(((x - size * 0.53) / 74) ** 2 + ((y - bottom) / 14) ** 2))
      pixels[index] = 238 + ambient - shadow
      pixels[index + 1] = 234 + ambient - shadow
      pixels[index + 2] = 226 + ambient - shadow
      pixels[index + 3] = 255
    }
  }
  for (let step = 0; step < sampleCount; step++) {
    const current = vertices[step]
    const next = vertices[(step + 1) % sampleCount]
    for (let index = 0; index < profile.length; index++) {
      const edge = (index + 1) % profile.length
      triangle(current[index], next[index], current[edge], pixels, depth)
      triangle(current[edge], next[index], next[edge], pixels, depth)
    }
  }
  return pixels
}
