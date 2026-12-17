import type { WeddingBandColor, WeddingBandSize } from './products'

export const weddingBandDiameters = new Map([
  [5, 15.7], [6, 16.5], [7, 17.3], [8, 18.1],
  [9, 18.9], [10, 19.8], [11, 20.6], [12, 21.4],
])

export function weddingBandModel(slug: string) {
  if (slug === 'gold-wedding-band-classic-domed') return 'classic-domed'
  if (slug === 'gold-wedding-band-flat') return 'flat'
}

type WeddingBandModel = NonNullable<ReturnType<typeof weddingBandModel>>
const colors: WeddingBandColor[] = ['Yellow', 'White']
const widths = [3, 4, 5]

export interface WeddingBandRender {
  model: WeddingBandModel
  id: string
  color: WeddingBandColor
  widthMm: number
  sizeUs: number
  diameterMm: number
}

interface BandSelection {
  color: WeddingBandColor
  widthMm?: number
  sizeUs?: number
}

// These combinations are offered for quotation. Recorded rows override the
// pilot range whenever verified merchandise data is supplied.
export function weddingBandVariants(model: WeddingBandModel, rows?: WeddingBandSize[]): WeddingBandRender[] {
  const options = rows?.length ? rows : colors.flatMap((color) =>
    widths.flatMap((widthMm) => [...weddingBandDiameters.keys()].map((sizeUs) => ({ color, widthMm, sizeUs }))),
  )
  const variants = new Map<string, WeddingBandRender>()
  for (const { color, widthMm, sizeUs } of options) {
    const diameterMm = weddingBandDiameters.get(sizeUs)
    if (diameterMm == null || widthMm == null || !widths.includes(widthMm) || !colors.includes(color)) continue
    const id = `${model}-band-${color.toLowerCase()}-${widthMm}mm-us${sizeUs}`
    variants.set(id, { model, id, color, widthMm, sizeUs, diameterMm })
  }
  return [...variants.values()]
}

export function selectBandVariant(variants: WeddingBandRender[], selection: BandSelection) {
  const matchingWidth = variants.filter((variant) =>
    variant.color === selection.color && variant.widthMm === selection.widthMm,
  )
  return matchingWidth.find((variant) => variant.sizeUs === selection.sizeUs) ??
    matchingWidth.reduce<WeddingBandRender | undefined>((first, variant) =>
      !first || variant.sizeUs < first.sizeUs ? variant : first, undefined)
}

export function defaultWeddingBandVariant(slug: string, rows?: WeddingBandSize[]) {
  const model = weddingBandModel(slug)
  if (!model) return
  const variants = weddingBandVariants(model, rows)
  return selectBandVariant(variants, { color: 'Yellow', widthMm: 3, sizeUs: 5 }) ?? variants[0]
}
