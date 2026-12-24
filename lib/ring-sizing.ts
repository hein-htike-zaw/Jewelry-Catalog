import type { Product, WeddingBandPreview } from './products'

export function weddingBandPreviewLabel(preview: WeddingBandPreview) {
  return `${preview.color} Gold · ${preview.widthMm} mm`
}

export function ringSizeLabel(product: Product) {
  if (product.ringSizeUs != null) return `US ${product.ringSizeUs}`
  const listedSizes = product.specs.find((spec) => spec.label === 'Sizing')?.value
  return listedSizes ?? 'By inquiry'
}

export function ringSpecifications(product: Product) {
  const specs = product.specs.filter((spec) => spec.label !== 'Sizing')
  const metal = specs.find((spec) => spec.label === 'Metal')
  const styleLabels = ['Style', 'Band style', 'Band profile']
  const style = product.ringStyleTags?.length ? product.ringStyleTags.join(' · ') : specs.find((spec) => styleLabels.includes(spec.label))?.value
    ?? product.bandStyle ?? product.style
  const availability = specs.find((spec) => spec.label === 'Availability')

  return [
    ...(metal ? [{ ...metal, label: product.weddingBandPreviews?.length ? 'Pictured metal' : 'Metal' }] : []),
    ...(style ? [{ label: 'Style', value: style }] : []),
    ...specs.filter((spec) => spec !== metal && spec !== availability && !styleLabels.includes(spec.label)),
    ...(availability ? [availability] : []),
  ]
}
