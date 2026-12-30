'use client'

import { useState, type PointerEvent } from 'react'
import Image from 'next/image'
import { catalogPhotoSource } from '@/lib/catalog-photo'
import { useProductVariant, type GalleryPreview } from '@/components/product/product-variant-context'
import { WeddingBandRenderCanvas } from '@/components/product/wedding-band-render'
import { WeddingBandConfigurator } from '@/components/product/wedding-band-configurator'
import { classicHoopSizePhoto } from '@/lib/hoop-sizing'

export function ProductGallery({
  images,
  captions,
  closeups,
  name,
  isBracelet = false,
  stickyLinkGallery = false,
  uniformLinkGallery = false,
  squareGallery = false,
  portraitImages,
  plainCaption = false,
  galleryReferenceNote,
  linkCaption,
  showClassicHoopSizes = false,
  initialPreview,
}: {
  images: string[]
  captions?: Record<string, string>
  closeups?: Record<string, { x: number; y: number; scale: number }>
  name: string
  isBracelet?: boolean
  stickyLinkGallery?: boolean
  uniformLinkGallery?: boolean
  squareGallery?: boolean
  portraitImages?: string[]
  plainCaption?: boolean
  galleryReferenceNote?: string
  linkCaption?: string
  showClassicHoopSizes?: boolean
  initialPreview?: GalleryPreview
}) {
  const [active, setActive] = useState({ key: '', index: 0 })
  const [zoom, setZoom] = useState<{ key: string; left: number; top: number; width: number; height: number; backgroundX: number; backgroundY: number } | null>(null)
  const selectedState = useProductVariant()
  const galleryPreview = selectedState?.galleryPreview ?? initialPreview
  const [showSizeRender, setShowSizeRender] = useState(false)
  const [hasOrbited, setHasOrbited] = useState(false)
  const [readyRenderId, setReadyRenderId] = useState<string>()
  const containImages = uniformLinkGallery || squareGallery || isBracelet || Boolean(initialPreview)
  const selection = selectedState?.variant
  const sizeView = selectedState?.hasSizeSelection ? selectedState.sizeView : undefined
  const sizeGuide = selectedState?.sizeGuide
  const overviewImage = sizeGuide?.overviewImage
  const hasVariantImage = Boolean(selection?.gallery?.length || selection?.image || sizeGuide?.overviewImage || sizeView)
  const formattedLinkCaption = uniformLinkGallery && selection?.karat
    ? linkCaption?.replace(/\b(?:10K|14K) Gold\b/, `${selection.karat} Gold`)
    : linkCaption
  const pendantSize = selectedState?.pendantSize
  const referenceNote = (pendantSize?.referenceImage
    ? `${pendantSize.label} · Scaled design reference`
    : pendantSize && !pendantSize.gallery?.length ? 'Design reference photo. See the height under Product details.' : undefined) ??
    selection?.referenceNote ?? sizeGuide?.referenceNote ?? galleryReferenceNote ??
    (stickyLinkGallery && selection && !hasVariantImage ? 'Design reference photo.' : undefined)
  const overviewLabel = sizeGuide?.inquiryOnly ? 'display photo' : 'width assortment comparison'
  const variantDescription = selection ? [selection.construction, `${selection.color} Gold`, selection.finish === 'Two-Tone' ? selection.finish : undefined, selection.cut, selection.surface === 'Pavé' ? 'Pavé gold finish' : undefined, !uniformLinkGallery && selection.profile ? `${selection.profile} profile` : undefined].filter(Boolean).join(' · ') : ''
  const sizeDescription = [
    sizeView?.widthMm != null ? `${sizeView.widthMm} mm` : '',
    sizeView?.lengthInches != null ? `${sizeView.lengthInches}″` : '',
    sizeGuide?.inquiryOnly ? undefined : variantDescription,
  ].filter(Boolean).join(' · ')
  const hasSizeGuide = Boolean(overviewImage || sizeView)
  const hoopDimensions = showClassicHoopSizes ? selectedState?.hoopDimensions : undefined
  const hoopImage = hoopDimensions && classicHoopSizePhoto(hoopDimensions.diameterMm, hoopDimensions.thicknessMm)
  const baseImages = pendantSize?.gallery?.length ? pendantSize.gallery
    : pendantSize?.referenceImage ? [pendantSize.referenceImage, ...images.slice(1).filter((src) => src !== pendantSize.referenceImage)]
    : hoopImage ? [hoopImage] : galleryPreview ? [galleryPreview.image, ...images.slice(1).filter((src) => src !== galleryPreview.image)] : selection?.gallery?.length ? selection.gallery : selection?.image ? [selection.image] : overviewImage && (referenceNote || selection?.sizeGuide?.overviewImage) ? [overviewImage, ...images.filter((src) => src !== overviewImage)] : images
  const sizeImage = sizeView?.image
  const displayImages = pendantSize?.dimensionImage
    ? [...new Set([...baseImages, pendantSize.dimensionImage])]
    : sizeImage ? [sizeImage, ...baseImages.filter((src) => src !== sizeImage)] : baseImages
  const galleryKey = `${pendantSize?.id ?? pendantSize?.heightMm ?? ''}:${hoopImage ?? galleryPreview?.image ?? selection?.id ?? selection?.image ?? images.join('|')}:${sizeView ? `${sizeView.widthMm}-${sizeView.lengthInches}` : 'overview'}:${selectedState?.selectionRevision ?? 0}`
  if (active.key !== galleryKey) setActive({ key: galleryKey, index: 0 })
  const activeIndex = active.key === galleryKey ? Math.min(active.index, displayImages.length - 1) : 0
  const isPortraitFrame = portraitImages?.includes(displayImages[activeIndex]) ||
    (!squareGallery && (uniformLinkGallery || (hasSizeGuide && !isBracelet)))
  const pendantReferenceScale = pendantSize?.referenceImage ? pendantSize.referenceScale : undefined
  const activePreview = activeIndex === 0 ? galleryPreview : undefined
  const ringOpening = activePreview?.ringOpening
  const render = activePreview?.render
  const flatRender = render?.model === 'flat'
  const selectedRender = flatRender || showSizeRender ? render : undefined
  const renderReady = selectedRender != null && readyRenderId === selectedRender.id
  const showLiveModel = renderReady && (!flatRender || hasOrbited || selectedRender.sizeUs !== 5)
  const currentImage = displayImages[activeIndex] || '/placeholder.svg'
  const selectImage = (src: string, index: number) => {
    if (src === overviewImage) selectedState?.showOverview()
    else setActive({ key: galleryKey, index })
  }
  const caption = currentImage === pendantSize?.dimensionImage ? 'Dimension reference' : captions?.[currentImage]
  const imageFraming = (src: string) => {
    const closeup = closeups?.[src]
    if (!closeup) return undefined
    const { x, y, scale } = closeup
    return { transform: `translate(${(50 - x) * scale}%, ${(50 - y) * scale}%) scale(${scale})` }
  }
  const zoomKey = `${galleryKey}:${activeIndex}:${galleryPreview?.caption ?? ''}`
  const lensSize = 200
  const magnification = 2.5
  const moveZoom = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || renderReady || pendantReferenceScale != null || closeups?.[currentImage]) return
    const frame = event.currentTarget
    const image = frame.querySelector('img')
    if (!image?.complete || !image.naturalWidth) return
    const bounds = frame.getBoundingClientRect()
    const x = event.clientX - bounds.left - frame.clientLeft
    const y = event.clientY - bounds.top - frame.clientTop
    const contain = getComputedStyle(image).objectFit === 'contain'
    const scale = (contain ? Math.min : Math.max)(frame.clientWidth / image.naturalWidth, frame.clientHeight / image.naturalHeight)
    const width = image.naturalWidth * scale
    const height = image.naturalHeight * scale
    const offsetX = (frame.clientWidth - width) / 2
    const offsetY = (frame.clientHeight - height) / 2
    if (x < offsetX || x > offsetX + width || y < offsetY || y > offsetY + height) {
      setZoom(null)
      return
    }
    setZoom({
      key: zoomKey,
      left: Math.max(0, Math.min(x - lensSize / 2, frame.clientWidth - lensSize)),
      top: Math.max(0, Math.min(y - lensSize / 2, frame.clientHeight - lensSize)),
      width: width * magnification,
      height: height * magnification,
      backgroundX: lensSize / 2 - (x - offsetX) * magnification,
      backgroundY: lensSize / 2 - (y - offsetY) * magnification,
    })
  }
  const imageName = referenceNote ? `${name} design reference photo` : hoopImage && hoopDimensions
    ? `${name} — front and side photo reference for ${hoopDimensions.diameterMm} mm diameter and ${hoopDimensions.thicknessMm} mm thickness`
    : activePreview
    ? `${name} — ${activePreview.caption}`
    : galleryPreview
    ? `${name} — yellow gold reference view`
    : sizeView && activeIndex === 0
    ? `${name} — ${sizeDescription}, size preview`
    : overviewImage && displayImages[activeIndex] === overviewImage
    ? `${[name, variantDescription].filter(Boolean).join(' — ')}, ${overviewLabel}`
    : selection?.image
    ? `${name} — ${selection.construction}, ${selection.surface === 'Pavé' ? 'Pavé gold finish' : selection.cut ?? 'Regular'}, ${selection.color} gold, ${selection.finish}${selection.profile ? `, ${selection.profile} profile` : ''}`
    : name

  return (
    <div className={`flex min-w-0 flex-col-reverse gap-4 lg:flex-row ${hasSizeGuide || containImages ? 'self-start' : ''} ${stickyLinkGallery ? 'lg:sticky lg:top-24' : ''}`}>
      {(displayImages.length > 1 || overviewImage) && (
        <div className={`flex gap-4 overflow-x-auto lg:flex-col ${stickyLinkGallery ? 'lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto' : ''}`}>
          {displayImages.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => selectImage(src, i)}
              aria-label={src === pendantSize?.dimensionImage ? 'View dimension reference' : src === overviewImage ? sizeGuide?.inquiryOnly ? 'View display photo' : 'View assortment comparison' : sizeView && i === 0 ? 'View selected size' : captions?.[src] ?? `View image ${i + 1}`}
              aria-pressed={activeIndex === i}
              className={[
                'relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-md border transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#80623f]',
                stickyLinkGallery ? 'lg:size-16 xl:size-20' : 'lg:size-24',
                activeIndex === i ? 'border-[#987749]' : 'border-border/70 hover:border-gold',
              ].join(' ')}
            >
              <Image
                src={catalogPhotoSource(src || '/placeholder.svg')}
                alt={`${name} view ${i + 1}`}
                fill
                sizes="96px"
                style={imageFraming(src)}
                className={containImages ? 'catalog-photo bg-background object-contain' : 'catalog-photo object-cover'}
              />
              {activeIndex === i && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-[#987749] ring-inset" />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div
          className={`relative ${isPortraitFrame ? 'aspect-[4/5]' : 'aspect-square'} ${stickyLinkGallery && !portraitImages?.length ? `${squareGallery ? '' : 'rounded-t-lg'} lg:max-h-[calc(100svh-11.5rem)]` : ''} flex-1 overflow-hidden border border-border/70 bg-card [@media(hover:hover)_and_(pointer:fine)]:cursor-zoom-in`}
          onPointerMove={moveZoom}
          onPointerLeave={() => setZoom(null)}
          onPointerCancel={() => setZoom(null)}
          onPointerDown={() => setZoom(null)}
        >
          <Image
            src={catalogPhotoSource(currentImage)}
            alt={showLiveModel ? '' : caption ? `${imageName} — ${caption}` : imageName}
            fill
            priority
            style={pendantReferenceScale == null ? imageFraming(currentImage) : {
              transform: `scale(${pendantReferenceScale})`,
              transformOrigin: 'center bottom',
            }}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={!portraitImages?.length && (containImages || (activeIndex === 0 && (hasSizeGuide || selection?.imageFit === 'contain'))) ? 'catalog-photo bg-background object-contain' : 'catalog-photo object-cover'}
          />
          {selectedRender?.model === 'flat' ? (
            <div className="absolute inset-0" style={{ visibility: renderReady ? 'visible' : 'hidden' }}>
              <div className="absolute inset-0 focus-within:outline-2 focus-within:-outline-offset-2">
                <div className="absolute inset-0 transition-opacity duration-150 motion-reduce:transition-none"
                  style={{ opacity: showLiveModel ? 1 : 0 }}>
                  <Image src="/images/products/flat-wedding-band-3d-studio-backdrop.webp" alt="" fill
                    sizes="(min-width: 1024px) 50vw, 100vw" className="bg-background object-cover" />
                  <div aria-hidden="true" className="absolute inset-0"
                    style={{ background: `radial-gradient(ellipse 24% 9% at 57% ${50 + (selectedRender.diameterMm / 2 + 0.78) / 24.3 * 100}%, #66543736, transparent 72%)` }} />
                  <WeddingBandConfigurator variant={selectedRender} onReady={setReadyRenderId} onOrbitChange={setHasOrbited}
                    label={`${imageName}, interactive 3D model`} />
                </div>
              </div>
            </div>
          ) : selectedRender && (
            <WeddingBandRenderCanvas variant={selectedRender} view="Angled" onReady={setReadyRenderId}
              label={`${imageName}, studio render`} />
          )}
          {activePreview && (
            <p className="absolute bottom-3 left-3 bg-background/95 px-3 py-2 text-xs text-foreground" aria-live="polite">
              {activePreview.caption}
              {(render || activePreview.reference) && <span className="mt-1 block text-muted-foreground">
                {renderReady && flatRender ? (showLiveModel ? '3D view · drag to rotate' : 'Reference photo · drag to rotate')
                  : renderReady ? 'Studio render' : activePreview.reference ?? 'Reference image · ring size not pictured'}
              </span>}
            </p>
          )}
          {galleryPreview && !activePreview && (
            <p className="absolute bottom-3 left-3 bg-background/95 px-3 py-2 text-xs text-foreground">
              Yellow gold reference view
            </p>
          )}
          {!linkCaption && sizeView && activeIndex === 0 && (
            <div className="absolute right-3 bottom-3 left-3 border border-border/50 bg-background/95 px-3 py-2.5 text-center backdrop-blur-sm" aria-live="polite">
              <p className="text-xs tracking-[0.08em] text-foreground">{sizeDescription}</p>
              {!stickyLinkGallery && (sizeView.approximate || sizeGuide?.approximate) && <p className="mt-1 text-[10px] text-muted-foreground">Approximate visual guide</p>}
            </div>
          )}
          {!referenceNote && !linkCaption && overviewImage && !sizeView && currentImage === overviewImage && (
            <div className="absolute right-3 bottom-3 left-3 border border-border/50 bg-background/95 px-3 py-2.5 text-center backdrop-blur-sm">
              <p className="text-xs tracking-[0.08em] text-foreground">{[name, variantDescription, sizeGuide?.inquiryOnly ? 'Display photo' : 'Width assortment'].filter(Boolean).join(' · ')}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Choose a width and {sizeGuide?.lengthLabel?.toLowerCase() ?? 'length'} to see the fit preview</p>
            </div>
          )}
          {referenceNote && !uniformLinkGallery && (
            <p className="absolute right-3 bottom-3 left-3 border border-border/50 bg-background/95 px-3 py-2 text-center text-xs text-foreground" aria-live="polite">
              {referenceNote}
            </p>
          )}
          {!renderReady && zoom?.key === zoomKey && (
            <div
              aria-hidden="true"
              data-product-zoom
              className="catalog-photo pointer-events-none absolute z-20 rounded-full border-2 border-white bg-card bg-no-repeat shadow-xl"
              style={{
                left: zoom.left,
                top: zoom.top,
                width: lensSize,
                height: lensSize,
                backgroundImage: `url(${JSON.stringify(catalogPhotoSource(currentImage))})`,
                backgroundSize: `${zoom.width}px ${zoom.height}px`,
                backgroundPosition: `${zoom.backgroundX}px ${zoom.backgroundY}px`,
              }}
            />
          )}
        </div>
        {linkCaption && (
          <div className={`${plainCaption ? '' : 'rounded-b-lg bg-accent/65'} px-3 py-3 text-center text-xs text-foreground`}>
            <p>{sizeView && activeIndex === 0 ? sizeDescription : formattedLinkCaption}</p>
            {uniformLinkGallery && (referenceNote || sizeGuide?.approximate) && (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground" aria-live="polite">{referenceNote ?? 'Approximate visual size guide.'}</p>
            )}
            {displayImages.length > 1 && (
              <div className={`mt-1 flex justify-center ${uniformLinkGallery ? 'lg:hidden' : ''}`} aria-label="Gallery views" role="group">
                {displayImages.map((src, index) => (
                  <button key={src + index} type="button" aria-label={`View photo ${index + 1}`}
                    aria-pressed={index === activeIndex} onClick={() => selectImage(src, index)}
                    className="grid size-7 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-gold-foreground">
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${index === activeIndex ? 'bg-gold-foreground' : 'bg-muted-foreground/40'}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {render && !flatRender && (
          <button type="button" className="mt-3 border border-border/70 px-4 py-2 text-xs tracking-[0.14em] uppercase hover:border-foreground"
            onClick={() => { setZoom(null); setShowSizeRender((current) => !current) }}>
            {showSizeRender ? 'View display photo' : 'View size render'}
          </button>
        )}
        {ringOpening && (
          <div className="mt-4 border border-border/70 px-4 py-4">
            <p className="text-xs tracking-luxe text-muted-foreground uppercase">Ring opening comparison</p>
            <div className="mt-3 flex items-end justify-center gap-6 text-center text-xs">
              <RingOpening label="US 5 reference" diameterMm={15.7} />
              <RingOpening label={`US ${ringOpening.sizeUs} selected`} diameterMm={ringOpening.diameterMm} selected />
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">Relative scale</p>
          </div>
        )}
      </div>
    </div>
  )
}

function RingOpening({ label, diameterMm, selected = false }: { label: string; diameterMm: number; selected?: boolean }) {
  return (
    <div aria-live={selected ? 'polite' : undefined}>
      <div className={`mx-auto mb-2 border ${selected ? 'border-gold' : 'border-border'}`}
        style={{ width: diameterMm * 3, height: diameterMm * 3, borderRadius: '50%' }} aria-hidden="true" />
      <p>{label}</p>
      <p className="mt-1 text-muted-foreground">{diameterMm} mm inside diameter</p>
    </div>
  )
}
