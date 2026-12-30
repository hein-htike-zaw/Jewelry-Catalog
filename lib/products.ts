export type Collection = 'Gold' | 'Diamond' | 'Lab Diamond' | 'Watches'
export type Karat = '10K' | '14K'
export type ProductType =
  | 'Chains'
  | 'Bracelets'
  | 'Rings'
  | 'Pendants'
  | 'Anklets'
  | 'Timepieces'
  | 'Earrings'

export type Construction = 'Solid' | 'Hollow'
export type Cut = 'Diamond-Cut' | 'Regular'
export type SurfaceFinish = 'Regular' | 'Pavé'
export type MetalColor = 'Yellow' | 'Rose' | 'White'
export type Finish = 'Plain' | 'Two-Tone'

export interface ProductSizeView {
  widthMm: number
  lengthInches: number
  image: string
}

export interface ProductSizeGuide {
  approximate: boolean
  overviewImage?: string
  views: ProductSizeView[]
  inquiryOnly?: boolean
  lengthLabel?: 'Wrist size'
  referenceNote?: string
}

/** A size combination explicitly offered for a product or variant. */
export interface ProductSize {
  widthMm?: number
  lengthInches?: number
  weightGrams?: number
  image?: string
  approximate?: boolean
}

export interface PendantSize {
  id?: string
  label?: string
  heightMm?: number
  weight: string
  widthMm?: number
  bailOpening?: string
  gallery?: string[]
  dimensionImage?: string
  referenceImage?: string
  referenceScale?: number
  mockMeasurements?: boolean
}

export interface ProductVariant {
  karat?: Karat
  publicPriceUsd?: number
  /** A design photo may show a different karat or finish. */
  referenceNote?: string
  unconfirmedAppearance?: boolean
  specs?: { label: string; value: string }[]
  sizes?: ProductSize[]
  availabilityByInquiry?: boolean
  /** Stable variant reference for future admin/database records. */
  id?: string
  galleryAssetKey?: string
  /** Optional product photo for this exact construction, cut, color and finish. */
  image?: string
  /** Optional views belonging to this variant, with the main image first. */
  gallery?: string[]
  /** Preserve the full primary image when it is a comparison presentation. */
  imageFit?: 'cover' | 'contain'
  /** Optional size-specific visual guide; views do not create stock combinations. */
  sizeGuide?: ProductSizeGuide
  /** Chain cross-section, when construction determines its shape. */
  profile?: 'Round' | 'Square'
  construction: Construction
  /** Surface cut (e.g. diamond-cut vs. plain-drawn wire). Only some chain styles vary on this — omit when a product doesn't. */
  cut?: Cut
  /** Optional gold surface treatment, independent of cut and two-tone color. */
  surface?: SurfaceFinish
  color: MetalColor
  finish: Finish
}

/** Only meaningful for `type: 'Rings'` within the Lab Diamond collection. */
export type RingType = 'Engagement' | 'Wedding Band'
export type WeddingBandColor = 'White' | 'Yellow'
export interface WeddingBandPreview {
  color: WeddingBandColor
  widthMm: number
  sizeUs?: number
  image: string
}

export interface WeddingBandSize {
  color: WeddingBandColor
  construction?: Construction
  widthMm?: number
  sizeUs: number
  weightGrams: number
}

/**
 * Customer-facing "Design Style" filter — the ring's overall design/stone
 * arrangement, independent of how the diamond is physically secured (see
 * `SettingType`). Engagement rings only.
 */
export type DesignStyle =
  | 'Solitaire'
  | 'Three Stone'
  | 'Halo'
  | 'Hidden Halo'
  | 'Cathedral'
  | 'Accents'
  | 'East West'
  | 'Vintage'
  | 'Classic'
  | 'Luxe'
  | 'Unique'
  | 'Nature Inspired'
  | 'Sculptural'
  | 'Stacks / Flush'
  | 'Gemstone'

/**
 * Customer-facing "Setting Type" filter — how the center diamond is
 * physically secured. Independent of `DesignStyle`: a ring can be, e.g.,
 * Oval + Solitaire + Bezel. Engagement rings only. Kept to the setting
 * methods actually attested in current product data — add more only when a
 * product needs them.
 */
export type SettingType = 'Prong' | 'Bezel' | 'Channel'

/** Customer-facing "Band Style" filter — wedding bands only. */
export type BandStyle = 'Plain' | 'Pavé' | 'Half Eternity' | 'Full Eternity' | 'Channel' | 'Bezel'

export type DiamondShape =
  | 'Round'
  | 'Oval'
  | 'Emerald'
  | 'Cushion'
  | 'Elongated Cushion'
  | 'Pear'
  | 'Radiant'
  | 'Princess'
  | 'Marquise'
  | 'Asscher'
  | 'Heart'

/** 'None' covers plain metal bands that don't carry a diamond at all. */
export type DiamondType = 'Lab-Grown' | 'Natural' | 'None'

/** Customer-facing "Earring Style" filter — physical type of earring. Lab Diamond and natural Diamond earrings. */
export type EarringStyle = 'Stud' | 'Hoop' | 'Huggie' | 'Drop'

/**
 * Customer-facing "Design Style" filter for earrings — the overall visual
 * concept, independent of `EarringStyle` (what type of earring it is) and
 * `SettingType` (how the diamond is secured). Kept separate from the ring
 * `DesignStyle` type since the two vocabularies genuinely differ (e.g.
 * 'Cluster'/'Tennis' don't apply to rings, 'Solitaire'/'Cathedral' don't
 * apply to earrings) — a Stud can be Halo, a Huggie can be Pavé, etc.
 */
export type EarringDesignStyle =
  | 'Classic'
  | 'Halo'
  | 'Cluster'
  | 'Pavé'
  | 'Tennis'
  | 'Nature Inspired'
  | 'Geometric'
  | 'Statement'

/**
 * Diamond shapes for earrings — the same vocabulary as ring `DiamondShape`
 * plus 'Baguette' (common on earrings, not currently used by any ring), minus
 * 'Elongated Cushion' (not currently used by any earring). Kept as its own
 * type rather than reusing `DiamondShape` directly so adding 'Baguette' here
 * can't leak into the Engagement Ring Diamond Shape filter.
 */
export type EarringDiamondShape = Exclude<DiamondShape, 'Elongated Cushion'> | 'Baguette'

export interface Product {
  slug: string
  name: string
  /** Order-reference code. Gold pieces are priced by weight and don't carry one — only set this for Diamond / Lab Diamond items that actually use one in-store. */
  sku?: string
  collection: Collection
  karat?: Karat
  type: ProductType
  /** Broad browsing group within a type, e.g. "Men's" for Rings or "Fancy" for Chains. */
  subcategory?: string
  /** Detailed Gold browsing category, shared by 10K and 14K. */
  goldCategory?: string
  /** Exact style shown on the product card image badge, e.g. "Rope" or "Miami Cuban". */
  style?: string
  /** Multiple applicable ring styles, editable independently of the main category. */
  ringStyleTags?: string[]
  weight: string
  /** Fixed public catalog price in USD. Omit for quote-only products. */
  publicPriceUsd?: number
  /** Catalog display amount pending a final public price. */
  estimatedPriceUsd?: number
  /** Local preview price for testing the catalog filter. */
  demoPriceUsd?: number
  picturedGoldColor?: MetalColor
  image: string
  gallery?: string[]
  galleryCaptions?: Record<string, string>
  galleryPortraitImages?: string[]
  galleryReferenceNote?: string
  galleryCloseups?: Record<string, { x: number; y: number; scale: number }>
  description: string
  /** Catalog-only assortment presentation; sizes are shared across the pictured widths. */
  chainDisplay?: {
    construction: Construction
    widthsMm: number[]
    minLengthInches: number
    maxLengthInches: number
    imageAlt: string
  }
  specs: { label: string; value: string }[]
  /** Standard lengths this style is stocked in, e.g. ['16"', '18"', '20"']. Only some product types (chains) use this. */
  lengths?: string[]
  /** Numbered bangle sizes as offered in the catalog. */
  bangleSizes?: number[]
  sizes?: ProductSize[]
  pendantSizes?: PendantSize[]
  defaultPendantSizeId?: string
  showPendantSizeCards?: boolean
  pendantDimensionImage?: string
  sizeGuide?: ProductSizeGuide
  /** Show the saved lengths with the catalog assortment image. */
  showLengthAssortment?: boolean
  /** Lengths shown on the catalog card for an illustrative assortment. */
  assortmentLengths?: readonly number[]
  quoteByEmail?: boolean
  /** Construction × color × finish combinations actually offered. Only include combos that exist — a product with no variants is assumed to come in one form. */
  variants?: ProductVariant[]
  /** Engagement or wedding-band classification for rings. */
  ringType?: RingType
  ringSizeUs?: number
  weddingBandSizes?: WeddingBandSize[]
  weddingBandPreviews?: WeddingBandPreview[]
  /** Overall design/stone arrangement. Engagement rings only. */
  designStyle?: DesignStyle
  /** How the center diamond is physically secured. Engagement Rings and Lab/natural Diamond Earrings. */
  settingType?: SettingType
  /** Wedding bands only. */
  bandStyle?: BandStyle
  /** Omit when the product carries no diamond shape info (e.g. use `diamondType: 'None'` instead). */
  diamondShape?: DiamondShape
  diamondType?: DiamondType
  /** Center-stone carat weight. Rings only — earrings use `totalCaratWeight` instead (see below). */
  carat?: number
  /** GIA-style color grade, e.g. "E". Shared across Lab Diamond and natural Diamond product types. */
  diamondColor?: string
  /** GIA-style clarity grade, e.g. "VS1". Shared across Lab Diamond and natural Diamond product types. */
  clarity?: string
  /** Lab Diamond pieces only use Yellow/White — never set this to 'Rose' for that collection. Natural Diamond pieces may use any MetalColor. */
  goldColor?: MetalColor
  /** Accent/melee stone color when it differs from the gold, e.g. "Pink". Kept separate from goldColor on purpose. */
  accentStoneColor?: string
  /** Physical earring type (Stud/Hoop/Huggie/Drop). Lab Diamond and natural Diamond earrings. */
  earringStyle?: EarringStyle
  /** Overall design concept for earrings — independent of `earringStyle` and `settingType`. Lab Diamond and natural Diamond earrings. */
  earringDesignStyle?: EarringDesignStyle
  /** Diamond shape for earrings — a separate vocabulary from ring `diamondShape` (adds 'Baguette'). Omit when a piece mixes shapes rather than invent a single one that doesn't fit. */
  earringDiamondShape?: EarringDiamondShape
  /**
   * Total diamond weight across the whole piece (both earrings in the pair),
   * in carats — e.g. 1.00 means "1.00 CTW" for the pair. Deliberately a
   * separate field from `carat` (a ring's single center stone) so the two
   * are never confused. Earrings only.
   */
  totalCaratWeight?: number
}

const collectionDescriptions: {
  name: Collection
  tagline: string
  image: string
}[] = [
  {
    name: 'Gold',
    tagline: 'Solid 10K & 14K chains, bracelets and more',
    image: '/images/collection-gold.png',
  },
  {
    name: 'Diamond',
    tagline: 'Natural diamonds set in 10K & 14K gold',
    image: '/images/collection-diamond.png',
  },
  {
    name: 'Lab Diamond',
    tagline: 'Ethically grown brilliance, exceptional value',
    image: '/images/collection-lab-diamond.png',
  },
  {
    name: 'Watches',
    tagline: 'Refined timepieces for the discerning buyer',
    image: '/images/product-watch.png',
  },
]

export const goldKarats: Karat[] = ['10K', '14K']
export const diamondKarats: Karat[] = ['10K', '14K']
export const productTypes: ProductType[] = [
  'Chains',
  'Bracelets',
  'Rings',
  'Pendants',
  'Earrings',
  'Anklets',
  'Timepieces',
]

export const ringTypes: RingType[] = ['Engagement', 'Wedding Band']

export const designStyles: DesignStyle[] = [
  'Solitaire',
  'Three Stone',
  'Halo',
  'Hidden Halo',
  'Cathedral',
  'Accents',
  'East West',
  'Vintage',
  'Classic',
  'Luxe',
  'Unique',
  'Nature Inspired',
  'Sculptural',
  'Stacks / Flush',
  'Gemstone',
]

export const settingTypes: SettingType[] = ['Prong', 'Bezel', 'Channel']

export const bandStyles: BandStyle[] = [
  'Pavé',
  'Half Eternity',
  'Full Eternity',
  'Channel',
  'Bezel',
]

export const diamondShapes: DiamondShape[] = [
  'Round',
  'Oval',
  'Emerald',
  'Cushion',
  'Elongated Cushion',
  'Pear',
  'Radiant',
  'Princess',
  'Marquise',
  'Asscher',
  'Heart',
]

/** Lab Diamond pieces only ever come in these two — no Rose Gold in this collection. */
export const labDiamondGoldColors: MetalColor[] = ['Yellow', 'White']

/** Natural Diamond pieces aren't restricted like Lab Diamond — all three gold colors apply. */
export const diamondGoldColors: MetalColor[] = ['Yellow', 'Rose', 'White']

export const earringStyles: EarringStyle[] = ['Stud', 'Hoop', 'Huggie', 'Drop']

export const earringDesignStyles: EarringDesignStyle[] = [
  'Classic',
  'Halo',
  'Cluster',
  'Pavé',
  'Tennis',
  'Nature Inspired',
  'Geometric',
  'Statement',
]

export const earringDiamondShapes: EarringDiamondShape[] = [
  'Round',
  'Oval',
  'Pear',
  'Emerald',
  'Cushion',
  'Radiant',
  'Princess',
  'Marquise',
  'Asscher',
  'Heart',
  'Baguette',
]

/**
 * Browsing groups shown as chips above the product grid once a shopper has
 * narrowed to a single product type. Only types listed here get the extra
 * layer — anything absent just shows its full list, unbroken.
 */
export const subcategoriesByType: Partial<Record<ProductType, string[]>> = {
  Rings: ["Men's", "Women's", 'Fancy', 'Engagement'],
  Chains: ['Assorted', 'Fancy'],
  Bracelets: ['Regular', 'Fancy', 'ID', 'Child ID'],
}

/** Catalog structure for Gold; categories may be populated as stock is added. */
export const goldSubcategoriesByType: Partial<Record<ProductType, string[]>> = {
  Rings: ["Men's", "Women's", 'Fancy', 'Engagement', 'Wedding Bands', 'Trio Sets'],
  Chains: ['Assorted', 'Fancy'],
  Bracelets: ['Assorted', 'Fancy', 'Evil Eyes', 'ID', 'Child ID', 'Bangles'],
  Pendants: ['Crosses', 'Jesus Faces', 'Saints', 'Virgin Mary', 'Angels', 'Religious Medals', 'Initials & Names', 'Zodiac', 'Hearts', 'Animals', 'Symbols & Charms'],
  Earrings: ['Hoops', 'Huggies', 'Drops & Dangles'],
}

/** Lab bracelets have their own groups; gold ID styles do not apply. */
export const labDiamondBraceletCategories = ['Tennis', 'Fancy', 'Color Stones']
export const naturalDiamondChainCategories = ['Tennis', 'Miami Cuban', 'Figaro', 'Fancy']

export const figaroWidthsMm = [2, 3, 4, 5, 6]
export const figaroLengthsInches = [16, 18, 20, 22, 24, 26]

const figaroBraceletImage = '/images/products/gold-figaro-bracelet-10k-catalog.webp'
const francoIdBraceletImage = '/images/products/gold-franco-id-bracelet-14k-catalog.webp'
const francoChildIdBraceletImage = '/images/products/gold-franco-child-id-bracelet-14k-catalog.webp'
const figaroBraceletOverview = '/images/products/figaro-bracelet-10k-ivory-display-v2.webp'
const francoIdBraceletOverview = '/images/products/franco-id-bracelet-14k-ivory-display.webp'
const francoChildIdBraceletOverview = '/images/products/franco-child-id-bracelet-14k-ivory-display.webp'

