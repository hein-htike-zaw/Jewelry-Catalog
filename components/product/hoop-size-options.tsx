'use client'

import { useProductVariant } from '@/components/product/product-variant-context'
import { ToggleRow } from '@/components/product/toggle-row'
import { hoopDiametersMm, hoopReferenceWeight, hoopThicknessesMm } from '@/lib/hoop-sizing'

const diameters = hoopDiametersMm.map((value) => `${value} mm`)
const thicknesses = hoopThicknessesMm.map((value) => `${value} mm`)

export function HoopSizeOptions({ hasReferenceWeight }: { hasReferenceWeight: boolean }) {
  const selection = useProductVariant()
  if (!selection) return null
  const { hoopDimensions, setHoopDimensions } = selection

  return (
    <div className="mt-8 space-y-4 border-t border-border/70 pt-6">
      <ToggleRow label="Tube thickness" options={thicknesses} value={`${hoopDimensions.thicknessMm} mm`}
        onChange={(value) => setHoopDimensions({ ...hoopDimensions, thicknessMm: parseInt(value, 10) })} />
      <ToggleRow label="Outside diameter" options={diameters} value={`${hoopDimensions.diameterMm} mm`}
        onChange={(value) => setHoopDimensions({ ...hoopDimensions, diameterMm: parseInt(value, 10) })} />
      <p className="text-xs text-muted-foreground">
        Reference photo. {hasReferenceWeight ? 'Confirm availability and weight with your quote.' : 'Availability and weight per pair by inquiry.'}
      </p>
    </div>
  )
}

export function HoopPairWeight({ baseGrams }: { baseGrams: number }) {
  const dimensions = useProductVariant()?.hoopDimensions
  const weight = dimensions && hoopReferenceWeight(baseGrams, dimensions.diameterMm, dimensions.thicknessMm)
  return <span aria-live="polite">{weight ?? 'By inquiry'}</span>
}
