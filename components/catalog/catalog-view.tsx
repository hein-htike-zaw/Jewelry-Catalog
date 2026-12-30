'use client'

import Image from 'next/image'
import { CatalogBreadcrumbItem } from './catalog-breadcrumb-item'
import { catalogScopeHref, catalogSubcategories, productCategory } from '@/lib/catalog-navigation'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, Layers, LayoutGrid, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import {
  products,
  collections,
  productTypes,
  settingTypes,
  diamondShapes,
  type Collection,

  type Karat,
  type ProductType,
  type Product,
  type ProductVariant,
  type SettingType,
  type DiamondShape,

  type EarringStyle,
  type EarringDesignStyle,
  type EarringDiamondShape,
} from '@/lib/products'
import { ProductCard } from '@/components/product-card'
import { catalogMetalSwatch, chainVariantReference, type ChainFilterColor } from '@/lib/product-variants'
import { publishedLinkConfigurations, usesGoldLinkTemplate } from '@/lib/gold-link-catalog'
import { goldRingColors, goldRingMaterialCategory, ringStyleTags } from '@/lib/gold-ring-catalog'
import { MetalColorDot } from '@/components/product/metal-swatch'
import { CatalogRangeFilter, matchesCatalogRange, type CatalogRange } from '@/components/catalog/catalog-range-filter'
import { compatibleCatalogSelections, matchesCatalogAttributes, type CatalogAttributes, type CatalogSelections } from '@/lib/catalog-filtering'
import { catalogPrice } from '@/lib/catalog-price'
import { VisualOptionGrid } from '@/components/catalog/visual-option-grid'
import { DesignStyleIcon } from '@/components/catalog/design-style-icons'
import { DiamondShapePhoto, RingSettingPhoto } from '@/components/catalog/filter-photo'
import { DiamondShapeIcon } from '@/components/catalog/diamond-shape-icons'
import { EarringStyleIcon } from '@/components/catalog/earring-style-icons'