const figaroBraceletSizeGuide: NonNullable<ProductVariant['sizeGuide']> = {
  approximate: true,
  overviewImage: figaroBraceletOverview,
  views: [3, 4, 5, 6].flatMap((widthMm) => [7, 7.5, 8, 8.5].map((lengthInches) => ({
    widthMm,
    lengthInches,
    image: `/images/products/figaro-bracelet-${widthMm}mm-${String(lengthInches).replace('.', '-')}in-catalog.webp`,
  }))),
}

function braceletConstructionOptions(finishes: Finish[], availabilityByInquiry = false): ProductVariant[] {
  const constructions: Construction[] = ['Solid', 'Hollow']
  return constructions.flatMap((construction) => finishes.map((finish) => ({
    construction, finish, color: 'Yellow', availabilityByInquiry,
  })))
}

function figaroSizeGuide(construction: 'solid' | 'hollow'): NonNullable<ProductVariant['sizeGuide']> {
  return {
    approximate: true,
    overviewImage: construction === 'solid'
      ? '/images/products/figaro-chain-14k-ivory-display.webp'
      : '/images/products/figaro-hollow-neck-assortment.webp',
    views: figaroWidthsMm.flatMap((widthMm) => figaroLengthsInches.map((lengthInches) => ({
      widthMm, lengthInches,
      image: `/images/products/figaro-${construction}-${widthMm}mm-${lengthInches}in-guide.webp`,
    }))),
  }
}


const goldWeddingBands: Product[] = [
  { style: 'Classic Domed', key: 'classic-domed', description: 'A traditional polished wedding band with a rounded profile and softened edges.' },
  { style: 'Flat', key: 'flat', description: 'A polished wedding band with a flat face and clean, straight edges.' },
  { style: 'Beveled Edge', key: 'beveled-edge', description: 'A polished center face bordered by angled edges that catch the light.' },
  { style: 'Milgrain', key: 'milgrain', description: 'Fine beaded edges frame a smooth, polished center.' },
].map(({ style, key, description }) => {
  const slug = `gold-wedding-band-${key}`
  const bandImage = (color: WeddingBandColor, widthMm: number) => {
    const stem = `/images/products/${slug}-${color.toLowerCase()}-${widthMm}mm`
    if (key !== 'classic-domed' && color === 'Yellow' && widthMm === 4) {
      return `/images/products/${slug}-ivory-display.webp`
    }
    const existingIvoryPhoto = key === 'classic-domed' &&
      (widthMm === 3 || (color === 'Yellow' && widthMm === 4))
    return `${stem}${existingIvoryPhoto ? '-ivory' : '-ivory-display'}.webp`
  }
  const weddingBandPreviews: WeddingBandPreview[] = (['Yellow', 'White'] as const).flatMap((color) =>
    [3, 4, 5].map((widthMm) => ({
      color,
      widthMm,
      image: bandImage(color, widthMm),
    })),
  )
  if (key === 'classic-domed') {
    for (const color of ['Yellow', 'White'] as const) {
      for (const sizeUs of [6, 7, 8, 9, 10, 11, 12]) {
        weddingBandPreviews.push({
          color,
          widthMm: 3,
          sizeUs,
          image: `/images/products/${slug}-${color.toLowerCase()}-3mm-us-${sizeUs}-ivory-v2.webp`,
        })
      }
    }
  }
  const image = bandImage('Yellow', 4)
  return {
    slug,
    name: `${style} Wedding Band`,
    collection: 'Gold',
    karat: '14K',
    type: 'Rings',
    subcategory: 'Wedding Bands',
    ringType: 'Wedding Band',
    style,
    goldColor: 'Yellow',
    weight: 'Varies by size and width',
    image,
    gallery: [image],
    description,
    specs: [
      { label: 'Band profile', value: style },
      { label: 'Stone material', value: 'Plain Gold (No Stones)' },
      { label: 'Availability', value: 'By inquiry' },
    ],
    weddingBandPreviews,
  }
})

const updatedRingPortraits = new Set([
  'mens-green-accent-indian-head-ring',
  'mens-clear-accent-indian-head-ring',
])

function goldRingImageSlug(slug: string) {
  return updatedRingPortraits.has(slug) ? `${slug}-portrait` : slug
}

const mensGoldRings: Product[] = [
  { slug: 'mens-cuban-link-ring', name: 'Cuban Link Ring', style: 'Cuban Link', karat: '10K',
    ringSizeUs: 10, weight: '7.8 g', stone: 'Cubic zirconia (CZ)',
    description: 'Broad Cuban links alternate between polished gold surfaces and sparkling accents.' },
  { slug: 'mens-pave-cuban-link-ring', name: 'Pavé Cuban Link Ring', style: 'Cuban Link',
    description: 'Wide interlocking links feature rows of pavé-style clear accents framed by polished yellow-gold edges.' },
  { slug: 'mens-lion-head-ring', name: 'Lion Head Ring', style: 'Lion Head', karat: '10K',
    description: 'A forward-facing lion and sculpted mane form a raised face above a polished shank.' },
  { slug: 'mens-black-medallion-lion-ring', name: 'Black Medallion Lion Head Ring', style: 'Lion Head',
    description: 'A contrasting lion relief sits on a black round medallion framed by a patterned gold rim.' },
  { slug: 'mens-two-tone-lion-ring', name: 'Two-Tone Lion Head Ring', style: 'Lion Head',
    description: 'A raised gold lion face is framed by a pale-metal mane and finished with red eye accents.' },
  { slug: 'mens-square-lion-signet-ring', name: 'Square Lion Head Signet Ring', style: 'Lion Head',
    description: 'A sculpted lion fills a square face bordered by rows of clear accents and textured shoulders.' },
  { slug: 'mens-round-halo-lion-ring', name: 'Round Halo Lion Head Ring', style: 'Lion Head',
    description: 'A raised lion medallion is framed by concentric rows of clear accents that extend onto the shoulders.' },
  { slug: 'mens-indian-head-ring', name: 'Multicolor Indian Head Ring', style: 'Indian Head',
    description: 'A sculpted portrait sits beneath a feathered headdress with multicolor marquise accents.' },
  { slug: 'mens-red-accent-indian-head-ring', name: 'Red Accent Indian Head Ring', style: 'Indian Head',
    description: 'A gold portrait is framed by engraved feathers and a fan of deep red marquise accents.' },
  { slug: 'mens-green-accent-indian-head-ring', name: 'Green Accent Indian Head Ring', style: 'Indian Head',
    description: 'Green marquise accents crown a feathered gold portrait, with small red accents at the sides.' },
  { slug: 'mens-clear-accent-indian-head-ring', name: 'Clear Accent Indian Head Ring', style: 'Indian Head',
    description: 'Clear accents highlight the feather tips around a raised gold portrait on a polished shank.' },
  { slug: 'mens-sculpted-indian-head-ring', name: 'Sculpted Indian Head Ring', style: 'Indian Head',
    description: 'An all-gold profile portrait features a carved feather fan and a smoothly tapered shank.' },
  { slug: 'mens-roulette-ring', name: 'Roulette Ring', style: 'Casino',
    description: 'A round roulette motif in red, black, and green is framed by a row of clear accents.' },
  { slug: 'mens-geometric-signet-ring', name: 'Geometric Signet Ring', style: 'Signet', karat: '10K',
    description: 'A square signet face pairs a geometric lattice with clear accents and a polished tapered shank.' },
  { slug: 'mens-pharaoh-head-ring', name: 'Pharaoh Head Ring', style: 'Pharaoh Head',
    description: 'A sculpted pharaoh portrait is framed by a striped headdress with rows of clear accents.' },
].map(({ slug, name, style, description, karat = '14K', ringSizeUs, weight = 'By inquiry', stone }) => {
  const image = `/images/products/${goldRingImageSlug(slug)}-ivory-display.webp`
  return {
    slug,
    name,
    collection: 'Gold',
    karat: karat as Karat,
    type: 'Rings',
    subcategory: "Men's",
    style,
    goldColor: 'Yellow',
    ringSizeUs,
    weight,
    image,
    gallery: [image],
    description,
    specs: [
      { label: 'Style', value: style },
      ...(stone ? [{ label: 'Stone material', value: stone }] : []),
      { label: 'Availability', value: 'By inquiry' },
    ],
    quoteByEmail: true,
  }
})

const goldCzEngagementRings: Product[] = [
  { design: 'round-solitaire', name: 'Round CZ Solitaire Engagement Ring', style: 'Solitaire', tags: ['Solitaire'], shape: 'Round', setting: 'Six prong', karat: '10K',
    description: 'A round brilliant cubic zirconia sits in a six-prong setting on a polished yellow gold band.' },
  { design: 'oval-pave', name: 'Oval CZ Pavé Engagement Ring', style: 'Pavé', tags: ['Solitaire', 'Accents'], shape: 'Oval', setting: 'Prong',
    description: 'An oval cubic zirconia is framed by pavé shoulders on a slim yellow gold band.' },
  { design: 'emerald-bezel', name: 'Emerald-Cut CZ Bezel Engagement Ring', style: 'Solitaire', tags: ['Solitaire'], shape: 'Emerald', setting: 'Bezel',
    description: 'A polished yellow gold bezel frames an emerald-cut cubic zirconia.' },
  { design: 'pear-halo', name: 'Pear CZ Halo Engagement Ring', style: 'Halo', tags: ['Halo'], shape: 'Pear', setting: 'Prong', karat: '10K',
    description: 'A halo of round cubic zirconia follows the outline of a pear-shaped center stone on a smooth yellow gold band.' },
  { design: 'cushion-three-stone', name: 'Cushion CZ Three-Stone Engagement Ring', style: 'Three Stone', tags: ['Three Stone'], shape: 'Cushion', setting: 'Prong',
    description: 'Tapered baguette cubic zirconia flank the cushion-cut center in a polished yellow gold setting.' },
  { design: 'radiant-split-shank', name: 'Radiant CZ Split-Shank Engagement Ring', style: 'Split Shank', tags: ['Split Shank', 'Accents'], shape: 'Radiant', setting: 'Prong',
    description: 'An elongated radiant-cut cubic zirconia sits above a yellow gold split shank with pavé shoulders.' },
].map(({ design, name, style, tags, shape, setting, description, karat = '14K' }) => {
  const slug = `gold-cz-engagement-${design}`
  const image = `/images/products/${slug}.png`
  return {
    slug,
    name,
    collection: 'Gold',
    karat: karat as Karat,
    type: 'Rings',
    subcategory: 'Engagement',
    ringType: 'Engagement',
    goldColor: 'Yellow',
    style,
    ringStyleTags: tags,
    diamondShape: shape as DiamondShape,
    settingType: setting === 'Bezel' ? 'Bezel' : 'Prong',
    weight: 'By inquiry',
    image,
    gallery: [image],
    description,
    specs: [
      { label: 'Metal', value: `${karat} Yellow Gold` },
      { label: 'Stone', value: 'Cubic zirconia (CZ)' },
      { label: 'Setting', value: setting },
      { label: 'Stone shape', value: shape },
    ],
  }
})

const goldGemstoneRings: Product[] = [
  { key: 'ruby', name: 'Oval Ruby Solitaire Ring', stone: 'Ruby', shape: 'Oval', setting: 'Prong', style: 'Solitaire', karat: '10K',
    description: 'An oval red ruby in a four-prong setting on a polished yellow gold band.' },
  { key: 'emerald', name: 'Emerald Bezel Ring', stone: 'Emerald', shape: 'Emerald', setting: 'Bezel', style: 'Solitaire',
    description: 'A rectangular emerald-cut green gemstone framed by a smooth yellow gold bezel.' },
  { key: 'sapphire', name: 'Cushion Sapphire Three-Stone Ring', stone: 'Sapphire', shape: 'Cushion', setting: 'Prong', style: 'Three Stone',
    description: 'A cushion-cut blue sapphire flanked by two round cubic zirconia accents on a polished yellow gold band.', accents: 'Cubic zirconia (CZ)' },
].map(({ key, name, stone, shape, setting, style, description, accents, karat = '14K' }) => {
  const slug = `gold-gemstone-${key}`
  const image = `/images/products/${slug}-front.png`
  return {
    slug, name, collection: 'Gold', karat: karat as Karat, type: 'Rings', subcategory: 'Fancy',
    goldColor: 'Yellow', style, ringStyleTags: ['Gemstone'],
    diamondShape: shape as DiamondShape, settingType: setting as SettingType,
    weight: 'By inquiry', image,
    gallery: [image, `/images/products/${slug}-three-quarter.png`, `/images/products/${slug}-side.png`],
    galleryReferenceNote: 'Design reference photo. Gemstone origin, size and weight subject to confirmation.',
    description,
    specs: [
      { label: 'Metal', value: `${karat} Yellow Gold` },
      { label: 'Stone material', value: stone },
      { label: 'Stone shape', value: shape },
      { label: 'Setting', value: setting },
      ...(accents ? [{ label: 'Accent stones', value: accents }] : []),
    ],
  }
})

const goldMotifRings: Product[] = [
  { key: 'polished-infinity', name: 'Polished Infinity Ring', style: 'Infinity', karat: '10K', stone: 'Plain Gold (No Stones)',
    description: 'Two open loops form a polished infinity symbol on a slim yellow gold band.' },
  { key: 'pave-infinity', name: 'Pavé Infinity Ring', style: 'Infinity', karat: '14K', stone: 'Cubic zirconia (CZ)',
    description: 'Clear pavé accents trace one side of an open infinity motif in polished yellow gold.' },
  { key: 'open-heart', name: 'Open Heart Ring', style: 'Heart', karat: '10K', stone: 'Plain Gold (No Stones)',
    description: 'An open heart outline sits at the center of a slim polished yellow gold band.' },
  { key: 'cz-heart', name: 'Heart-Cut CZ Bezel Ring', style: 'Heart', karat: '14K', stone: 'Cubic zirconia (CZ)',
    description: 'A smooth yellow gold bezel frames a heart-cut cubic zirconia.' },
].map(({ key, name, style, karat, stone, description }) => {
  const slug = `gold-fancy-${key}`
  const image = `/images/products/${slug}-front.webp`
  return {
    slug, name, collection: 'Gold', karat: karat as Karat, type: 'Rings', subcategory: 'Fancy',
    goldColor: 'Yellow', style,
    weight: 'By inquiry', image,
    gallery: [image, `/images/products/${slug}-three-quarter.webp`, `/images/products/${slug}-side.webp`],
    galleryReferenceNote: 'Design reference photo.',
    description,
    specs: [
      { label: 'Metal', value: `${karat} Yellow Gold` },
      { label: 'Stone material', value: stone },
    ],
  }
})

