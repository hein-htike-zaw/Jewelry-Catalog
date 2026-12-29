'use client'

import Image from 'next/image'
import { useProductVariant } from '@/components/product/product-variant-context'
import { catalogPhotoSource } from '@/lib/catalog-photo'
import type { PendantSize } from '@/lib/products'

export function PendantSizeOptions({ sizes }: { sizes: PendantSize[] }) {
  const selection = useProductVariant()
  const selected = selection?.pendantSize

  return (
      <section aria-label="Pendant size" className="mt-6">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {sizes.map((size) => {
            const photo = size.referenceImage ?? size.gallery?.[0]
            return (
              <button key={size.id} type="button" aria-pressed={size.id === selected?.id}
                onClick={() => selection?.setPendantSize(size)}
                className="min-w-0 rounded-md border border-border bg-card p-1.5 text-center transition-colors hover:border-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-foreground aria-pressed:border-gold-foreground aria-pressed:bg-gold/15 sm:p-2">
                <span className="block font-serif text-lg font-medium">{size.label}</span>
                {photo && <span className="relative mt-1 block aspect-square overflow-hidden rounded-sm bg-background">
                  <Image src={catalogPhotoSource(photo)} alt="" fill sizes="(min-width: 1024px) 170px, 28vw"
                    className="object-contain" style={{ transform: `scale(${size.referenceScale ?? 1})`, transformOrigin: 'center bottom' }} />
                </span>}
                <span className="mt-1 block text-sm text-muted-foreground">{size.weight}</span>
              </button>
            )
          })}
        </div>
      </section>
  )
}

export function pendantWeightLabel(size: PendantSize) {
  return size.mockMeasurements ? `${size.weight} reference weight` : size.weight
}

export function PendantSizeWeight() {
  const size = useProductVariant()?.pendantSize
  return <span aria-live="polite">{size?.weight}</span>
}
