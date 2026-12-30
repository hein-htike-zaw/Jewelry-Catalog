import { products, goldSubcategoriesByType, labDiamondBraceletCategories, naturalDiamondChainCategories, ringTypes, subcategoriesByType, type Collection, type Product, type ProductType } from './products'

export function catalogScopeHref(collection: Collection | 'All', type?: ProductType, subcategory?: string) {
  if (collection === 'Diamond' && type === 'Chains') {
    const query = subcategory && subcategory !== 'All' ? `?${new URLSearchParams({ subcategory })}` : ''
    return `/catalog/diamond-chains${query}`
  }
  const params = new URLSearchParams()
  if (collection !== 'All') params.set('collection', collection)
  if (type) params.set('type', type)
  if (subcategory) params.set('subcategory', subcategory)
  return params.size ? `/catalog?${params}` : '/catalog'
}

export function catalogSubcategories(collection: Collection | 'All', type: ProductType | null) {
  if (!type || collection === 'All') return undefined
  const preferred = collection === 'Lab Diamond' && type === 'Rings' ? ringTypes
    : collection === 'Lab Diamond' && type === 'Bracelets' ? labDiamondBraceletCategories
    : collection === 'Diamond' && type === 'Chains' ? naturalDiamondChainCategories
    : collection === 'Gold' ? goldSubcategoriesByType[type] : subcategoriesByType[type]
  const populated = new Set(products.flatMap((product) => {
    const category = productCategory(product)
    return product.collection === collection && product.type === type && category ? [category] : []
  }))
  const categories = preferred?.filter((category) => populated.has(category)) ?? [...populated]
  return categories.length ? categories : undefined
}

export function productCategory(product: Product) {
  const { collection, type } = product
  return collection === 'Lab Diamond' && type === 'Rings'
    ? product.ringType
    : collection === 'Gold' ? product.goldCategory ?? product.subcategory : product.subcategory
}

export function catalogProductSubcategory(product: Product) {
  const category = productCategory(product)
  return category && catalogSubcategories(product.collection, product.type)?.some((value) => value === category) ? category : undefined
}