const goldTrioRings: Product[] = [
  { design: 'solitaire', name: 'Round CZ Solitaire Trio Set', style: 'Solitaire', tags: ['Solitaire'], shape: 'Round', setting: 'Prong',
    description: 'A six-prong round CZ engagement ring with a slim polished wedding band and a wider domed band.' },
  { design: 'oval', name: 'Oval CZ Pavé Trio Set', style: 'Pavé', tags: ['Solitaire', 'Accents', 'Pavé'], shape: 'Oval',
    description: 'An oval CZ engagement ring with pavé shoulders, a matching pavé band, and a wider beveled band.' },
  { design: 'bezel', name: 'Emerald-Cut CZ Bezel Trio Set', style: 'Bezel', tags: ['Solitaire', 'Bezel'], shape: 'Emerald', setting: 'Bezel',
    description: 'An emerald-cut CZ engagement ring in a polished bezel, paired with a slim contour band and a wider flat band.' },
  { design: 'halo', name: 'Pear CZ Halo Trio Set', style: 'Halo', shape: 'Pear',
    description: 'A pear-shaped CZ halo engagement ring with a slim chevron band and a wider polished band.' },
  { design: 'cushion', name: 'Cushion CZ Three-Stone Trio Set', style: 'Three Stone', shape: 'Cushion',
    description: 'A cushion-cut CZ engagement ring with tapered baguette accents, a slim polished band, and a wider grooved band.' },
  { design: 'radiant', name: 'Radiant CZ Split-Shank Trio Set', style: 'Split Shank', tags: ['Split Shank', 'Accents', 'Pavé'], shape: 'Radiant',
    description: 'A radiant-cut CZ engagement ring with split pavé shoulders, a curved pavé band, and a wider smooth band.' },
  { design: 'vintage', name: 'Vintage CZ Milgrain Trio Set', style: 'Vintage', shape: 'Round',
    description: 'A round CZ engagement ring with scalloped detailing, paired with two milgrain wedding bands.' },
  { design: 'crossover', name: 'Round CZ Crossover Trio Set', style: 'Crossover', tags: ['Crossover', 'Accents'], shape: 'Round',
    description: 'A round CZ engagement ring pairs with two wide wedding bands with sweeping rows of clear accents.',
    coverSuffix: '-v2', alternateViews: ['stacked'] },
].map(({ design, name, style, tags, shape, setting, description, coverSuffix = '', alternateViews = [] }) => {
  const slug = `gold-trio-ring-${design}`
  const image = `/images/products/${slug}${coverSuffix}.png`
  return {
    slug,
    name,
    collection: 'Gold',
    karat: '14K',
    type: 'Rings',
    subcategory: 'Trio Sets',
    goldColor: 'Yellow',
    style,
    ringStyleTags: tags ?? [style],
    diamondShape: shape as DiamondShape,
    settingType: setting as SettingType | undefined,
    weight: 'By inquiry',
    image,
    gallery: [image, ...alternateViews.map((view) => `/images/products/${slug}-${view}.png`)],
    description,
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Stone', value: 'Cubic zirconia (CZ)' },
      { label: 'Stone shape', value: shape },
      ...(setting ? [{ label: 'Setting', value: setting }] : []),
      { label: 'Set includes', value: 'Engagement ring and two wedding bands' },
    ],
  }
})

function pendantGallery(slug: string, coverImage: string, wornView = 'worn', includeSide = false) {
  const backImage = `/images/products/${slug}-back-ivory.webp`
  const sideImage = `/images/products/${slug}-side-gallery.webp`
  const wornImage = `/images/products/${slug}-${wornView}-ivory.webp`
  return {
    gallery: [coverImage, backImage, ...(includeSide ? [sideImage] : []), wornImage],
    galleryCaptions: {
      [backImage]: 'Back view reference',
      ...(includeSide ? { [sideImage]: 'Side view reference' } : {}),
      [wornImage]: 'Model reference',
    },
  }
}

const sizedJesusPendants: Product[] = [
  {
    design: 'sculpted',
    name: 'Sculpted Jesus Head Pendant',
    description: 'A sculpted Jesus portrait with carved hair, beard, and a crown of thorns.',
    sizes: [{ heightMm: 20, weight: '2.5 g' }, { heightMm: 25, weight: '3.8 g' }, { heightMm: 30, weight: '5.4 g' }],
  },
  {
    design: 'framed',
    name: 'Oval Framed Jesus Head Pendant',
    description: 'A raised Jesus portrait framed by an oval rope border.',
    sizes: [{ heightMm: 20, weight: '3.0 g' }, { heightMm: 25, weight: '4.5 g' }, { heightMm: 30, weight: '6.3 g' }],
  },
].map(({ design, name, description, sizes }) => {
  const slug = `gold-pendant-jesus-head-${design}`
  const image = `/images/products/${slug}-ivory.webp`
  return {
    slug,
    name,
    collection: 'Gold',
    karat: '14K',
    type: 'Pendants',
    goldCategory: 'Jesus Faces',
    style: 'Jesus Head',
    goldColor: 'Yellow',
    weight: 'Varies by height',
    pendantSizes: sizes,
    image,
    ...pendantGallery(slug, image, 'worn', true),
    description,
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Style', value: 'Jesus Head' },
      { label: 'Included', value: 'Pendant only' },
    ],
  }
})

const plainCrossSizeOptions: PendantSize[] = [
  { id: 'small', label: 'Small', heightMm: 20, widthMm: 12, weight: '1.4 g' },
  { id: 'medium', label: 'Medium', heightMm: 25, widthMm: 15, weight: '2.0 g' },
  { id: 'large', label: 'Large', heightMm: 30, widthMm: 18, weight: '2.8 g' },
].map((size) => ({
  ...size,
  referenceImage: '/images/products/gold-pendant-plain-cross-ivory.webp',
  referenceScale: size.heightMm / 30,
  mockMeasurements: true,
}))

const twoToneJesusReferences: Product[] = [
  {
    slug: 'gold-pendant-jesus-two-tone',
    name: 'Two-Tone Jesus Face Pendant',
    image: '/images/products/gold-pendant-jesus-two-tone-reference.png',
    sideImage: '/images/products/gold-pendant-jesus-two-tone-side-reference.png',
    description: 'A sculpted Jesus portrait with a yellow-tone face and contrasting white-tone crown and bail.',
    sizeWeights: ['3.4g', '4.7g', '6.1g'],
    stoneMaterial: 'Plain Gold (No Stones)',
  },
  {
    slug: 'gold-pendant-jesus-two-tone-cz',
    name: 'Two-Tone CZ Jesus Face Pendant',
    image: '/images/products/gold-pendant-jesus-two-tone-cz-reference.png',
    sideImage: '/images/products/gold-pendant-jesus-two-tone-cz-side-reference.png',
    description: 'A two-tone Jesus face design with cubic zirconia accents along the crown and bail.',
    sizeWeights: ['3.6g', '5.0g', '6.5g'],
    stoneMaterial: 'Cubic zirconia (CZ)',
  },
].map(({ sizeWeights, sideImage, stoneMaterial, ...reference }) => ({
  ...reference,
  collection: 'Gold',
  type: 'Pendants',
  gallery: [reference.image, sideImage],
  galleryCaptions: { [reference.image]: 'Front view reference', [sideImage]: 'Side view reference' },
  goldCategory: 'Jesus Faces',
  weight: 'By inquiry',
  showPendantSizeCards: true,
  karat: '14K',
  defaultPendantSizeId: 'medium',
  pendantSizes: ['Small', 'Medium', 'Large'].map((label, index) => ({
    id: label.toLowerCase(),
    label,
    weight: sizeWeights[index],
    referenceImage: reference.image,
    referenceScale: [0.68, 0.84, 1][index],
    mockMeasurements: true,
  })),
  specs: [{ label: 'Metal color', value: 'Two-Tone' }, { label: 'Stone material', value: stoneMaterial }],
  galleryReferenceNote: 'Design reference. Confirm specifications and availability with your quote.',
}))

const tenKGoldPendantReferences: Product[] = [
  {
    slug: 'gold-pendant-jesus-face-10k',
    name: '10K Classic Jesus Face Pendant',
    goldCategory: 'Jesus Faces',
    style: 'Sculpted Relief',
    description: 'A sculpted portrait with swept hair, a crown of thorns, and a polished oval bail.',
  },
  {
    slug: 'gold-pendant-beveled-cross-10k',
    name: '10K Polished Cross Pendant',
    goldCategory: 'Crosses',
    style: 'Beveled Cross',
    description: 'A polished yellow gold cross with beveled edges and softly squared tips.',
  },
].map((design) => ({
  ...design,
  collection: 'Gold',
  type: 'Pendants',
  karat: '10K',
  goldColor: 'Yellow',
  weight: 'By inquiry',
  image: `/images/products/${design.slug}-reference.png`,
  galleryReferenceNote: 'Design reference. Confirm specifications and availability with your quote.',
  specs: [
    { label: 'Metal', value: '10K Yellow Gold' },
    { label: 'Stone material', value: 'Plain Gold (No Stones)' },
  ],
}))

const goldPendants: Product[] = [
{ design: 'flared-cross', name: 'Flared Cross Pendant', category: 'Crosses', style: 'Flared Cross', weight: '2.8 g',
    description: 'A polished cross with softly flared tips and beveled edges.' },
  { design: 'beveled-cross', name: 'Beveled Cross Pendant', category: 'Crosses', style: 'Beveled Cross', weight: 'By inquiry', referenceViews: true,
    description: 'A polished yellow gold cross with squared ends and broad beveled edges.' },
  { design: 'plain-cross', name: 'Plain Cross Pendant', category: 'Crosses', style: 'Plain Cross', weight: 'By inquiry', referenceViews: true,
    description: 'A slim yellow gold cross with smooth, polished bars and softly rounded ends.' },
  { design: 'crucifix', name: 'Crucifix Pendant', category: 'Crosses', style: 'Crucifix', weight: 'By inquiry', referenceViews: true,
    description: 'A yellow gold crucifix with a sculpted figure of Jesus and a polished reverse.' },
  { design: 'saint-michael', name: 'Saint Michael Medal', category: 'Saints', style: 'Saint Michael', weight: '4.2 g',
    description: 'An oval medal with a sculpted relief of Saint Michael framed by a fine beaded rim.' },
  { design: 'jesus-face', name: 'Jesus Face Pendant', category: 'Jesus Faces', style: 'Sculpted Relief', weight: '4.6 g',
    description: 'A sculpted portrait of Jesus with flowing hair and a crown of thorns.' },
  { design: 'saint-christopher', name: 'Saint Christopher Medal', category: 'Saints', style: 'Saint Christopher', weight: 'By inquiry', referenceViews: true,
    description: 'A round medal with a beaded rim and a sculpted relief of Saint Christopher carrying the Christ Child.' },
  { design: 'saint-benedict', name: 'Saint Benedict Medal', category: 'Saints', style: 'Saint Benedict', weight: 'By inquiry', referenceViews: true,
    description: 'A round medal depicting Saint Benedict in monastic robes with a cross and book, framed by a stepped rim.' },
  { design: 'saint-anthony', name: 'Saint Anthony Medal', category: 'Saints', style: 'Saint Anthony', weight: 'By inquiry', referenceViews: true,
    description: 'An oval medal depicting Saint Anthony of Padua holding the Christ Child and lilies.' },
  { design: 'guadalupe', name: 'Our Lady of Guadalupe Medal', category: 'Virgin Mary', style: 'Guadalupe', weight: '3.5 g',
    description: 'An oval medal showing Our Lady of Guadalupe with folded hands and a radiant border.' },
  { design: 'guardian-angel', name: 'Guardian Angel Pendant', category: 'Angels', style: 'Guardian Angel', weight: '2.7 g',
    description: 'A sculpted praying angel with feathered wings and a polished gold bail.' },
  { design: 'openwork-hamsa', name: 'Openwork Hamsa Pendant', category: 'Religious Medals', style: 'Hamsa', weight: '2.1 g',
    description: 'An openwork Hamsa with a centered eye motif and a polished gold outline.' },
  { design: 'hamsa-medal', name: 'Hamsa Medal Pendant', category: 'Religious Medals', style: 'Hamsa', weight: '3.2 g',
    description: 'A round medal with a raised Hamsa motif and a polished rim.' },
  { design: 'open-star-of-david', name: 'Open Star of David Pendant', category: 'Religious Medals', style: 'Star of David', weight: '1.9 g',
    description: 'Two interlocking triangles form an open six-pointed Star of David.' },
  { design: 'star-of-david-medal', name: 'Star of David Medal Pendant', category: 'Religious Medals', style: 'Star of David', weight: '3.1 g',
    description: 'A round medal with a raised Star of David and a polished rim.' },
  { design: 'initial-a', name: 'Initial A Pendant', category: 'Initials & Names', style: 'Initials', weight: '1.6 g',
    description: 'A polished capital A in a classic serif style.' },
  { design: 'leo-zodiac', name: 'Leo Zodiac Medal', category: 'Zodiac', style: 'Leo', weight: '3.3 g',
    description: 'A round gold medal with a raised Leo glyph.' },
  { design: 'puffed-heart', name: 'Puffed Heart Pendant', category: 'Hearts', style: 'Puffed Heart', weight: '2.5 g',
    description: 'A softly rounded heart with a smooth, high-polish finish.' },
  { design: 'butterfly', name: 'Butterfly Pendant', category: 'Animals', style: 'Butterfly', weight: '2.2 g',
    description: 'An openwork butterfly with a symmetrical pattern in its wings.' },
  { design: 'elephant', name: 'Elephant Pendant', category: 'Animals', style: 'Elephant', weight: '2.6 g',
    description: 'A polished elephant with a raised trunk and a finely engraved ear.' },
  { design: 'infinity', name: 'Infinity Pendant', category: 'Symbols & Charms', style: 'Infinity', weight: '1.8 g',
    description: 'A polished infinity loop with a gently twisted center.' },
  { design: 'sunburst-medallion', name: 'Sunburst Medallion Pendant', category: 'Symbols & Charms', style: 'Sunburst', weight: '3.7 g',
    description: 'A round medallion with a raised sun, fine radiating lines, and a polished rim.' },
].map(({ design, name, category, style, description, weight, referenceViews }) => {
  const slug = `gold-pendant-${design}`
  const image = `/images/products/${slug}-ivory.webp`
  return {
    slug,
    name,
    collection: 'Gold',
    type: 'Pendants',
    goldCategory: category,
    goldColor: 'Yellow',
    style,
    karat: '14K',
    weight,
    image,
    ...(design === 'plain-cross' ? { pendantSizes: plainCrossSizeOptions, defaultPendantSizeId: 'medium' } : {}),
    ...(referenceViews ? {
      gallery: [image, `/images/products/${slug}-back-ivory.webp`, `/images/products/${slug}-angled-ivory.webp`],
      galleryCaptions: {
        [image]: 'Front reference',
        [`/images/products/${slug}-back-ivory.webp`]: 'Back reference',
        [`/images/products/${slug}-angled-ivory.webp`]: 'Angled reference',
      },
    } : pendantGallery(slug, image, design === 'saint-michael' ? 'worn-close' : 'worn', true)),
    description,
    specs: [
      { label: 'Metal color', value: 'Yellow Gold' },
      { label: 'Style', value: style },
      { label: 'Included', value: 'Pendant only' },
    ],
  }
})

const goldEarrings: Product[] = [
  { style: 'Classic Hoops', design: 'classic-hoops', category: 'Hoops',
    description: 'Smooth, round yellow gold hoops with a polished finish.' },
  { style: 'Diamond-Cut Hoops', design: 'diamond-cut-hoops', category: 'Hoops',
    photoSuffix: '-leaf-scaled',
    description: 'Leaf-shaped diamond-cut facets brighten the textured lower arc of each polished yellow gold hoop.' },
  { style: 'Bamboo Hoops', design: 'bamboo-hoops', category: 'Hoops',
    description: 'Sculpted bamboo segments give these round yellow gold hoops a raised texture.' },
  { style: 'Iced CZ Hoops', design: 'iced-cz-hoops', category: 'Hoops', stone: 'Cubic zirconia (CZ)',
    description: 'Round yellow gold hoops with closely set clear CZ across the front.' },
  { style: 'Plain Huggies', design: 'plain-huggies', category: 'Huggies',
    description: 'Compact yellow gold huggies with a smooth, polished face.' },
  { style: 'CZ Huggies', design: 'cz-huggies', category: 'Huggies', stone: 'Cubic zirconia (CZ)',
    description: 'A single row of clear CZ accents the front of each yellow gold huggie.' },
  { style: 'Gemstone Huggies', design: 'gemstone-huggies', category: 'Huggies', stone: 'Green stone accents',
    description: 'Small oval green stones accent a pair of polished yellow gold huggies.' },
  { style: 'Plain Drops', design: 'plain-drops', category: 'Drops & Dangles',
    description: 'A polished yellow gold teardrop hangs from a rounded stud.' },
  { style: 'CZ Drops', design: 'cz-drops', category: 'Drops & Dangles', stone: 'Cubic zirconia (CZ)',
    description: 'A pear-cut clear CZ drop hangs in a slim yellow gold bezel.' },
  { style: 'Charm Dangles', design: 'charm-dangles', category: 'Drops & Dangles',
    description: 'Polished yellow gold star charms hang from small hinged hoops.' },
].map(({ style, design, category, description, stone, photoSuffix }) => {
  const slug = `gold-earrings-${design}`
  const image = `/images/products/${slug}${photoSuffix ?? (category === 'Hoops' ? '-front-side' : '')}-ivory.webp`
  return {
    slug,
    name: style,
    collection: 'Gold',
    type: 'Earrings',
    goldCategory: category,
    goldColor: 'Yellow',
    style,
    weight: 'By inquiry',
    image,
    gallery: [image],
    description,
    specs: [
      { label: 'Metal color', value: 'Yellow Gold' },
      ...(stone ? [{ label: 'Stone', value: stone }] : []),
      { label: 'Included', value: 'Pair' },
    ],
  }
})

