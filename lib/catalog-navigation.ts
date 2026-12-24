import { usesGoldLinkTemplate } from './gold-link-catalog'
import { products, goldSubcategoriesByType, labDiamondBraceletCategories, ringTypes, subcategoriesByType, type Collection, type Product, type ProductType } from './products'

export function catalogScopeHref(collection: Collection | 'All', type?: ProductType, subcategory?: string) {
  if (collection === 'Diamond' && type === 'Chains') return '/catalog/diamond-chains'
  const params = new URLSearchParams()
  if (collection !== 'All') params.set('collection', collection)
  if (type) params.set('type', type)
  if (subcategory) params.set('subcategory', subcategory)
  return params.size ? `/catalog?${params}` : '/catalog'
}

export function catalogSubcategories(collection: Collection | 'All', type: ProductType | null) {
  if (!type || (collection === 'Diamond' && type === 'Chains')) return undefined
  if (collection === 'Lab Diamond' && type === 'Rings') return ringTypes
  if (collection === 'Lab Diamond' && type === 'Bracelets') return labDiamondBraceletCategories
  if ((collection === 'Lab Diamond' || collection === 'Diamond') && type === 'Earrings') return undefined
  if (usesGoldLinkTemplate(collection, type) || (collection === 'Gold' && type === 'Rings')) {
    const populated = new Set(products.flatMap((product) => {
      const category = product.goldCategory ?? product.subcategory
      return product.collection === collection && product.type === type && category ? [category] : []
    }))
    return [...new Set([...(goldSubcategoriesByType[type] ?? []), ...populated])].filter((category) => populated.has(category))
  }
  return (collection === 'Gold' ? goldSubcategoriesByType[type] : undefined) ?? subcategoriesByType[type]
}

export function catalogProductSubcategory(product: Product) {
  const { collection, type } = product
  const category = collection === 'Lab Diamond' && type === 'Rings'
    ? product.ringType
    : collection === 'Gold' ? product.goldCategory ?? product.subcategory : product.subcategory

  return category && catalogSubcategories(collection, type)?.includes(category) ? category : undefined
}
