'use client'

import { useProductVariant } from '@/components/product/product-variant-context'
import { catalogPrice } from '@/lib/catalog-price'
import type { Product } from '@/lib/products'

export function ProductPrice({ product }: { product: Product }) {
  const selection = useProductVariant()
  const price = catalogPrice(product, selection?.variant)

  return price ? <p className="mt-3 text-lg font-medium text-foreground">{price.label}</p> : null
}