const diamondTennisDesigns: {
  color: MetalColor
  length: number
  caratWeight: number
  estimatedPriceUsd: number
  design?: { slug: string; label: string; description: string }
}[] = [
  { color: 'Yellow', length: 18, caratWeight: 5, estimatedPriceUsd: 3790 },
  { color: 'White', length: 16, caratWeight: 3, estimatedPriceUsd: 2490 },
  { color: 'Rose', length: 20, caratWeight: 7, estimatedPriceUsd: 5690 },
  {
    color: 'White', length: 17, caratWeight: 4, estimatedPriceUsd: 3490,
    design: { slug: 'bezel', label: 'Bezel-Set', description: 'Round natural diamonds individually framed in polished white gold bezels.' },
  },
  {
    color: 'Yellow', length: 19, caratWeight: 8, estimatedPriceUsd: 6890,
    design: { slug: 'graduated', label: 'Graduated', description: 'Round natural diamonds gradually increase in size toward the center of this yellow gold chain.' },
  },
  {
    color: 'Rose', length: 18, caratWeight: 6, estimatedPriceUsd: 4490,
    design: { slug: 'round-and-baguette', label: 'Round & Baguette', description: 'Alternating round and baguette natural diamonds set in a single row of rose gold.' },
  },
]

const naturalDiamondTennisChains = diamondTennisDesigns.map(({ color, length, caratWeight, estimatedPriceUsd, design }): Product => {
  const slug = ['diamond-tennis-chain', design?.slug, color.toLowerCase(), 'gold'].filter(Boolean).join('-')
  const image = `/images/products/${slug}-bust-reference.png`
  const flatImage = design ? undefined : `/images/products/${slug}-reference.png`
  const lifestyleImage = !design && color === 'White'
    ? `/images/products/${slug}-lifestyle-reference.png`
    : `/images/products/${slug}-on-model.webp`
  return {
    slug,
    name: [`${color} Gold`, design?.label, 'Diamond Tennis Chain'].filter(Boolean).join(' '),
    collection: 'Diamond',
    type: 'Chains',
    subcategory: 'Tennis',
    style: 'Tennis',
    goldColor: color,
    totalCaratWeight: caratWeight,
    estimatedPriceUsd,
    weight: 'By inquiry',
    image,
    galleryPortraitImages: [image, lifestyleImage],
    gallery: [image, lifestyleImage, flatImage].filter((photo): photo is string => photo != null),
    galleryCaptions: {
      [image]: 'Draped view',
      [lifestyleImage]: 'On model',
      ...(flatImage ? { [flatImage]: 'Flat view with clasp' } : {}),
    },
    description: design?.description ?? `A single row of round natural diamonds in ${color.toLowerCase()} gold.`,
    specs: [
      { label: 'Stone', value: 'Natural Diamond' },
      { label: 'Length', value: `${length}″` },
      { label: 'Total Carat Weight', value: `${caratWeight.toFixed(2)} ctw` },
    ],
  }
})

const naturalDiamondMiamiCubanChains: Product[] = ([
  { color: 'White', length: 20, caratWeight: 6, estimatedPriceUsd: 6990 },
  { color: 'Yellow', length: 22, caratWeight: 9, estimatedPriceUsd: 9790 },
] satisfies { color: MetalColor; length: number; caratWeight: number; estimatedPriceUsd: number }[]).map(({ color, length, caratWeight, estimatedPriceUsd }): Product => {
  const slug = `diamond-miami-cuban-chain-${color.toLowerCase()}-gold`
  const image = `/images/products/${slug}-bust-reference.png`
  const lifestyleImage = color === 'White'
    ? `/images/products/${slug}-lifestyle-reference.png`
    : `/images/products/${slug}-on-model.webp`
  const gallery = [image, lifestyleImage]
  return {
    slug,
    name: `14K ${color} Gold Diamond Miami Cuban Chain`,
    collection: 'Diamond',
    type: 'Chains',
    subcategory: 'Miami Cuban',
    style: 'Miami Cuban',
    karat: '14K',
    goldColor: color,
    totalCaratWeight: caratWeight,
    estimatedPriceUsd,
    weight: 'By inquiry',
    image,
    gallery,
    galleryPortraitImages: gallery,
    galleryCaptions: {
      [image]: 'Draped view',
      [lifestyleImage]: 'On model',
    },
    description: `Broad, interlocking Miami Cuban links in 14K ${color.toLowerCase()} gold with pavé-set natural diamonds.`,
    specs: [
      { label: 'Stone', value: 'Natural Diamond' },
      { label: 'Length', value: `${length}″` },
      { label: 'Total Carat Weight', value: `${caratWeight.toFixed(2)} ctw` },
    ],
  }
})

const tenKDiamondChainDesigns: {
  slug: string
  framedImage?: boolean
  name: string
  category: 'Tennis' | 'Miami Cuban' | 'Fancy'
  color?: MetalColor
  twoTone?: string
  description: string
}[] = [
  { slug: 'yellow-gold-tennis', name: 'Yellow Gold Diamond Tennis Chain', category: 'Tennis', color: 'Yellow', description: 'A slim yellow gold tennis chain with round diamonds in individual prong settings.' },
  { slug: 'white-gold-tennis', name: 'White Gold Diamond Tennis Chain', category: 'Tennis', color: 'White', description: 'A fine white gold tennis chain with a continuous row of round diamonds.' },
  { slug: 'white-gold-cuban', name: 'White Gold Diamond Miami Cuban Chain', category: 'Miami Cuban', color: 'White', description: 'Broad, interlocking white gold Miami Cuban links with pavé-set natural diamonds.' },
  { slug: 'yellow-gold-paperclip', name: 'Yellow Gold Diamond Paperclip Chain', category: 'Fancy', color: 'Yellow', description: 'Elongated yellow gold links alternate between polished and diamond-set finishes.' },
  { slug: 'white-gold-round-tennis', name: 'White Gold Round Diamond Tennis Chain', category: 'Tennis', color: 'White', description: 'Round diamonds in individual white gold settings form a pronounced single row.' },
  { slug: 'yellow-gold-bezel-tennis', name: 'Yellow Gold Bezel Diamond Tennis Chain', category: 'Tennis', color: 'Yellow', description: 'A single row of round diamonds individually framed in polished yellow gold bezels.' },
  { slug: 'rose-gold-clover-station', framedImage: true, name: 'Two-Tone Diamond Clover Station Chain', category: 'Fancy', twoTone: 'White & Rose Gold', description: 'A fine white gold chain with rose gold diamond clover stations.' },
  { slug: 'yellow-gold-flower-station', name: 'Two-Tone Diamond Flower Station Chain', category: 'Fancy', twoTone: 'White & Yellow Gold', description: 'Yellow gold diamond flowers are spaced along a fine white gold chain.' },
  { slug: 'rose-gold-heart-station', name: 'Two-Tone Diamond Heart Station Chain', category: 'Fancy', twoTone: 'White & Rose Gold', description: 'A fine white gold chain with rose gold diamond heart stations.' },
]

const tenKDiamondChains = tenKDiamondChainDesigns.map(({ slug: designSlug, framedImage, name, category, color, twoTone, description }): Product => {
  const slug = `diamond-chain-10k-${designSlug}`
  const image = `/images/products/${slug}${framedImage ? '-framed.webp' : '.png'}`
  const lifestyleImage = `/images/products/${slug}-on-model.webp`
  const gallery = [image, lifestyleImage]
  return {
    slug,
    name: `10K ${name}`,
    collection: 'Diamond',
    type: 'Chains',
    subcategory: category,
    karat: '10K',
    goldColor: color,
    weight: 'By inquiry',
    image,
    gallery,
    galleryPortraitImages: gallery,
    galleryCaptions: {
      [image]: 'Draped view',
      [lifestyleImage]: 'On model',
    },
    description,
    specs: [
      { label: 'Stone', value: 'Natural Diamond' },
      ...(twoTone ? [{ label: 'Metal Color', value: twoTone }] : []),
    ],
  }
})

