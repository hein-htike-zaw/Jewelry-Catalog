'use client'

import { useLayoutEffect, useState } from 'react'
import { ProductSpecifications } from '@/components/product/product-specifications'
import { MetalSwatch } from '@/components/product/metal-swatch'
import { useProductVariant } from '@/components/product/product-variant-context'
import { ToggleRow } from '@/components/product/toggle-row'
import { weddingBandPreviewLabel } from '@/lib/ring-sizing'
import { selectBandVariant, weddingBandDiameters, weddingBandModel, weddingBandVariants, type WeddingBandRender } from '@/lib/wedding-band-variants'
import type { Construction, Product, WeddingBandColor } from '@/lib/products'

export function WeddingBandWeight({ fallback }: { fallback: string }) {
  const selection = useProductVariant()
  return <span aria-live="polite">{selection?.weddingBandWeight ?? fallback}</span>
}

const standardGoldBandSizes = [...weddingBandDiameters.keys()]
const constructions: Construction[] = ['Solid', 'Hollow']

export function WeddingBandOptions({ product, initialBand, specifications, karat }: { product: Product; initialBand?: WeddingBandRender; specifications: Product['specs']; karat?: string }) {
  const gallery = useProductVariant()
  const setWeddingBandWeight = gallery?.setWeddingBandWeight
  const model = weddingBandModel(product.slug)
  const pilot = model ? weddingBandVariants(model, product.weddingBandSizes) : undefined
  const preferredColor = product.goldColor === 'Yellow' ? 'Yellow' : 'White'
  const [color, setColor] = useState<WeddingBandColor>(
    initialBand?.color ?? preferredColor,
  )
  const [widthMm, setWidthMm] = useState(initialBand?.widthMm)
  const [size, setSize] = useState(initialBand ? String(initialBand.sizeUs) : '')
  const [construction, setConstruction] = useState<Construction>('Solid')
  const selectedConstruction = product.collection === 'Gold' ? construction : undefined
  const getWidths = (gold: WeddingBandColor) => {
    const saved = [...new Set(product.weddingBandSizes?.flatMap((row) => row.color === gold && row.widthMm != null ? [row.widthMm] : []) ?? [])].sort((a, b) => a - b)
    if (pilot) return [...new Set(pilot.filter((row) => row.color === gold).map((row) => row.widthMm))].sort((a, b) => a - b)
    const previews = [...new Set(product.weddingBandPreviews?.filter((preview) => preview.color === gold).map((preview) => preview.widthMm) ?? [])]
    return saved.length ? saved : previews.length ? previews : gold === 'Yellow' ? [3, 4, 5] : []
  }
  const widths = getWidths(color)
  const needsWidth = widths.length > 0 && widthMm == null
  const getSizeRows = (gold: WeddingBandColor, width?: number) =>
    product.weddingBandSizes?.filter((row) => row.color === gold && row.widthMm === width) ?? []
  const getSizeOptions = (gold: WeddingBandColor, width?: number) => {
    if (pilot) return [...new Set(pilot.filter((row) => row.color === gold &&
      (width == null || row.widthMm === width)).map((row) => row.sizeUs))].sort((a, b) => a - b)
    if (product.weddingBandSizes?.length) {
      const rows = width == null && getWidths(gold).length > 0
        ? product.weddingBandSizes.filter((row) => row.color === gold && row.widthMm != null)
        : getSizeRows(gold, width)
      return [...new Set(rows.map((row) => row.sizeUs).filter(Number.isInteger))].sort((a, b) => a - b)
    }
    return product.collection === 'Gold' ? standardGoldBandSizes : []
  }
  const options = getSizeOptions(color, widthMm)
  const usesSizeOptions = product.collection === 'Gold' || Boolean(product.weddingBandSizes?.length)
  const sizeUs = Number(size)
  const selected = getSizeRows(color, widthMm).find((row) =>
    row.sizeUs === sizeUs && row.construction === selectedConstruction,
  )
  const requestedSize = (usesSizeOptions
    ? options.includes(sizeUs)
    : !needsWidth && Number.isFinite(sizeUs) && sizeUs > 0) ? sizeUs : undefined
  let weightLabel = product.weight
  if (selected && requestedSize != null) {
    weightLabel = `${selected.weightGrams} g`
  } else if (selectedConstruction) {
    const diameter = requestedSize == null ? undefined : weddingBandDiameters.get(requestedSize)
    if (widthMm == null || diameter == null) {
      weightLabel = 'Choose a width and size'
    } else {
      const sampleBaseGrams = selectedConstruction === 'Solid' ? 3 : 1.8
      const sampleGrams = sampleBaseGrams * (widthMm / 3) * (diameter / 15.7)
      weightLabel = `${sampleGrams.toFixed(1)} g`
    }
  }
  useLayoutEffect(() => {
    setWeddingBandWeight?.(weightLabel)
  }, [setWeddingBandWeight, weightLabel])
  const showPreview = (gold: WeddingBandColor, width?: number, size?: number) => {
    if (!product.weddingBandPreviews?.length) return
    const previews = product.weddingBandPreviews.filter((preview) => preview.color === gold)
    const matchingWidth = previews.filter((row) => row.widthMm === (width ?? 4))
    const exactPhoto = width != null && size != null
      ? matchingWidth.find((row) => row.sizeUs === size)
      : undefined
    const preview = exactPhoto ?? matchingWidth.find((row) => row.sizeUs == null) ??
      previews.find((row) => row.sizeUs == null)
    if (!preview) return
    const caption = weddingBandPreviewLabel(preview)
    const diameterMm = size == null ? undefined : weddingBandDiameters.get(size)
    const variant = pilot?.find((row) => row.color === gold && row.widthMm === width && row.sizeUs === size)
    const selectionLabel = [`${gold} Gold`, width == null ? undefined : `${width} mm`,
      size == null ? undefined : `US ${size}`].filter(Boolean).join(' · ')
    gallery?.setGalleryPreview({
      image: preview.image,
      caption: pilot ? selectionLabel : exactPhoto ? `${caption} · US ${exactPhoto.sizeUs}` : caption,
      ringOpening: pilot || size == null || diameterMm == null ? undefined : { sizeUs: size, diameterMm },
      render: model === 'flat' ? variant : undefined,
      reference: exactPhoto ? 'Size reference photo'
        : model === 'classic-domed' ? 'Reference photo · ring size not pictured'
        : pilot && !variant ? 'Reference image · choose a width and size' : undefined,
    })
  }
  const changeColor = (next: WeddingBandColor) => {
    if (next === color) return
    const nextWidth = widthMm != null && getWidths(next).includes(widthMm) ? widthMm : undefined
    setColor(next)
    setWidthMm(nextWidth)
    const nextOptions = getSizeOptions(next, nextWidth)
    const nextSize = nextOptions.includes(sizeUs) ? sizeUs : nextWidth == null ? undefined : nextOptions[0]
    if (usesSizeOptions) setSize(nextSize == null ? '' : String(nextSize))
    else if (nextWidth == null) setSize('')
    showPreview(next, nextWidth, nextSize)
  }
  const changeWidth = (next: number) => {
    if (next === widthMm) return
    setWidthMm(next)
    const nextOptions = getSizeOptions(color, next)
    const nextSize = pilot ? selectBandVariant(pilot, { color, widthMm: next, sizeUs })?.sizeUs
      : next === 3 && nextOptions.includes(5) ? 5
      : nextOptions.includes(sizeUs) ? sizeUs : nextOptions[0]
    if (usesSizeOptions) setSize(nextSize == null ? '' : String(nextSize))
    showPreview(color, next, nextSize)
  }
  const changeSize = (next: string) => {
    setSize(next)
    showPreview(color, widthMm, Number(next))
  }
  const colors = (['White', 'Yellow'] as const).filter((option) => !pilot || pilot.some((row) => row.color === option))

  return (
    <>
      <div className="mt-8 space-y-5 border-t border-border/70 pt-8">
        {selectedConstruction && (
          <ToggleRow label="Construction" options={constructions} value={selectedConstruction} onChange={setConstruction} />
        )}
        {colors.length > 0 && (
          <div>
            <p className="mb-3 text-xs tracking-luxe text-muted-foreground uppercase">Color</p>
            <div className="flex flex-wrap gap-3">
              {colors.map((option) => (
                <MetalSwatch key={option} color={option} label={`${option} Gold`} selected={color === option}
                  onClick={colors.length > 1 ? () => changeColor(option) : undefined} />
              ))}
            </div>
            <p className="mt-3 text-sm text-foreground">{color} Gold</p>
          </div>
        )}
        {widths.length > 0 && (
          <ToggleRow label="Width" options={widths.map((width) => `${width} mm`)}
            value={widthMm == null ? '' : `${widthMm} mm`} onChange={(value) => changeWidth(parseFloat(value))} />
        )}
        {usesSizeOptions ? (
          options.length > 0 ? (
            <ToggleRow label="US ring size" options={options.map(String)} value={size} onChange={changeSize} />
          ) : (
            <p className="text-sm text-muted-foreground">No US ring sizes listed for this selection.</p>
          )
        ) : (
          <label className="block">
            <span className="mb-3 block text-xs tracking-luxe text-muted-foreground uppercase">US ring size</span>
            <input type="number" min="0.25" step="0.25" value={size} disabled={needsWidth} onChange={(event) => setSize(event.target.value)}
              placeholder={needsWidth ? 'Choose width first' : 'Enter size'} className="w-44 border border-border bg-background px-3 py-2 disabled:opacity-60" />
          </label>
        )}
      </div>
      <ProductSpecifications product={product} rows={specifications} karat={karat} configuration={{
        metal: [karat, selectedConstruction, `${color} Gold`].filter((value): value is string => Boolean(value)),
        dimensions: [
          widthMm != null ? `${widthMm} mm width` : undefined,
          requestedSize != null ? `US ${requestedSize}` : undefined,
        ].filter((value): value is string => Boolean(value)),
      }} />
    </>
  )
}
