'use client'

import { useLayoutEffect, useRef } from 'react'
import { renderWeddingBand, studioResolution, type WeddingBandView } from '@/lib/wedding-band-studio'
import type { WeddingBandRender } from '@/lib/wedding-band-variants'

export function WeddingBandRenderCanvas({ variant, view, label, onReady }: {
  variant: WeddingBandRender
  view: WeddingBandView
  label: string
  onReady: (id: string) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const context = ref.current?.getContext('2d', { alpha: false })
    if (!context) return
    const image = context.createImageData(studioResolution, studioResolution)
    image.data.set(renderWeddingBand(variant, view))
    context.putImageData(image, 0, 0)
    onReady(variant.id)
  }, [variant, view, onReady])

  return <canvas ref={ref} role="img" aria-label={label} data-variant-id={variant.id}
    width={studioResolution} height={studioResolution} className="absolute inset-0 h-full w-full" />
}