export const products: Product[] = [
  ...naturalDiamondTennisChains,
  ...naturalDiamondMiamiCubanChains,
  ...tenKDiamondChains,
  {
    slug: 'cuban-link-chain-14k',
    name: 'Miami Cuban Link Chain',
    collection: 'Gold',
    karat: '14K',
    type: 'Chains',
    subcategory: 'Assorted',
    style: 'Miami Cuban',
    goldCategory: 'Assorted',
    weight: 'Varies by size & construction',
    image: '/images/products/gold-cuban-link-chain-14k-catalog.webp',
    gallery: ['/images/products/gold-cuban-link-chain-14k-catalog.webp'],
    description:
      'Closely interlocking rounded links give this Miami Cuban chain its substantial profile.',
    specs: [
      { label: 'Metal', value: '14K Gold' },
      { label: 'Width range', value: '4 mm – 8 mm' },
      { label: 'Construction', value: 'Solid or Hollow' },
      { label: 'Colors', value: 'Yellow; White in solid only' },
      { label: 'Clasp', value: 'Box with safety' },
      { label: 'Finish', value: 'High polish' },
    ],
    lengths: ['16"', '18"', '20"', '22"', '24"'],
    variants: [
      { id: 'miami-cuban-solid-yellow', construction: 'Solid', color: 'Yellow', finish: 'Plain', image: '/images/products/gold-cuban-link-chain-14k-catalog.webp' },
      { id: 'miami-cuban-solid-white', construction: 'Solid', color: 'White', finish: 'Plain', image: '/images/products/miami-cuban-solid-white.webp' },
      { id: 'miami-cuban-hollow-yellow', construction: 'Hollow', color: 'Yellow', finish: 'Plain', image: '/images/products/miami-cuban-hollow-yellow.webp' },
    ],
  },
  {
    slug: 'cuban-curb-chain-14k',
    name: 'Cuban Curb Chain',
    collection: 'Gold',
    karat: '14K',
    type: 'Chains',
    subcategory: 'Assorted',
    style: 'Cuban Curb',
    goldCategory: 'Assorted',
    weight: 'Varies by size & construction',
    image: '/images/products/cuban-curb-solid-regular-yellow.webp',
    gallery: ['/images/products/cuban-curb-solid-regular-yellow.webp'],
    galleryCaptions: {
      '/images/products/cuban-curb-solid-yellow-flat-reference.png': 'Link close-up',
      '/images/products/cuban-curb-solid-white-flat-reference.png': 'Link close-up',
      '/images/products/cuban-curb-solid-pave-link-detail.png': 'Pavé link close-up',
    },
    galleryCloseups: {
      '/images/products/cuban-curb-solid-yellow-flat-reference.png': { x: 50, y: 88, scale: 3 },
      '/images/products/cuban-curb-solid-white-flat-reference.png': { x: 50, y: 88, scale: 3 },
      '/images/products/cuban-curb-solid-pave-link-detail.png': { x: 50, y: 65, scale: 3 },
    },
    description: 'Elongated interlocking links define this Cuban curb chain.',
    specs: [
      { label: 'Metal', value: '14K Gold' },
      { label: 'Construction', value: 'Solid or Hollow' },
      { label: 'Gold finishes', value: 'Regular or Pavé (no stones)' },
      { label: 'Pavé pattern', value: 'Small white-toned link faces; polished yellow gold elsewhere' },
      { label: 'Gold colors', value: 'Yellow and White in solid regular; Yellow in hollow and pavé' },
      { label: 'Sizes & weight', value: 'Confirmed with wholesale quote' },
    ],
    diamondType: 'None',
    variants: [
      { id: 'cuban-curb-solid-regular-yellow', construction: 'Solid', surface: 'Regular', color: 'Yellow', finish: 'Plain', image: '/images/products/cuban-curb-solid-regular-yellow.webp', gallery: ['/images/products/cuban-curb-solid-yellow-flat-reference.png'] },
      { id: 'cuban-curb-solid-regular-white', construction: 'Solid', surface: 'Regular', color: 'White', finish: 'Plain', image: '/images/products/cuban-curb-solid-white-assortment-reference.png', gallery: ['/images/products/cuban-curb-solid-white-flat-reference.png'], referenceNote: 'White Gold design reference. Selected dimensions are shown for reference.' },
      { id: 'cuban-curb-solid-pave-yellow', construction: 'Solid', surface: 'Pavé', color: 'Yellow', finish: 'Plain', image: '/images/products/cuban-curb-solid-pave-assortment-reference.png', gallery: ['/images/products/cuban-curb-solid-pave-link-detail.png'] },
      { id: 'cuban-curb-hollow-regular-yellow', construction: 'Hollow', surface: 'Regular', color: 'Yellow', finish: 'Plain', image: '/images/products/cuban-curb-hollow-regular-yellow.webp' },
      { id: 'cuban-curb-hollow-pave-yellow', construction: 'Hollow', surface: 'Pavé', color: 'Yellow', finish: 'Plain', image: '/images/products/cuban-curb-hollow-pave-localized.webp' },
    ],
  },
  {
    slug: 'figaro-chain-14k',
    name: 'Figaro Chain',
    collection: 'Gold',
    karat: '14K',
    type: 'Chains',
    subcategory: 'Assorted',
    style: 'Figaro',
    goldCategory: 'Assorted',
    weight: 'Varies by size & construction',
    image: '/images/products/figaro-chain-14k-ivory-display.webp',
    chainDisplay: {
      construction: 'Solid',
      widthsMm: [2, 3, 4, 5, 6],
      minLengthInches: 16,
      maxLengthInches: 26,
      imageAlt: 'Five solid yellow gold Figaro chains layered on a necklace display, from 2 mm to 6 mm',
    },
    gallery: ['/images/products/figaro-chain-14k-ivory-display.webp'],
    description: 'A classic Figaro chain with a repeating three-short, one-long link pattern.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Construction', value: 'Solid or Hollow' },
      { label: 'Pattern', value: 'Three short links / one elongated link' },
      { label: 'Widths', value: '2, 3, 4, 5 and 6 mm, solid or hollow' },
      { label: 'Lengths', value: '16–26 in, offered in every width' },
      { label: 'Weight', value: 'Confirmed with wholesale quote' },
    ],
    variants: [
      {
        id: 'figaro-solid-yellow', construction: 'Solid', color: 'Yellow', finish: 'Plain',
        image: '/images/products/figaro-chain-14k-ivory-display.webp', imageFit: 'contain',
        gallery: ['/images/products/figaro-chain-14k-ivory-display.webp'],
        sizeGuide: figaroSizeGuide('solid'),
      },
      {
        id: 'figaro-hollow-yellow', construction: 'Hollow', color: 'Yellow', finish: 'Plain',
        image: '/images/products/figaro-hollow-neck-assortment.webp', imageFit: 'contain',
        gallery: ['/images/products/figaro-hollow-neck-assortment.webp'],
        sizeGuide: figaroSizeGuide('hollow'),
      },
    ],
  },
  {
    slug: 'box-link-chain-14k',
    name: 'Box Link Chain',
    collection: 'Gold',
    karat: '14K',
    type: 'Chains',
    subcategory: 'Assorted',
    style: 'Box / David Yurman Style',
    goldCategory: 'Assorted',
    weight: 'Varies by size',
    image: '/images/products/box-link-hollow-yellow.webp',
    gallery: ['/images/products/box-link-hollow-yellow.webp'],
    galleryCaptions: {
      '/images/products/box-link-hollow-yellow.webp': 'Link close-up',
      '/images/products/box-link-hollow-white.webp': 'Link close-up',
      '/images/products/box-link-hollow-rose.webp': 'Link close-up',
    },
    galleryCloseups: {
      '/images/products/box-link-hollow-yellow.webp': { x: 50, y: 88, scale: 3.5 },
      '/images/products/box-link-hollow-white.webp': { x: 50, y: 88, scale: 3.5 },
      '/images/products/box-link-hollow-rose.webp': { x: 50, y: 88, scale: 3.5 },
    },
    description: 'Articulated geometric links define this box chain, known in the showroom as the David Yurman-style chain.',
    specs: [
      { label: 'Metal', value: '14K Gold' },
      { label: 'Link style', value: 'Box links' },
      { label: 'Construction', value: 'Solid only' },
      { label: 'Colors', value: 'Yellow, White, Rose' },
      { label: 'Sizes & weight', value: 'Confirmed with wholesale quote' },
    ],
    variants: [
      { id: 'box-link-solid-yellow', galleryAssetKey: 'box-link-hollow-yellow', construction: 'Solid', referenceNote: 'Design reference photo. Construction is not visible.', color: 'Yellow', finish: 'Plain', image: '/images/products/box-link-hollow-yellow.webp' },
      { id: 'box-link-solid-white', galleryAssetKey: 'box-link-hollow-white', construction: 'Solid', referenceNote: 'Design reference photo. Construction is not visible.', color: 'White', finish: 'Plain', image: '/images/products/box-link-hollow-white.webp' },
      { id: 'box-link-solid-rose', galleryAssetKey: 'box-link-hollow-rose', construction: 'Solid', referenceNote: 'Design reference photo. Construction is not visible.', color: 'Rose', finish: 'Plain', image: '/images/products/box-link-hollow-rose.webp' },
    ],
  },
  {
    slug: 'rope-chain-14k',
    name: 'Rope Chain',
    collection: 'Gold',
    karat: '14K',
    type: 'Chains',
    subcategory: 'Assorted',
    style: 'Rope',
    goldCategory: 'Assorted',
    weight: 'Varies by size & construction',
    image: '/images/products/gold-rope-chain-10k-catalog.webp',
    gallery: ['/images/products/gold-rope-chain-10k-catalog.webp'],
    description:
      'A classic rope chain with a twisted profile. Diamond-cut facets add extra sparkle.',
    specs: [
      { label: 'Metal', value: '14K Gold' },
      { label: 'Width range', value: '2 mm – 4 mm' },
      { label: 'Clasp', value: 'Lobster' },
    ],
    lengths: ['16"', '18"', '20"', '22"', '24"'],
    variants: [
      { construction: 'Solid', cut: 'Regular', color: 'Yellow', finish: 'Plain', image: '/images/products/gold-rope-chain-10k-catalog.webp' },
      { construction: 'Solid', cut: 'Regular', color: 'Rose', finish: 'Plain', image: '/images/products/rope-solid-regular-rose.webp' },
      { construction: 'Solid', cut: 'Regular', color: 'White', finish: 'Plain', image: '/images/products/rope-solid-regular-white.webp' },
      { construction: 'Solid', cut: 'Diamond-Cut', color: 'Yellow', finish: 'Plain', image: '/images/products/rope-solid-diamond-cut-yellow.webp' },
      { construction: 'Hollow', cut: 'Regular', color: 'Yellow', finish: 'Plain', image: '/images/products/gold-rope-chain-10k-catalog.webp' },
      { construction: 'Hollow', cut: 'Diamond-Cut', color: 'Yellow', finish: 'Plain', image: '/images/products/rope-hollow-diamond-cut-yellow.webp' },
    ],
  },
  {
    slug: 'figaro-bracelet-10k',
    name: 'Figaro Link Bracelet',
    collection: 'Gold',
    karat: '10K',
    type: 'Bracelets',
    subcategory: 'Regular',
    goldCategory: 'Assorted',
    style: 'Figaro',
    weight: 'Varies by size',
    image: figaroBraceletOverview,
    gallery: [
      figaroBraceletOverview,
      figaroBraceletImage,
      '/images/products/gold-figaro-bracelet-10k-limestone.png',
    ],
    description:
      'Solid 10K yellow gold Figaro bracelet with alternating links, a high-polish finish, and a lobster clasp.',
    specs: [
      { label: 'Metal', value: '10K Yellow Gold' },
      { label: 'Width range', value: '3 mm – 6 mm' },
      { label: 'Clasp', value: 'Lobster' },
      { label: 'Finish', value: 'High polish' },
    ],
    lengths: ['7"', '7.5"', '8"', '8.5"'],
    variants: [
      { construction: 'Solid', color: 'Yellow', finish: 'Plain', sizeGuide: figaroBraceletSizeGuide },
      { construction: 'Hollow', color: 'Yellow', finish: 'Plain', availabilityByInquiry: true, sizeGuide: figaroBraceletSizeGuide },
    ],
    quoteByEmail: true,
    showLengthAssortment: true,
  },
  {
    slug: 'franco-id-bracelet-14k',
    name: 'Franco ID Bracelet',
    collection: 'Gold',
    karat: '14K',
    type: 'Bracelets',
    subcategory: 'ID',
    goldCategory: 'ID',
    style: 'Franco',
    weight: 'Varies by size & construction',
    image: francoIdBraceletOverview,
    gallery: [
      francoIdBraceletImage,
      francoIdBraceletOverview,
    ],
    galleryCaptions: { [francoIdBraceletImage]: 'Engraving plate close-up' },
    galleryCloseups: { [francoIdBraceletImage]: { x: 50, y: 66, scale: 2.3 } },
    showLengthAssortment: true,
    description:
      'A 14K ID bracelet with a smooth, engravable plate. Offered solid or hollow, in plain or two-tone yellow gold.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Width range', value: '6 mm – 10 mm' },
      { label: 'Plate', value: 'Smooth, engravable' },
      { label: 'Clasp', value: 'Box with safety' },
    ],
    lengths: ['7"', '8"'],
    variants: braceletConstructionOptions(['Plain', 'Two-Tone']),
    quoteByEmail: true,
  },
  {
    slug: 'franco-child-id-bracelet-14k',
    name: 'Franco Child ID Bracelet',
    collection: 'Gold',
    karat: '14K',
    type: 'Bracelets',
    subcategory: 'Child ID',
    goldCategory: 'Child ID',
    style: 'Franco',
    weight: 'Varies by size & construction',
    image: francoChildIdBraceletOverview,
    gallery: [
      francoChildIdBraceletImage,
      francoChildIdBraceletOverview,
    ],
    galleryCaptions: { [francoChildIdBraceletImage]: 'Engraving plate close-up' },
    galleryCloseups: { [francoChildIdBraceletImage]: { x: 50, y: 68, scale: 3 } },
    showLengthAssortment: true,
    description:
      'A 14K Franco-link ID bracelet sized for children, with a smooth, engravable plate. Offered solid or hollow, in plain or two-tone yellow gold.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Width range', value: '5 mm – 8 mm' },
      { label: 'Plate', value: 'Smooth, engravable' },
      { label: 'Clasp', value: 'Box with safety' },
    ],
    lengths: ['5.5"', '6.5"'],
    variants: braceletConstructionOptions(['Plain', 'Two-Tone']),
    quoteByEmail: true,
  },
  {
    slug: 'evil-eye-bracelet-14k',
    name: 'Evil Eye Bracelet',
    collection: 'Gold',
    karat: '14K',
    type: 'Bracelets',
    subcategory: 'Fancy',
    style: 'Evil Eye',
    goldCategory: 'Evil Eyes',
    weight: '2.1 g',
    image: '/images/products/evil-eye-bracelet-14k-ivory-display.webp',
    gallery: [
      '/images/products/evil-eye-bracelet-14k-ivory-display.webp',
      '/images/products/gold-evil-eye-bracelet-14k-catalog.webp',
    ],
    galleryCaptions: {
      '/images/products/gold-evil-eye-bracelet-14k-catalog.webp': 'Charm close-up',
    },
    galleryCloseups: {
      '/images/products/gold-evil-eye-bracelet-14k-catalog.webp': { x: 50, y: 68, scale: 3.1 },
    },
    description:
      'A delicate 14K yellow gold bracelet featuring a blue evil eye charm.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Length', value: '7.5"' },
      { label: 'Clasp', value: 'Lobster' },
      { label: 'Finish', value: 'High polish' },
    ],
  },
  {
    slug: 'cuban-bracelet',
    picturedGoldColor: 'Yellow',
    name: 'Miami Cuban Bracelet',
    collection: 'Gold',
    karat: '10K',
    type: 'Bracelets',
    subcategory: 'Regular',
    goldCategory: 'Assorted',
    style: 'Cuban',
    weight: 'By inquiry',
    image: '/images/products/gold-cuban-bracelet-stepped-ivory.webp',
    gallery: [
      '/images/products/gold-cuban-bracelet-stepped-ivory.webp',
      '/images/products/miami-cuban-bracelet-warm-ivory.webp',
    ],
    galleryCaptions: {
      '/images/products/miami-cuban-bracelet-warm-ivory.webp': 'Single bracelet view',
    },
    description: 'Flattened, interlocking Cuban links with a broad polished profile.',
    variants: [
      { id: 'miami-cuban-bracelet-10k-solid-yellow', karat: '10K', construction: 'Solid', color: 'Yellow', finish: 'Plain' },
      { id: 'miami-cuban-bracelet-10k-hollow-yellow', karat: '10K', construction: 'Hollow', color: 'Yellow', finish: 'Plain' },
      { id: 'miami-cuban-bracelet-14k-solid-yellow', karat: '14K', construction: 'Solid', color: 'Yellow', finish: 'Plain' },
      {
        id: 'miami-cuban-bracelet-14k-solid-white',
        karat: '14K',
        construction: 'Solid',
        color: 'White',
        finish: 'Plain',
      },
      { id: 'miami-cuban-bracelet-14k-hollow-yellow', karat: '14K', construction: 'Hollow', color: 'Yellow', finish: 'Plain' },
    ],
    specs: [
      { label: 'Link style', value: 'Cuban' },
      { label: 'Clasp', value: 'By inquiry' },
    ],
    quoteByEmail: true,
  },
  {
    slug: 'franco-bracelet',
    picturedGoldColor: 'Yellow',
    name: 'Franco Link Bracelet',
    collection: 'Gold',
    type: 'Bracelets',
    subcategory: 'Regular',
    goldCategory: 'Assorted',
    style: 'Franco',
    weight: 'By inquiry',
    image: '/images/products/franco-bracelet-ivory-display.webp',
    gallery: ['/images/products/franco-bracelet-ivory-display.webp', '/images/products/gold-franco-bracelet-black-stand.png'],
    description: 'Tightly woven V-shaped links give the bracelet a compact, even profile.',
    specs: [
      { label: 'Link style', value: 'Franco' },
      { label: 'Karat', value: 'By inquiry' },
      { label: 'Construction', value: 'By inquiry' },
      { label: 'Gold color', value: 'By inquiry' },
    ],
    quoteByEmail: true,
  },
  {
    slug: 'rope-bracelet',
    picturedGoldColor: 'Yellow',
    name: 'Rope Bracelet',
    collection: 'Gold',
    type: 'Bracelets',
    subcategory: 'Regular',
    goldCategory: 'Assorted',
    style: 'Rope',
    weight: 'By inquiry',
    image: '/images/products/rope-bracelet-ivory-display.webp',
    gallery: ['/images/products/rope-bracelet-ivory-display.webp', '/images/products/gold-rope-bracelet-black-stand.png'],
    description: 'Interwoven links form the twisted profile of this rope bracelet.',
    specs: [
      { label: 'Link style', value: 'Rope' },
      { label: 'Karat', value: 'By inquiry' },
      { label: 'Construction', value: 'By inquiry' },
      { label: 'Clasp', value: 'By inquiry' },
    ],
    quoteByEmail: true,
  },
  {
    slug: 'paperclip-bracelet',
    picturedGoldColor: 'Yellow',
    name: 'Paperclip Bracelet',
    collection: 'Gold',
    type: 'Bracelets',
    subcategory: 'Regular',
    goldCategory: 'Assorted',
    style: 'Paperclip',
    weight: 'By inquiry',
    image: '/images/products/paperclip-bracelet-ivory-display.webp',
    gallery: ['/images/products/paperclip-bracelet-ivory-display.webp', '/images/products/gold-paperclip-bracelet-black-stand.png'],
    description: 'Elongated open links give this paperclip bracelet an airy profile.',
    specs: [
      { label: 'Link style', value: 'Paperclip' },
    ],
    quoteByEmail: true,
  },
  {
    slug: 'bangle-bracelet',
    name: 'Hinged Bangle',
    collection: 'Gold',
    karat: '14K',
    type: 'Bracelets',
    subcategory: 'Regular',
    goldCategory: 'Bangles',
    style: 'Bangles',
    bangleSizes: [15, 16, 17, 18, 19],
    weight: 'By inquiry',
    image: '/images/products/bangle-bracelet-ivory-display.webp',
    gallery: ['/images/products/bangle-bracelet-ivory-display.webp', '/images/products/bangle-bracelet-hinge-reference.webp'],
    galleryCaptions: { '/images/products/bangle-bracelet-hinge-reference.webp': 'Hinge close-up' },
    galleryCloseups: { '/images/products/bangle-bracelet-hinge-reference.webp': { x: 76, y: 29, scale: 3.2 } },
    description: 'A polished, domed silhouette with a discreet hinge.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Opening', value: 'Hinged' },
      { label: 'Inner dimensions', value: 'By inquiry' },
      { label: 'Band width', value: 'By inquiry' },
      { label: 'Clasp mechanism', value: 'By inquiry' },
    ],
    quoteByEmail: true,
  },
  {
    slug: 'cuff-bracelet',
    picturedGoldColor: 'Yellow',
    name: 'Open Cuff Bracelet',
    collection: 'Gold',
    type: 'Bracelets',
    subcategory: 'Fancy',
    goldCategory: 'Fancy',
    style: 'Cuffs',
    weight: 'By inquiry',
    image: '/images/products/cuff-bracelet-ivory-display.webp',
    description: 'A sculptural open cuff with a smooth face and rounded ends.',
    specs: [
      { label: 'Profile', value: 'Open cuff' },
    ],
    quoteByEmail: true,
  },
  {
    slug: 'gucci-puff-bracelet',
    picturedGoldColor: 'Yellow',
    name: 'Gucci Puff Bracelet',
    collection: 'Gold',
    type: 'Bracelets',
    subcategory: 'Fancy',
    goldCategory: 'Fancy',
    style: 'Gucci Link',
    weight: 'By inquiry',
    image: '/images/products/gucci-puff-bracelet-ivory-display.webp',
    description: 'Polished puffed oval links with two openings and a center bridge, joined by slim oval connectors.',
    specs: [
      { label: 'Link style', value: 'Gucci Puff' },
      { label: 'Karat', value: 'By inquiry' },
      { label: 'Construction', value: 'By inquiry' },
      { label: 'Gold color', value: 'By inquiry' },
      { label: 'Clasp', value: 'By inquiry' },
    ],
    quoteByEmail: true,
  },
  {
    slug: 'franco-chain-14k',
    name: 'Franco Chain',
    collection: 'Gold',
    karat: '14K',
    type: 'Chains',
    subcategory: 'Assorted',
    style: 'Franco',
    goldCategory: 'Assorted',
    weight: 'Varies by size & construction',
    image: '/images/products/franco-round-solid-yellow-plain.webp',
    gallery: ['/images/products/franco-round-solid-yellow-plain.webp'],
    description:
      'A Franco chain with a dense V-link weave.',
    specs: [
      { label: 'Metal', value: '14K Gold' },
      { label: 'Width range', value: '2 mm – 5 mm' },
      { label: 'Profile', value: 'Solid: Round / Hollow: Square' },
      { label: 'Clasp', value: 'Box with safety' },
      { label: 'Finish', value: 'High polish' },
    ],
    lengths: ['16"', '18"', '20"', '22"', '24"'],
    variants: [
      { construction: 'Solid', profile: 'Round', color: 'Yellow', finish: 'Plain', image: '/images/products/franco-round-solid-yellow-plain.webp' },
      { construction: 'Solid', profile: 'Round', color: 'Yellow', finish: 'Two-Tone', image: '/images/products/franco-round-solid-yellow-two-tone.webp' },
      { construction: 'Solid', profile: 'Round', color: 'Rose', finish: 'Plain', image: '/images/products/franco-round-solid-rose-plain.webp' },
      { construction: 'Solid', profile: 'Round', color: 'Rose', finish: 'Two-Tone', image: '/images/products/franco-round-solid-rose-two-tone.webp' },
      { construction: 'Solid', profile: 'Round', color: 'White', finish: 'Plain', image: '/images/products/franco-round-solid-white-plain.webp' },
      { construction: 'Hollow', profile: 'Square', color: 'Yellow', finish: 'Plain', image: '/images/products/gold-franco-chain-14k-catalog.webp' },
    ],
  },
  {
    slug: 'paperclip-chain-14k',
    name: 'Paperclip Chain',
    collection: 'Gold',
    karat: '14K',
    type: 'Chains',
    subcategory: 'Fancy',
    style: 'Paperclip',
    goldCategory: 'Fancy',
    weight: '15.8 g',
    image: '/images/products/gold-paperclip-chain-14k-catalog.webp',
    gallery: ['/images/products/gold-paperclip-chain-14k-catalog.webp'],
    description:
      'Elongated paperclip links create a bold, open silhouette.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Width range', value: '3 mm – 6 mm' },
      { label: 'Construction', value: 'Solid' },
      { label: 'Clasp', value: 'Lobster' },
      { label: 'Finish', value: 'High polish' },
    ],
    lengths: ['16"', '18"', '20"', '22"', '24"'],
  },
  {
    slug: 'eternity-band-14k',
    name: 'Eternity Band',
    collection: 'Gold',
    karat: '14K',
    type: 'Rings',
    subcategory: "Women's",
    style: 'Stacking Bands',
    weight: '3.6 g',
    image: '/images/products/eternity-band-14k-ivory-display.webp',
    gallery: ['/images/products/eternity-band-14k-ivory-display.webp'],
    description:
      'A slim 14K yellow gold eternity band with a smooth polished profile. A versatile stacking piece for everyday wholesale assortments.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Width', value: '2 mm' },
      { label: 'Stone material', value: 'Plain Gold (No Stones)' },
      { label: 'Sizing', value: 'US 4 – 9' },
      { label: 'Finish', value: 'High polish' },
    ],
  },
  {
    slug: 'nugget-ring-14k',
    name: 'Nugget Ring',
    collection: 'Gold',
    karat: '14K',
    type: 'Rings',
    subcategory: "Men's",
    style: 'Nugget',
    weight: '6.9 g',
    image: '/images/products/nugget-ring-14k-ivory-display.webp',
    gallery: ['/images/products/nugget-ring-14k-ivory-display.webp'],
    description:
      'A textured 14K yellow gold nugget ring with an organic, hand-forged look. A distinctive fancy piece that stands out in a case.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Face', value: '14 mm freeform' },
      { label: 'Stone material', value: 'Plain Gold (No Stones)' },
      { label: 'Sizing', value: 'US 6 – 12' },
      { label: 'Finish', value: 'Textured, brushed' },
    ],
  },
  ...goldCzEngagementRings,
  ...goldGemstoneRings,
  ...goldMotifRings,
  ...goldTrioRings,
  ...mensGoldRings,
  ...goldWeddingBands,
  ...goldPendants,
  ...sizedJesusPendants,
  ...twoToneJesusReferences,
  ...tenKGoldPendantReferences,
  ...goldEarrings,
  {
    slug: 'cross-pendant-14k',
    name: 'Beveled Cross Pendant',
    collection: 'Gold',
    karat: '14K',
    type: 'Pendants',
    goldCategory: 'Crosses',
    style: 'Beveled Cross',
    weight: '4.8 g',
    image: '/images/products/cross-pendant-14k-ivory-catalog.webp',
    ...pendantGallery('cross-pendant-14k', '/images/products/cross-pendant-14k-ivory-catalog.webp', 'worn', true),
    description:
      'A clean, beveled 14K gold cross pendant with a bright polished surface.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Height', value: '28 mm' },
      { label: 'Width', value: '18 mm' },
      { label: 'Bail', value: '4 mm' },
      { label: 'Finish', value: 'High polish' },
    ],
  },
  {
    slug: 'beaded-anklet-10k',
    name: 'Beaded Anklet',
    collection: 'Gold',
    karat: '10K',
    type: 'Anklets',
    weight: '3.2 g',
    image: '/images/products/beaded-anklet-10k-warm-ivory.webp',
    gallery: ['/images/products/beaded-anklet-10k-warm-ivory.webp'],
    description:
      'A delicate 10K gold beaded anklet with an adjustable length. A charming seasonal addition to any wholesale order.',
    specs: [
      { label: 'Metal', value: '10K Yellow Gold' },
      { label: 'Length', value: '9 – 10 in adjustable' },
      { label: 'Bead', value: '2 mm' },
      { label: 'Clasp', value: 'Spring ring' },
      { label: 'Finish', value: 'High polish' },
    ],
  },
  {
    slug: 'diamond-pendant-14k',
    demoPriceUsd: 1290,
    name: 'Pavé Diamond Pendant',
    sku: 'AU-DP-1408',
    collection: 'Diamond',
    karat: '14K',
    type: 'Pendants',
    weight: '3.9 g',
    image: '/images/products/diamond-pendant-14k-ivory-catalog.webp',
    ...pendantGallery('diamond-pendant-14k', '/images/products/diamond-pendant-14k-ivory-catalog.webp'),
    description:
      'A 14K gold pendant fully set with natural pavé diamonds.',
    specs: [
      { label: 'Metal', value: '14K Gold' },
      { label: 'Diamonds', value: '0.42 ctw, natural' },
      { label: 'Color / Clarity', value: 'G–H / SI' },
      { label: 'Height', value: '16 mm' },
      { label: 'Setting', value: 'Pavé' },
    ],
  },
  // Diamond > Earrings — same taxonomy as Lab Diamond Earrings (Earring
  // Style / Design Style / Setting Type / Diamond Shape / Total Carat
  // Weight / Diamond Color / Clarity / Gold Color), reusing those shared
  // types and option lists, but with diamondType: 'Natural', karat varying
  // between 10K and 14K (natural Diamond isn't 14K-only like Lab Diamond),
  // and the full Yellow/Rose/White gold range (no Rose restriction here).
  // Illustrative mock products, same status as the rest of this file.
  {
    slug: 'diamond-halo-stud-earrings',
    demoPriceUsd: 1490,
    name: 'Natural Halo Stud Earrings',
    sku: 'AU-DE-4001',
    collection: 'Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '3.0 g',
    image: '/images/products/diamond-halo-stud-earrings-front-and-side.webp',
    gallery: ['/images/products/diamond-halo-stud-earrings-front-and-side.webp'],
    description:
      'A 14K yellow gold pair of halo stud earrings, each centered on a round brilliant natural diamond surrounded by a halo of smaller pavé diamonds.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Total Carat Weight', value: '1.00 CTW' },
      { label: 'Diamond', value: 'Natural, Round' },
      { label: 'Color / Clarity', value: 'H / SI1' },
      { label: 'Earring Style', value: 'Stud' },
      { label: 'Design', value: 'Halo' },
      { label: 'Setting', value: 'Prong' },
    ],
    earringStyle: 'Stud',
    earringDesignStyle: 'Halo',
    settingType: 'Prong',
    earringDiamondShape: 'Round',
    diamondType: 'Natural',
    totalCaratWeight: 1.0,
    diamondColor: 'H',
    clarity: 'SI1',
    goldColor: 'Yellow',
  },
  {
    slug: 'diamond-classic-round-stud-earrings',
    demoPriceUsd: 1150,
    name: 'Natural Classic Round Stud Earrings',
    sku: 'AU-DE-4002',
    collection: 'Diamond',
    karat: '10K',
    type: 'Earrings',
    weight: '2.2 g',
    image: '/images/products/diamond-classic-round-stud-earrings-front-and-side.webp',
    gallery: ['/images/products/diamond-classic-round-stud-earrings-front-and-side.webp'],
    description:
      'A 10K white gold pair of four-prong stud earrings, each set with a round brilliant natural diamond. A dependable, fast-moving everyday style.',
    specs: [
      { label: 'Metal', value: '10K White Gold' },
      { label: 'Total Carat Weight', value: '0.75 CTW' },
      { label: 'Diamond', value: 'Natural, Round' },
      { label: 'Color / Clarity', value: 'I / SI2' },
      { label: 'Earring Style', value: 'Stud' },
      { label: 'Design', value: 'Classic' },
      { label: 'Setting', value: 'Prong' },
    ],
    earringStyle: 'Stud',
    earringDesignStyle: 'Classic',
    settingType: 'Prong',
    earringDiamondShape: 'Round',
    diamondType: 'Natural',
    totalCaratWeight: 0.75,
    diamondColor: 'I',
    clarity: 'SI2',
    goldColor: 'White',
  },
  {
    slug: 'diamond-pave-huggie-earrings',
    demoPriceUsd: 790,
    name: 'Natural Pavé Huggie Earrings',
    sku: 'AU-DE-4003',
    collection: 'Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '2.0 g',
    image: '/images/products/diamond-pave-huggie-earrings-front-and-side.webp',
    gallery: ['/images/products/diamond-pave-huggie-earrings-front-and-side.webp'],
    description:
      'A 14K rose gold pair of huggie earrings lined with round natural diamonds in a pavé arrangement, sitting close against the earlobe.',
    specs: [
      { label: 'Metal', value: '14K Rose Gold' },
      { label: 'Total Carat Weight', value: '0.40 CTW' },
      { label: 'Diamond', value: 'Natural, Round' },
      { label: 'Color / Clarity', value: 'H / SI1' },
      { label: 'Earring Style', value: 'Huggie' },
      { label: 'Design', value: 'Pavé' },
    ],
    earringStyle: 'Huggie',
    earringDesignStyle: 'Pavé',
    // Setting method isn't called out distinctly from the pavé arrangement
    // itself in this product's own data — left undefined rather than guessed.
    earringDiamondShape: 'Round',
    diamondType: 'Natural',
    totalCaratWeight: 0.4,
    diamondColor: 'H',
    clarity: 'SI1',
    goldColor: 'Rose',
  },
  {
    slug: 'diamond-tennis-hoop-earrings',
    demoPriceUsd: 1990,
    name: 'Natural Diamond Tennis Hoop Earrings',
    sku: 'AU-DE-4004',
    collection: 'Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '5.5 g',
    image: '/images/products/diamond-tennis-hoop-earrings-front-and-side.webp',
    gallery: ['/images/products/diamond-tennis-hoop-earrings-front-and-side.webp'],
    description:
      'A 14K white gold pair of hoop earrings, each channel-set with a continuous line of round natural diamonds for a tennis-bracelet look on a hoop.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Total Carat Weight', value: '1.80 CTW' },
      { label: 'Diamond', value: 'Natural, Round' },
      { label: 'Color / Clarity', value: 'G / VS2' },
      { label: 'Earring Style', value: 'Hoop' },
      { label: 'Design', value: 'Tennis' },
      { label: 'Setting', value: 'Channel' },
    ],
    earringStyle: 'Hoop',
    earringDesignStyle: 'Tennis',
    settingType: 'Channel',
    earringDiamondShape: 'Round',
    diamondType: 'Natural',
    totalCaratWeight: 1.8,
    diamondColor: 'G',
    clarity: 'VS2',
    goldColor: 'White',
  },
  {
    slug: 'diamond-cluster-drop-earrings',
    demoPriceUsd: 1690,
    name: 'Natural Cluster Drop Earrings',
    sku: 'AU-DE-4005',
    collection: 'Diamond',
    karat: '10K',
    type: 'Earrings',
    weight: '3.8 g',
    image: '/images/products/diamond-cluster-drop-earrings-front-and-side.webp',
    gallery: ['/images/products/diamond-cluster-drop-earrings-front-and-side.webp'],
    description:
      'A 10K yellow gold pair of drop earrings, each suspending a cluster of mixed-cut natural diamonds from a prong-set top stone.',
    specs: [
      { label: 'Metal', value: '10K Yellow Gold' },
      { label: 'Total Carat Weight', value: '1.10 CTW' },
      { label: 'Diamond', value: 'Natural, mixed cuts' },
      { label: 'Color / Clarity', value: 'H / SI1' },
      { label: 'Earring Style', value: 'Drop' },
      { label: 'Design', value: 'Cluster' },
      { label: 'Setting', value: 'Prong' },
    ],
    earringStyle: 'Drop',
    earringDesignStyle: 'Cluster',
    settingType: 'Prong',
    // Mixed diamond cuts within one cluster — no single shape accurately
    // represents this piece, so left unset rather than picking one.
    diamondType: 'Natural',
    totalCaratWeight: 1.1,
    diamondColor: 'H',
    clarity: 'SI1',
    goldColor: 'Yellow',
  },
  {
    slug: 'lab-diamond-tennis-bracelet',
    demoPriceUsd: 1490,
    name: 'Lab Diamond Tennis Bracelet',
    sku: 'AU-LD-1409',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Bracelets',
    subcategory: 'Tennis',
    style: 'Classic Tennis',
    weight: '8.7 g',
    image: '/images/products/lab-diamond-tennis-bracelet-warm-ivory.webp',
    gallery: ['/images/products/lab-diamond-tennis-bracelet-warm-ivory.webp'],
    description:
      'A 14K white gold tennis bracelet lined with brilliant lab-grown diamonds. Exceptional sparkle and value for volume buyers.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Diamonds', value: '3.00 ctw, lab-grown' },
      { label: 'Color / Clarity', value: 'F–G / VS' },
      { label: 'Length', value: '7 in / 18 cm' },
      { label: 'Clasp', value: 'Box with safety' },
    ],
  },
  {
    slug: 'lab-diamond-fancy-link-bracelet',
    demoPriceUsd: 1120,
    name: 'Fancy Link Lab Diamond Bracelet',
    sku: 'AU-LD-1501',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Bracelets',
    subcategory: 'Fancy',
    style: 'Oval Link',
    weight: 'Varies by size',
    image: '/images/products/lab-diamond-fancy-link-bracelet-warm-ivory.webp',
    gallery: ['/images/products/lab-diamond-fancy-link-bracelet-warm-ivory.webp'],
    description: 'Polished oval links alternate with round lab-grown diamond-set connectors in 14K white gold. An open-link fancy bracelet with a refined, articulated silhouette.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Diamonds', value: 'Lab-grown, Round' },
      { label: 'Design', value: 'Fancy oval links' },
      { label: 'Diamond weight', value: 'Confirmed with wholesale quote' },
    ],
    diamondType: 'Lab-Grown',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-color-stone-bracelet',
    demoPriceUsd: 890,
    name: 'Color Stone & Lab Diamond Bracelet',
    sku: 'AU-LD-1502',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Bracelets',
    subcategory: 'Color Stones',
    style: 'Oval Color Stones',
    weight: 'Varies by size',
    image: '/images/products/lab-diamond-color-stone-bracelet-warm-ivory.webp',
    gallery: ['/images/products/lab-diamond-color-stone-bracelet-warm-ivory.webp'],
    description: 'Oval color stones alternate with round lab-grown diamonds in 14K white gold. Shown with blue stones; available stone types and colors are confirmed with your wholesale quote.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Diamonds', value: 'Lab-grown, Round' },
      { label: 'Color stones', value: 'Oval; shown in blue' },
      { label: 'Stone options', value: 'Confirm available types and colors' },
      { label: 'Diamond weight', value: 'Confirmed with wholesale quote' },
    ],
    diamondType: 'Lab-Grown',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-solitaire-pendant',
    demoPriceUsd: 545,
    name: 'Lab Diamond Solitaire Pendant',
    sku: 'AU-LD-1410',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Pendants',
    weight: '2.4 g',
    image: '/images/products/lab-diamond-solitaire-pendant-ivory-catalog.webp',
    ...pendantGallery('lab-diamond-solitaire-pendant', '/images/products/lab-diamond-solitaire-pendant-ivory-catalog.webp'),
    description:
      'A single brilliant lab-grown diamond set in a 14K gold four-prong pendant. Clean, classic and highly sellable.',
    specs: [
      { label: 'Metal', value: '14K Gold' },
      { label: 'Diamond', value: '1.00 ct, lab-grown' },
      { label: 'Color / Clarity', value: 'E / VVS' },
      { label: 'Setting', value: 'Four-prong' },
      { label: 'Bail', value: '3 mm' },
    ],
  },
  {
    slug: 'lab-diamond-three-stone-emerald-ring',
    demoPriceUsd: 1390,
    name: 'Three Stone Emerald-Cut Engagement Ring',
    sku: 'AU-LD-2001',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: '4.2 g',
    image: '/images/products/lab-diamond-three-stone-emerald-ring-ivory-display.webp',
    gallery: ['/images/products/lab-diamond-three-stone-emerald-ring-ivory-display.webp'],
    description:
      'A 14K white gold three stone engagement ring centered on an emerald-cut lab-grown diamond, flanked by tapered baguettes. A refined, editorial silhouette.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Center diamond', value: '2.00 ct, lab-grown, Emerald' },
      { label: 'Color / Clarity', value: 'E / VS1' },
      { label: 'Setting', value: 'Three Stone' },
      { label: 'Sizing', value: 'US 4 – 9' },
    ],
    ringType: 'Engagement',
    designStyle: 'Three Stone',
    diamondShape: 'Emerald',
    diamondType: 'Lab-Grown',
    carat: 2.0,
    diamondColor: 'E',
    clarity: 'VS1',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-solitaire-round-ring',
    demoPriceUsd: 950,
    name: 'Classic Solitaire Engagement Ring',
    sku: 'AU-LD-2002',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: '3.6 g',
    image: '/images/products/lab-diamond-solitaire-round-ring-ivory-display.webp',
    gallery: ['/images/products/lab-diamond-solitaire-round-ring-ivory-display.webp'],
    description:
      'A 14K yellow gold four-prong solitaire set with a round brilliant lab-grown diamond. A dependable, fast-moving engagement style.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Center diamond', value: '1.50 ct, lab-grown, Round' },
      { label: 'Color / Clarity', value: 'F / VS2' },
      { label: 'Setting', value: 'Solitaire' },
      { label: 'Sizing', value: 'US 4 – 9' },
    ],
    ringType: 'Engagement',
    designStyle: 'Solitaire',
    settingType: 'Prong',
    diamondShape: 'Round',
    diamondType: 'Lab-Grown',
    carat: 1.5,
    diamondColor: 'F',
    clarity: 'VS2',
    goldColor: 'Yellow',
  },
  {
    slug: 'lab-diamond-halo-pink-accent-ring',
    demoPriceUsd: 1180,
    name: 'Halo Engagement Ring with Pink Accents',
    sku: 'AU-LD-2003',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: '3.9 g',
    image: '/images/products/lab-diamond-halo-pink-accent-ring-ivory-display.webp',
    gallery: ['/images/products/lab-diamond-halo-pink-accent-ring-ivory-display.webp'],
    description:
      'A 14K white gold halo engagement ring surrounding a round lab-grown diamond with pink accent stones along the shank. A distinctive, colorful take on a classic halo.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Center diamond', value: '1.20 ct, lab-grown, Round' },
      { label: 'Color / Clarity', value: 'G / VS1' },
      { label: 'Setting', value: 'Halo' },
      { label: 'Accent stones', value: 'Pink' },
      { label: 'Sizing', value: 'US 4 – 9' },
    ],
    ringType: 'Engagement',
    designStyle: 'Halo',
    diamondShape: 'Round',
    diamondType: 'Lab-Grown',
    carat: 1.2,
    diamondColor: 'G',
    clarity: 'VS1',
    goldColor: 'White',
    accentStoneColor: 'Pink',
  },
  {
    slug: 'lab-diamond-cushion-vintage-ring',
    demoPriceUsd: 1250,
    name: 'Vintage Cushion-Cut Engagement Ring',
    sku: 'AU-LD-2004',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: '4.5 g',
    image: '/images/products/lab-diamond-cushion-vintage-ring-ivory-display.webp',
    gallery: ['/images/products/lab-diamond-cushion-vintage-ring-ivory-display.webp'],
    description:
      'A 14K yellow gold vintage-inspired engagement ring with milgrain detailing, set with a cushion-cut lab-grown diamond.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Center diamond', value: '1.80 ct, lab-grown, Cushion' },
      { label: 'Color / Clarity', value: 'E / VVS2' },
      { label: 'Setting', value: 'Vintage' },
      { label: 'Sizing', value: 'US 4 – 9' },
    ],
    ringType: 'Engagement',
    designStyle: 'Vintage',
    diamondShape: 'Cushion',
    diamondType: 'Lab-Grown',
    carat: 1.8,
    diamondColor: 'E',
    clarity: 'VVS2',
    goldColor: 'Yellow',
  },
  {
    slug: 'lab-diamond-pave-wedding-band',
    demoPriceUsd: 395,
    name: 'Pavé Wedding Band',
    sku: 'AU-LD-2006',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: '2.8 g',
    image: '/images/products/lab-diamond-pave-wedding-band-ivory-front.webp',
    gallery: ['/images/products/lab-diamond-pave-wedding-band-ivory-front.webp'],
    description:
      'A 14K white gold wedding band set with round lab-grown diamonds in a pavé arrangement, designed to sit flush against a solitaire.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Diamonds', value: '0.35 ctw, lab-grown, Round' },
      { label: 'Color / Clarity', value: 'F / VS1' },
      { label: 'Setting', value: 'Pavé' },
      { label: 'Sizing', value: 'US 4 – 9' },
    ],
    ringType: 'Wedding Band',
    bandStyle: 'Pavé',
    diamondShape: 'Round',
    diamondType: 'Lab-Grown',
    carat: 0.35,
    diamondColor: 'F',
    clarity: 'VS1',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-half-eternity-wedding-band',
    demoPriceUsd: 575,
    name: 'Round Half Eternity Wedding Band',
    sku: 'AU-LD-2007',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: 'Varies by size',
    image: '/images/products/lab-diamond-half-eternity-wedding-band-ivory-display.webp',
    gallery: ['/images/products/lab-diamond-half-eternity-wedding-band-ivory-display.webp'],
    description: 'Seven round brilliant lab-grown diamonds span the upper half of a polished 14K yellow gold band in shared-prong settings, with a smooth lower shank.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Diamonds', value: 'Lab-grown, Round' },
      { label: 'Band style', value: 'Half Eternity' },
      { label: 'Diamond weight', value: 'Confirmed with wholesale quote' },
    ],
    ringType: 'Wedding Band',
    bandStyle: 'Half Eternity',
    diamondShape: 'Round',
    diamondType: 'Lab-Grown',
    goldColor: 'Yellow',
  },
  {
    slug: 'lab-diamond-emerald-eternity-wedding-band',
    demoPriceUsd: 1290,
    name: 'Emerald-Cut Eternity Wedding Band',
    sku: 'AU-LD-2008',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: 'Varies by size',
    image: '/images/products/lab-diamond-emerald-eternity-wedding-band-ivory-front.webp',
    gallery: ['/images/products/lab-diamond-emerald-eternity-wedding-band-ivory-front.webp'],
    description: 'A continuous row of emerald-cut lab-grown diamonds encircles a 14K white gold band, pairing clean step-cut facets with delicate shared prongs.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Diamonds', value: 'Lab-grown, Emerald' },
      { label: 'Band style', value: 'Full Eternity' },
      { label: 'Diamond weight', value: 'Confirmed with wholesale quote' },
    ],
    ringType: 'Wedding Band',
    bandStyle: 'Full Eternity',
    diamondShape: 'Emerald',
    diamondType: 'Lab-Grown',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-princess-channel-wedding-band',
    demoPriceUsd: 695,
    name: 'Princess-Cut Channel Wedding Band',
    sku: 'AU-LD-2009',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: 'Varies by size',
    image: '/images/products/lab-diamond-princess-channel-wedding-band-ivory-front.webp',
    gallery: ['/images/products/lab-diamond-princess-channel-wedding-band-ivory-front.webp'],
    description: 'Square princess-cut lab-grown diamonds sit edge to edge across the upper half of a 14K white gold band, framed by smooth channel-set rails.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Diamonds', value: 'Lab-grown, Princess' },
      { label: 'Band style', value: 'Channel' },
      { label: 'Diamond weight', value: 'Confirmed with wholesale quote' },
    ],
    ringType: 'Wedding Band',
    bandStyle: 'Channel',
    diamondShape: 'Princess',
    diamondType: 'Lab-Grown',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-round-bezel-wedding-band',
    demoPriceUsd: 645,
    name: 'Round Bezel Wedding Band',
    sku: 'AU-LD-2010',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: 'Varies by size',
    image: '/images/products/lab-diamond-round-bezel-wedding-band-ivory-front.webp',
    gallery: ['/images/products/lab-diamond-round-bezel-wedding-band-ivory-front.webp'],
    description: 'Five round brilliant lab-grown diamonds are individually wrapped in fine 14K yellow gold bezels, creating a softly scalloped upper half and a polished lower shank.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Diamonds', value: 'Lab-grown, Round' },
      { label: 'Band style', value: 'Bezel' },
      { label: 'Diamond weight', value: 'Confirmed with wholesale quote' },
    ],
    ringType: 'Wedding Band',
    bandStyle: 'Bezel',
    diamondShape: 'Round',
    diamondType: 'Lab-Grown',
    goldColor: 'Yellow',
  },
  {
    slug: 'lab-diamond-marquise-round-wedding-band',
    demoPriceUsd: 725,
    name: 'Marquise & Round Wedding Band',
    sku: 'AU-LD-2011',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Rings',
    weight: 'Varies by size',
    image: '/images/products/lab-diamond-marquise-round-wedding-band-ivory-front.webp',
    gallery: ['/images/products/lab-diamond-marquise-round-wedding-band-ivory-front.webp'],
    description: 'Alternating east-west marquise-cut and round brilliant lab-grown diamonds trace the upper half of a delicate 14K white gold band in a scalloped shared-prong setting.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Diamonds', value: 'Lab-grown, Marquise and Round' },
      { label: 'Band style', value: 'Half Eternity' },
      { label: 'Diamond weight', value: 'Confirmed with wholesale quote' },
    ],
    ringType: 'Wedding Band',
    bandStyle: 'Half Eternity',
    diamondType: 'Lab-Grown',
    goldColor: 'White',
  },
  // Lab Diamond > Earrings — new MVP category. Illustrative mock products
  // (same status as the rest of this file's data) covering a reasonable
  // spread of Earring Style / Design Style / Setting Type / Diamond Shape
  // without inventing values the filters wouldn't otherwise need: Nature
  // Inspired, Geometric, and Statement design styles are deliberately left
  // unused here rather than padded out with fabricated products. No
  // physical inventory photography exists yet. Each lab earring instead uses
  // its own generated front-view concept image, matched to its description.
  {
    slug: 'lab-diamond-halo-stud-earrings',
    demoPriceUsd: 645,
    name: 'Halo Stud Earrings',
    sku: 'AU-LD-3001',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '3.2 g',
    image: '/images/products/lab-diamond-halo-stud-earrings-front-and-side.webp',
    gallery: ['/images/products/lab-diamond-halo-stud-earrings-front-and-side.webp'],
    description:
      'A 14K white gold pair of halo stud earrings, each centered on a round brilliant lab-grown diamond surrounded by a halo of smaller pavé diamonds.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Total Carat Weight', value: '1.00 CTW' },
      { label: 'Diamond', value: 'Lab-grown, Round' },
      { label: 'Color / Clarity', value: 'E / VS1' },
      { label: 'Earring Style', value: 'Stud' },
      { label: 'Design', value: 'Halo' },
      { label: 'Setting', value: 'Prong' },
    ],
    earringStyle: 'Stud',
    earringDesignStyle: 'Halo',
    settingType: 'Prong',
    earringDiamondShape: 'Round',
    diamondType: 'Lab-Grown',
    totalCaratWeight: 1.0,
    diamondColor: 'E',
    clarity: 'VS1',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-classic-round-stud-earrings',
    demoPriceUsd: 495,
    name: 'Classic Round Stud Earrings',
    sku: 'AU-LD-3002',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '2.4 g',
    image: '/images/products/lab-diamond-classic-round-stud-earrings-front-and-side.webp',
    gallery: ['/images/products/lab-diamond-classic-round-stud-earrings-front-and-side.webp'],
    description:
      'A 14K yellow gold pair of four-prong stud earrings, each set with a round brilliant lab-grown diamond. A dependable, fast-moving everyday style.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Total Carat Weight', value: '1.50 CTW' },
      { label: 'Diamond', value: 'Lab-grown, Round' },
      { label: 'Color / Clarity', value: 'F / VS2' },
      { label: 'Earring Style', value: 'Stud' },
      { label: 'Design', value: 'Classic' },
      { label: 'Setting', value: 'Prong' },
    ],
    earringStyle: 'Stud',
    earringDesignStyle: 'Classic',
    settingType: 'Prong',
    earringDiamondShape: 'Round',
    diamondType: 'Lab-Grown',
    totalCaratWeight: 1.5,
    diamondColor: 'F',
    clarity: 'VS2',
    goldColor: 'Yellow',
  },
  {
    slug: 'lab-diamond-pave-huggie-earrings',
    demoPriceUsd: 365,
    name: 'Pavé Huggie Earrings',
    sku: 'AU-LD-3003',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '2.1 g',
    image: '/images/products/lab-diamond-pave-huggie-earrings-front-and-side.webp',
    gallery: ['/images/products/lab-diamond-pave-huggie-earrings-front-and-side.webp'],
    description:
      'A 14K white gold pair of huggie earrings lined with round lab-grown diamonds in a pavé arrangement, sitting close against the earlobe.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Total Carat Weight', value: '0.50 CTW' },
      { label: 'Diamond', value: 'Lab-grown, Round' },
      { label: 'Color / Clarity', value: 'G / VS1' },
      { label: 'Earring Style', value: 'Huggie' },
      { label: 'Design', value: 'Pavé' },
    ],
    earringStyle: 'Huggie',
    earringDesignStyle: 'Pavé',
    // Setting method isn't called out distinctly from the pavé arrangement
    // itself in this product's own data — left undefined rather than guessed.
    earringDiamondShape: 'Round',
    diamondType: 'Lab-Grown',
    totalCaratWeight: 0.5,
    diamondColor: 'G',
    clarity: 'VS1',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-tennis-hoop-earrings',
    demoPriceUsd: 945,
    name: 'Diamond Tennis Hoop Earrings',
    sku: 'AU-LD-3004',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '5.8 g',
    image: '/images/products/lab-diamond-tennis-hoop-earrings-front-and-side.webp',
    gallery: ['/images/products/lab-diamond-tennis-hoop-earrings-front-and-side.webp'],
    description:
      'A 14K white gold pair of hoop earrings, each channel-set with a continuous line of round lab-grown diamonds for a tennis-bracelet look on a hoop.',
    specs: [
      { label: 'Metal', value: '14K White Gold' },
      { label: 'Total Carat Weight', value: '2.00 CTW' },
      { label: 'Diamond', value: 'Lab-grown, Round' },
      { label: 'Color / Clarity', value: 'F / VS1' },
      { label: 'Earring Style', value: 'Hoop' },
      { label: 'Design', value: 'Tennis' },
      { label: 'Setting', value: 'Channel' },
    ],
    earringStyle: 'Hoop',
    earringDesignStyle: 'Tennis',
    settingType: 'Channel',
    earringDiamondShape: 'Round',
    diamondType: 'Lab-Grown',
    totalCaratWeight: 2.0,
    diamondColor: 'F',
    clarity: 'VS1',
    goldColor: 'White',
  },
  {
    slug: 'lab-diamond-cluster-drop-earrings',
    demoPriceUsd: 825,
    name: 'Cluster Drop Earrings',
    sku: 'AU-LD-3005',
    collection: 'Lab Diamond',
    karat: '14K',
    type: 'Earrings',
    weight: '4.0 g',
    image: '/images/products/lab-diamond-cluster-drop-earrings-front-and-side.webp',
    gallery: ['/images/products/lab-diamond-cluster-drop-earrings-front-and-side.webp'],
    description:
      'A 14K yellow gold pair of drop earrings, each suspending a cluster of mixed-cut lab-grown diamonds from a prong-set top stone.',
    specs: [
      { label: 'Metal', value: '14K Yellow Gold' },
      { label: 'Total Carat Weight', value: '1.20 CTW' },
      { label: 'Diamond', value: 'Lab-grown, mixed cuts' },
      { label: 'Color / Clarity', value: 'E / VS2' },
      { label: 'Earring Style', value: 'Drop' },
      { label: 'Design', value: 'Cluster' },
      { label: 'Setting', value: 'Prong' },
    ],
    earringStyle: 'Drop',
    earringDesignStyle: 'Cluster',
    settingType: 'Prong',
    // Mixed diamond cuts within one cluster — no single shape accurately
    // represents this piece, so left unset rather than picking one.
    diamondType: 'Lab-Grown',
    totalCaratWeight: 1.2,
    diamondColor: 'E',
    clarity: 'VS2',
    goldColor: 'Yellow',
  },
  {
    slug: 'gold-dress-watch',
    name: 'Gold Dress Timepiece',
    sku: 'AU-WT-1411',
    collection: 'Watches',
    type: 'Timepieces',
    weight: '62 g',
    image: '/images/products/gold-dress-watch-warm-ivory.webp',
    description:
      'A refined gold-tone dress watch with a clean dial and genuine leather strap. Quartz movement, presented in trade packaging.',
    specs: [
      { label: 'Case', value: '40 mm gold-tone' },
      { label: 'Movement', value: 'Swiss quartz' },
      { label: 'Dial', value: 'Ivory, applied indices' },
      { label: 'Strap', value: 'Genuine leather' },
      { label: 'Water resist', value: '3 ATM' },
    ],
  },
  {
    slug: 'automatic-gold-watch',
    name: 'Automatic Gold Timepiece',
    sku: 'AU-WT-1412',
    collection: 'Watches',
    type: 'Timepieces',
    weight: '78 g',
    image: '/images/products/gold-dress-watch-warm-ivory.webp',
    description:
      'An automatic gold-tone timepiece with an exhibition detailing and integrated bracelet. A statement piece for premium counters.',
    specs: [
      { label: 'Case', value: '42 mm gold-tone' },
      { label: 'Movement', value: 'Automatic' },
      { label: 'Dial', value: 'Champagne sunray' },
      { label: 'Bracelet', value: 'Integrated link' },
      { label: 'Water resist', value: '5 ATM' },
    ],
  },
]

