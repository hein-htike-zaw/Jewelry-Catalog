'use client'

import { useProductVariant } from '@/components/product/product-variant-context'
import { ToggleRow } from '@/components/product/toggle-row'
import type { PendantSize } from '@/lib/products'

export function PendantSizeOptions({ sizes }: { sizes: PendantSize[] }) {
  const selection = useProductVariant()

  return (
    <div className="mt-8 border-t border-border/70 pt-6">
      <ToggleRow label="Pendant height" options={sizes.map(({ heightMm }) => `${heightMm} mm`)}
        value={selection?.pendantSize ? `${selection.pendantSize.heightMm} mm` : ''}
        onChange={(value) => {
          const size = sizes.find(({ heightMm }) => value === `${heightMm} mm`)
          if (size) selection?.setPendantSize(size)
        }} />
    </div>
  )
}

export function PendantSizeValue({ field }: { field: 'height' | 'weight' }) {
  const size = useProductVariant()?.pendantSize
  const value = size && (field === 'height' ? `${size.heightMm} mm` : size.weight)
  return <span aria-live="polite">{value ?? 'By inquiry'}</span>
}
