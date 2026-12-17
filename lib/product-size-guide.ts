import type { ProductSizeGuide, ProductVariant } from '@/lib/products'

export function defaultSizeView(variant?: ProductVariant, productSizeGuide?: ProductSizeGuide) {
  const guide = variant?.sizeGuide ?? productSizeGuide
  if (guide?.referenceNote) return undefined
  const views = guide?.views ?? []
  return views.find((view) => view.widthMm === 4 && view.lengthInches === 20) ?? views.find((view) => view.lengthInches === 20) ?? views[0]
}

export function findSizeView(variant: ProductVariant | undefined, widthMm: number, lengthInches: number, productSizeGuide?: ProductSizeGuide) {
  const guide = variant?.sizeGuide ?? productSizeGuide
  if (guide?.referenceNote) return undefined
  return guide?.views.find((view) => view.widthMm === widthMm && view.lengthInches === lengthInches)
}