// Enable alternate ring views only for products with saved gallery assets.
const goldRingGallerySlugs = new Set([
  'eternity-band-14k',
  'nugget-ring-14k',
  'gold-cz-engagement-round-solitaire',
  'gold-cz-engagement-oval-pave',
  'gold-cz-engagement-emerald-bezel',
  'gold-cz-engagement-pear-halo',
  'gold-cz-engagement-cushion-three-stone',
  'gold-cz-engagement-radiant-split-shank',
  'gold-trio-ring-solitaire',
  'gold-trio-ring-oval',
  'gold-trio-ring-bezel',
  'gold-trio-ring-halo',
  'gold-trio-ring-cushion',
  'gold-trio-ring-radiant',
  'gold-trio-ring-vintage',
  'gold-trio-ring-crossover',
  'mens-cuban-link-ring',
  'mens-pave-cuban-link-ring',
  'mens-lion-head-ring',
  'mens-black-medallion-lion-ring',
  'mens-two-tone-lion-ring',
  'mens-square-lion-signet-ring',
  'mens-round-halo-lion-ring',
  'mens-indian-head-ring',
  'mens-red-accent-indian-head-ring',
  'mens-green-accent-indian-head-ring',
  'mens-clear-accent-indian-head-ring',
  'mens-sculpted-indian-head-ring',
  'mens-roulette-ring',
  'mens-geometric-signet-ring',
  'mens-pharaoh-head-ring',
  'gold-wedding-band-classic-domed',
  'gold-wedding-band-flat',
  'gold-wedding-band-beveled-edge',
  'gold-wedding-band-milgrain',
])

