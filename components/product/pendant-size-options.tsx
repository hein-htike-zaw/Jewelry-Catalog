'use client'

import Image from 'next/image'
import { useProductVariant } from '@/components/product/product-variant-context'
import { ToggleRow } from '@/components/product/toggle-row'
import { catalogPhotoSource } from '@/lib/catalog-photo'
import type { PendantSize } from '@/lib/products'

export function PendantSizeOptions({ sizes }: { sizes: PendantSize[] }) {
  const selection = useProductVariant()
  const selected = selection?.pendantSize
  const dimensions = (size: PendantSize) => size.widthMm == null
    ? `${size.heightMm} mm high` : `${size.heightMm} × ${size.widthMm} mm`

  return (
    <div className="mt-8 space-y-5 border-t border-border/70 pt-6">
      <ToggleRow label="Pendant size" options={sizes.map(({ label }) => label ?? '')}
        value={selected?.label ?? ''}
        onChange={(value) => {
          const size = sizes.find(({ label }) => value === label)
          if (size) selection?.setPendantSize(size)
        }} />
      {selected && <p aria-live="polite" className="rounded-md bg-gold/15 px-4 py-3 text-sm">
        Selected: <span className="font-medium">{selected.label} · {dimensions(selected)} · {selected.weight}</span>
      </p>}
      <section aria-label="Compare sizes">
        <h2 className="mb-3 font-serif text-2xl">Compare Sizes</h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {sizes.map((size) => {
            const photo = size.referenceImage ?? size.gallery?.[0]
            return (
              <button key={size.id} type="button" aria-pressed={size.id === selected?.id}
                onClick={() => selection?.setPendantSize(size)}
                className="min-w-0 rounded-md border border-border bg-card p-1.5 text-center transition-colors hover:border-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-foreground aria-pressed:border-gold-foreground aria-pressed:bg-gold/15 sm:p-2">
                {photo && <span className="relative block aspect-square overflow-hidden rounded-sm bg-background">
                  <Image src={catalogPhotoSource(photo)} alt="" fill sizes="(min-width: 1024px) 170px, 28vw"
                    className="object-contain" style={{ transform: `scale(${size.referenceScale ?? 1})`, transformOrigin: 'center bottom' }} />
                </span>}
                <span className="mt-2 block text-sm font-medium">{size.label}</span>
                <span className="block text-xs text-muted-foreground">{dimensions(size)}</span>
              </button>
            )
          })}
        </div>
        {sizes.some(({ mockMeasurements }) => mockMeasurements) && <p className="mt-3 text-xs text-muted-foreground">
          Mock measurements and weights. The same design photo is scaled for comparison. Confirm exact dimensions and weight with your quote.
        </p>}
      </section>
    </div>
  )
}

export function PendantSizeValue({ field }: { field: 'height' | 'weight' | 'dimensions' | 'bailOpening' }) {
  const size = useProductVariant()?.pendantSize
  if (field === 'dimensions') return size ? <span aria-live="polite">
    {size.heightMm} mm high{size.widthMm != null && ` · ${size.widthMm} mm wide`}
  </span> : null
  if (field === 'bailOpening') return size?.bailOpening ? <span aria-live="polite">{size.bailOpening}</span> : null
  const value = size && (field === 'height' ? `${size.heightMm} mm` : size.weight)
  return <span aria-live="polite">{value ?? 'By inquiry'}</span>
}
