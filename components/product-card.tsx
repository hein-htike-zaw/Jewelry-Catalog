import Link from 'next/link'
import Image from 'next/image'
import { catalogPhotoSource } from '@/lib/catalog-photo'
import { goldRingColors, goldRingStoneMaterial } from '@/lib/gold-ring-catalog'
import type { Karat, Product, ProductSize } from '@/lib/products'
import { publishedLinkConfigurations, usesGoldLinkTemplate } from '@/lib/gold-link-catalog'
import { earringReferenceSpecs } from '@/lib/earring-reference-specs'
import { catalogPriceLabel } from '@/lib/catalog-price'
import { MetalColorDot } from '@/components/product/metal-swatch'
import { catalogMetalSwatch, chainVariantReference, usesBaseKarat, type ChainFilterColor } from '@/lib/product-variants'

export function ProductCard({
  product, fromCatalogCategory = false, onNavigate, variantReference, supportedColors, matchingColors, activeKarats = [],
}: {
  product: Product
  fromCatalogCategory?: boolean
  onNavigate?: () => void
  variantReference?: string
  supportedColors?: ChainFilterColor[]
  matchingColors?: ChainFilterColor[]
  activeKarats?: Karat[]
}) {
  const params = new URLSearchParams()
  if (fromCatalogCategory) params.set('from', 'category')
  if (variantReference) params.set('variant', variantReference)
  const href = `/product/${product.slug}${params.size ? `?${params}` : ''}`
  const compactLink = usesGoldLinkTemplate(product.collection, product.type)
  const diamondChain = product.collection === 'Diamond' && product.type === 'Chains'
  const diamondChainFacts = diamondChain ? [
    product.specs.find(({ label }) => label === 'Length')?.value,
    product.totalCaratWeight != null ? `${product.totalCaratWeight.toFixed(2)} ctw` : undefined,
  ].filter(Boolean).join(' · ') || (product.goldColor ? `${product.goldColor} Gold` :
    product.specs.find(({ label }) => label === 'Metal Color')?.value) : undefined
  const goldRing = product.collection === 'Gold' && product.type === 'Rings'
  const hasGoldFacts = product.collection === 'Gold' && (goldRing || product.type === 'Pendants')
  const ringMaterial = hasGoldFacts ? goldRingStoneMaterial(product) : undefined
  const ringColors = hasGoldFacts ? goldRingColors(product) : []
  const pendantSizeCount = product.showPendantSizeCards ? product.pendantSizes?.length ?? 0 : 0
  const pendantSizeFacts = product.karat && pendantSizeCount > 1
    ? `${product.karat} - ${pendantSizeCount} sizes available` : undefined
  const metalFacts = pendantSizeFacts ?? [product.karat, ringColors.length ? `${ringColors.join(' / ')} Gold` : undefined,
    ringMaterial === 'Cubic zirconia (CZ)' ? 'CZ' : ringMaterial].filter(Boolean).join(' · ')
  const price = catalogPriceLabel(product)
  const allConfigurations = compactLink ? publishedLinkConfigurations(product) : []
  const configurations = activeKarats.length ? allConfigurations.filter(({ karat }) => karat && activeKarats.includes(karat)) : allConfigurations
  const displayKarats = [...new Set(configurations.flatMap(({ karat }) => karat ? [karat] : []))].sort()
  const karatBadge = compactLink ? displayKarats.join(' · ') : product.karat ?? earringReferenceSpecs(product)?.karat
  const linkVariants = configurations.flatMap(({ variant }) => variant ? [variant] : [])
  const includesBaseKarat = configurations.some(({ variant }) => usesBaseKarat(variant, product.karat))
  const linkSizes = [
    ...(includesBaseKarat ? product.sizes ?? product.sizeGuide?.views ?? [] : []),
    ...linkVariants.flatMap<ProductSize>((variant) => variant.sizes ?? variant.sizeGuide?.views ?? []),
  ]
  const widths = [...new Set(linkSizes.flatMap((size) => size.widthMm == null ? [] : [size.widthMm]))].sort((a, b) => a - b)
  const lengths = [...new Set(linkSizes.flatMap((size) => size.lengthInches == null ? [] : [size.lengthInches]))].sort((a, b) => a - b)
  const linkDimensions = [
    widths.length ? `${widths.length > 2 ? widths[0] + '–' + widths.at(-1) : widths.join(', ')} mm` : '',
    lengths.length ? `${lengths.length > 2 ? lengths[0] + '–' + lengths.at(-1) : lengths.join(', ')} in` : '',
  ].filter(Boolean).join(' · ')
  const linkConstructions = [...new Set(linkVariants.map((variant) => variant.construction))]
  const linkMetadata = linkConstructions.join(' / ')
  const karatColors = [...new Set(configurations.flatMap(({ color }) => color ? [color] : []))]
  const offeredColors = supportedColors?.filter((color) => karatColors.includes(color)) ?? karatColors
  const picturedColor = compactLink && includesBaseKarat && !offeredColors.length ? product.picturedGoldColor : undefined
  const cardColors = picturedColor ? [picturedColor] : offeredColors
  const assortmentLengths = product.assortmentLengths ?? (product.showLengthAssortment
    ? [...new Set([
      ...(product.sizes ?? (product.lengths ?? []).map((length) => ({ lengthInches: parseFloat(length) }))),
      ...(product.variants ?? []).flatMap((variant) => variant.sizes ?? []),
    ].flatMap(({ lengthInches }) => lengthInches != null && Number.isFinite(lengthInches) ? [lengthInches] : []))].sort((a, b) => a - b)
    : [])
  // Only worth stating on the card when every variant shares one
  // construction — if a product offers both, that choice belongs on the
  // detail page, not as a single (potentially misleading) badge here.
  const constructions = product.variants
    ? [...new Set(product.variants.map((v) => v.construction))]
    : []
  const construction = constructions.length === 1 ? constructions[0] : null
  const karatVariant = product.type === 'Chains' && activeKarats.length === 1
    ? linkVariants.find((variant) => variantReference && chainVariantReference(variant) === variantReference) ?? linkVariants[0]
    : undefined
  const variantImage = karatVariant?.gallery?.[0] ?? karatVariant?.image ?? karatVariant?.sizeGuide?.overviewImage
  const referencePhoto = karatVariant?.referenceNote || (karatVariant && !variantImage ? 'Design reference photo.' : undefined)
    || (product.type === 'Pendants' && product.galleryReferenceNote ? 'Design reference photo.' : undefined)
  const imageSrc = catalogPhotoSource(variantImage ?? (product.image || '/placeholder.svg'))
  const imageSizes = '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
  const imageAlt = referencePhoto ? `${product.name} design reference`
    : variantImage ? product.name : product.chainDisplay?.imageAlt ?? product.name

  return (
    <Link href={href} onNavigate={onNavigate} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden border border-border/70 bg-card">
        {product.type === 'Bracelets' ? (
          <div className="absolute inset-x-0 top-1/2 aspect-square -translate-y-1/2">
            {/* Extend the outermost backdrop strips into the card's extra height. */}
            <Image src={imageSrc} alt="" aria-hidden="true" fill sizes={imageSizes} className="catalog-photo"
              style={{ clipPath: 'inset(0 0 99% 0)', transform: 'scaleY(-14)', transformOrigin: 'top' }} />
            <Image src={imageSrc} alt="" aria-hidden="true" fill sizes={imageSizes} className="catalog-photo"
              style={{ clipPath: 'inset(99% 0 0 0)', transform: 'scaleY(-14)', transformOrigin: 'bottom' }} />
            <Image src={imageSrc} alt={imageAlt} fill sizes={imageSizes} className="catalog-photo object-contain" />
          </div>
        ) : (
          <Image src={imageSrc} alt={imageAlt} fill sizes={imageSizes}
            className="catalog-photo object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
        )}
        <span className="absolute top-3 left-3 bg-background/80 px-2.5 py-1 text-[10px] tracking-[0.16em] text-foreground/70 uppercase backdrop-blur-sm">
          {product.collection}
        </span>
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
          {karatBadge && (
            <span className="bg-background/80 px-2.5 py-1 text-[10px] tracking-[0.16em] text-gold-foreground uppercase backdrop-blur-sm">
              {karatBadge}
            </span>
          )}
          {construction && (
            <span className="bg-background/80 px-2.5 py-1 text-[10px] tracking-[0.16em] text-foreground/70 uppercase backdrop-blur-sm">
              {construction}
            </span>
          )}
        </div>
        {!compactLink && product.chainDisplay ? (
          <div className="absolute right-3 bottom-3 left-3 border border-border/50 bg-background/95 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-[9px] tracking-[0.12em] text-muted-foreground uppercase">{product.chainDisplay.construction} assortment &middot; widths top to bottom</p>
            <ol aria-label="Chain widths in millimeters" className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-foreground">
              {product.chainDisplay.widthsMm.map((width) => (
                <li key={width}>
                  {width} mm
                </li>
              ))}
            </ol>
            <p className="mt-1.5 text-[11px] text-muted-foreground">{product.chainDisplay.minLengthInches}–{product.chainDisplay.maxLengthInches}&Prime; lengths &middot; offered in every width</p>
          </div>
        ) : !compactLink && assortmentLengths.length > 0 ? (
          <div className="absolute right-3 bottom-3 left-3 border border-border/50 bg-background/95 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-[9px] tracking-[0.12em] text-muted-foreground uppercase">Length assortment</p>
            <ul aria-label="Lengths in inches" className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-foreground">
              {assortmentLengths.map((length) => <li key={length}>{length}&Prime;</li>)}
            </ul>
          </div>
        ) : null}
      </div>
      <div className="pt-4">
        <h3 className="font-serif text-lg leading-snug text-foreground transition-colors group-hover:text-gold-foreground">
          {product.name}
        </h3>
        {compactLink ? (
          linkMetadata && <p className="mt-1.5 text-xs text-muted-foreground">{linkMetadata}</p>
        ) : diamondChainFacts ? (
          <p className="mt-1.5 text-xs text-muted-foreground">{diamondChainFacts}</p>
        ) : hasGoldFacts ? (
          metalFacts && <p className="mt-1.5 text-xs text-muted-foreground">{metalFacts}</p>
        ) : (!fromCatalogCategory || product.sku) && (
          <div className="mt-1.5 flex items-center gap-2 text-xs tracking-[0.1em] text-muted-foreground uppercase">
            {!fromCatalogCategory && <span>{product.type}</span>}
            {!fromCatalogCategory && product.sku && <span className="text-border">|</span>}
            {product.sku && <span>{product.sku}</span>}
          </div>
        )}
        {cardColors.length > 0 && (
          <ul aria-label={picturedColor ? "Pictured gold color" : "Supported gold colors"} className={compactLink ? 'mt-2 flex flex-wrap gap-x-3 gap-y-1' : 'mt-2 flex flex-wrap gap-1.5'}>
            {cardColors.map((color) => {
              const matches = matchingColors?.includes(color)
              const label = `${color}${picturedColor ? ' shown' : ''}`
              const tooltip = matches ? `${label} (matches filters)` : label
              return (
                <li key={color} title={tooltip} className={`inline-flex items-center gap-1 rounded-full p-0.5 ${matches ? 'ring-1 ring-gold-foreground' : ''}`}>
                  <MetalColorDot {...catalogMetalSwatch(color)} className={compactLink ? 'size-3 shrink-0' : 'size-4 shrink-0'} />
                  <span className={compactLink ? 'text-xs text-muted-foreground' : 'sr-only'}>{compactLink ? label : tooltip}</span>
                  {compactLink && matches && <span className="sr-only"> (matches filters)</span>}
                </li>
              )
            })}
          </ul>
        )}
        {compactLink && linkDimensions && (
          <p className="mt-1.5 text-xs text-muted-foreground">
            {(product.sizeGuide || linkVariants.some((variant) => variant.sizeGuide)) && 'Size previews: '}{linkDimensions}
          </p>
        )}
        {referencePhoto && !pendantSizeFacts && <p className="mt-1.5 text-xs text-muted-foreground">{referencePhoto}</p>}
        {price && (
          <p className="mt-2 text-sm text-foreground">{price}</p>
        )}
      </div>
    </Link>
  )
}