for (const product of products) {
  if (!goldRingGallerySlugs.has(product.slug)) continue

  const gallery = product.gallery ?? [product.image]
  const alternateViews = [
    ...(gallery.length === 1 ? [product.subcategory === 'Trio Sets' ? 'stacked' : 'three-quarter'] : []),
    'side',
  ]
  product.gallery = [
    ...gallery,
    ...alternateViews.map((view) => `/images/products/${goldRingImageSlug(product.slug)}-${view}-gallery.webp`),
  ]
  if (updatedRingPortraits.has(product.slug)) {
    product.galleryCaptions = Object.fromEntries(product.gallery.map((image) => [image, 'Reference photo']))
  }
}

// Only complete, saved galleries are enabled by scripts/publish-chain-galleries.cjs.
// BEGIN COMPLETED CHAIN GALLERIES
const completedChainGallerySlugs = new Set<string>([
  "cuban-link-chain-14k",
  "cuban-curb-chain-14k",
  "box-link-chain-14k",
  "rope-chain-14k",
  "franco-chain-14k",
  "paperclip-chain-14k"
])
// END COMPLETED CHAIN GALLERIES

export function chainGalleryVariantKey(product: Product, variant: ProductVariant) {
  return variant.galleryAssetKey ?? variant.id ?? [product.style?.toLowerCase(), variant.construction.toLowerCase(), variant.cut?.toLowerCase(), variant.color.toLowerCase(), variant.finish.toLowerCase()].filter(Boolean).join('-')
}

