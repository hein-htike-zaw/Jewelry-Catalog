'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Karat, PendantSize, ProductSize, ProductSizeGuide, ProductSizeView, ProductVariant } from '@/lib/products'
import { usesBaseKarat } from '@/lib/product-variants'
import { defaultSizeView, findSizeView } from '@/lib/product-size-guide'
import type { WeddingBandRender } from '@/lib/wedding-band-variants'
import { defaultHoopDimensions } from '@/lib/hoop-sizing'

export interface GalleryPreview {
  image: string
  caption: string
  ringOpening?: { sizeUs: number; diameterMm: number }
  render?: WeddingBandRender
  reference?: string
}

export interface HoopDimensions {
  diameterMm: number
  thicknessMm: number
}

const ProductVariantContext = createContext<{
  variant?: ProductVariant
  sizeGuide?: ProductSizeGuide
  setVariant: (variant: ProductVariant | undefined) => void
  sizeView?: ProductSize & { image: string }
  widthMm?: number
  lengthInches?: number
  setWidthMm: (width: number) => void
  setLengthInches: (length: number) => void
  setSizeView: (view: ProductSizeView) => void
  hasSizeSelection: boolean
  selectionRevision: number
  showOverview: () => void
  galleryPreview?: GalleryPreview
  setGalleryPreview: (preview?: GalleryPreview) => void
  weddingBandWeight?: string
  setWeddingBandWeight: (weight: string) => void
  pendantSize?: PendantSize
  setPendantSize: (size: PendantSize) => void
  hoopDimensions: HoopDimensions
  setHoopDimensions: (dimensions: HoopDimensions) => void
} | null>(null)

export function ProductVariantProvider({ initialVariant, sizes, sizeGuide: productSizeGuide, initialPendantSize, lengths, baseKarat, autoSelectLength = false, children }: { initialVariant?: ProductVariant; sizes?: ProductSize[]; sizeGuide?: ProductSizeGuide; initialPendantSize?: PendantSize; lengths?: string[]; baseKarat?: Karat; autoSelectLength?: boolean; children: ReactNode }) {
  const [variant, setVariantState] = useState(initialVariant)
  const [galleryPreview, setGalleryPreview] = useState<GalleryPreview>()
  const [weddingBandWeight, setWeddingBandWeight] = useState<string>()
  const [pendantSize, setPendantSize] = useState(initialPendantSize)
  const [hoopDimensions, setHoopDimensions] = useState<HoopDimensions>(defaultHoopDimensions)
  const baseKaratSelected = usesBaseKarat(variant, baseKarat)
  const availableSizes = variant?.sizes ?? (baseKaratSelected ? sizes : undefined)
  const fallbackGuide = baseKaratSelected ? productSizeGuide : undefined
  const sizeGuide = variant?.sizeGuide ?? fallbackGuide
  const [sizeSelection, setSizeSelection] = useState<{ widthMm?: number; lengthInches?: number }>(() => {
    const initial = (availableSizes || sizeGuide?.overviewImage) ? undefined : defaultSizeView(initialVariant, fallbackGuide)
    return initial ? { widthMm: initial.widthMm, lengthInches: initial.lengthInches } : {}
  })
  const savedSize = (sizeSelection.widthMm != null || sizeSelection.lengthInches != null)
    ? availableSizes?.find((size) => size.widthMm === sizeSelection.widthMm && size.lengthInches === sizeSelection.lengthInches)
    : undefined
  const legacyView = sizeSelection.widthMm != null && sizeSelection.lengthInches != null
    ? findSizeView(variant, sizeSelection.widthMm, sizeSelection.lengthInches, fallbackGuide)
    : undefined
  const sizeView = savedSize?.image
    ? { ...savedSize, image: savedSize.image }
    : !availableSizes || savedSize ? legacyView : undefined
  const hasSizeSelection = Boolean(sizeView)
  const [selectionRevision, setSelectionRevision] = useState(0)
  const setSizeView = (view: ProductSizeView) => {
    setSizeSelection({ widthMm: view.widthMm, lengthInches: view.lengthInches })
    setSelectionRevision((revision) => revision + 1)
  }
  const setWidthMm = (width: number) => {
    const rows = availableSizes ?? sizeGuide?.views ?? []
    const matchingRows = rows.filter((row) => row.widthMm === width)
    if (!matchingRows.length) return
    const supportedLengths = matchingRows.flatMap(({ lengthInches }) => lengthInches == null ? [] : [lengthInches])
    const defaultLength = autoSelectLength && supportedLengths.length ? Math.min(...supportedLengths) : undefined
    setSizeSelection((current) => ({
      widthMm: width,
      lengthInches: !autoSelectLength && !availableSizes && width === 2 && findSizeView(variant, width, 16)
        ? 16
        : matchingRows.some((row) => row.lengthInches === current.lengthInches) && current.lengthInches != null
          ? current.lengthInches
          : defaultLength,
    }))
    setSelectionRevision((revision) => revision + 1)
  }
  const setLengthInches = (length: number) => {
    const rows = availableSizes ?? sizeGuide?.views ?? []
    if (!rows.some((row) => row.lengthInches === length) &&
      (rows.length || !baseKaratSelected || !lengths?.some((value) => parseFloat(value) === length))) return
    setSizeSelection((current) => ({ lengthInches: length, widthMm: rows.some((row) => row.widthMm === current.widthMm && row.lengthInches === length) ? current.widthMm : undefined }))
    setSelectionRevision((revision) => revision + 1)
  }
  const setVariant = (next: ProductVariant | undefined) => {
    setVariantState(next)
    setSizeSelection((current) => {
      const useBase = usesBaseKarat(next, baseKarat)
      const views = next?.sizes ?? (useBase ? sizes : undefined) ?? next?.sizeGuide?.views ??
        (useBase ? productSizeGuide?.views : undefined) ?? []
      const widthMm = views.some((view) => view.widthMm === current.widthMm) ? current.widthMm : undefined
      const retainsLength = views.some((view) => view.lengthInches === current.lengthInches && (widthMm == null || view.widthMm === widthMm)) ||
        (!views.length && useBase && lengths?.some((length) => parseFloat(length) === current.lengthInches))
      const lengthInches = retainsLength ? current.lengthInches : undefined
      return { widthMm, lengthInches }
    })
    setSelectionRevision((revision) => revision + 1)
  }
  const showOverview = () => {
    setSizeSelection({})
    setSelectionRevision((revision) => revision + 1)
  }
  return <ProductVariantContext.Provider value={{ variant, sizeGuide, setVariant, sizeView, setSizeView, widthMm: sizeSelection.widthMm, lengthInches: sizeSelection.lengthInches, setWidthMm, setLengthInches, hasSizeSelection, selectionRevision, showOverview, galleryPreview, setGalleryPreview, weddingBandWeight, setWeddingBandWeight, pendantSize, setPendantSize, hoopDimensions, setHoopDimensions }}>{children}</ProductVariantContext.Provider>
}

export function useProductVariant() {
  return useContext(ProductVariantContext)
}
