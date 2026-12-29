import { notFound, permanentRedirect } from 'next/navigation'
import { Info } from 'lucide-react'
import { CatalogBreadcrumbItem } from '@/components/catalog/catalog-breadcrumb-item'
import { catalogProductSubcategory, catalogScopeHref } from '@/lib/catalog-navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ProductGallery } from '@/components/product/product-gallery'
import { BangleSizeOptions } from '@/components/product/bangle-size-options'
import { HoopPairWeight, HoopSizeOptions } from '@/components/product/hoop-size-options'
import { PendantSizeOptions, PendantSizeValue } from '@/components/product/pendant-size-options'
import { ProductBackLink } from '@/components/product/product-back-link'
import { WeddingBandOptions, WeddingBandWeight } from '@/components/product/wedding-band-options'
import { ringSizeLabel, ringSpecifications, weddingBandPreviewLabel } from '@/lib/ring-sizing'
import { defaultWeddingBandVariant } from '@/lib/wedding-band-variants'
import { publishedLinkConfigurations, usesGoldLinkTemplate } from '@/lib/gold-link-catalog'
import { goldRingColors, goldRingStoneMaterial } from '@/lib/gold-ring-catalog'
import { catalogPrice } from '@/lib/catalog-price'
import { catalogMetalSwatch, chainVariantReference, type ChainFilterColor } from '@/lib/product-variants'
import { MetalSwatch } from '@/components/product/metal-swatch'
import { classicHoopsSlug } from '@/lib/hoop-sizing'
import { earringReferenceSpecs } from '@/lib/earring-reference-specs'
import { ProductCard } from '@/components/product-card'
import { VariantPicker } from '@/components/product/variant-picker'
import { ProductSpecifications } from '@/components/product/product-specifications'
import { ProductVariantProvider } from '@/components/product/product-variant-context'
import { gramWeight } from '@/lib/product-measurements'
import { InquiryDialog } from '@/components/product/inquiry-dialog'
import { getProduct, getRelated, products } from '@/lib/products'

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ variant?: string | string[] }>
}) {
  const { slug } = await params
  if (slug === 'rope-chain-10k') permanentRedirect('/product/rope-chain-14k')
  if (slug === 'puffed-mariner-bracelet') permanentRedirect('/product/gucci-puff-bracelet')
  const product = getProduct(slug)
  if (!product) notFound()
  const subcategory = catalogProductSubcategory(product)

  const isChain = product.type === 'Chains'
  const isBracelet = product.type === 'Bracelets'
  const compactLink = usesGoldLinkTemplate(product.collection, product.type)
  const hasAvailabilityNote = isChain || isBracelet
  const variants = hasAvailabilityNote
    ? product.variants?.filter((variant) => !variant.availabilityByInquiry)
    : product.variants
  const variantReference = compactLink
    ? (await searchParams).variant : undefined
  const initialVariant = (typeof variantReference === 'string'
    ? variants?.find((variant) => (chainVariantReference(variant) === variantReference || variant.galleryAssetKey === variantReference))
    : undefined) ?? variants?.[0]
  const isRing = product.type === 'Rings'
  const isPendant = product.type === 'Pendants'
  const isGoldPendant = isPendant && product.collection === 'Gold'
  const referenceSpecs = earringReferenceSpecs(product)
  const karat = product.karat ?? referenceSpecs?.karat
  const fixedColor = publishedLinkConfigurations(product)[0]?.color
  const fixedLength = product.specs.find(({ label }) => label === 'Length')?.value
  const weight = gramWeight(product.weight) ?? gramWeight(product.specs.find(({ label }) => label === 'Weight')?.value)
  const fixedDimension = product.specs.find(({ label, value }) =>
    /^(height|length|wrist size|case size|case|diameter|size|dimensions)$/i.test(label) && recordedFact(value),
  )
  const bangleSizes = product.bangleSizes
  const sizedBangle = Boolean(compactLink && bangleSizes?.length && karat && fixedColor)
  const fixedBracelet = compactLink && isBracelet && !variants?.length && !product.sizeGuide && !product.sizes?.length && !product.lengths?.length && karat && fixedColor && fixedLength && weight
  const isGoldHoop = product.collection === 'Gold' && product.type === 'Earrings' && product.goldCategory === 'Hoops'
  const pendantSizes = product.pendantSizes
  const selectablePendantSizes = pendantSizes?.filter(({ id, label }) => id && label) ?? []
  const hasPendantSizeSelector = selectablePendantSizes.length > 1
  const initialPendantSize = hasPendantSizeSelector
    ? selectablePendantSizes.find(({ id }) => id === product.defaultPendantSizeId) ?? selectablePendantSizes[0]
    : pendantSizes?.length === 1 ? pendantSizes[0] : undefined
  const hasPendantSizes = Boolean(initialPendantSize)
  const hasUnselectedPendantSizes = !hasPendantSizes && (pendantSizes?.length ?? 0) > 1
  const isWeddingBand = isRing && product.ringType === 'Wedding Band'
  const fixedDetail = !compactLink && !isGoldPendant && !isGoldHoop && !isWeddingBand &&
    !variants?.length && !product.sizeGuide && !product.sizes?.length && (product.lengths?.length ?? 0) <= 1 &&
    !product.weddingBandSizes?.length && !product.weddingBandPreviews?.length
  const compactDetail = compactLink || fixedDetail || isGoldPendant
  const detailColors = fixedDetail ? goldRingColors(product) : []
  const pendantSpec = (...labels: string[]) => recordedFact(product.specs.find(({ label }) => labels.includes(label.toLowerCase()))?.value)
  const pendantDimensions = [
    pendantSpec('height') && `${pendantSpec('height')} high`,
    pendantSpec('width') && `${pendantSpec('width')} wide`,
  ].filter(Boolean).join(' · ') || pendantSpec('dimensions')
  const pendantColors = isGoldPendant ? goldRingColors(product) : []
  const pendantOnly = /^pendant only$/i.test(pendantSpec('included', 'included items') ?? '') ||
    /sold as pendant only/i.test(product.description)
  const bandPreview = product.weddingBandPreviews?.find((preview) => preview.image === product.image)
  const initialBand = defaultWeddingBandVariant(product.slug, product.weddingBandSizes)
  const initialBandPhoto = initialBand && product.weddingBandPreviews?.find((preview) =>
    preview.color === initialBand.color && preview.widthMm === initialBand.widthMm && preview.sizeUs == null)
  const baseGallery = product.gallery?.length
    ? product.gallery
    : [product.image]
  const dimensionImage = isGoldPendant && product.pendantDimensionImage
  const gallery = dimensionImage ? [...new Set([...baseGallery, dimensionImage])] : baseGallery
  const galleryCaptions = isGoldPendant ? {
    [product.image]: 'Front view',
    ...product.galleryCaptions,
    ...(dimensionImage ? { [dimensionImage]: 'Dimension reference' } : {}),
  } : product.galleryCaptions
  const related = getRelated(product)
  const price = compactLink ? undefined : catalogPrice(product)
  const productSpecs = hasAvailabilityNote ? product.specs.filter(({ label }) => label !== 'Availability') : product.specs
  const specifications = isRing ? ringSpecifications(product) : productSpecs

  return (
    <div className="catalog-theme flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
          <div className={compactDetail ? 'flex flex-wrap items-center gap-x-4 gap-y-1' : undefined}>
          <ProductBackLink href={catalogScopeHref(product.collection, product.type)} inline={compactDetail} />
          {compactDetail && <span aria-hidden="true" className="h-4 w-px bg-border" />}
          <nav aria-label="Catalog breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
            <CatalogBreadcrumbItem root label="Full Showroom" href="/catalog" />
            <CatalogBreadcrumbItem label={product.collection} href={catalogScopeHref(product.collection)} />
            <CatalogBreadcrumbItem label={product.type} href={catalogScopeHref(product.collection, product.type)} />
            {subcategory && (
              <CatalogBreadcrumbItem label={subcategory} href={catalogScopeHref(product.collection, product.type, subcategory)} />
            )}
            <CatalogBreadcrumbItem label={product.name} current />
          </nav>
          </div>

          <ProductVariantProvider key={`${product.slug}:${initialVariant ? chainVariantReference(initialVariant) : ''}`} initialVariant={initialVariant} sizes={product.sizes} sizeGuide={product.sizeGuide} initialPendantSize={initialPendantSize} lengths={product.lengths} baseKarat={product.karat} autoSelectLength={compactLink && isBracelet}>
          <div className={compactDetail ? 'mt-5 grid gap-7 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-9' : 'mt-8 grid gap-12 lg:grid-cols-2 lg:gap-16'}>
            <ProductGallery images={gallery} captions={galleryCaptions} closeups={product.galleryCloseups} name={product.name} isBracelet={isBracelet} stickyLinkGallery={compactDetail} uniformLinkGallery={compactLink} squareGallery={fixedDetail}
              plainCaption={Boolean(fixedBracelet) || sizedBangle}
              galleryReferenceNote={sizedBangle ? 'Design reference photo. Size selection is for reference.' : product.galleryReferenceNote}
              linkCaption={compactLink ? [product.name, karat && `${karat} Gold`, subcategory].filter(Boolean).join(' · ') : undefined}
              showClassicHoopSizes={product.slug === classicHoopsSlug}
              initialPreview={bandPreview && {
                image: initialBandPhoto?.image ?? bandPreview.image,
                caption: initialBand
                  ? `${initialBand.color} Gold · ${initialBand.widthMm} mm · US ${initialBand.sizeUs}`
                  : weddingBandPreviewLabel(bandPreview),
                render: initialBand?.model === 'flat' ? initialBand : undefined,
                reference: initialBand?.model === 'classic-domed' ? 'Reference photo · ring size not pictured' : undefined,
              }} />

            <div className={compactDetail ? undefined : "lg:pt-4"}>
              {compactDetail && <p className="mb-3 text-xs tracking-luxe text-gold-foreground uppercase">The Gold Collection</p>}
              {!compactDetail && <p className="text-xs tracking-luxe text-gold-foreground uppercase">
                {product.collection}
                {karat ? ` · ${karat} Gold` : ''}
              </p>}
              <h1 className={`font-serif text-4xl leading-tight text-foreground lg:text-5xl ${compactDetail ? '' : 'mt-4'}`}>
                {product.name}
              </h1>
              {!compactLink && product.sku && (
                <p className="mt-3 text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  SKU {product.sku}
                </p>
              )}
              {price && <p className="mt-3 text-sm text-foreground">{price.label}</p>}

              <p className={`max-w-md text-[15px] leading-relaxed text-muted-foreground ${compactDetail ? 'mt-4' : 'mt-7'}`}>
                {product.description}
              </p>

              {/* Key facts */}
              {!compactDetail && !isGoldPendant && <div className="mt-8 grid grid-cols-3 border-y border-border/70 divide-x divide-border/70">
                <Fact label={karat ? "Karat" : "Collection"} value={karat ?? product.collection} />
                <Fact label={hasPendantSizes ? 'Pendant height' : isRing ? 'US ring size' : fixedDimension?.label ?? 'Type'}
                  value={hasPendantSizes ? <PendantSizeValue field="height" /> : isRing ? ringSizeLabel(product) : fixedDimension?.value ?? product.type} />
                <Fact label={isGoldHoop ? 'Weight per pair' : 'Weight'} value={isWeddingBand
                  ? <WeddingBandWeight fallback={product.weight} />
                  : hasPendantSizes ? <PendantSizeValue field="weight" />
                  : isGoldHoop && referenceSpecs ? <HoopPairWeight baseGrams={referenceSpecs.weightGrams} />
                  : weight ?? (product.weight === 'By inquiry' && referenceSpecs ? `${referenceSpecs.weightGrams.toFixed(1)} g` : product.weight)} />
              </div>}

              {hasPendantSizeSelector && <PendantSizeOptions sizes={selectablePendantSizes} />}
              {isGoldPendant && (
                <>
                  <FixedProductDetails serifValues rows={[
                    { label: 'Karat', value: karat ? `${karat} Gold` : undefined },
                    { label: 'Weight', value: hasPendantSizes ? <PendantSizeValue field="weight" /> : hasUnselectedPendantSizes ? 'Varies by size' : weight },
                    { label: 'Dimensions', value: hasPendantSizes ? <PendantSizeValue field="dimensions" /> : hasUnselectedPendantSizes ? 'By inquiry' : pendantDimensions },
                    { label: 'Metal Color', value: pendantColors.length ? <FixedGoldColor colors={pendantColors} /> : pendantSpec('metal color', 'gold color') },
                    { label: 'Stone Material', value: pendantSpec('stone material', 'stone') },
                    { label: 'Style', value: product.style ?? pendantSpec('style') },
                    { label: 'Construction', value: pendantSpec('construction') },
                    hasPendantSizes && pendantSizes?.some(({ bailOpening }) => bailOpening)
                      ? { label: 'Bail Opening', value: <PendantSizeValue field="bailOpening" /> }
                      : { label: pendantSpec('bail opening') ? 'Bail Opening' : 'Bail', value: pendantSpec('bail opening', 'bail') },
                    { label: 'SKU', value: recordedFact(product.sku) ?? pendantSpec('sku') },
                    { label: 'Included', value: pendantOnly ? 'Pendant only — chain not included' : pendantSpec('included', 'included items') },
                  ]} />
                  <div className="mt-6"><InquiryDialog product={{ ...product, quoteByEmail: true }} /></div>
                </>
              )}
              {isGoldHoop && <HoopSizeOptions hasReferenceWeight={Boolean(referenceSpecs)} />}

              {fixedBracelet && <FixedProductDetails rows={[
                { label: 'Karat', value: karat },
                { label: 'Gold Color', value: <FixedGoldColor colors={[fixedColor]} /> },
                { label: 'Length', value: fixedLength.replace('"', '″') },
                { label: 'Weight', value: weight },
              ]} />}

              {fixedDetail && <FixedProductDetails serifValues rows={[
                { label: 'Karat', value: karat ? `${karat} Gold` : undefined },
                { label: 'Gold Color', value: detailColors.length ? <FixedGoldColor colors={detailColors} /> : undefined },
                { label: 'US Ring Size', value: isRing ? recordedFact(ringSizeLabel(product))?.replace(/^US\s+/, '') : undefined },
                { label: 'Weight', value: weight },
                { label: 'Stone Material', value: recordedFact(goldRingStoneMaterial(product)) },
                ...(!isRing || product.collection !== 'Gold' ? productSpecs
                  .filter(({ label }) => !/^(sizing|weight|stone(?: material)?|availability|type)$/i.test(label) &&
                    !(detailColors.length && /^(metal color|gold color)$/i.test(label)))
                  .map(({ label, value }) => ({ label, value: recordedFact(value) })) : []),
                { label: 'SKU', value: product.sku },
              ]} />}

              {sizedBangle && bangleSizes && karat && fixedColor && <BangleSizeOptions sizes={bangleSizes} karat={karat} color={fixedColor} />}

              {!fixedDetail && !fixedBracelet && !sizedBangle && (compactLink || product.sizeGuide || (product.sizes && product.sizes.length > 0) || (product.lengths && product.lengths.length > 0) ||
                (variants && variants.length > 0)) && (
                <VariantPicker sizes={product.sizes} lengths={product.lengths} variants={variants} compactLink={compactLink} showColorName={compactLink} picturedColor={compactLink ? product.picturedGoldColor : undefined} karat={product.karat} weight={weight} />
              )}

              {isBracelet && !compactLink && (
                <p className="mt-3 text-[11px] leading-relaxed text-gold-foreground">
                  Displayed specifications are for reference. Availability is subject to confirmation.
                </p>
              )}

              {!isGoldPendant && !fixedDetail && !fixedBracelet && !sizedBangle && (isWeddingBand ? (
                <WeddingBandOptions product={product} initialBand={initialBand} specifications={specifications} karat={karat} />
              ) : <ProductSpecifications product={product} rows={specifications} karat={karat} isGoldHoop={isGoldHoop}
                showSections={!compactLink} />)}
            </div>
          </div>

          </ProductVariantProvider>

          {/* Related */}
          {related.length > 0 && <section className={compactDetail ? 'mt-16 border-t border-border/70 pt-10 lg:mt-20' : 'mt-24 border-t border-border/70 pt-16 lg:mt-32'}>
            <h2 className="mb-10 font-serif text-3xl text-foreground lg:text-4xl">
              {isGoldPendant ? 'Related Pendants' : 'You may also consider'}
            </h2>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

function recordedFact(value?: string) {
  return value && !/by inquiry|unknown|unconfirmed|pending|varies|not specified|confirmation/i.test(value) ? value : undefined
}

function FixedGoldColor({ colors }: { colors: ChainFilterColor[] }) {
  return <span className="flex flex-wrap items-start gap-3 font-sans">
    {colors.map(color => <MetalSwatch key={color} {...catalogMetalSwatch(color)} label={`${color} Gold`} selected={false} />)}
  </span>
}

function FixedProductDetails({ rows, serifValues = false }: { rows: { label: string; value: React.ReactNode }[]; serifValues?: boolean }) {
  const facts = rows.filter(({ value }) => value != null && value !== '')
  return (
    <section aria-label="Product details" className="mt-7">
      {facts.length > 0 && <dl className="space-y-4 border-y border-gold-foreground/40 py-6 text-sm sm:text-base">
        {facts.map(({ label, value }) => (
          <div key={label} className="grid grid-cols-[minmax(6rem,2fr)_3fr] items-center gap-4 has-[dd:empty]:hidden">
            <dt className="font-medium">{label}</dt>
            <dd className={serifValues ? 'font-serif text-lg text-foreground' : label === 'Weight' ? 'font-semibold' : 'text-muted-foreground'}>{value}</dd>
          </div>
        ))}
      </dl>}
      <p className="mt-5 flex items-center gap-3 text-sm leading-relaxed text-muted-foreground"><Info aria-hidden="true" className="size-4 shrink-0 text-gold-foreground" />Current availability is subject to confirmation.</p>
    </section>
  )
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="px-4 py-4 text-center first:pl-0 last:pr-0">
      <div className="text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </div>
      <div className="mt-1.5 font-serif text-lg text-foreground">{value}</div>
    </div>
  )
}
