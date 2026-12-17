'use client'

import Image from 'next/image'
import { CatalogBreadcrumbItem } from './catalog-breadcrumb-item'
import { catalogScopeHref, catalogSubcategories } from '@/lib/catalog-navigation'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, Layers, LayoutGrid, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import {
  products,
  collections,
  productTypes,
  designStyles,
  settingTypes,
  bandStyles,
  diamondShapes,
  labDiamondGoldColors,
  diamondGoldColors,
  earringStyles,
  earringDesignStyles,
  earringDiamondShapes,
  type Collection,
  type Construction,
  type Karat,
  type ProductType,
  type Product,
  type DesignStyle,
  type SettingType,
  type BandStyle,
  type DiamondShape,
  type MetalColor,
  type EarringStyle,
  type EarringDesignStyle,
  type EarringDiamondShape,
} from '@/lib/products'
import { ProductCard } from '@/components/product-card'
import { catalogMetalSwatch, chainVariantReference, type ChainFilterColor } from '@/lib/product-variants'
import { linkFilterOptions, matchesLinkConfiguration, publishedLinkConfigurations, usesGoldLinkTemplate } from '@/lib/gold-link-catalog'
import { MetalColorDot } from '@/components/product/metal-swatch'
import { CatalogRangeFilter, matchesCatalogRange, type CatalogRange } from '@/components/catalog/catalog-range-filter'
import { catalogPrice } from '@/lib/catalog-price'
import { VisualOptionGrid } from '@/components/catalog/visual-option-grid'
import { DesignStyleIcon } from '@/components/catalog/design-style-icons'
import { BandStylePhoto, DiamondShapePhoto, RingDesignPhoto, RingSettingPhoto } from '@/components/catalog/filter-photo'
import { DiamondShapeIcon } from '@/components/catalog/diamond-shape-icons'
import { EarringStyleIcon } from '@/components/catalog/earring-style-icons'

const allKarats: Karat[] = ['10K', '14K']
const goldStylesByCategory: Record<string, string[]> = {
  "Men's": ['Cuban Link', 'Lion Head', 'Indian Head', 'Nugget', 'Signet'],
  Fancy: ['Elephant', 'Butterfly', 'Other Animals'],
  Engagement: ['Solitaire', 'Pavé', 'Halo', 'Three Stone', 'Split Shank'],
  'Trio Rings': ['Solitaire', 'Pavé', 'Bezel', 'Halo', 'Three Stone', 'Split Shank', 'Vintage'],
  'Wedding Bands': ['Classic Domed', 'Flat', 'Beveled Edge', 'Milgrain'],
  Crosses: ['Flared Cross', 'Beveled Cross', 'Plain Cross', 'Crucifix'],
  Saints: ['Saint Michael', 'Saint Christopher', 'Saint Benedict', 'Saint Anthony'],
  'Religious Medals': ['Hamsa', 'Star of David'],
  Animals: ['Elephant', 'Butterfly'],
  'Jesus Faces': ['Jesus Head', 'Sculpted Relief'],
  Hoops: ['Classic Hoops', 'Diamond-Cut Hoops', 'Bamboo Hoops', 'Iced CZ Hoops'],
  Huggies: ['Plain Huggies', 'CZ Huggies', 'Gemstone Huggies'],
  'Drops & Dangles': ['Plain Drops', 'CZ Drops', 'Charm Dangles'],
}
const goldProductTypes = productTypes.filter((type) =>
  products.some((product) => product.collection === 'Gold' && product.type === type),
)
const goldCategoryImages: Partial<Record<ProductType, string>> = {
  Chains: '/images/product-gold-chain.png',
  Bracelets: '/images/product-gold-bracelet.png',
  Rings: '/images/product-gold-ring.png',
  Pendants: '/images/product-gold-pendant.png',
  Earrings: '/images/products/gold-earrings-classic-hoops-ivory.webp',
  Anklets: '/images/catalog/showroom-anklets-soft-white.webp',
}

const goldChainCategoryImages: Record<string, string> = {
  Assorted: '/images/catalog/gold-chains-assorted.webp',
  Fancy: '/images/catalog/gold-chains-fancy.webp',
}

const diamondChainsCategoryImage = '/images/catalog/diamond-chains-ivory.webp'
const showroomCategoryPhotos = [
  { type: 'Chains', image: '/images/catalog/showroom-chains-soft-white.webp', scale: 1 },
  { type: 'Rings', image: '/images/catalog/showroom-rings-soft-white.webp', scale: 1.12 },
  { type: 'Bracelets', image: '/images/catalog/showroom-bracelets-soft-white.webp', scale: 1 },
  { type: 'Pendants', image: '/images/catalog/showroom-pendants-soft-white.webp', scale: 1 },
  { type: 'Earrings', image: '/images/catalog/showroom-earrings-soft-white.webp', scale: 1 },
  { type: 'Anklets', image: '/images/catalog/showroom-anklets-soft-white.webp', scale: 1 },
  { type: 'Timepieces', image: '/images/catalog/showroom-watches-soft-white.webp', scale: 1 },
] as const satisfies readonly { type: ProductType; image: string; scale: number }[]

const collectionHeadingStyle = {
  Gold: { eyebrow: 'The Gold Collection', accent: 'text-[#74572f]' },
  Diamond: { eyebrow: 'The Natural Diamond Collection', accent: 'text-[#535c62]' },
  'Lab Diamond': { eyebrow: 'The Lab-Grown Diamond Collection', accent: 'text-[#4d6460]' },
  Watches: { eyebrow: 'The Watch Collection', accent: 'text-[#695645]' },
} satisfies Record<Collection, { eyebrow: string; accent: string }>

function interleaveProducts(groups: Product[][]) {
  const longest = Math.max(0, ...groups.map((group) => group.length))
  return Array.from({ length: longest }, (_, index) =>
    groups.flatMap((group) => group[index] ? [group[index]] : []),
  ).flat()
}

const stockedProductTypes = productTypes.flatMap((type) => {
  const entries = products.filter((product) => product.type === type)
  const availableCollections = collections.flatMap(({ name }) => {
    const items = entries.filter((product) => product.collection === name)
    return items.length > 0 ? [{ name, image: items[0].image, items }] : []
  })
  if (!entries.length) return []
  return [{
    type,
    label: type === 'Timepieces' ? 'Watches' : type,
    availableCollections,
    products: interleaveProducts(availableCollections.map(({ items }) => items)),
  }]
})

// Give each stocked jewelry type a turn in the gallery, keeping the
// merchandising order within each type and collection.
const orderedShowroomProducts = interleaveProducts(stockedProductTypes.map((category) => category.products))
const showroomHighlights = collections.flatMap(({ name }) => {
  const product = orderedShowroomProducts.find((item) => item.collection === name)
  return product ? [product] : []
})
const showroomHighlightSlugs = new Set(showroomHighlights.map(({ slug }) => slug))
const showroomProducts = [
  ...showroomHighlights,
  ...orderedShowroomProducts.filter(({ slug }) => !showroomHighlightSlugs.has(slug)),
]
const PAGE_SIZE = 12

/** Values actually present in stock for a Lab Diamond product attribute, e.g. the carats or color grades on hand — not a fixed style vocabulary. */
function stockedValues<T, K extends keyof T>(items: T[], key: K): NonNullable<T[K]>[] {
  const values = items.map((item) => item[key]).filter((v): v is NonNullable<T[K]> => v != null)
  return [...new Set(values)]
}

const labDiamondRingProducts = products.filter(
  (p) => p.collection === 'Lab Diamond' && p.type === 'Rings',
)
const caratOptions = stockedValues(labDiamondRingProducts, 'carat').sort((a, b) => a - b)
const diamondColorOptions = stockedValues(labDiamondRingProducts, 'diamondColor')
const clarityOptions = stockedValues(labDiamondRingProducts, 'clarity')

const labDiamondEarringProducts = products.filter(
  (p) => p.collection === 'Lab Diamond' && p.type === 'Earrings',
)
const earringCaratOptions = stockedValues(labDiamondEarringProducts, 'totalCaratWeight').sort(
  (a, b) => a - b,
)
const earringDiamondColorOptions = stockedValues(labDiamondEarringProducts, 'diamondColor')
const earringClarityOptions = stockedValues(labDiamondEarringProducts, 'clarity')

const diamondEarringProducts = products.filter(
  (p) => p.collection === 'Diamond' && p.type === 'Earrings',
)
const diamondEarringCaratOptions = stockedValues(diamondEarringProducts, 'totalCaratWeight').sort(
  (a, b) => a - b,
)
const diamondEarringColorOptions = stockedValues(diamondEarringProducts, 'diamondColor')
const diamondEarringClarityOptions = stockedValues(diamondEarringProducts, 'clarity')

const goldRingHeadings: Record<string, string> = {
  "Men's": "Men's Gold Rings",
  "Women's": "Women's Gold Rings",
  Fancy: 'Fancy Gold Rings',
  Engagement: 'Gold Engagement Rings',
  'Wedding Bands': 'Gold Wedding Bands',
  'Trio Rings': 'Gold Trio Rings',
}

type CatalogReturn = { values: unknown[]; scrollY: number }

function catalogSelection<T>(value: T, restore: (value: T) => void) {
  return { value, restore: (saved: unknown) => restore(saved as T) }
}

