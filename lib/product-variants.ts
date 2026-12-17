import type { Construction, Cut, Karat, MetalColor, ProductVariant } from '@/lib/products'

export const variantAxes = ['construction', 'cut', 'surface'] as const
export type VariantAxis = typeof variantAxes[number]

export function variantAxisOptions(variants: ProductVariant[], selected: ProductVariant | undefined, axis: VariantAxis) {
  const parents = variantAxes.slice(0, variantAxes.indexOf(axis))
  const pool = variants.filter((variant) => !selected || (variant.karat === selected.karat && parents.every((parent) => variant[parent] === selected[parent])))
  return [...new Set(pool.flatMap((variant) => variant[axis] ? [variant[axis]!] : []))]
}

/** Choose an actual stored variant; never construct a combination from independent lists. */
export function selectVariantAxis(variants: ProductVariant[], selected: ProductVariant | undefined, axis: VariantAxis, value: string) {
  const parents = variantAxes.slice(0, variantAxes.indexOf(axis))
  const candidates = variants.filter((variant) => variant[axis] === value &&
    (!selected || (variant.karat === selected.karat && parents.every((parent) => variant[parent] === selected[parent]))))
  const preferences = ['cut', 'surface', 'color', 'finish'] as const
  const score = (variant: ProductVariant) => selected
    ? preferences.reduce((sum, key) => sum + (key !== axis && variant[key] === selected[key] ? 1 : 0), 0)
    : 0
  return candidates.reduce<ProductVariant | undefined>((best, variant) => !best || score(variant) > score(best) ? variant : best, undefined)
}

export function variantColorOptions(variants: ProductVariant[], selected: ProductVariant | undefined) {
  return variants.filter((variant) => !selected || (variant.karat === selected.karat && variantAxes.every((axis) => variant[axis] === selected[axis])))
}

export type ChainFilterColor = MetalColor | 'Two-Tone' | 'Rose Two-Tone'

export function chainVariantColor(variant: ProductVariant): ChainFilterColor {
  if (variant.finish !== 'Two-Tone') return variant.color
  return variant.color === 'Rose' ? 'Rose Two-Tone' : 'Two-Tone'
}

export function catalogMetalSwatch(color: ChainFilterColor): { color: MetalColor; finish: ProductVariant['finish'] } {
  if (color === 'Rose Two-Tone') return { color: 'Rose', finish: 'Two-Tone' }
  if (color === 'Two-Tone') return { color: 'Yellow', finish: 'Two-Tone' }
  return { color, finish: 'Plain' }
}

export function chainColorLabel(variant: ProductVariant) {
  return variant.finish === 'Two-Tone' ? `${variant.color} Gold Two-Tone` : `${variant.color} Gold`
}

export function selectKaratVariant(variants: ProductVariant[], selected: ProductVariant | undefined, karat: Karat, baseKarat?: Karat) {
  const candidates = variants.filter((variant) => (variant.karat ?? baseKarat) === karat)
  if (!selected) return candidates[0]

  const score = (variant: ProductVariant) =>
    (variant.construction === selected.construction ? 8 : 0) +
    (!variant.unconfirmedAppearance && !selected.unconfirmedAppearance && variant.color === selected.color ? 4 : 0) +
    (variant.finish === selected.finish ? 2 : 0) +
    Number(variant.cut === selected.cut) +
    Number(variant.surface === selected.surface)

  return candidates.reduce<ProductVariant | undefined>((best, variant) =>
    !best || score(variant) > score(best) ? variant : best, undefined)
}

export function chainVariantCut(variant: ProductVariant): Cut {
  return variant.cut ?? 'Regular'
}

export function chainVariantReference(variant: ProductVariant) {
  return variant.id ?? [
    ...(variant.karat ? [variant.karat] : []), variant.construction, chainVariantCut(variant), variant.color, variant.finish, variant.surface, variant.profile,
  ].join(':')
}

export function matchingChainVariants(variants: ProductVariant[] | undefined, filters: {
  constructions?: readonly Construction[]
  colors?: readonly ChainFilterColor[]
  cuts?: readonly Cut[]
} = {}) {
  const { constructions, colors, cuts } = filters
  return (variants ?? []).filter((variant) =>
    !variant.availabilityByInquiry &&
    (!constructions?.length || constructions.includes(variant.construction)) &&
    (!colors?.length || (!variant.unconfirmedAppearance && colors.includes(chainVariantColor(variant)))) &&
    (!cuts?.length || (!variant.unconfirmedAppearance && cuts.includes(chainVariantCut(variant)))),
  )
}

/** Product-level defaults describe the original/base karat only. */
export function usesBaseKarat(variant?: ProductVariant, baseKarat?: Karat) {
  return variant?.karat == null || variant.karat === baseKarat
}
