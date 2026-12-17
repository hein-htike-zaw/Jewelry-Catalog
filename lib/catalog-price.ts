import type { Product } from './products'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function catalogPrice(product: Product) {
  if (product.collection !== 'Diamond' && product.collection !== 'Lab Diamond') return
  const amount = product.publicPriceUsd ?? (process.env.NODE_ENV !== 'production' ? product.demoPriceUsd : undefined)
  if (amount == null || !Number.isFinite(amount) || amount < 0) return
  return { amount, label: usd.format(amount) }
}