export function CatalogView({ diamondChains = false }: { diamondChains?: boolean }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const collection = diamondChains ? 'Diamond' : collections.find(({ name }) => name === searchParams.get('collection'))?.name ?? 'All'
  const types = useMemo<ProductType[]>(() => diamondChains ? ['Chains'] : productTypes.filter((type) => searchParams.getAll('type').includes(type)), [diamondChains, searchParams])
  const selectedCategory = searchParams.get('subcategory')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shouldRevealHeading = useRef(false)
  const restoringCatalog = useRef(false)
  const [returnScroll, setReturnScroll] = useState<number | null>(null)
  const [filterCollections, setFilterCollections] = useState<Collection[]>([])
  const [filterTypes, setFilterTypes] = useState<ProductType[]>([])
  const [karats, setKarats] = useState<Karat[]>([])
  const [goldCategoryStyle, setGoldCategoryStyle] = useState('All')
  const [chainConstructions, setChainConstructions] = useState<Construction[]>([])
  const [chainColors, setChainColors] = useState<ChainFilterColor[]>([])
  const [earringStones, setEarringStones] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [page, setPage] = useState(1)

  const [designStyleFilter, setDesignStyleFilter] = useState<DesignStyle[]>([])
  const [settingTypeFilter, setSettingTypeFilter] = useState<SettingType[]>([])
  const [bandStyleFilter, setBandStyleFilter] = useState<BandStyle[]>([])
  const [diamondShapeFilter, setDiamondShapeFilter] = useState<DiamondShape[]>([])
  const [caratFilter, setCaratFilter] = useState<CatalogRange | null>(null)
  const [diamondColorFilter, setDiamondColorFilter] = useState<string[]>([])
  const [clarityFilter, setClarityFilter] = useState<string[]>([])
  const [goldColorFilter, setGoldColorFilter] = useState<MetalColor[]>([])

  // Lab Diamond Earrings get their own attribute filters — fully independent
  // state from the ring ones above (even where the underlying field is
  // shared, like settingType) so switching the Product Type between Rings
  // and Earrings, both within Lab Diamond, never carries a stale selection
  // across scopes.
  const [earringStyleFilter, setEarringStyleFilter] = useState<EarringStyle[]>([])
  const [earringDesignStyleFilter, setEarringDesignStyleFilter] = useState<EarringDesignStyle[]>(
    [],
  )
  const [earringSettingTypeFilter, setEarringSettingTypeFilter] = useState<SettingType[]>([])
  const [earringDiamondShapeFilter, setEarringDiamondShapeFilter] = useState<
    EarringDiamondShape[]
  >([])
  const [earringCaratFilter, setEarringCaratFilter] = useState<CatalogRange | null>(null)
  const [earringDiamondColorFilter, setEarringDiamondColorFilter] = useState<string[]>([])
  const [earringClarityFilter, setEarringClarityFilter] = useState<string[]>([])
  const [earringGoldColorFilter, setEarringGoldColorFilter] = useState<MetalColor[]>([])

  // Natural Diamond Earrings reuse the same Earring Style/Design Style/
  // Setting Type/Diamond Shape vocabulary as Lab Diamond Earrings (they're
  // collection-agnostic jewelry concepts), but get their own independent
  // filter state for the same reason the Lab Diamond ones are independent
  // from the ring ones. Unlike Lab Diamond, natural Diamond pieces aren't
  // 14K-only or Yellow/White-only, so there's no dedicated Karat or Gold
  // Color restriction here — Karat reuses the shared sidebar filter, and
  // Gold Color draws from the full `diamondGoldColors` list (incl. Rose).
  const [diamondEarringStyleFilter, setDiamondEarringStyleFilter] = useState<EarringStyle[]>([])
  const [diamondEarringDesignStyleFilter, setDiamondEarringDesignStyleFilter] = useState<
    EarringDesignStyle[]
  >([])
  const [diamondEarringSettingTypeFilter, setDiamondEarringSettingTypeFilter] = useState<
    SettingType[]
  >([])
  const [diamondEarringShapeFilter, setDiamondEarringShapeFilter] = useState<
    EarringDiamondShape[]
  >([])
  const [diamondEarringCaratFilter, setDiamondEarringCaratFilter] = useState<CatalogRange | null>(null)
  const [diamondEarringColorFilter, setDiamondEarringColorFilter] = useState<string[]>([])
  const [diamondEarringClarityFilter, setDiamondEarringClarityFilter] = useState<string[]>([])
  const [diamondEarringGoldColorFilter, setDiamondEarringGoldColorFilter] = useState<
    MetalColor[]
  >([])

  // The subcategory chip row only makes sense once browsing is narrowed to
  // one product type that actually has subcategories defined for it.
  const activeType = types.length === 1 ? types[0] : null
  const isGold = collection === 'Gold'
  const showroomType = collection === 'All' ? stockedProductTypes.find(({ type }) => type === activeType) : undefined
  const showroomChains = showroomType?.type === 'Chains'
  const showroomCollectionChoices = showroomType?.availableCollections.map(({ name, image, items }) => ({ name, image, count: items.length })) ?? []
  if (showroomChains && !showroomCollectionChoices.some(({ name }) => name === 'Diamond')) {
    showroomCollectionChoices.push({ name: 'Diamond', image: diamondChainsCategoryImage, count: 0 })
  }
  const isGoldRings = isGold && activeType === 'Rings'
  const isGoldChains = isGold && activeType === 'Chains'
  const isGoldLinks = usesGoldLinkTemplate(collection, activeType)
  const isGoldEarrings = isGold && activeType === 'Earrings'
  const hasGoldCategoryStyles = collection === 'Gold' && (activeType === 'Rings' || activeType === 'Pendants' || activeType === 'Earrings')
  const isLabDiamondRings = collection === 'Lab Diamond' && activeType === 'Rings'
  const subcategoryOptions = catalogSubcategories(collection, activeType)
  const subcategory = selectedCategory && subcategoryOptions?.includes(selectedCategory) ? selectedCategory : 'All'
  const ringType = isLabDiamondRings ? subcategory : 'All'
  const hasSelectedCategory = subcategory !== 'All'
  const showRingCategories = isGoldRings && !hasSelectedCategory
  const showGoldCategories = isGold && types.length === 0
  const isFullShowroom = collection === 'All' && types.length === 0



  const photoCategories = isGoldRings || collection === 'All' ? [] : (subcategoryOptions ?? []).flatMap((name) => {
    const product = products.find((item) =>
      item.type === activeType && item.collection === collection &&
      (isLabDiamondRings ? item.ringType : isGold ? item.goldCategory ?? item.subcategory : item.subcategory) === name,
    )
    const image = isGoldChains ? goldChainCategoryImages[name] ?? product?.image : product?.image
    return product || name === subcategory ? [{ name, image }] : []
  })
  const collectionTypePhotos = !isGold && collection !== 'All' && types.length === 0
    ? productTypes.flatMap((type) => {
      const product = products.find((item) => item.collection === collection && item.type === type)
      const image = product?.image ?? (collection === 'Diamond' && type === 'Chains' ? diamondChainsCategoryImage : undefined)
      return image ? [{ type, image }] : []
    })
    : []
  const configuredCategoryStyles = hasGoldCategoryStyles ? goldStylesByCategory[subcategory] : undefined
  const stockedStyles = hasGoldCategoryStyles && hasSelectedCategory
    ? [...new Set(products.flatMap((product) => product.collection === 'Gold' && product.type === activeType &&
      (product.goldCategory ?? product.subcategory) === subcategory && product.style ? [product.style] : []))]
    : []
  const goldCategoryStyles = [...new Set([...(configuredCategoryStyles ?? []), ...stockedStyles.toSorted()])]
    .filter((style) => stockedStyles.includes(style))
  const activeGoldCategoryStyle = goldCategoryStyles.includes(goldCategoryStyle) ? goldCategoryStyle : 'All'
  const categoryStyleLabel = activeType === 'Earrings' ? 'Earring style' : activeType === 'Pendants' ? 'Pendant style' : subcategory === 'Wedding Bands' ? 'Band style' : 'Ring style'
  const heading = isGoldRings
    ? goldRingHeadings[subcategory] ?? 'Gold Rings'
    : isGoldLinks
      ? (hasSelectedCategory ? `${subcategory} Gold ${activeType}` : `Gold ${activeType}`)
      : hasSelectedCategory
        ? [collection !== 'All' ? collection : null, subcategory, activeType].filter(Boolean).join(' ')
        : showroomChains ? 'All Chains' : showroomType ? showroomType.label : activeType && collection !== 'All' ? `${collection} ${activeType}` : isGold ? 'Fine Gold' : collection === 'All' ? 'The Full Showroom' : collection

  const routeInventory = useMemo(() => {
    const ordered = collection === 'All' || (collection === 'Gold' && types.length === 0) ? showroomProducts : products
    return ordered.filter((product) => {
      if (collection !== 'All' && product.collection !== collection) return false
      if (types.length > 0 && !types.includes(product.type)) return false
      if (subcategory === 'All') return true
      if (isLabDiamondRings) return product.ringType === subcategory
      return (isGold ? product.goldCategory ?? product.subcategory : product.subcategory) === subcategory
    })
  }, [collection, types, subcategory, isLabDiamondRings, isGold])

  const filterInventory = useMemo(() => routeInventory.filter((product) =>
    (!filterCollections.length || filterCollections.includes(product.collection)) &&
    (!filterTypes.length || filterTypes.includes(product.type)),
  ), [routeInventory, filterCollections, filterTypes])
  const collectionFacets = collections.map(({ name }) => ({
    value: name,
    count: routeInventory.filter((product) => product.collection === name &&
      (!filterTypes.length || filterTypes.includes(product.type))).length,
  })).filter(({ value, count }) => count > 0 || filterCollections.includes(value))
  const typeFacets = productTypes.map((type) => ({
    value: type,
    count: routeInventory.filter((product) => product.type === type &&
      (!filterCollections.length || filterCollections.includes(product.collection))).length,
  })).filter(({ value, count }) => count > 0 || filterTypes.includes(value))
  const matchScope = (targetCollection: Collection, targetType: ProductType) =>
    filterInventory.length > 0 && filterInventory.every((product) => product.collection === targetCollection && product.type === targetType)
  const filterGoldLinks = isGoldLinks || matchScope('Gold', 'Chains') || matchScope('Gold', 'Bracelets')
  const linkConfigurations = useMemo(() => new Map(filterInventory.flatMap((product) =>
    usesGoldLinkTemplate(product.collection, product.type) ? [[product.slug, publishedLinkConfigurations(product)] as const] : [],
  )), [filterInventory])
  const linkOptions = linkFilterOptions([...linkConfigurations.values()].flat())
  const { construction: constructionOptions, color: colorOptions } = linkOptions
  const karatOptions = filterGoldLinks ? linkOptions.karat : allKarats.filter((karat) =>
    karats.includes(karat) || filterInventory.some((product) => product.karat === karat),
  )
  const hasLinkFilters = [karatOptions, constructionOptions, colorOptions].some((options) => options.length > 1)
  const showFilterDrawer = !isFullShowroom && !showGoldCategories && (!isGoldLinks || hasLinkFilters)
  const activeLinkFilters = useMemo(() => ({
    karat: karats,
    construction: chainConstructions,
    color: chainColors,
    finish: [],
  }), [karats, chainConstructions, chainColors])
  const matchingVariants = useMemo(() => new Map([...linkConfigurations].map(([slug, configurations]) => [
    slug, configurations.filter((configuration) => matchesLinkConfiguration(configuration, activeLinkFilters)),
  ])), [linkConfigurations, activeLinkFilters])
  const hasChainVariantFilters = Object.values(activeLinkFilters).some((values) => values.length > 0)

  useLayoutEffect(() => {
    if (!filterGoldLinks || !showFilterDrawer || !drawerOpen) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = previousOverflow }
  }, [drawerOpen, filterGoldLinks, showFilterDrawer])
  const filterGoldEarrings = matchScope('Gold', 'Earrings')
  const filterLabRings = matchScope('Lab Diamond', 'Rings')
  const filterLabEarrings = matchScope('Lab Diamond', 'Earrings')
  const filterDiamondEarrings = matchScope('Diamond', 'Earrings')
  const stoneOptions = filterGoldEarrings ? [...new Set(filterInventory.flatMap((product) =>
    product.specs.filter(({ label }) => label === 'Stone').map(({ value }) => value),
  ))].sort() : []

  useEffect(() => {
    if (!showFilterDrawer) setDrawerOpen(false)
    if (isFullShowroom) setKarats([])
    else if (showGoldCategories) setKarats((current) => current.length > 1 ? [] : current)
  }, [isFullShowroom, showFilterDrawer, showGoldCategories])

  useEffect(() => {
    setFilterCollections([])
    setFilterTypes([])
  }, [collection, types, subcategory])

  useEffect(() => {
    if (!filterGoldLinks) {
      setChainConstructions([])
      setChainColors([])
    }
    if (!filterGoldEarrings) setEarringStones([])
  }, [filterGoldLinks, filterGoldEarrings])

  useEffect(() => {
    setGoldCategoryStyle('All')
    setChainConstructions([])
    setChainColors([])
    setEarringStones([])
    setDesignStyleFilter([])
    setSettingTypeFilter([])
    setBandStyleFilter([])
    if (isGoldLinks) setKarats([])
  }, [collection, activeType, subcategory, isGoldLinks])

  useEffect(() => {
    if (!shouldRevealHeading.current) return
    shouldRevealHeading.current = false
    headingRef.current?.focus({ preventScroll: true })
    if (isGold) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else {
      headingRef.current?.closest('.scroll-mt-24')?.scrollIntoView({ block: 'start' })
    }
  }, [activeType, collection, isGold, subcategory])

  // Leaving the Lab Diamond Rings scope clears its filters so they can't
  // keep narrowing results invisibly once their controls are gone.
  useEffect(() => {
    if (filterLabRings) return
    setDesignStyleFilter([])
    setSettingTypeFilter([])
    setBandStyleFilter([])
    setDiamondShapeFilter([])
    setCaratFilter(null)
    setDiamondColorFilter([])
    setClarityFilter([])
    setGoldColorFilter([])

  }, [filterLabRings])

  // Same idea, for leaving the Lab Diamond Earrings scope.
  useEffect(() => {
    if (filterLabEarrings) return
    setEarringStyleFilter([])
    setEarringDesignStyleFilter([])
    setEarringSettingTypeFilter([])
    setEarringDiamondShapeFilter([])
    setEarringCaratFilter(null)
    setEarringDiamondColorFilter([])
    setEarringClarityFilter([])
    setEarringGoldColorFilter([])

  }, [filterLabEarrings])

  // Same idea, for leaving the natural Diamond Earrings scope.
  useEffect(() => {
    if (filterDiamondEarrings) return
    setDiamondEarringStyleFilter([])
    setDiamondEarringDesignStyleFilter([])
    setDiamondEarringSettingTypeFilter([])
    setDiamondEarringShapeFilter([])
    setDiamondEarringCaratFilter(null)
    setDiamondEarringColorFilter([])
    setDiamondEarringClarityFilter([])
    setDiamondEarringGoldColorFilter([])

  }, [filterDiamondEarrings])

  const priceScope = [collection, ...types.toSorted(), subcategory, ...filterCollections.toSorted(), ...filterTypes.toSorted()].join(':')
  const [priceSelection, setPriceSelection] = useState<{ scope: string; range: CatalogRange } | null>(null)
  const priceFilter = priceSelection?.scope === priceScope ? priceSelection.range : null
  const priceOptions = filterInventory.flatMap((product) => {
    const price = catalogPrice(product)
    return price ? [price.amount] : []
  })

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return filterInventory.filter((p) => {
      if (karats.length) {
        const configurations = matchingVariants.get(p.slug)
        if (configurations ? !configurations.length : !p.karat || !karats.includes(p.karat)) return false
      }
      if (priceFilter && !matchesCatalogRange(catalogPrice(p)?.amount, priceFilter)) return false
      if (activeGoldCategoryStyle !== 'All' && p.style !== activeGoldCategoryStyle) return false
      if (filterGoldLinks && hasChainVariantFilters && !matchingVariants.get(p.slug)?.length) return false
      if (filterGoldEarrings && earringStones.length &&
        !p.specs.some(({ label, value }) => label === 'Stone' && earringStones.includes(value))) return false
      if (filterLabRings) {
        if (
          designStyleFilter.length &&
          (!p.designStyle || !designStyleFilter.includes(p.designStyle))
        )
          return false
        if (
          settingTypeFilter.length &&
          (!p.settingType || !settingTypeFilter.includes(p.settingType))
        )
          return false
        if (bandStyleFilter.length && (!p.bandStyle || !bandStyleFilter.includes(p.bandStyle)))
          return false
        if (
          diamondShapeFilter.length &&
          (!p.diamondShape || !diamondShapeFilter.includes(p.diamondShape))
        )
          return false
        if (!matchesCatalogRange(p.carat, caratFilter))
          return false
        if (
          diamondColorFilter.length &&
          (!p.diamondColor || !diamondColorFilter.includes(p.diamondColor))
        )
          return false
        if (clarityFilter.length && (!p.clarity || !clarityFilter.includes(p.clarity)))
          return false
        if (goldColorFilter.length && (!p.goldColor || !goldColorFilter.includes(p.goldColor)))
          return false
      }
      if (filterLabEarrings) {
        if (
          earringStyleFilter.length &&
          (!p.earringStyle || !earringStyleFilter.includes(p.earringStyle))
        )
          return false
        if (
          earringDesignStyleFilter.length &&
          (!p.earringDesignStyle || !earringDesignStyleFilter.includes(p.earringDesignStyle))
        )
          return false
        if (
          earringSettingTypeFilter.length &&
          (!p.settingType || !earringSettingTypeFilter.includes(p.settingType))
        )
          return false
        if (
          earringDiamondShapeFilter.length &&
          (!p.earringDiamondShape || !earringDiamondShapeFilter.includes(p.earringDiamondShape))
        )
          return false
        if (
          !matchesCatalogRange(p.totalCaratWeight, earringCaratFilter)
        )
          return false
        if (
          earringDiamondColorFilter.length &&
          (!p.diamondColor || !earringDiamondColorFilter.includes(p.diamondColor))
        )
          return false
        if (
          earringClarityFilter.length &&
          (!p.clarity || !earringClarityFilter.includes(p.clarity))
        )
          return false
        if (
          earringGoldColorFilter.length &&
          (!p.goldColor || !earringGoldColorFilter.includes(p.goldColor))
        )
          return false
      }
      if (filterDiamondEarrings) {
        if (
          diamondEarringStyleFilter.length &&
          (!p.earringStyle || !diamondEarringStyleFilter.includes(p.earringStyle))
        )
          return false
        if (
          diamondEarringDesignStyleFilter.length &&
          (!p.earringDesignStyle ||
            !diamondEarringDesignStyleFilter.includes(p.earringDesignStyle))
        )
          return false
        if (
          diamondEarringSettingTypeFilter.length &&
          (!p.settingType || !diamondEarringSettingTypeFilter.includes(p.settingType))
        )
          return false
        if (
          diamondEarringShapeFilter.length &&
          (!p.earringDiamondShape || !diamondEarringShapeFilter.includes(p.earringDiamondShape))
        )
          return false
        if (
          !matchesCatalogRange(p.totalCaratWeight, diamondEarringCaratFilter)
        )
          return false
        if (
          diamondEarringColorFilter.length &&
          (!p.diamondColor || !diamondEarringColorFilter.includes(p.diamondColor))
        )
          return false
        if (
          diamondEarringClarityFilter.length &&
          (!p.clarity || !diamondEarringClarityFilter.includes(p.clarity))
        )
          return false
        if (
          diamondEarringGoldColorFilter.length &&
          (!p.goldColor || !diamondEarringGoldColorFilter.includes(p.goldColor))
        )
          return false
      }
      if (needle) {
        const haystack = [p.name, p.sku, p.style, p.subcategory, p.goldCategory, p.type, p.collection]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(needle)) return false
      }
      return true
    })
  }, [
    filterInventory,
    karats,
    activeGoldCategoryStyle,
    filterGoldLinks,
    filterGoldEarrings,
    hasChainVariantFilters,
    matchingVariants,
    earringStones,
    priceFilter,
    query,
    filterLabRings,
    designStyleFilter,
    settingTypeFilter,
    bandStyleFilter,
    diamondShapeFilter,
    caratFilter,
    diamondColorFilter,
    clarityFilter,
    goldColorFilter,
    filterLabEarrings,
    earringStyleFilter,
    earringDesignStyleFilter,
    earringSettingTypeFilter,
    earringDiamondShapeFilter,
    earringCaratFilter,
    earringDiamondColorFilter,
    earringClarityFilter,
    earringGoldColorFilter,
    filterDiamondEarrings,
    diamondEarringStyleFilter,
    diamondEarringDesignStyleFilter,
    diamondEarringSettingTypeFilter,
    diamondEarringShapeFilter,
    diamondEarringCaratFilter,
    diamondEarringColorFilter,
    diamondEarringClarityFilter,
    diamondEarringGoldColorFilter,
  ])

  // Any change to the active filter set invalidates the current page.
  useEffect(() => {
    if (!restoringCatalog.current) setPage(1)
  }, [
    filterCollections,
    filterTypes,
    collection,
    karats,
    types,
    subcategory,
    activeGoldCategoryStyle,
    chainConstructions,
    chainColors,
    earringStones,
    priceFilter,
    query,
    ringType,
    designStyleFilter,
    settingTypeFilter,
    bandStyleFilter,
    diamondShapeFilter,
    caratFilter,
    diamondColorFilter,
    clarityFilter,
    goldColorFilter,
    earringStyleFilter,
    earringDesignStyleFilter,
    earringSettingTypeFilter,
    earringDiamondShapeFilter,
    earringCaratFilter,
    earringDiamondColorFilter,
    earringClarityFilter,
    earringGoldColorFilter,
    diamondEarringStyleFilter,
    diamondEarringDesignStyleFilter,
    diamondEarringSettingTypeFilter,
    diamondEarringShapeFilter,
    diamondEarringCaratFilter,
    diamondEarringColorFilter,
    diamondEarringClarityFilter,
    diamondEarringGoldColorFilter,
  ])

  const selections = [
    catalogSelection(filterCollections, setFilterCollections),
    catalogSelection(filterTypes, setFilterTypes),
    catalogSelection(karats, setKarats),
    catalogSelection(goldCategoryStyle, setGoldCategoryStyle),
    catalogSelection(chainConstructions, setChainConstructions),
    catalogSelection(chainColors, setChainColors),
    catalogSelection(earringStones, setEarringStones),
    catalogSelection(query, setQuery),
    catalogSelection(page, setPage),
    catalogSelection(designStyleFilter, setDesignStyleFilter),
    catalogSelection(settingTypeFilter, setSettingTypeFilter),
    catalogSelection(bandStyleFilter, setBandStyleFilter),
    catalogSelection(diamondShapeFilter, setDiamondShapeFilter),
    catalogSelection(caratFilter, setCaratFilter),
    catalogSelection(diamondColorFilter, setDiamondColorFilter),
    catalogSelection(clarityFilter, setClarityFilter),
    catalogSelection(goldColorFilter, setGoldColorFilter),
    catalogSelection(earringStyleFilter, setEarringStyleFilter),
    catalogSelection(earringDesignStyleFilter, setEarringDesignStyleFilter),
    catalogSelection(earringSettingTypeFilter, setEarringSettingTypeFilter),
    catalogSelection(earringDiamondShapeFilter, setEarringDiamondShapeFilter),
    catalogSelection(earringCaratFilter, setEarringCaratFilter),
    catalogSelection(earringDiamondColorFilter, setEarringDiamondColorFilter),
    catalogSelection(earringClarityFilter, setEarringClarityFilter),
    catalogSelection(earringGoldColorFilter, setEarringGoldColorFilter),
    catalogSelection(diamondEarringStyleFilter, setDiamondEarringStyleFilter),
    catalogSelection(diamondEarringDesignStyleFilter, setDiamondEarringDesignStyleFilter),
    catalogSelection(diamondEarringSettingTypeFilter, setDiamondEarringSettingTypeFilter),
    catalogSelection(diamondEarringShapeFilter, setDiamondEarringShapeFilter),
    catalogSelection(diamondEarringCaratFilter, setDiamondEarringCaratFilter),
    catalogSelection(diamondEarringColorFilter, setDiamondEarringColorFilter),
    catalogSelection(diamondEarringClarityFilter, setDiamondEarringClarityFilter),
    catalogSelection(diamondEarringGoldColorFilter, setDiamondEarringGoldColorFilter),
    catalogSelection(priceSelection, setPriceSelection),
  ]
  const initialSelections = useRef(selections)

  useEffect(() => {
    const previous: CatalogReturn | undefined = window.history.state?.catalogReturn
    if (!previous || previous.values.length !== initialSelections.current.length) return

    restoringCatalog.current = true
    initialSelections.current.forEach(({ restore }, index) => restore(previous.values[index]))
    setReturnScroll(previous.scrollY)
  }, [])

  useEffect(() => {
    if (returnScroll === null) return
    restoringCatalog.current = false
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: returnScroll, behavior: 'instant' })
      setReturnScroll(null)
    })
    return () => cancelAnimationFrame(frame)
  }, [returnScroll])

  // Save selections on this history entry so Back can restore the exact list.
  function saveCatalogReturn() {
    const catalogReturn: CatalogReturn = {
      scrollY: window.scrollY,
      values: selections.map(({ value }) => value),
    }
    window.history.replaceState({ ...window.history.state, catalogReturn }, '')
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const toggle = <T,>(list: T[], value: T, set: (v: T[]) => void) => {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  const navigateCategory = (nextCollection: Collection | 'All', nextTypes: ProductType[], nextCategory = 'All') => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('collection')
    params.delete('type')
    params.delete('subcategory')
    if (nextCollection !== 'All') params.set('collection', nextCollection)
    nextTypes.forEach((type) => params.append('type', type))
    if (nextCategory !== 'All') params.set('subcategory', nextCategory)
    const queryString = params.toString()
    const nextIsDiamondChains = nextCollection === 'Diamond' && nextTypes.length === 1 && nextTypes[0] === 'Chains' && nextCategory === 'All'
    if (nextIsDiamondChains) {
      if (!diamondChains) router.push('/catalog/diamond-chains')
    } else if (diamondChains) {
      router.push(queryString ? `/catalog?${queryString}` : '/catalog')
    } else if (queryString !== searchParams.toString()) {
      if (nextCollection === 'Gold') shouldRevealHeading.current = true
      window.history.pushState(null, '', queryString ? `?${queryString}` : '/catalog')
    }
  }

  const changeSubcategory = (value: string) => {
    if (value === subcategory) return
    shouldRevealHeading.current = true
    navigateCategory(collection, types, value)
  }

  const collectionCrumb = collection !== 'All' && (
    <CatalogBreadcrumbItem label={collection} href={catalogScopeHref(collection)}
      current={!hasSelectedCategory && !activeType}
      onSelect={() => navigateCategory(collection, [])} />
  )
  const typeCrumb = activeType && (
    <CatalogBreadcrumbItem label={showroomChains ? 'All Chains' : showroomType?.label ?? activeType}
      href={catalogScopeHref(collection, activeType)}
      current={!hasSelectedCategory}
      onSelect={() => changeSubcategory('All')} />
  )

  const filterChips: { key: string; label: string; remove: () => void }[] = []
  function addChips<T extends string | number>(group: string, values: T[], set: (values: T[]) => void, format: (value: T) => string = String) {
    values.forEach((value) => filterChips.push({
      key: `${group}:${value}`,
      label: format(value),
      remove: () => set(values.filter((item) => item !== value)),
    }))
  }
  function addRangeChip(label: string, range: CatalogRange | null, unit: string, remove: () => void) {
    if (range) filterChips.push({ key: label, label: `${label} ${range[0]}–${range[1]} ${unit}`, remove })
  }
  addChips('Collection', filterCollections, setFilterCollections)
  addChips('Product type', filterTypes, setFilterTypes, (type) => type === 'Timepieces' ? 'Watches' : type)
  addChips('Karat', karats, setKarats)
  if (activeGoldCategoryStyle !== 'All') {
    filterChips.push({ key: 'Gold style', label: activeGoldCategoryStyle, remove: () => setGoldCategoryStyle('All') })
  }
  if (filterGoldLinks) {
    addChips('Construction', chainConstructions, setChainConstructions)
    addChips('Gold color', chainColors, setChainColors, (color) => `${color} Gold`)
  }
  if (filterGoldEarrings) addChips('Stone', earringStones, setEarringStones)
  addRangeChip('Price', priceFilter, 'USD', () => setPriceSelection(null))
  if (filterLabRings) {
    addChips('Design', designStyleFilter, setDesignStyleFilter)
    addChips('Setting', settingTypeFilter, setSettingTypeFilter)
    addChips('Band', bandStyleFilter, setBandStyleFilter)
    addChips('Shape', diamondShapeFilter, setDiamondShapeFilter)
    addRangeChip('Carat', caratFilter, 'ct', () => setCaratFilter(null))
    addChips('Diamond color', diamondColorFilter, setDiamondColorFilter)
    addChips('Clarity', clarityFilter, setClarityFilter)
    addChips('Gold color', goldColorFilter, setGoldColorFilter)
  }
  if (filterLabEarrings) {
    addChips('Earring style', earringStyleFilter, setEarringStyleFilter)
    addChips('Design', earringDesignStyleFilter, setEarringDesignStyleFilter)
    addChips('Setting', earringSettingTypeFilter, setEarringSettingTypeFilter)
    addChips('Shape', earringDiamondShapeFilter, setEarringDiamondShapeFilter)
    addRangeChip('Carat', earringCaratFilter, 'ctw', () => setEarringCaratFilter(null))
    addChips('Diamond color', earringDiamondColorFilter, setEarringDiamondColorFilter)
    addChips('Clarity', earringClarityFilter, setEarringClarityFilter)
    addChips('Gold color', earringGoldColorFilter, setEarringGoldColorFilter)
  }
  if (filterDiamondEarrings) {
    addChips('Earring style', diamondEarringStyleFilter, setDiamondEarringStyleFilter)
    addChips('Design', diamondEarringDesignStyleFilter, setDiamondEarringDesignStyleFilter)
    addChips('Setting', diamondEarringSettingTypeFilter, setDiamondEarringSettingTypeFilter)
    addChips('Shape', diamondEarringShapeFilter, setDiamondEarringShapeFilter)
    addRangeChip('Carat', diamondEarringCaratFilter, 'ctw', () => setDiamondEarringCaratFilter(null))
    addChips('Diamond color', diamondEarringColorFilter, setDiamondEarringColorFilter)
    addChips('Clarity', diamondEarringClarityFilter, setDiamondEarringClarityFilter)
    addChips('Gold color', diamondEarringGoldColorFilter, setDiamondEarringGoldColorFilter)
  }

  const reset = () => {
    setFilterCollections([])
    setFilterTypes([])
    setPage(1)
    setPriceSelection(null)
    setGoldCategoryStyle('All')
    setChainConstructions([])
    setChainColors([])
    setEarringStones([])
    setKarats([])
    setQuery('')
    setDesignStyleFilter([])
    setSettingTypeFilter([])
    setBandStyleFilter([])
    setDiamondShapeFilter([])
    setCaratFilter(null)
    setDiamondColorFilter([])
    setClarityFilter([])
    setGoldColorFilter([])
    setEarringStyleFilter([])
    setEarringDesignStyleFilter([])
    setEarringSettingTypeFilter([])
    setEarringDiamondShapeFilter([])
    setEarringCaratFilter(null)
    setEarringDiamondColorFilter([])
    setEarringClarityFilter([])
    setEarringGoldColorFilter([])
    setDiamondEarringStyleFilter([])
    setDiamondEarringDesignStyleFilter([])
    setDiamondEarringSettingTypeFilter([])
    setDiamondEarringShapeFilter([])
    setDiamondEarringCaratFilter(null)
    setDiamondEarringColorFilter([])
    setDiamondEarringClarityFilter([])
    setDiamondEarringGoldColorFilter([])
  }


  const priceRangeControl = priceOptions.length > 0 && (
    <FilterGroup title="Price">
      <CatalogRangeFilter key={priceScope} options={priceOptions} value={priceFilter} unit="USD"
        onChange={(range) => setPriceSelection(range ? { scope: priceScope, range } : null)} />
    </FilterGroup>
  )

  const Filters = (
    <>
      {collection === 'All' && (collectionFacets.length > 1 || filterCollections.length > 0) && (
        <FilterGroup title="Collection">
          {collectionFacets.map(({ value, count }) => (
            <button key={value} type="button" aria-pressed={filterCollections.includes(value)}
              onClick={() => toggle(filterCollections, value, setFilterCollections)} className={optionClass(filterCollections.includes(value))}>
              <span>{value}</span>
              <span className="ml-auto text-xs tabular-nums text-muted-foreground">{count}</span>
              <Check active={filterCollections.includes(value)} />
            </button>
          ))}
        </FilterGroup>
      )}
      {!activeType && (typeFacets.length > 1 || filterTypes.length > 0) && (
        <FilterGroup title="Product Type">
          {typeFacets.map(({ value, count }) => (
            <button key={value} type="button" aria-pressed={filterTypes.includes(value)}
              onClick={() => toggle(filterTypes, value, setFilterTypes)} className={optionClass(filterTypes.includes(value))}>
              <span>{value === 'Timepieces' ? 'Watches' : value}</span>
              <span className="ml-auto text-xs tabular-nums text-muted-foreground">{count}</span>
              <Check active={filterTypes.includes(value)} />
            </button>
          ))}
        </FilterGroup>
      )}
      {(karatOptions.length > 1 || (!filterGoldLinks && (karats.length > 0 || (karatOptions.length > 0 && filterInventory.every((product) => product.collection === 'Gold'))))) && (
        <GoldFilterGroup title="Karat" options={karatOptions} selected={karats}
          onToggle={(value) => toggle(karats, value, setKarats)} />
      )}
      {constructionOptions.length > 1 && (
        <GoldFilterGroup title="Construction" options={constructionOptions} selected={chainConstructions}
          onToggle={(value) => toggle(chainConstructions, value, setChainConstructions)} />
      )}
      {colorOptions.length > 1 && (
        <GoldFilterGroup swatches title="Gold Color" options={colorOptions} selected={chainColors}
          format={(color) => (
            <span className="flex flex-col items-center gap-2">
              <MetalColorDot {...catalogMetalSwatch(color)}
                className="size-7 shrink-0" />
              {color}
            </span>
          )}
          onToggle={(value) => toggle(chainColors, value, setChainColors)} />
      )}
      {stoneOptions.length > 0 && (
        <GoldFilterGroup title="Stone" options={stoneOptions} selected={earringStones}
          onToggle={(value) => toggle(earringStones, value, setEarringStones)} fullWidth />
      )}
    </>
  )

  const LabDiamondRingFilters = (
    <div className="space-y-10">
      {ringType === 'Engagement' && (
        <FilterGroup title="Design Style">
          <VisualOptionGrid
            options={designStyles}
            selected={designStyleFilter}
            onToggle={(s) => toggle(designStyleFilter, s, setDesignStyleFilter)}
            renderIcon={(s) => <RingDesignPhoto style={s} />}
            photoTiles
          />
        </FilterGroup>
      )}

      {/* Independent from Design Style — a ring can be e.g. Solitaire + Bezel,
          so this is a separate attribute rather than folded into the values above. */}
      {ringType === 'Engagement' && (
        <FilterGroup title="Setting Type">
          <VisualOptionGrid
            options={settingTypes}
            selected={settingTypeFilter}
            onToggle={(s) => toggle(settingTypeFilter, s, setSettingTypeFilter)}
            renderIcon={(s) => <RingSettingPhoto setting={s} />}
            photoTiles
          />
        </FilterGroup>
      )}

      {ringType === 'Wedding Band' && (
        <FilterGroup title="Band Style">
          <VisualOptionGrid
            options={bandStyles}
            selected={bandStyleFilter}
            onToggle={(s) => toggle(bandStyleFilter, s, setBandStyleFilter)}
            renderIcon={(s) => <BandStylePhoto src={products.find((product) =>
              product.collection === 'Lab Diamond' && product.ringType === 'Wedding Band' && product.bandStyle === s)?.image} />}
            photoTiles
          />
        </FilterGroup>
      )}

      <FilterGroup title="Diamond Shape">
        <VisualOptionGrid
          options={diamondShapes}
          selected={diamondShapeFilter}
          onToggle={(s) => toggle(diamondShapeFilter, s, setDiamondShapeFilter)}
          renderIcon={(s) => <DiamondShapePhoto shape={s} />}
          photoTiles
        />
      </FilterGroup>

      {caratOptions.length > 0 && (
        <FilterGroup title="Carat Weight">
          <CatalogRangeFilter options={caratOptions} value={caratFilter} onChange={setCaratFilter} unit="ct" />
        </FilterGroup>
      )}

      {diamondColorOptions.length > 0 && (
        <FilterGroup title="Diamond Color">
          {diamondColorOptions.map((c) => (
            <button
              key={c}
              onClick={() => toggle(diamondColorFilter, c, setDiamondColorFilter)}
              className={optionClass(diamondColorFilter.includes(c))}
            >
              <span>{c}</span>
              <Check active={diamondColorFilter.includes(c)} />
            </button>
          ))}
        </FilterGroup>
      )}

      {clarityOptions.length > 0 && (
        <FilterGroup title="Clarity">
          {clarityOptions.map((c) => (
            <button
              key={c}
              onClick={() => toggle(clarityFilter, c, setClarityFilter)}
              className={optionClass(clarityFilter.includes(c))}
            >
              <span>{c}</span>
              <Check active={clarityFilter.includes(c)} />
            </button>
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Gold Color">
        {labDiamondGoldColors.map((g) => (
          <button
            key={g}
            onClick={() => toggle(goldColorFilter, g, setGoldColorFilter)}
            className={optionClass(goldColorFilter.includes(g))}
          >
            <span className="flex items-center gap-2"><MetalColorDot color={g} />{g} Gold</span>
            <Check active={goldColorFilter.includes(g)} />
          </button>
        ))}
      </FilterGroup>

    </div>
  )

  // Lab Diamond Earring attribute filters — same slide-over mechanism as the
  // ring filters above (they're mutually exclusive scopes, so the one panel
  // just swaps its contents), never mixed into the general sidebar.
  const LabDiamondEarringFilters = (
    <div className="space-y-10">
      <FilterGroup title="Earring Style">
        <VisualOptionGrid
          options={earringStyles}
          selected={earringStyleFilter}
          onToggle={(s) => toggle(earringStyleFilter, s, setEarringStyleFilter)}
          renderIcon={(s) => <EarringStyleIcon style={s} className="size-8" />}
        />
      </FilterGroup>

      {/* Independent from Earring Style — a Stud can be Halo, a Huggie can
          be Pavé, etc. — so this is never filtered as part of the values above. */}
      <FilterGroup title="Design Style">
        <VisualOptionGrid
          options={earringDesignStyles}
          selected={earringDesignStyleFilter}
          onToggle={(s) => toggle(earringDesignStyleFilter, s, setEarringDesignStyleFilter)}
          renderIcon={(s) => <DesignStyleIcon style={s} className="size-8" />}
        />
      </FilterGroup>

      {/* Also independent — how the diamond is secured, not what it looks like. */}
      <FilterGroup title="Setting Type">
        {settingTypes.map((s) => (
          <button
            key={s}
            onClick={() => toggle(earringSettingTypeFilter, s, setEarringSettingTypeFilter)}
            className={optionClass(earringSettingTypeFilter.includes(s))}
          >
            <span>{s}</span>
            <Check active={earringSettingTypeFilter.includes(s)} />
          </button>
        ))}
      </FilterGroup>

      <FilterGroup title="Diamond Shape">
        <VisualOptionGrid
          options={earringDiamondShapes}
          selected={earringDiamondShapeFilter}
          onToggle={(s) => toggle(earringDiamondShapeFilter, s, setEarringDiamondShapeFilter)}
          renderIcon={(s) => <DiamondShapeIcon shape={s} className="size-8" />}
        />
      </FilterGroup>

      {earringCaratOptions.length > 0 && (
        <FilterGroup title="Total Carat Weight">
          <CatalogRangeFilter options={earringCaratOptions} value={earringCaratFilter} onChange={setEarringCaratFilter} unit="ctw" />
        </FilterGroup>
      )}

      {earringDiamondColorOptions.length > 0 && (
        <FilterGroup title="Diamond Color">
          {earringDiamondColorOptions.map((c) => (
            <button
              key={c}
              onClick={() => toggle(earringDiamondColorFilter, c, setEarringDiamondColorFilter)}
              className={optionClass(earringDiamondColorFilter.includes(c))}
            >
              <span>{c}</span>
              <Check active={earringDiamondColorFilter.includes(c)} />
            </button>
          ))}
        </FilterGroup>
      )}

      {earringClarityOptions.length > 0 && (
        <FilterGroup title="Clarity">
          {earringClarityOptions.map((c) => (
            <button
              key={c}
              onClick={() => toggle(earringClarityFilter, c, setEarringClarityFilter)}
              className={optionClass(earringClarityFilter.includes(c))}
            >
              <span>{c}</span>
              <Check active={earringClarityFilter.includes(c)} />
            </button>
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Gold Color">
        {labDiamondGoldColors.map((g) => (
          <button
            key={g}
            onClick={() => toggle(earringGoldColorFilter, g, setEarringGoldColorFilter)}
            className={optionClass(earringGoldColorFilter.includes(g))}
          >
            <span className="flex items-center gap-2"><MetalColorDot color={g} />{g} Gold</span>
            <Check active={earringGoldColorFilter.includes(g)} />
          </button>
        ))}
      </FilterGroup>

    </div>
  )

  // Natural Diamond Earring attribute filters — same shape as
  // LabDiamondEarringFilters above (reusing the same Earring Style/Design
  // Style/Setting Type/Diamond Shape types, arrays, and icon components),
  // but with the full Yellow/Rose/White gold range via `diamondGoldColors`
  // instead of the Lab Diamond-only Yellow/White restriction, and no Karat
  // group here since that's handled by the general Gold Purity filter
  // (natural Diamond pieces vary between 10K and 14K, unlike Lab Diamond).
  const DiamondEarringFilters = (
    <div className="space-y-10">
      <FilterGroup title="Earring Style">
        <VisualOptionGrid
          options={earringStyles}
          selected={diamondEarringStyleFilter}
          onToggle={(s) => toggle(diamondEarringStyleFilter, s, setDiamondEarringStyleFilter)}
          renderIcon={(s) => <EarringStyleIcon style={s} className="size-8" />}
        />
      </FilterGroup>

      <FilterGroup title="Design Style">
        <VisualOptionGrid
          options={earringDesignStyles}
          selected={diamondEarringDesignStyleFilter}
          onToggle={(s) =>
            toggle(diamondEarringDesignStyleFilter, s, setDiamondEarringDesignStyleFilter)
          }
          renderIcon={(s) => <DesignStyleIcon style={s} className="size-8" />}
        />
      </FilterGroup>

      <FilterGroup title="Setting Type">
        {settingTypes.map((s) => (
          <button
            key={s}
            onClick={() =>
              toggle(diamondEarringSettingTypeFilter, s, setDiamondEarringSettingTypeFilter)
            }
            className={optionClass(diamondEarringSettingTypeFilter.includes(s))}
          >
            <span>{s}</span>
            <Check active={diamondEarringSettingTypeFilter.includes(s)} />
          </button>
        ))}
      </FilterGroup>

      <FilterGroup title="Diamond Shape">
        <VisualOptionGrid
          options={earringDiamondShapes}
          selected={diamondEarringShapeFilter}
          onToggle={(s) => toggle(diamondEarringShapeFilter, s, setDiamondEarringShapeFilter)}
          renderIcon={(s) => <DiamondShapeIcon shape={s} className="size-8" />}
        />
      </FilterGroup>

      {diamondEarringCaratOptions.length > 0 && (
        <FilterGroup title="Total Carat Weight">
          <CatalogRangeFilter options={diamondEarringCaratOptions} value={diamondEarringCaratFilter} onChange={setDiamondEarringCaratFilter} unit="ctw" />
        </FilterGroup>
      )}

      {diamondEarringColorOptions.length > 0 && (
        <FilterGroup title="Diamond Color">
          {diamondEarringColorOptions.map((c) => (
            <button
              key={c}
              onClick={() => toggle(diamondEarringColorFilter, c, setDiamondEarringColorFilter)}
              className={optionClass(diamondEarringColorFilter.includes(c))}
            >
              <span>{c}</span>
              <Check active={diamondEarringColorFilter.includes(c)} />
            </button>
          ))}
        </FilterGroup>
      )}

      {diamondEarringClarityOptions.length > 0 && (
        <FilterGroup title="Clarity">
          {diamondEarringClarityOptions.map((c) => (
            <button
              key={c}
              onClick={() =>
                toggle(diamondEarringClarityFilter, c, setDiamondEarringClarityFilter)
              }
              className={optionClass(diamondEarringClarityFilter.includes(c))}
            >
              <span>{c}</span>
              <Check active={diamondEarringClarityFilter.includes(c)} />
            </button>
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Gold Color">
        {diamondGoldColors.map((g) => (
          <button
            key={g}
            onClick={() => toggle(diamondEarringGoldColorFilter, g, setDiamondEarringGoldColorFilter)}
            className={optionClass(diamondEarringGoldColorFilter.includes(g))}
          >
            <span className="flex items-center gap-2"><MetalColorDot color={g} />{g} Gold</span>
            <Check active={diamondEarringGoldColorFilter.includes(g)} />
          </button>
        ))}
      </FilterGroup>

    </div>
  )

  return (
    <div className="catalog-controls w-full px-6 pt-4 pb-12 lg:px-10 lg:pt-5">
      <div className="scroll-mt-24 border-b border-border/70 pb-3">
        <nav aria-label="Catalog breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
          <CatalogBreadcrumbItem root label="Full Showroom" href="/catalog" current={collection === 'All' && !activeType}
            onSelect={() => navigateCategory('All', [])} />
          {collectionCrumb}
          {typeCrumb}
          {hasSelectedCategory && <CatalogBreadcrumbItem label={subcategory} current />}
        </nav>
        <div className={`relative flex flex-col items-center text-center ${hasSelectedCategory ? 'mt-0' : 'mt-2'}`}>
          <div className="w-full px-1 pt-1 xl:px-60">
            <p className={`mb-2 text-xs tracking-luxe uppercase ${collection === 'All' ? 'text-gold-foreground' : collectionHeadingStyle[collection].accent}`}>
              {collection === 'All' ? 'Wholesale Catalog' : collectionHeadingStyle[collection].eyebrow}
            </p>
            <h1 ref={headingRef} tabIndex={-1} className={`font-serif text-foreground outline-none ${hasSelectedCategory ? 'text-3xl lg:text-4xl' : 'text-4xl lg:text-5xl'}`}>
              {heading}
            </h1>
            {isGold && (
              <p className="mt-2 text-sm text-muted-foreground">
                {showGoldCategories ? 'Explore fine gold by jewelry type.' : subcategory === "Men's" ? 'Distinctive designs. Timeless craftsmanship.' : isGoldLinks ? `Explore gold ${activeType?.toLowerCase()} by style and construction.` : 'Explore the collection by style.'}
              </p>
            )}
          </div>
        </div>

        {collection === 'All' && types.length === 0 && (
          <CatalogCategoryCarousel label="Showroom jewelry types" options={showroomCategoryPhotos.map((photo) => ({
            name: photo.type === 'Timepieces' ? 'Watches' : photo.type,
            image: photo.image,
            onSelect: () => {
              const available = stockedProductTypes.find(({ type }) => type === photo.type)?.availableCollections ?? []
              const destination = photo.type !== 'Chains' && available.length === 1 ? available[0].name : 'All'
              shouldRevealHeading.current = true
              navigateCategory(destination, [photo.type])
            },
          }))} />
        )}
        {showroomType && showroomCollectionChoices.length > 1 && (
          <CatalogCategoryCarousel key={showroomType.type} label="Collections for selected jewelry type" size="category" options={[
            ...(showroomChains ? [] : [{ name: 'All collections', selected: true, onSelect: () => changeSubcategory('All') }]),
            ...showroomCollectionChoices.map(({ name, image, count }) => ({
              name,
              detail: showroomChains ? `${count} ${count === 1 ? 'piece' : 'pieces'}` : undefined,
              image: showroomChains && name === 'Gold' ? goldCategoryImages.Chains ?? image : image,
              selected: false,
              onSelect: () => {
                shouldRevealHeading.current = true
                navigateCategory(name, [showroomType.type])
              },
            })),
          ]} />
        )}
        {(!hasSelectedCategory || isGoldLinks) && photoCategories.length > 0 && (
          <CatalogCategoryCarousel key={[collection, activeType].join('-')} label="Catalog subcategories" size={isGoldLinks ? 'link-card' : 'category'} options={[
            { name: isGoldLinks ? 'All Styles' : 'All styles', image: isGoldChains ? goldCategoryImages.Chains : isGoldLinks ? goldCategoryImages.Bracelets : undefined, selected: !hasSelectedCategory, onSelect: () => changeSubcategory('All') },
            ...photoCategories.map(({ name, image }) => ({
              name,
              image,
              selected: subcategory === name,
              onSelect: () => changeSubcategory(name),
            })),
          ]} />
        )}
        {collectionTypePhotos.length > 1 && (
          <CatalogCategoryCarousel key={collection} label="Collection jewelry types" options={[
            { name: 'All styles', selected: types.length === 0, onSelect: () => navigateCategory(collection, []) },
            ...collectionTypePhotos.map(({ type, image }) => ({
              name: collection === 'Diamond' && type === 'Chains' ? 'Diamond Chains' : type,
              image,
              selected: activeType === type,
              onSelect: () => navigateCategory(collection, [type]),
            })),
          ]} />
        )}
        {goldCategoryStyles.length > 0 && (
          <VisualStyleNav label={categoryStyleLabel} options={goldCategoryStyles}
            imageFor={(style) => products.find((product) => product.collection === collection && product.type === activeType &&
              (product.goldCategory ?? product.subcategory) === subcategory && product.style === style)?.image}
            selected={activeGoldCategoryStyle === 'All' ? [] : [activeGoldCategoryStyle]}
            onClear={() => setGoldCategoryStyle('All')} onSelect={setGoldCategoryStyle} />
        )}
        {isLabDiamondRings && ringType === 'Wedding Band' && (
          <VisualStyleNav label="Band style" options={bandStyles}
            imageFor={(style) => products.find((product) => product.collection === collection && product.ringType === ringType && product.bandStyle === style)?.image} selected={bandStyleFilter}
            onClear={() => setBandStyleFilter([])}
            onSelect={(style) => toggle(bandStyleFilter, style, setBandStyleFilter)} />
        )}

        {showGoldCategories && (
          <CatalogCategoryCarousel key="gold" label="Gold jewelry categories" options={goldProductTypes.map((type) => ({
            name: type,
            image: goldCategoryImages[type],
            onSelect: () => {
              navigateCategory('Gold', [type])
            },
          }))} />
         )}
        {showRingCategories && subcategoryOptions && (
          <CatalogCategoryCarousel key="rings" label="Gold ring categories" size="category" options={subcategoryOptions.map((option) => {
            const product = products.find((item) =>
              item.collection === 'Gold' && item.type === 'Rings' &&
              (item.goldCategory ?? item.subcategory) === option,
            )
            return {
              name: option === "Men's" || option === "Women's" ? `${option} Rings` : option,
              image: product?.image ?? (option === 'Fancy' ? '/images/products/gold-cz-engagement-pear-halo-three-quarter-gallery.webp' : undefined),
              onSelect: () => changeSubcategory(option),
            }
          })} />
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {showFilterDrawer && (
            <div className="flex items-center gap-3">
                <button type="button" onClick={() => setDrawerOpen(true)}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm hover:border-gold-foreground hover:bg-gold/10">
                  <SlidersHorizontal aria-hidden="true" className="size-4" />
                  Filters{filterChips.length > 0 ? ` (${filterChips.length})` : ''}
                </button>
            </div>
          )}
          {showGoldCategories && (
            <select aria-label="Karat" value={karats.length === 1 ? karats[0] : ''} onChange={(event) => {
              const selected = allKarats.find((karat) => karat === event.target.value)
              setKarats(selected ? [selected] : [])
            }} className="min-h-11 cursor-pointer rounded-md border border-border bg-background px-2 text-sm text-foreground">
              <option value="">All karats</option>
              {allKarats.map((karat) => <option key={karat} value={karat}>{karat}</option>)}
            </select>
          )}
          <p aria-live="polite" className="ml-auto text-sm text-muted-foreground">
            {filtered.length} {isGoldLinks ? (filtered.length === 1 ? 'design' : 'designs') : (filtered.length === 1 ? 'piece' : 'pieces')}
          </p>
          <div className="relative min-w-0 basis-full sm:w-56 sm:basis-auto">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              aria-label="Search catalog"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search catalog"
              className="w-full border border-border bg-card py-3 pr-10 pl-11 text-sm text-foreground outline-none focus:border-foreground [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {showFilterDrawer && filterChips.length > 0 && <div className="pt-3"><ActiveCatalogFilters chips={filterChips} /></div>}
      <div id="catalog-results" className="min-w-0 scroll-mt-24 pt-3">
        {filtered.length === 0 ? (
          <div className="border border-dashed border-border py-24 text-center">
            <p className="font-serif text-2xl text-foreground">Nothing matches</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {collection === 'Diamond' && activeType === 'Chains'
                ? 'No Diamond Chains are currently listed.'
                : 'Try adjusting or clearing your filters.'}
            </p>
            <button
              onClick={reset}
              className="mt-6 text-xs tracking-[0.16em] text-gold-foreground uppercase underline-offset-4 hover:underline"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pageItems.map((product) => {
                const configurations = matchingVariants.get(product.slug) ?? []
                const variant = hasChainVariantFilters ? configurations.find((configuration) => configuration.variant)?.variant : undefined
                const offeredColors = (linkConfigurations.get(product.slug) ?? []).flatMap(({ color }) => color ? [color] : [])
                const selectedColors = configurations.flatMap(({ color }) => color ? [color] : [])
                return (
                  <ProductCard key={product.slug} product={product} fromCatalogCategory={collection !== 'All' && activeType !== null}
                    onNavigate={saveCatalogReturn} variantReference={variant && chainVariantReference(variant)}
                    supportedColors={filterGoldLinks ? [...new Set(offeredColors)] : undefined}
                    activeKarats={karats}
                    matchingColors={chainColors.length ? [...new Set(selectedColors)] : undefined} />
                )
              })}
            </div>
            <Pager page={currentPage} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </div>
      {showFilterDrawer && drawerOpen && (
        <div className="fixed inset-0 z-[60]">
          <div
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div role="dialog" aria-modal="true" aria-label="Catalog filters" onKeyDown={(event) => { if (event.key === 'Escape') setDrawerOpen(false) }} className="absolute inset-y-0 right-0 flex w-[90%] max-w-sm flex-col bg-background">
            <div className="flex items-center justify-between border-b border-border/70 px-6 py-5">
              <span className="text-xs tracking-luxe text-foreground uppercase">
                Filters
              </span>
              <button type="button" autoFocus aria-label="Close filters" onClick={() => setDrawerOpen(false)}>
                <X className="size-5 text-foreground" />
              </button>
            </div>
            <div className={`min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5 ${filterGoldLinks ? 'overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : ''}`}>
              {filterChips.length > 0 && <ActiveCatalogFilters chips={filterChips} />}
              {Filters}
              {priceRangeControl}
              {filterLabRings && LabDiamondRingFilters}
              {filterLabEarrings && LabDiamondEarringFilters}
              {filterDiamondEarrings && DiamondEarringFilters}
            </div>
            <div className="shrink-0 space-y-3 border-t border-border/70 bg-background px-6 py-4">
              {isGoldLinks && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Filters reflect catalog specifications. Current stock may vary.
                </p>
              )}
              <div className="flex items-center gap-4">
                <button type="button" onClick={reset} disabled={filterChips.length === 0 && !query.trim()}
                  className="min-h-11 shrink-0 text-sm underline underline-offset-4 disabled:opacity-40">Reset All</button>
                <button type="button" onClick={() => setDrawerOpen(false)}
                  className="min-h-11 flex-1 bg-foreground px-3 text-xs tracking-luxe text-primary-foreground uppercase">
                  Show Results <span aria-live="polite">({filtered.length})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

function ActiveCatalogFilters({ chips }: { chips: { key: string; label: string; remove: () => void }[] }) {
  return (
    <ul aria-label="Active filters" className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button type="button" aria-label={`Remove ${chip.label} filter`} onClick={chip.remove}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-secondary px-3 text-sm hover:border-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
            {chip.label}<X aria-hidden="true" className="size-3" />
          </button>
        </li>
      ))}
    </ul>
  )
}

function GoldFilterGroup<T extends string | number>({
  title, options, selected, onToggle, format = String, fullWidth = false, swatches = false,
}: {
  title: string
  options: T[]
  selected: T[]
  onToggle: (value: T) => void
  format?: (value: T) => React.ReactNode
  fullWidth?: boolean
  swatches?: boolean
}) {
  return (
    <details open className="group border-b border-border/70 pb-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-2 text-sm font-medium text-foreground transition-colors hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-foreground [&::-webkit-details-marker]:hidden">
        <span>{title}{selected.length > 0 && <span className="ml-2 text-xs text-gold-foreground">({selected.length})</span>}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className={`grid gap-2 pt-1 ${swatches ? 'grid-cols-4' : fullWidth ? 'grid-cols-1' : options.length > 4 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {options.map((value) => (
          <button key={value} type="button" aria-pressed={selected.includes(value)} onClick={() => onToggle(value)}
            className={swatches
              ? 'min-h-10 rounded-md border border-transparent px-1 py-2 text-xs transition-colors hover:bg-gold/15 aria-pressed:border-gold-foreground aria-pressed:bg-gold/20'
              : 'min-h-10 border border-foreground/25 bg-card px-2 py-2 text-sm text-foreground transition-colors hover:border-gold-foreground hover:bg-gold/15 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-primary-foreground'}>
            {format(value)}
          </button>
        ))}
      </div>
    </details>
  )
}

function FilterGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div>
      <h3 className="mb-4 text-xs tracking-luxe text-muted-foreground uppercase">
        {title}
      </h3>
      <div className="flex flex-col">{children}</div>
    </div>
  )
}

function Pager({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  if (totalPages <= 1) return null
  const pageButton = 'inline-flex min-h-9 min-w-9 items-center justify-center border px-3 text-xs tracking-[0.14em] transition-colors'
  const inactivePage = 'border-foreground/25 bg-card text-foreground hover:border-gold-foreground hover:bg-gold/15'

  return (
    <div className="mt-16 flex flex-wrap items-center justify-center gap-3 border-t border-border/70 pt-10 sm:gap-6">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${pageButton} ${inactivePage} uppercase disabled:pointer-events-none disabled:opacity-30`}
      >
        Prev
      </button>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}
            className={[
              pageButton,
              p === page
                ? 'border-foreground bg-foreground text-primary-foreground'
                : inactivePage,
            ].join(' ')}
          >
            {p}
          </button>
        ))}
      </div>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${pageButton} ${inactivePage} uppercase disabled:pointer-events-none disabled:opacity-30`}
      >
        Next
      </button>
    </div>
  )
}

function CatalogCategoryCarousel({ label, options, size = 'collection' }: {
  label: string
  size?: 'collection' | 'category' | 'style' | 'link-card'
  options: { name: string; image?: string; detail?: string; selected?: boolean; onSelect: () => void }[]
}) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [overflows, setOverflows] = useState(false)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return

    const measure = () => setOverflows(track.scrollWidth > track.clientWidth + 1)
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    measure()
    return () => observer.disconnect()
  }, [size, options.length])

  function scrollCategories(direction: -1 | 1) {
    const track = trackRef.current
    const first = track?.children[0] as HTMLElement | undefined
    const second = track?.children[1] as HTMLElement | undefined
    if (!track || !first || !second) return

    const step = second.offsetLeft - first.offsetLeft
    const end = track.scrollWidth - track.clientWidth
    const atEnd = direction > 0 ? track.scrollLeft >= end - 1 : track.scrollLeft <= 1
    track.scrollTo({
      left: atEnd ? (direction > 0 ? 0 : end) : track.scrollLeft + step * direction,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  const arrowClass = 'grid size-11 cursor-pointer place-items-center rounded-full border border-[#a8885c]/65 bg-secondary text-[#6d5435] transition-colors hover:border-[#6d5435] hover:bg-[#6d5435] hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5435]'

  return (
    <nav aria-label={label} className={`mx-auto max-w-[80rem] ${size === 'collection' ? 'py-3' : 'mt-3'}`}>
      <ul ref={trackRef} className={`relative flex snap-x snap-mandatory justify-center-safe overflow-x-auto px-2 py-2 [scrollbar-width:none] ${size === 'collection' ? 'gap-4 sm:gap-6' : 'gap-3 sm:gap-4'}`}>
        {options.map(({ name, image, detail, selected, onSelect }) => {
          if (size === 'link-card' && image) {
            const Icon = name === 'Assorted' ? Layers : name === 'Fancy' ? Sparkles : LayoutGrid
            return (
              <li key={name} className="w-28 shrink-0 snap-start sm:w-36">
                <button type="button" aria-pressed={selected} onClick={onSelect}
                  className="group w-full cursor-pointer rounded-xl border border-border/60 bg-secondary/70 p-0.5 text-center transition-colors hover:border-gold aria-pressed:border-[#a8885c] aria-pressed:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2">
                  <span className="relative block aspect-[3/2] overflow-hidden rounded-[9px] bg-accent">
                    <Image src={image} alt="" fill sizes="(min-width: 640px) 140px, 108px"
                      className="catalog-photo object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
                  </span>
                  <span className="flex min-h-8 items-center justify-center gap-1.5 font-serif text-base leading-tight">
                    <Icon aria-hidden="true" className="size-3.5 text-[#987749]" />
                    <span className="underline-offset-4 group-aria-pressed:underline group-aria-pressed:decoration-[#987749]">{name}</span>
                  </span>
                </button>
              </li>
            )
          }
          const scale = showroomCategoryPhotos.find((photo) => photo.image === image)?.scale
            ?? (image === goldCategoryImages.Rings ? 1.32 : image === goldCategoryImages.Pendants ? 1.22 : undefined)
          return (
            <li key={name} className={`shrink-0 snap-start ${size === 'collection' ? 'w-32 sm:w-40' : size === 'category' ? 'w-24 sm:w-28' : 'w-20 sm:w-24'}`}>
              <button type="button" aria-pressed={selected} onClick={onSelect}
                className="group flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl px-1 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2">
                <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-full bg-accent ring-1 ring-border transition-shadow group-hover:ring-gold group-aria-pressed:ring-[#987749]">
                  {image ? (
                    <Image src={image} alt="" fill sizes={size === 'collection' ? '(min-width: 640px) 152px, 120px' : size === 'category' ? '(min-width: 640px) 104px, 88px' : '(min-width: 640px) 88px, 72px'}
                      className="catalog-photo object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.04]"
                      style={scale ? { transform: `scale(${scale})` } : undefined} />
                  ) : (
                    <LayoutGrid aria-hidden="true" className="size-5 text-gold-foreground" />
                  )}
                </span>
                <span className={`min-h-9 border-b border-transparent px-1 py-1 transition-colors group-hover:border-[#987749] group-aria-pressed:border-[#987749] ${size === 'collection' ? 'font-serif text-xl sm:text-2xl' : size === 'category' ? 'font-serif text-lg sm:text-xl' : 'text-xs'}`}>{name}</span>
                {detail && <span className="-mt-2 text-xs text-muted-foreground">{detail}</span>}
              </button>
            </li>
          )
        })}
      </ul>
      {overflows && (
        <div className="flex justify-center gap-2 pb-2">
          <button type="button" aria-label="Previous categories" onClick={() => scrollCategories(-1)} className={arrowClass}>
            <ArrowLeft aria-hidden="true" strokeWidth={1.35} className="size-5" />
          </button>
          <button type="button" aria-label="Next categories" onClick={() => scrollCategories(1)} className={arrowClass}>
            <ArrowRight aria-hidden="true" strokeWidth={1.35} className="size-5" />
          </button>
        </div>
      )}
    </nav>
  )
}

function VisualStyleNav<T extends string>({ label, options, selected, imageFor, onClear, onSelect }: {
  label: string
  options: T[]
  selected: T[]
  imageFor: (option: T) => string | undefined
  onClear: () => void
  onSelect: (option: T) => void
}) {
  return (
    <CatalogCategoryCarousel label={label} size="style" options={[
      { name: 'All styles', selected: selected.length === 0, onSelect: onClear },
      ...options.map((option) => ({
        name: option,
        image: imageFor(option),
        selected: selected.includes(option),
        onSelect: () => onSelect(option),
      })),
    ]} />
  )
}

function optionClass(active: boolean) {
  return [
    'flex min-h-10 items-center justify-between gap-2 px-2 py-2.5 text-left text-sm transition-colors',
    active ? 'bg-gold/15 text-foreground' : 'text-foreground/75 hover:bg-gold/10 hover:text-foreground',
  ].join(' ')
}

function Check({ active }: { active: boolean }) {
  return (
    <span
      className={[
        'flex size-4 items-center justify-center border transition-colors',
        active ? 'border-gold-foreground bg-gold' : 'border-foreground/30 bg-card',
      ].join(' ')}
    >
      {active && <span className="size-1.5 bg-gold-foreground" />}
    </span>
  )
}