const chainOverviewVersions = new Set(['miami-cuban-solid-yellow', 'cuban-curb-solid-regular-yellow', 'franco-solid-rose-plain', 'paperclip-solid-yellow-plain'])
const limestoneChainOverviews = new Set([
  'franco-chain-14k',
  'box-link-chain-14k',
  'cuban-link-chain-14k',
  'cuban-curb-chain-14k',
  'paperclip-chain-14k',
  'rope-chain-14k',
])

const ivoryChainOverviews: Record<string, string> = {
  'cuban-link-chain-14k': '/images/products/cuban-link-chain-14k-ivory-display.webp',
  'cuban-curb-chain-14k': '/images/products/cuban-curb-chain-14k-ivory-display.webp',
  'rope-chain-14k': '/images/products/rope-chain-14k-ivory-catalog.webp',
  'box-link-chain-14k': '/images/products/box-link-chain-14k-ivory-display.webp',
  'franco-chain-14k': '/images/products/franco-chain-14k-ivory-display.webp',
  'paperclip-chain-14k': '/images/products/paperclip-chain-14k-ivory-display.webp',
}

for (const product of products) {
  if (!completedChainGallerySlugs.has(product.slug)) continue
  const box = product.slug === 'box-link-chain-14k'
  const widths = box ? [0.8, 1, 1.5, 2] : [2, 3, 4, 5, 6]
  const lengths = box ? [16, 18, 20, 22] : [16, 18, 20, 22, 24, 26]
  const variants: ProductVariant[] = product.variants ?? [{ construction: 'Solid', color: 'Yellow', finish: 'Plain', image: product.image }]
  product.variants = variants.map((variant, index) => {
    const key = chainGalleryVariantKey(product, variant)
    const revisedCurbOverview = product.slug === 'cuban-curb-chain-14k' && variant.construction === 'Solid' && (variant.color === 'White' || variant.surface === 'Pavé')
    const designReferenceOnly = product.slug === 'cuban-curb-chain-14k' && variant.color === 'White'
    const overviewImage = revisedCurbOverview && variant.image ? variant.image : index === 0 && limestoneChainOverviews.has(product.slug)
      ? ivoryChainOverviews[product.slug] ?? `/images/products/${product.slug}-limestone-catalog.png`
      : `/images/products/${key}-neck-assortment${chainOverviewVersions.has(key) ? '-v2' : ''}.webp`
    return {
      ...variant,
      id: variant.id ?? key,
      image: overviewImage,
      gallery: [overviewImage, ...(product.slug === 'cuban-curb-chain-14k' ? variant.gallery ?? [] : []), ...(box && variant.image ? [variant.image] : [])],
      imageFit: 'contain',
      sizeGuide: {
        approximate: true,
        overviewImage,
        ...(designReferenceOnly ? { referenceNote: variant.referenceNote } : {}),
        views: widths.flatMap((widthMm) => lengths.map((lengthInches) => ({
          widthMm,
          lengthInches,
          image: designReferenceOnly ? overviewImage : key === 'rope-solid-regular-yellow-plain' && widthMm === 3 && lengthInches === 20
            ? '/images/products/rope-solid-regular-yellow-3mm-20in-guide.webp'
            : `/images/products/${key}-${widthMm}mm-${lengthInches}in-guide.webp`,
        }))),
      },
    }
  })
  const first = product.variants[0]
  product.image = first.image!
  product.gallery = [product.image]
  product.lengths = lengths.map((length) => `${length}"`)
  product.weight = new Set(variants.map((variant) => variant.construction)).size > 1 ? 'Varies by size & construction' : 'Varies by size'
  product.chainDisplay = {
    construction: first.construction,
    widthsMm: widths,
    minLengthInches: lengths[0],
    maxLengthInches: lengths[lengths.length - 1],
    imageAlt: `${widths.length} ${first.construction.toLowerCase()} ${first.color.toLowerCase()} gold ${product.name} necklaces layered on a necklace display, widths ${widths.join(', ')} mm from top to bottom`,
  }
  product.specs = product.specs.filter((spec) => !['Width range', 'Widths', 'Lengths', 'Sizes & weight', 'Weight'].includes(spec.label))
  product.specs.push(
    { label: 'Widths', value: `${widths.join(', ')} mm` },
    { label: 'Lengths', value: `${lengths[0]}–${lengths[lengths.length - 1]} in, offered in every width` },
    { label: 'Weight', value: 'Confirmed with wholesale quote' },
  )
}

const tenKChainOptions: {
  slug: string
  variantPrefix: string
  solidColors: MetalColor[]
}[] = [
  { slug: 'cuban-link-chain-14k', variantPrefix: 'miami-cuban', solidColors: ['Yellow'] },
  { slug: 'franco-chain-14k', variantPrefix: 'franco', solidColors: ['Yellow', 'White'] },
]

for (const { slug, variantPrefix, solidColors } of tenKChainOptions) {
  const chain = products.find((product) => product.slug === slug)
  if (!chain?.variants) continue

  const references = chain.variants.filter(({ construction, color, finish }) =>
    finish === 'Plain' && (construction === 'Solid' ? solidColors.includes(color) : color === 'Yellow'),
  )
  chain.variants.push(...references.map(({ construction, color, finish, image, imageFit, sizeGuide }) => ({
    id: `${variantPrefix}-10k-${construction.toLowerCase()}${variantPrefix === 'franco' ? `-${color.toLowerCase()}` : ''}`,
    karat: '10K' as const,
    construction,
    color,
    finish,
    image,
    imageFit,
    sizeGuide: sizeGuide && { ...sizeGuide, views: sizeGuide.views.map((view) => ({ ...view })) },
    referenceNote: '14K reference photo. 10K size previews are approximate.',
  })))
}

const braceletSizeExamples: Record<string, { widths: [number, number]; lengths: [number, number]; lengthLabel?: 'Wrist size' }> = {
  'franco-id-bracelet-14k': { widths: [6, 10], lengths: [7, 8] },
  'franco-child-id-bracelet-14k': { widths: [5, 8], lengths: [5.5, 6.5] },
  'cuban-bracelet': { widths: [4, 7], lengths: [7, 8] },
  'franco-bracelet': { widths: [3, 5], lengths: [7, 8] },
  'rope-bracelet': { widths: [3, 5], lengths: [7, 8] },
  'paperclip-bracelet': { widths: [3, 5], lengths: [7, 8] },
  'cuff-bracelet': { widths: [3, 5], lengths: [6.5, 7.5], lengthLabel: 'Wrist size' },
  'gucci-puff-bracelet': { widths: [4, 7], lengths: [7, 8] },
  'lab-diamond-tennis-bracelet': { widths: [2, 4], lengths: [7, 8] },
  'lab-diamond-fancy-link-bracelet': { widths: [3, 5], lengths: [7, 8] },
  'lab-diamond-color-stone-bracelet': { widths: [4, 6], lengths: [7, 8] },
}

for (const product of products) {
  const example = braceletSizeExamples[product.slug]
  if (!example) continue

  product.sizeGuide = {
    approximate: true,
    inquiryOnly: true,
    overviewImage: product.image,
    lengthLabel: example.lengthLabel,
    views: example.widths.flatMap((widthMm, row) => example.lengths.map((lengthInches, column) => ({
      widthMm,
      lengthInches,
      image: `/images/products/${product.slug}-size-view-${row * example.lengths.length + column + 1}${product.collection === 'Lab Diamond' ? '-warm-ivory' : ''}.webp`,
    }))),
  }
  if (product.slug === 'cuban-bracelet') {
    const sizeGuide = product.sizeGuide
    const sizeViews = (color: MetalColor) => sizeGuide.views.map((view) => ({
      ...view, image: `/images/products/miami-cuban-bracelet-${color.toLowerCase()}-${view.widthMm}mm-${view.lengthInches}in-reference.png`,
    }))
    product.sizeGuide = { ...sizeGuide, views: sizeViews('Yellow') }
    product.variants = product.variants?.map((variant) => {
      const overviewImage = variant.color === 'White' ? '/images/products/miami-cuban-bracelet-white-assortment-reference.png' : product.image
      return {
        ...variant,
        image: overviewImage,
        gallery: variant.color === 'White' ? [overviewImage] : product.gallery,
        referenceNote: 'Visual size reference. Karat and internal construction are not shown.',
        sizeGuide: { ...sizeGuide, overviewImage, views: sizeViews(variant.color) },
      }
    })
  }
  if (product.goldCategory === 'ID' || product.goldCategory === 'Child ID') {
    const plainGuide = product.sizeGuide
    // The recorded size photos show plain yellow gold. Keep dimensions available
    // for Two-Tone without reusing a plain photo as its selected-size image.
    product.variants = product.variants?.map((variant) => ({
      ...variant,
      sizeGuide: variant.finish === 'Plain' ? plainGuide : {
        ...plainGuide,
        referenceNote: 'Plain yellow gold reference photo. A matching Two-Tone photo is pending.',
      },
    }))
  }
  product.gallery = [...new Set([product.image, ...(product.gallery ?? [])])]
  product.quoteByEmail = true
  if (product.collection === 'Gold' && !product.variants) {
    product.variants = braceletConstructionOptions(['Plain'], true)
  }
}

// Default for jewelry records awaiting a supplier karat value.
for (const product of products) {
  if (product.type !== 'Timepieces') product.karat ??= '14K'
}

export const collections = collectionDescriptions.map((collection) => ({
  ...collection,
  count: products.filter((product) => product.collection === collection.name).length,
}))

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug)
}

export function getRelated(product: Product, limit = 3) {
  const category = product.collection === 'Gold' ? product.goldCategory ?? product.subcategory : product.ringType ?? product.subcategory
  const style = product.style ?? product.designStyle ?? product.bandStyle
  const tags = product.ringStyleTags?.length ? product.ringStyleTags : style ? [style] : []

  const relevance = (candidate: Product) => {
    const candidateCategory = candidate.collection === 'Gold' ? candidate.goldCategory ?? candidate.subcategory : candidate.ringType ?? candidate.subcategory
    const candidateStyle = candidate.style ?? candidate.designStyle ?? candidate.bandStyle
    const candidateTags = candidate.ringStyleTags?.length ? candidate.ringStyleTags : candidateStyle ? [candidateStyle] : []
    return (category && candidateCategory === category ? 2 : 0) + (candidateTags.some(tag => tags.includes(tag)) ? 1 : 0)
  }

  return products
    .filter((p) => p.slug !== product.slug && p.collection === product.collection && p.type === product.type)
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, limit)
}