const allKarats: Karat[] = ['10K', '14K']
const goldStylesByCategory: Record<string, string[]> = {
  "Men's": ['Nugget', 'Cuban Link', 'Lion Head', 'Indian Head', 'Signet'],
  Fancy: ['Gemstone', 'Infinity', 'Heart'],
  Engagement: ['Solitaire', 'Halo', 'Three Stone', 'Accents', 'Split Shank'],
  'Trio Sets': ['Solitaire', 'Pavé', 'Bezel', 'Halo', 'Three Stone', 'Split Shank', 'Vintage'],
  'Wedding Bands': ['Classic Domed', 'Flat', 'Beveled Edge', 'Milgrain'],
  Saints: ['Saint Michael', 'Saint Christopher', 'Saint Benedict', 'Saint Anthony'],
  'Religious Medals': ['Hamsa', 'Star of David'],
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

type CatalogAttributeGroup = {
  key: string
  title: string
  format?: (value: string) => string
  visual?: (value: string) => React.ReactNode
  photoTiles?: boolean
  columns?: 2
}

const catalogAttributeGroups: CatalogAttributeGroup[] = [
  { key: 'karat', title: 'Karat' },
  { key: 'construction', title: 'Construction' },
  { key: 'color', title: 'Gold color' },
  { key: 'finish', title: 'Finish', format: (value) => value === 'Diamond-Cut' ? 'Diamond Cut' : value },
  { key: 'material', title: 'Stone material' },
  { key: 'stone', title: 'Stone' },
  { key: 'earringStyle', title: 'Earring style', visual: (value) => <EarringStyleIcon style={value as EarringStyle} className="size-8" /> },
  { key: 'earringDesign', title: 'Design style', visual: (value) => <DesignStyleIcon style={value as EarringDesignStyle} className="size-8" /> },
  { key: 'shape', title: 'Stone shape', photoTiles: true, visual: (value) =>
    diamondShapes.some((shape) => shape === value) ? <DiamondShapePhoto shape={value as DiamondShape} /> : <DiamondShapeIcon shape={value as EarringDiamondShape} className="mx-auto size-8" /> },
  { key: 'setting', title: 'Setting type', photoTiles: true, columns: 2, visual: (value) => <RingSettingPhoto setting={value as SettingType} /> },
  { key: 'diamondColor', title: 'Diamond color' },
  { key: 'clarity', title: 'Clarity' },
]

const catalogRangeGroups: {
  key: string
  title: string
  unit: 'ct' | 'ctw' | 'USD'
  value: (product: Product) => number | undefined
}[] = [
  { key: 'price', title: 'Price', unit: 'USD', value: (product) => catalogPrice(product)?.amount },
  { key: 'carat', title: 'Carat weight', unit: 'ct', value: (product) => product.carat },
  { key: 'totalCarat', title: 'Total carat weight', unit: 'ctw', value: (product) => product.totalCaratWeight },
]

function catalogConfigurations(product: Product): { attributes: CatalogAttributes; variant?: ProductVariant }[] {
  const isGoldRing = product.collection === 'Gold' && product.type === 'Rings'
  const isGoldPendant = product.collection === 'Gold' && product.type === 'Pendants'
  const construction = isGoldPendant
    ? product.specs.find(({ label }) => label.toLowerCase() === 'construction')?.value.trim().toLowerCase()
    : undefined
  const attributes = {
    karat: product.karat,
    material: isGoldRing || isGoldPendant ? goldRingMaterialCategory(product) : undefined,
    construction: construction === 'solid' ? 'Solid' : construction === 'hollow' ? 'Hollow' : undefined,
    stone: product.collection === 'Gold' && product.type === 'Earrings'
      ? product.specs.find(({ label }) => label === 'Stone')?.value : undefined,
    earringStyle: product.earringStyle,
    earringDesign: product.earringDesignStyle,
    shape: product.earringDiamondShape ?? product.diamondShape,
    setting: product.settingType,
    diamondColor: product.diamondColor,
    clarity: product.clarity,
  }
  if (usesGoldLinkTemplate(product.collection, product.type)) {
    return publishedLinkConfigurations(product).map(({ variant, karat, construction, color, finish }) => ({
      attributes: { ...attributes, karat, construction, color, finish },
      variant,
    }))
  }
  const twoTonePendant = isGoldPendant && product.specs.some(({ label, value }) =>
    label === 'Metal color' && value === 'Two-Tone',
  )
  const twoToneDiamondChain = product.collection === 'Diamond' && product.type === 'Chains' &&
    product.specs.some(({ label, value }) => label === 'Metal Color' && value.includes(' & '))
  const colors = twoTonePendant || twoToneDiamondChain ? ['Two-Tone'] : goldRingColors(product).filter((color) => !isGoldRing || color === 'Yellow' || color === 'White')
  return colors.length ? colors.map((color) => ({ attributes: { ...attributes, color } })) : [{ attributes }]
}


const goldRingHeadings: Record<string, string> = {
  "Men's": "Men's Gold Rings",
  "Women's": "Women's Gold Rings",
  Fancy: 'Fancy Gold Rings',
  Engagement: 'Gold Engagement Rings',
  'Wedding Bands': 'Gold Wedding Bands',
  'Trio Sets': 'Gold Trio Sets',
}

const goldPendantHeadings: Record<string, string> = {
  Crosses: 'Gold Cross Pendants',
  'Jesus Faces': 'Gold Jesus Face Pendants',
  Saints: 'Gold Saint Medals',
  'Virgin Mary': 'Gold Virgin Mary Pendants',
  Angels: 'Gold Angel Pendants',
  'Religious Medals': 'Gold Religious Medals',
  'Initials & Names': 'Gold Initial & Name Pendants',
  Zodiac: 'Gold Zodiac Pendants',
  Hearts: 'Gold Heart Pendants',
  Animals: 'Gold Animal Pendants',
  'Symbols & Charms': 'Gold Symbols & Charms',
}

type CatalogReturn = { values: unknown[]; scrollY: number }

function catalogSelection<T>(value: T, restore: (value: T) => void) {
  return { value, restore: (saved: unknown) => restore(saved as T) }
}

export function CatalogView({ diamondChains = false }: { diamondChains?: boolean }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const collection = diamondChains ? 'Diamond' : collections.find(({ name }) => name === searchParams.get('collection'))?.name ?? 'All'
  const types = useMemo<ProductType[]>(() => diamondChains ? ['Chains'] : searchParams.getAll('type').flatMap((value) => productTypes.filter((type) => type === value)).slice(0, 1), [diamondChains, searchParams])
  const rawCategory = searchParams.get('subcategory')
  const selectedCategory = collection === 'Gold' && types.includes('Rings') && rawCategory === 'Trio Rings' ? 'Trio Sets' : rawCategory
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shouldRevealHeading = useRef(false)
  const [returnScroll, setReturnScroll] = useState<number | null>(null)
  const [filterCollection, setFilterCollection] = useState<Collection | null>(null)
  const [filterType, setFilterType] = useState<ProductType | null>(null)
  const [attributes, setAttributes] = useState<CatalogSelections>({})
  const [ranges, setRanges] = useState<Record<string, CatalogRange | null>>({})
  const [categoryStyle, setCategoryStyle] = useState('All')
  const [query, setQuery] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const filterButton = useRef<HTMLButtonElement>(null)
  const [page, setPage] = useState(1)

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
  const isGoldPendants = isGold && activeType === 'Pendants'
  const isGoldChains = isGold && activeType === 'Chains'
  const isGoldLinks = usesGoldLinkTemplate(collection, activeType)
  const subcategoryOptions = catalogSubcategories(collection, activeType)
  const hasTextCategories = Boolean(subcategoryOptions && !isGoldLinks)
  const subcategory = selectedCategory && subcategoryOptions?.includes(selectedCategory) ? selectedCategory : 'All'
  const hasSelectedCategory = subcategory !== 'All'
  const showGoldCategories = isGold && types.length === 0
  const isFullShowroom = collection === 'All' && types.length === 0



  const photoCategories = collection === 'All' ? [] : (subcategoryOptions ?? []).flatMap((name) => {
    const product = products.find((item) =>
      item.type === activeType && item.collection === collection &&
      productCategory(item) === name,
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
  const showPendantStyles = subcategory === 'Saints' || subcategory === 'Religious Medals'
  const styleProducts = hasTextCategories && hasSelectedCategory && !diamondChains && (!isGoldPendants || showPendantStyles)
    ? products.filter((product) => product.collection === collection && product.type === activeType && productCategory(product) === subcategory)
    : []
  const styleImages = new Map<string, string>()
  for (const product of styleProducts) {
    for (const style of catalogStyleTags(product)) {
      if (activeType === 'Rings' && subcategory !== 'Wedding Band' && settingTypes.some((setting) => setting === style)) continue
      if (!styleImages.has(style)) styleImages.set(style, product.image)
    }
  }
  const configuredCategoryStyles = isGold ? goldStylesByCategory[subcategory] ?? [] : []
  const categoryStyles = [...new Set([...configuredCategoryStyles, ...[...styleImages.keys()].sort()])]
    .filter((style) => styleImages.has(style))
  const activeCategoryStyle = categoryStyles.includes(categoryStyle) ? categoryStyle : 'All'
  const categoryLabel = activeType === 'Timepieces' ? 'Watches' : activeType
  const categoryStyleLabel = subcategory === 'Wedding Bands' || subcategory === 'Wedding Band'
    ? 'Band style' : `${categoryLabel?.replace(/s$/, '') ?? 'Product'} style`
  const heading = isGoldRings
    ? goldRingHeadings[subcategory] ?? 'Gold Rings'
    : diamondChains && hasSelectedCategory ? `Diamond ${subcategory} Chains`
    : isGoldPendants ? goldPendantHeadings[subcategory] ?? 'Gold Pendants' : isGoldLinks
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
      return productCategory(product) === subcategory
    })
  }, [collection, types, subcategory])

  const scopeKey = JSON.stringify([collection, activeType, subcategory])
  const [previousScope, setPreviousScope] = useState(scopeKey)
  if (scopeKey !== previousScope) {
    setPreviousScope(scopeKey)
    setFilterCollection(null)
    setFilterType(null)
    setCategoryStyle('All')
    setPage(1)
  }
  const drawerCollection = collection === 'All' ? filterCollection : null
  const canFilterProductType = !activeType && collection !== 'Diamond'
  const drawerType = canFilterProductType ? filterType : null
  const filterInventory = useMemo(() => routeInventory.filter((product) =>
    (!drawerCollection || product.collection === drawerCollection) &&
    (!drawerType || product.type === drawerType),
  ), [routeInventory, drawerCollection, drawerType])
  const collectionOptions = collections.map(({ name }) => name).filter((name) =>
    routeInventory.some((product) => product.collection === name && (!drawerType || product.type === drawerType)),
  )
  const typeOptions = productTypes.filter((type) =>
    routeInventory.some((product) => product.type === type && (!drawerCollection || product.collection === drawerCollection)),
  )
  const scopeProducts = useMemo(() => activeCategoryStyle === 'All' ? filterInventory
    : filterInventory.filter((product) => catalogStyleTags(product).includes(activeCategoryStyle)),
  [filterInventory, activeCategoryStyle])

  const attributeGroups = useMemo(() => {
    const type = activeType ?? drawerType ?? (scopeProducts.every((product) => product.type === scopeProducts[0]?.type) ? scopeProducts[0]?.type : null)
    const metalCollection = collection === 'All' ? drawerCollection : collection
    const goldRings = metalCollection === 'Gold' && type === 'Rings'
    const goldPendants = metalCollection === 'Gold' && type === 'Pendants'
    const ringShapeAndSetting = !goldRings || subcategory !== 'Fancy'
    const labRings = metalCollection === 'Lab Diamond' && type === 'Rings'
    const diamondEarrings = (metalCollection === 'Diamond' || metalCollection === 'Lab Diamond') && type === 'Earrings'
    return catalogAttributeGroups.filter(({ key }) => {
      if (showGoldCategories || isFullShowroom) return key === 'karat' || key === 'color'
      if (key === 'construction') return goldPendants || type === 'Chains' || type === 'Bracelets'
      if (key === 'finish') return type === 'Chains'
      if (key === 'setting' && labRings && subcategory === 'Wedding Band') return false
      if (key === 'shape' || key === 'setting') return (type === 'Rings' || type === 'Earrings') && ringShapeAndSetting
      if (key === 'material') return goldRings || goldPendants
      if (key === 'stone') return metalCollection === 'Gold' && type === 'Earrings'
      if (key === 'earringStyle' || key === 'earringDesign') return diamondEarrings
      if (key === 'diamondColor' || key === 'clarity') return labRings || diamondEarrings
      return true
    })
  }, [activeType, drawerType, scopeProducts, collection, drawerCollection, showGoldCategories, isFullShowroom, subcategory])
  const configurations = useMemo(() => new Map(scopeProducts.map((product) => [product.slug, catalogConfigurations(product)])), [scopeProducts])
  const rows = useMemo(() => [...configurations.values()].flat(), [configurations])
  const availableGroups = attributeGroups.map((group) => ({
    ...group,
    options: [...new Set(rows.flatMap(({ attributes }) => attributes[group.key] ? [attributes[group.key]!] : []))].sort(),
  })).filter(({ options }) => options.length > 0)

  const rangeGroups = useMemo(() => catalogRangeGroups.map((group) => ({
    ...group,
    options: [...new Set(scopeProducts.flatMap((product) => {
      const value = group.value(product)
      return value == null ? [] : [value]
    }))],
  })).filter(({ options }) => options.length > 1), [scopeProducts])

  const drawerGroups = availableGroups.filter(({ key }) => !isGoldRings || hasSelectedCategory ||
    (key !== 'shape' && key !== 'setting') || (attributes[key]?.length ?? 0) > 0,
  )
  const showFilterDrawer = !isFullShowroom && !showGoldCategories && (
    drawerGroups.some(({ options }) => options.length > 1 || (isGoldPendants && options.length > 0)) || rangeGroups.length > 0 ||
    (collection === 'All' && (collectionOptions.length > 1 || drawerCollection !== null)) ||
    (canFilterProductType && (typeOptions.length > 1 || drawerType !== null))
  )
  const karats = (attributes.karat ?? []).filter((value): value is Karat => allKarats.some((karat) => karat === value))
  const allowedAttributes = Object.fromEntries(Object.entries(attributes).filter(([key]) =>
    attributeGroups.some((group) => group.key === key),
  ))
  const selectedColors = allowedAttributes.color ?? []
  const matches = new Map(scopeProducts.map((product) => [
    product.slug, configurations.get(product.slug)!.filter((row) => matchesCatalogAttributes(row.attributes, allowedAttributes)),
  ]))
  const filtered = scopeProducts.filter((product) =>
    (matches.get(product.slug)?.length ?? 0) > 0 &&
    rangeGroups.every(({ key, value }) => matchesCatalogRange(value(product), ranges[key] ?? null)) &&
    matchesCatalogSearch(product, query),
  )

  useLayoutEffect(() => {
    if (!showFilterDrawer || !drawerOpen) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = previousOverflow }
  }, [drawerOpen, showFilterDrawer])

  const closeFilters = () => {
    setDrawerOpen(false)
    filterButton.current?.focus()
  }

  useEffect(() => {
    setAttributes((current) => {
      const next = compatibleCatalogSelections(rows.map(({ attributes }) => attributes), current, attributeGroups.map(({ key }) => key))
      return JSON.stringify(current) === JSON.stringify(next) ? current : next
    })
    setRanges((current) => {
      const next = Object.fromEntries(rangeGroups.flatMap(({ key, options }) => {
        const range = current[key]
        if (!range || !options.some((option) => matchesCatalogRange(option, range))) return []
        return [[key, [Math.max(range[0], Math.floor(Math.min(...options) * 100) / 100),
          Math.min(range[1], Math.ceil(Math.max(...options) * 100) / 100)] as CatalogRange]]
      }))
      return JSON.stringify(current) === JSON.stringify(next) ? current : next
    })
  }, [rows, attributeGroups, rangeGroups])

  useEffect(() => {
    if (!shouldRevealHeading.current) return
    shouldRevealHeading.current = false
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [activeType, collection, subcategory])

  const selections = [
    catalogSelection(filterCollection, setFilterCollection),
    catalogSelection(filterType, setFilterType),
    catalogSelection(attributes, setAttributes),
    catalogSelection(ranges, setRanges),
    catalogSelection(categoryStyle, setCategoryStyle),
    catalogSelection(query, setQuery),
    catalogSelection(page, setPage),
  ]
  const initialSelections = useRef(selections)

  useEffect(() => {
    const previous: CatalogReturn | undefined = window.history.state?.catalogReturn
    if (!previous || previous.values.length !== initialSelections.current.length) return

    initialSelections.current.forEach(({ restore }, index) => restore(previous.values[index]))
    setReturnScroll(previous.scrollY)
  }, [])

  useEffect(() => {
    if (returnScroll === null) return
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

  const navigateCategory = (nextCollection: Collection | 'All', nextTypes: ProductType[], nextCategory = 'All', revealHeading = nextCollection === 'Gold') => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('collection')
    params.delete('type')
    params.delete('subcategory')
    if (nextCollection !== 'All') params.set('collection', nextCollection)
    if (nextTypes[0]) params.set('type', nextTypes[0])
    setDrawerOpen(false)
    if (nextCategory !== 'All') params.set('subcategory', nextCategory)
    const queryString = params.toString()
    const nextIsDiamondChains = nextCollection === 'Diamond' && nextTypes[0] === 'Chains'
    if (nextIsDiamondChains) {
      const href = catalogScopeHref('Diamond', 'Chains', nextCategory)
      if (!diamondChains) router.push(href)
      else if (nextCategory !== subcategory) window.history.pushState(null, '', href)
    } else if (diamondChains) {
      router.push(queryString ? `/catalog?${queryString}` : '/catalog')
    } else if (queryString !== searchParams.toString()) {
      shouldRevealHeading.current = revealHeading
      window.history.pushState(null, '', queryString ? `?${queryString}` : '/catalog')
    }
  }

  const changeSubcategory = (value: string) => {
    if (value === subcategory) return
    navigateCategory(collection, types, value, !hasTextCategories)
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

  const changeAttribute = (key: string, value: string) => {
    setAttributes((current) => {
      const values = current[key] ?? []
      return { ...current, [key]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value] }
    })
    setPage(1)
  }
  const changeRange = (key: string, range: CatalogRange | null) => {
    setRanges((current) => ({ ...current, [key]: range }))
    setPage(1)
  }
  const filterChips = availableGroups.flatMap(({ key, format }) =>
    (allowedAttributes[key] ?? []).map((value) => ({
      key: `${key}:${value}`,
      label: format?.(value) ?? value,
      remove: () => changeAttribute(key, value),
    })),
  )
  for (const { key, title, unit } of rangeGroups) {
    const range = ranges[key]
    if (range) filterChips.push({ key, label: `${title} ${range[0]}–${range[1]} ${unit}`, remove: () => changeRange(key, null) })
  }

  const reset = () => {
    setAttributes({})
    setRanges({})
    setPage(1)
  }

  const renderAttribute = (group: typeof availableGroups[number]) => {
    const { key, title, options, format, visual, photoTiles, columns } = group
    const selected = allowedAttributes[key] ?? []
    if (options.length < 2 && !selected.length && !isGoldPendants) return null
    const onToggle = (value: string) => changeAttribute(key, value)
    if (visual) return (
      <FilterGroup key={key} title={title} count={selected.length}>
        <VisualOptionGrid options={options} selected={selected} onToggle={onToggle}
          renderIcon={visual} photoTiles={photoTiles} columns={columns} />
      </FilterGroup>
    )
    return (
      <GoldFilterGroup key={key} title={title} options={options} selected={selected} onToggle={onToggle}
        swatches={key === 'color'} fullWidth={key === 'material' || key === 'stone'}
        format={key === 'color' ? (color) => (
          <span className="flex flex-col items-center gap-2">
            <MetalColorDot {...catalogMetalSwatch(color as ChainFilterColor)} className="size-7 shrink-0" />
            {color}
          </span>
        ) : format}
        isDisabled={isGoldLinks ? (value) => !rows.some(({ attributes }) =>
          matchesCatalogAttributes(attributes, { ...allowedAttributes, [key]: [value] })) : undefined} />
    )
  }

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
        <div className={`relative flex flex-col items-center text-center ${hasSelectedCategory && !hasTextCategories ? 'mt-0' : 'mt-2'}`}>
          <div className="w-full px-1 pt-1 xl:px-60">
            <p className={`mb-2 text-xs tracking-luxe uppercase ${collection === 'All' ? 'text-gold-foreground' : collectionHeadingStyle[collection].accent}`}>
              {collection === 'All' ? 'Wholesale Catalog' : collectionHeadingStyle[collection].eyebrow}
            </p>
            <h1 ref={headingRef} tabIndex={-1} className={`font-serif text-foreground outline-none ${hasTextCategories ? 'text-3xl leading-tight sm:text-4xl lg:text-5xl' : hasSelectedCategory ? 'text-3xl lg:text-4xl' : 'text-4xl lg:text-5xl'}`}>
              {heading}
            </h1>
            {isGold && !hasTextCategories && (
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
        {hasTextCategories && subcategoryOptions && (
          <CatalogTextCategories label={`${collection} ${categoryLabel?.toLowerCase().replace(/s$/, '')} categories`}
            allLabel={`All ${categoryLabel}`} options={subcategoryOptions}
            selected={subcategory} onSelect={changeSubcategory} />
        )}
        {!hasTextCategories && (!hasSelectedCategory || isGoldLinks) && photoCategories.length > 0 && (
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
        {categoryStyles.length > 0 && (
          <VisualStyleNav key={subcategory} label={categoryStyleLabel} options={categoryStyles}
            photoCards clearLabel="All" imageFor={(style) => styleImages.get(style)}
            selected={activeCategoryStyle === 'All' ? [] : [activeCategoryStyle]}
            onClear={() => { setCategoryStyle('All'); setPage(1) }} onSelect={(style) => { setCategoryStyle(style); setPage(1) }} />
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
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {showFilterDrawer && (
            <div className="flex items-center gap-3">
                <button ref={filterButton} type="button" aria-haspopup="dialog" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm hover:border-gold-foreground hover:bg-gold/10">
                  <SlidersHorizontal aria-hidden="true" className="size-4" />
                  Filters{filterChips.length > 0 ? ` (${filterChips.length})` : ''}
                </button>
            </div>
          )}
          {showGoldCategories && availableGroups.find(({ key }) => key === 'karat') && (
            <details className="group relative z-10">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md border border-border px-3 text-sm [&::-webkit-details-marker]:hidden">
                {karats.length ? karats.join(' · ') : 'All karats'} <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
              </summary>
              <div className="absolute left-0 mt-1 min-w-40 border border-border bg-background p-2 shadow-sm">
                <button type="button" aria-pressed={!karats.length} className={optionClass(!karats.length)}
                  onClick={() => { setAttributes((current) => ({ ...current, karat: [] })); setPage(1) }}>All karats</button>
                {availableGroups.find(({ key }) => key === 'karat')?.options.map((karat) => (
                  <button type="button" key={karat} aria-pressed={(attributes.karat ?? []).includes(karat)}
                    className={optionClass((attributes.karat ?? []).includes(karat))}
                    onClick={() => changeAttribute('karat', karat)}>
                    {karat}<Check active={(attributes.karat ?? []).includes(karat)} />
                  </button>
                ))}
              </div>
            </details>
          )}
          <p aria-live="polite" className="ml-auto text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? 'design' : 'designs'}
          </p>
          <div className="relative min-w-0 basis-full sm:w-56 sm:basis-auto">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              aria-label="Search catalog"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1) }}
              placeholder="Search catalog"
              className="w-full border border-border bg-card py-3 pr-10 pl-11 text-sm text-foreground outline-none focus:border-foreground [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                onClick={() => { setQuery(''); setPage(1) }}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {filterChips.length > 0 && <div className="flex flex-wrap items-center gap-3 pt-3">
        <ActiveCatalogFilters chips={filterChips} />
        <button type="button" onClick={reset} className="text-sm underline underline-offset-4">Clear All</button>
      </div>}
      <div id="catalog-results" className="min-w-0 scroll-mt-24 pt-3">
        {filtered.length === 0 ? (
          <div className="border border-dashed border-border py-24 text-center">
            <p className="font-serif text-2xl text-foreground">Nothing matches</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {collection === 'Diamond' && activeType === 'Chains'
                ? 'No Diamond Chains are currently listed.'
                : 'Try adjusting or clearing your filters.'}
            </p>
            {filterChips.length > 0 && <button type="button"
              onClick={reset}
              className="mt-6 text-xs tracking-[0.16em] text-gold-foreground uppercase underline-offset-4 hover:underline"
            >
              Clear All
            </button>}
          </div>
        ) : (
          <>
            <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pageItems.map((product) => {
                const matching = matches.get(product.slug) ?? []
                const variant = Object.values(allowedAttributes).some((values) => values.length)
                  ? matching.find((configuration) => configuration.variant)?.variant : undefined
                const offeredColors = (configurations.get(product.slug) ?? []).flatMap(({ attributes }) =>
                  attributes.color ? [attributes.color as ChainFilterColor] : [])
                const matchingColors = matching.flatMap(({ attributes }) =>
                  attributes.color ? [attributes.color as ChainFilterColor] : [])
                return (
                  <ProductCard key={product.slug} product={product} fromCatalogCategory={collection !== 'All' && activeType !== null}
                    onNavigate={saveCatalogReturn} variantReference={variant && chainVariantReference(variant)}
                    supportedColors={usesGoldLinkTemplate(product.collection, product.type) ? [...new Set(offeredColors)] : undefined}
                    activeKarats={karats}
                    matchingColors={selectedColors.length ? [...new Set(matchingColors)] : undefined} />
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
            onClick={closeFilters}
          />
          <div role="dialog" aria-modal="true" aria-label="Catalog filters" onKeyDown={(event) => {
            if (event.key === 'Escape') closeFilters()
            if (event.key !== 'Tab') return
            const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not(:disabled), input:not(:disabled), summary, [tabindex="0"]',
            )].filter((element) => element.getClientRects().length > 0)
            const first = controls[0]
            const last = controls.at(-1)
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault()
              last?.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault()
              first?.focus()
            }
          }} className="absolute inset-y-0 right-0 flex w-[90%] max-w-sm flex-col bg-background">
            <div className="flex items-center justify-between border-b border-border/70 px-6 py-5">
              <span className="text-xs tracking-luxe text-foreground uppercase">
                Filters
              </span>
              <button type="button" autoFocus aria-label="Close filters" onClick={closeFilters}>
                <X className="size-5 text-foreground" />
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {filterChips.length > 0 && <ActiveCatalogFilters chips={filterChips} />}
              {collection === 'All' && (collectionOptions.length > 1 || drawerCollection) && (
                <CatalogScopeOptions title="Collection" options={collectionOptions} selected={drawerCollection}
                  onSelect={(value) => { setFilterCollection(value); setPage(1) }} />
              )}
              {canFilterProductType && (typeOptions.length > 1 || drawerType) && (
                <CatalogScopeOptions title="Product type" options={typeOptions} selected={drawerType}
                  onSelect={(value) => { setFilterType(value); setPage(1) }} />
              )}
              {drawerGroups.map(renderAttribute)}
              {rangeGroups.map(({ key, title, unit, options }) => (
                <FilterGroup key={key} title={title} count={ranges[key] ? 1 : 0}>
                  <CatalogRangeFilter options={options} value={ranges[key] ?? null} unit={unit}
                    onChange={(range) => changeRange(key, range)} />
                </FilterGroup>
              ))}
            </div>
            <div className="shrink-0 space-y-3 border-t border-border/70 bg-background px-6 py-4">
              {isGoldLinks && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Filters reflect confirmed catalog specifications.
                </p>
              )}
              <div className="flex items-center gap-4">
                <button type="button" onClick={reset} disabled={filterChips.length === 0}
                  className="min-h-11 shrink-0 text-sm underline underline-offset-4 disabled:opacity-40">Clear All</button>
                <button type="button" onClick={closeFilters}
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

function CatalogTextCategories({ label, allLabel, options, selected, onSelect }: {
  label: string
  allLabel: string
  options: readonly string[]
  selected: string
  onSelect: (value: string) => void
}) {
  return (
    <nav aria-label={label} className="mx-auto mt-3 flex max-w-[80rem] flex-wrap justify-center gap-2 border-b border-border/70 pb-3">
      {['All', ...options].map((category) => (
        <button key={category} type="button" aria-pressed={category === selected} onClick={() => onSelect(category)}
          className="min-h-10 cursor-pointer rounded-md border border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground aria-pressed:border-[#a8885c] aria-pressed:bg-gold/15 aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-foreground">
          {category === 'All' ? allLabel : category}
        </button>
      ))}
    </nav>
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

function catalogStyleTags(product: Product) {
  if (product.type === 'Rings') {
    if (product.collection === 'Gold') return ringStyleTags(product)
    const style = product.bandStyle ?? product.designStyle
    return style ? [style] : []
  }
  return product.style ? [product.style] : []
}

function matchesCatalogSearch(product: Product, query: string) {
  const needle = query.trim().toLowerCase()
  const haystack = [product.name, product.sku, product.style, product.subcategory, product.goldCategory, product.type, product.collection]
    .filter(Boolean).join(' ').toLowerCase()
  return haystack.includes(needle)
}

function GoldFilterGroup<T extends string | number>({
  title, options, selected, onToggle, format = String, fullWidth = false, swatches = false, isDisabled,
}: {
  title: string
  options: T[]
  selected: T[]
  onToggle: (value: T) => void
  isDisabled?: (value: T) => boolean
  format?: (value: T) => React.ReactNode
  fullWidth?: boolean
  swatches?: boolean
}) {
  return (
    <FilterGroup title={title} count={selected.length}>
      <div className={`grid gap-2 pt-1 ${swatches ? 'grid-cols-4' : fullWidth ? 'grid-cols-1' : options.length > 4 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {options.map((value) => (
          <button key={value} type="button" aria-pressed={selected.includes(value)} disabled={!selected.includes(value) && isDisabled?.(value)} onClick={() => onToggle(value)}
            className={`${swatches
              ? 'min-h-10 rounded-md border border-transparent px-1 py-2 text-xs transition-colors hover:bg-gold/15 aria-pressed:border-gold-foreground aria-pressed:bg-gold/20'
              : 'min-h-10 border border-foreground/25 bg-card px-2 py-2 text-sm text-foreground transition-colors hover:border-gold-foreground hover:bg-gold/15 aria-pressed:border-gold-foreground aria-pressed:bg-gold/20'} disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent`}>
            {format(value)}
          </button>
        ))}
      </div>
    </FilterGroup>
  )
}

function FilterGroup({ title, count = 0, children }: {
  title: string
  count?: number
  children: React.ReactNode
}) {
  return (
    <details open className="group border-b border-border/70 pb-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-2 text-sm font-medium hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-gold-foreground [&::-webkit-details-marker]:hidden">
        <span>{title}{count > 0 && <span className="ml-2 text-xs text-gold-foreground">({count})</span>}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="pt-1">{children}</div>
    </details>
  )
}

function CatalogScopeOptions<T extends string>({ title, options, selected, onSelect }: {
  title: string
  options: T[]
  selected: T | null
  onSelect: (value: T | null) => void
}) {
  return (
    <FilterGroup title={title}>
      {[null, ...options].map((value) => (
        <button key={value ?? 'All'} type="button" aria-pressed={value === selected}
          className={optionClass(value === selected)} onClick={() => onSelect(value)}>
          {value === 'Timepieces' ? 'Watches' : value ?? 'All'}<Check active={value === selected} />
        </button>
      ))}
    </FilterGroup>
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
  size?: 'collection' | 'category' | 'style' | 'link-card' | 'style-card'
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
          if (size === 'style-card' || (size === 'link-card' && image)) {
            const Icon = name === 'Assorted' ? Layers : name === 'Fancy' ? Sparkles : LayoutGrid
            return (
              <li key={name} className={`${size === 'style-card' ? 'w-[88px] sm:w-24' : 'w-28 sm:w-36'} shrink-0 snap-start`}>
                <button type="button" aria-pressed={selected} onClick={onSelect}
                  className={`group w-full cursor-pointer rounded-xl border border-border/60 bg-secondary/70 p-0.5 text-center transition-colors hover:border-gold aria-pressed:border-[#a8885c] focus-visible:outline-2 focus-visible:outline-offset-2 ${size === 'style-card' ? 'flex h-[106px] flex-col aria-pressed:bg-gold/15 aria-pressed:text-foreground' : 'aria-pressed:bg-accent'}`}>
                  <span className={`relative grid place-items-center overflow-hidden rounded-[9px] bg-accent ${size === 'style-card' ? 'h-[72px] w-full shrink-0' : 'aspect-[3/2]'}`}>
                    {image ? <Image src={image} alt="" fill sizes="(min-width: 640px) 140px, 108px"
                      className="catalog-photo object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" /> : <LayoutGrid aria-hidden="true" className="size-6 text-gold-foreground" />}
                  </span>
                  <span className={`flex items-center justify-center gap-1.5 leading-tight ${size === 'style-card' ? 'w-full flex-1 px-0.5 text-xs font-medium' : 'min-h-8 font-serif text-base'}`}>
                    {size !== 'style-card' && <Icon aria-hidden="true" className="size-3.5 text-[#987749]" />}
                    <span className={size === 'style-card' ? undefined : 'underline-offset-4 group-aria-pressed:underline group-aria-pressed:decoration-[#987749]'}>{name}</span>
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

function VisualStyleNav<T extends string>({ label, options, selected, imageFor, onClear, onSelect, photoCards = false, clearLabel = 'All styles' }: {
  label: string
  options: T[]
  selected: T[]
  imageFor: (option: T) => string | undefined
  onClear: () => void
  onSelect: (option: T) => void
  photoCards?: boolean
  clearLabel?: string
}) {
  return (
    <CatalogCategoryCarousel label={label} size={photoCards ? 'style-card' : 'style'} options={[
      { name: clearLabel, selected: selected.length === 0, onSelect: onClear },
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
    'flex min-h-10 w-full items-center justify-between gap-2 border px-2 py-2.5 text-left text-sm transition-colors',
    active ? 'border-gold-foreground bg-gold/20 text-foreground' : 'border-transparent text-foreground/75 hover:bg-gold/10 hover:text-foreground',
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
