import type { Product } from './products'

// Working values for the local catalog. Replace with supplier specifications before publishing.
const referencePairWeights: Record<string, number> = {
  'classic-hoops': 2.6,
  'diamond-cut-hoops': 3.2,
  'bamboo-hoops': 4.4,
  'iced-cz-hoops': 4.8,
  'plain-huggies': 2.2,
  'cz-huggies': 2.7,
  'gemstone-huggies': 2.9,
  'plain-drops': 3.4,
  'cz-drops': 3.1,
  'charm-dangles': 2.5,
}

export function earringReferenceSpecs(product: Product) {
  if (process.env.NODE_ENV !== 'development' || product.collection !== 'Gold' || product.type !== 'Earrings') return undefined
  const weightGrams = referencePairWeights[product.slug.replace(/^gold-earrings-/, '')]
  return weightGrams == null ? undefined : { karat: '14K', weightGrams }
}
