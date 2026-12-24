import type { DiamondShape, MetalColor, Product, SettingType } from './products'

export function ringStyleTags(product: Product) {
  return product.ringStyleTags?.length ? product.ringStyleTags : product.style ? [product.style] : []
}

export function goldRingColors(product: Product): MetalColor[] {
  const bandColors = product.weddingBandSizes?.length ? product.weddingBandSizes.map(({ color }) => color)
    : product.weddingBandPreviews?.map(({ color }) => color) ?? []
  if (bandColors.length) return [...new Set(bandColors)]
  const metal = product.specs.find(({ label }) => label === 'Metal')?.value
  const recordedColor = product.goldColor ?? metal?.match(/\b(Yellow|White|Rose) Gold\b/)?.[1] as MetalColor | undefined
  return recordedColor ? [recordedColor] : []
}

export function goldRingStoneMaterial(product: Product) {
  return product.specs.find(({ label }) => label === 'Stone' || label === 'Stone material')?.value
}

export const goldRingMaterialCategories = ['Plain Gold (No Stones)', 'Cubic zirconia (CZ)', 'Other Gemstones'] as const

export function goldRingMaterialCategory(product: Product) {
  const material = goldRingStoneMaterial(product)
  if (!material || /by inquiry|unknown|unconfirmed|pending/i.test(material)) return undefined
  if (material === 'Plain Gold (No Stones)' || /^(none|no stones|plain gold)$/i.test(material)) return goldRingMaterialCategories[0]
  if (/^(cubic zirconia|CZ)(?:\s*\(CZ\))?$/i.test(material)) return goldRingMaterialCategories[1]
  return goldRingMaterialCategories[2]
}

export function matchesGoldRingFilters(product: Product, filters: {
  style: string
  shapes: readonly DiamondShape[]
  settings: readonly SettingType[]
  colors: readonly MetalColor[]
  materials?: readonly string[]
}) {
  const material = goldRingMaterialCategory(product)
  return (filters.style === 'All' || ringStyleTags(product).includes(filters.style)) &&
    (!filters.shapes.length || (product.diamondShape != null && filters.shapes.includes(product.diamondShape))) &&
    (!filters.settings.length || (product.settingType != null && filters.settings.includes(product.settingType))) &&
    (!filters.colors.length || goldRingColors(product).some(color => filters.colors.includes(color))) &&
    (!filters.materials?.length || (material != null && filters.materials.includes(material)))
}
