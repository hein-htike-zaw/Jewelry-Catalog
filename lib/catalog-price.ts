import type { Product, ProductVariant } from './products'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function hasCatalogPricing(product: Product) {
  return product.collection === 'Diamond' || product.collection === 'Lab Diamond'
}

export function catalogPrice(product: Product, variant?: ProductVariant) {
  if (!hasCatalogPricing(product)) return
  const amount = variant ? variant.publicPriceUsd : product.publicPriceUsd
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return
  return { amount, label: usd.format(amount) }
}

export function catalogPriceLabel(product: Product) {
  return catalogPrice(product)?.label
}
