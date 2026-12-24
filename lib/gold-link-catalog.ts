import type { Collection, Construction, Cut, Karat, Product, ProductType, ProductVariant, SurfaceFinish } from './products'
import { chainVariantColor, chainVariantCut, matchingChainVariants, type ChainFilterColor } from './product-variants'

export function usesGoldLinkTemplate(collection: Collection | 'All', type: ProductType | null) {
  return collection === 'Gold' && (type === 'Chains' || type === 'Bracelets')
}

export type LinkFinish = Cut | SurfaceFinish

type LinkAttributes = {
  karat?: Karat
  construction?: Construction
  color?: ChainFilterColor
  finish?: LinkFinish
}

type LinkConfiguration = LinkAttributes & { variant?: ProductVariant }

export type LinkFilters = { [Key in keyof LinkAttributes]-?: readonly NonNullable<LinkAttributes[Key]>[] }

export function publishedLinkConfigurations(product: Product): LinkConfiguration[] {
  const variants = matchingChainVariants(product.variants)
  if (variants.length) {
    return variants.map((variant) => ({
      variant,
      karat: variant.karat ?? product.karat,
      construction: variant.construction,
      color: variant.unconfirmedAppearance ? undefined : chainVariantColor(variant),
      finish: variant.unconfirmedAppearance ? undefined : variant.surface === 'Pavé' ? variant.surface : chainVariantCut(variant),
    }))
  }

  const metal = product.specs.find(({ label }) => label === 'Metal')?.value
  const match = metal?.match(/\b(Yellow|White|Rose) Gold\b/)
  return [{ karat: product.karat, color: match?.[1] as ChainFilterColor | undefined }]
}

export function linkFilterOptions(configurations: LinkConfiguration[]) {
  function values<Key extends keyof LinkAttributes>(key: Key) {
    const options = new Set<NonNullable<LinkAttributes[Key]>>()
    for (const configuration of configurations) {
      const value = configuration[key]
      if (value != null) options.add(value)
    }
    return [...options]
  }

  return {
    karat: values('karat').sort(),
    construction: values('construction'),
    color: values('color'),
    finish: values('finish'),
  }
}

export function matchesLinkConfiguration(configuration: LinkConfiguration, filters: LinkFilters) {
  return (!filters.karat.length || (configuration.karat != null && filters.karat.includes(configuration.karat))) &&
    (!filters.construction.length || (configuration.construction != null && filters.construction.includes(configuration.construction))) &&
    (!filters.color.length || (configuration.color != null && filters.color.includes(configuration.color))) &&
    (!filters.finish.length || (configuration.finish != null && filters.finish.includes(configuration.finish)))
}

export function supportsLinkFilterOption<Key extends keyof LinkFilters>(
  configurations: readonly LinkConfiguration[],
  filters: LinkFilters,
  key: Key,
  value: NonNullable<LinkAttributes[Key]>,
) {
  return configurations.some((configuration) =>
    matchesLinkConfiguration(configuration, { ...filters, [key]: [value] }),
  )
}
