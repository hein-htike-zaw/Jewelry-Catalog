'use client'

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { createWeddingBandViewer } from '@/lib/wedding-band-webgl'
import type { WeddingBandRender } from '@/lib/wedding-band-variants'

const initialOrbit = { yaw: 1.30, pitch: 0.10 }

export function WeddingBandConfigurator({ variant, label, onReady, onOrbitChange }: {
  variant: WeddingBandRender
  label: string
  onReady: (id: string | undefined) => void
  onOrbitChange: (hasRotated: boolean) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const viewerRef = useRef<ReturnType<typeof createWeddingBandViewer>>(undefined)
  const orbit = useRef({ ...initialOrbit })
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null)
  const frame = useRef<number | null>(null)
  const [contextVersion, setContextVersion] = useState(0)

  const scheduleDraw = () => {
    if (!viewerRef.current || frame.current != null) return
    frame.current = requestAnimationFrame(() => {
      frame.current = null
      viewerRef.current?.draw(orbit.current.yaw, orbit.current.pitch)
    })
  }

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const viewer = createWeddingBandViewer(canvas)
    viewerRef.current = viewer
    const observer = new ResizeObserver(() => viewerRef.current?.draw(orbit.current.yaw, orbit.current.pitch))
    observer.observe(canvas)
    const loseContext = (event: Event) => {
      event.preventDefault()
      viewerRef.current = undefined
      onReady(undefined)
    }
    const restoreContext = () => setContextVersion((version) => version + 1)
    canvas.addEventListener('webglcontextlost', loseContext)
    canvas.addEventListener('webglcontextrestored', restoreContext)
    return () => {
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', loseContext)
      canvas.removeEventListener('webglcontextrestored', restoreContext)
      if (frame.current != null) cancelAnimationFrame(frame.current)
      frame.current = null
      viewerRef.current = undefined
      viewer?.dispose()
    }
  }, [contextVersion, onReady])

  useLayoutEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) {
      onReady(undefined)
      return
    }
    viewer.setVariant(variant)
    viewer.draw(orbit.current.yaw, orbit.current.pitch)
    onReady(variant.id)
  }, [contextVersion, variant, onReady])

  const rotate = (horizontal: number, vertical: number) => {
    if (horizontal === 0 && vertical === 0) return
    orbit.current.yaw = (orbit.current.yaw + horizontal) % (Math.PI * 2)
    orbit.current.pitch = (orbit.current.pitch + vertical) % (Math.PI * 2)
    onOrbitChange(true)
    scheduleDraw()
  }
  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pointer.current || event.button !== 0 || !viewerRef.current) return
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    const previous = pointer.current
    if (previous?.id !== event.pointerId) return
    rotate((event.clientX - previous.x) * 0.012, (event.clientY - previous.y) * 0.012)
    previous.x = event.clientX
    previous.y = event.clientY
  }
  const endDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pointer.current?.id === event.pointerId) pointer.current = null
  }
  const handleKey = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (!viewerRef.current) return
    switch (event.key) {
      case 'ArrowLeft': rotate(-0.12, 0); break
      case 'ArrowRight': rotate(0.12, 0); break
      case 'ArrowUp': rotate(0, -0.12); break
      case 'ArrowDown': rotate(0, 0.12); break
      case 'Home':
        orbit.current = { ...initialOrbit }
        onOrbitChange(false)
        scheduleDraw()
        break
      default: return
    }
    event.preventDefault()
  }

  return <canvas ref={canvasRef} role="img" tabIndex={0}
    aria-label={`${label}. Drag or use the arrow keys to rotate. Home resets the view.`}
    data-variant-id={variant.id}
    className="absolute inset-0 size-full touch-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-[-3px]"
    onPointerDown={startDrag} onPointerMove={drag} onPointerUp={endDrag}
    onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={handleKey} />
}
