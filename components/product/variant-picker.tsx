'use client'

import { useState } from 'react'
import { ToggleRow } from '@/components/product/toggle-row'
import { MetalSwatch } from '@/components/product/metal-swatch'
import type { Karat, MetalColor, ProductSize, ProductVariant } from '@/lib/products'
import { useProductVariant } from '@/components/product/product-variant-context'
import { gramWeight } from '@/lib/product-measurements'
import { chainColorLabel, selectKaratVariant, selectVariantAxis, usesBaseKarat, variantAxisOptions, variantColorOptions, type VariantAxis } from '@/lib/product-variants'

export function VariantPicker({
  lengths = [],
  variants = [],
  sizes,
  compactLink = false,
  showColorName = false,
  picturedColor,
  karat,
  weight,
}: {
  lengths?: string[]
  variants?: ProductVariant[]
  sizes?: ProductSize[]
  compactLink?: boolean
  showColorName?: boolean
  picturedColor?: MetalColor
  karat?: Karat
  weight?: string
}) {
  const sharedVariant = useProductVariant()
  // Optional axes are derived from stored combinations, never a Cartesian product.
  const [length, setLength] = useState(compactLink ? undefined : lengths[0])
  const [localVariant, setLocalVariant] = useState<ProductVariant | undefined>(variants[0])
  const selected = sharedVariant ? sharedVariant.variant : localVariant
  const selectedKarat = selected?.karat ?? karat
  const karatOptions = [...new Set(variants.flatMap((variant) => {
    const value = variant.karat ?? karat
    return value ? [value] : []
  }))].sort()
  const sameKaratVariants = variants.filter((variant) => (variant.karat ?? karat) === selectedKarat)
  const constructions = variantAxisOptions(sameKaratVariants, selected, 'construction')
  const cuts = variantAxisOptions(sameKaratVariants, selected, 'cut')
  const surfaces = variantAxisOptions(sameKaratVariants, selected, 'surface')
  const options = variantColorOptions(sameKaratVariants, selected)
  const sizeGuide = sharedVariant?.sizeGuide ?? selected?.sizeGuide
  const sizeViews = sizeGuide?.views ?? []
  const baseKaratSelected = usesBaseKarat(selected, karat)
  const savedSizes = selected?.sizes ?? (baseKaratSelected ? sizes : undefined)
  const sizeRows = savedSizes ?? sizeViews
  const widthMm = sharedVariant?.widthMm
  const lengthInches = sharedVariant?.lengthInches
  const measuredSize = (widthMm != null || lengthInches != null)
    ? savedSizes?.find((size) => size.widthMm === widthMm && size.lengthInches === lengthInches)
    : undefined
  const measuredWeight = measuredSize?.weightGrams
  const fixedWeight = !sizeRows.length && lengths.length <= 1
    ? gramWeight(selected?.specs?.find(({ label }) => label === 'Weight')?.value) ??
      (baseKaratSelected && !selected ? gramWeight(weight) : undefined)
    : undefined
  const weightLabel = measuredWeight != null && Number.isFinite(measuredWeight) && measuredWeight > 0
    ? `${measuredWeight} g`
    : fixedWeight
  const previewWidths = [...new Set(sizeRows.map((row) => row.widthMm).filter((width) => width != null))].sort((a, b) => a - b)
  const previewLengths = [...new Set(sizeRows.filter((row) => widthMm == null || row.widthMm === widthMm).map((row) => row.lengthInches).filter((length) => length != null))].sort((a, b) => a - b)

  const selectVariant = (variant: ProductVariant | undefined) => {
    if (sharedVariant) sharedVariant.setVariant(variant)
    else setLocalVariant(variant)
  }

  const changeAxis = (axis: VariantAxis, value: string) => {
    const next = selectVariantAxis(sameKaratVariants, selected, axis, value)
    if (next) selectVariant(next)
  }

  if (!compactLink && !sizeRows.length && !lengths.length && !variants.length) return null

  const finishControls = (
    <>
      {surfaces.length > 1 && <ToggleRow inline={compactLink} label="Gold finish" options={surfaces} value={selected?.surface ?? ''} onChange={(value) => changeAxis('surface', value)} />}
      {selected?.surface === 'Pavé' && <p className="text-xs text-muted-foreground">Pavé is a textured gold finish. No stones. The pattern is limited to small white-toned link faces, with polished yellow gold elsewhere.</p>}

    </>
  )

  return (
    <div className={compactLink ? 'mt-7 space-y-3' : 'mt-8 space-y-5 border-t border-border/70 pt-8'}>
      {compactLink && selectedKarat && (
        <ToggleRow inline label="Karat" options={karatOptions.length ? karatOptions : [selectedKarat]} value={selectedKarat}
          onChange={karatOptions.length > 1
            ? (value) => selectVariant(selectKaratVariant(variants, selected, value, karat)) : undefined} />
      )}
      {compactLink && !selectedKarat && <ToggleRow inline label="Karat" options={['By inquiry']} value="By inquiry" />}
      {constructions.length > 1 && (
        <ToggleRow
          inline={compactLink}
          label="Construction"
          options={constructions}
          value={selected?.construction ?? ''}
          onChange={(value) => changeAxis('construction', value)}
        />
      )}
      {constructions.length === 1 && (compactLink
        ? <ToggleRow inline label="Construction" options={constructions} value={constructions[0]} />
        : <p className="text-sm text-muted-foreground">Construction: <span className="text-foreground">{constructions[0]}</span></p>)}
      {selected?.availabilityByInquiry && <p className="text-xs text-muted-foreground">{selected.construction} availability by inquiry.</p>}

      {cuts.length > 1 && (
        <ToggleRow inline={compactLink} label="Cut" options={cuts} value={selected?.cut ?? ''} onChange={(value) => changeAxis('cut', value)} />
      )}
      {cuts.length === 1 && (compactLink
        ? <ToggleRow inline label="Cut" options={cuts} value={cuts[0]} />
        : <p className="text-sm text-muted-foreground">Cut: <span className="text-foreground">{cuts[0]}</span></p>)}

      {selected && !selected.unconfirmedAppearance && (
        <div className={compactLink ? 'grid gap-2 sm:grid-cols-[5.75rem_minmax(0,1fr)] sm:items-center' : undefined}>
          <p className={compactLink ? 'text-sm font-medium' : 'mb-3 text-xs tracking-luxe text-muted-foreground uppercase'}>{compactLink ? 'Gold Color' : 'Color'}</p>
          <div className="flex flex-wrap items-start gap-3">
            {options.map((v) => {
              const isSelected = v.color === selected.color && v.finish === selected.finish
              return (
                <MetalSwatch key={v.id ?? `${v.color}-${v.finish}`} color={v.color} finish={v.finish}
                  label={showColorName ? chainColorLabel(v) : `${v.color} ${v.finish}`} caption={chainColorLabel(v)} selected={isSelected}
                  onClick={options.length > 1 ? () => selectVariant(v) : undefined} />
              )
            })}
          </div>
          {!compactLink && (selected.surface || selected.profile) && <p className="mt-3 text-sm text-foreground">
            {[selected.surface && (selected.surface === 'Pavé' ? 'Pavé gold finish' : 'Regular gold finish'), selected.profile && `${selected.profile} profile`].filter(Boolean).join(' · ')}
          </p>}
        </div>
      )}
      {!selected && picturedColor && (
        <div className="grid gap-2 sm:grid-cols-[5.75rem_minmax(0,1fr)] sm:items-center">
          <p className="text-sm font-medium">Gold Color</p>
          <div className="flex items-start">
            <MetalSwatch color={picturedColor} label={`${picturedColor} Gold shown`} selected />
          </div>
        </div>
      )}
      {compactLink && finishControls}
      {sizeRows.length > 0 && (
        <div className={compactLink ? 'space-y-3 border-t border-border/70 pt-4' : 'space-y-5'}>
          {previewWidths.length > 0 && <ToggleRow inline={compactLink} label="Width" options={previewWidths.map((width) => `${width} mm`)} value={widthMm == null ? '' : `${widthMm} mm`}
            onChange={(value) => sharedVariant?.setWidthMm(parseFloat(value))} />}
          {previewLengths.length > 0 && <ToggleRow inline={compactLink} label={sizeGuide?.lengthLabel ?? 'Length'} options={previewLengths.map((inches) => `${inches}"`)} value={lengthInches == null ? '' : `${lengthInches}"`}
            onChange={(value) => sharedVariant?.setLengthInches(parseFloat(value))} />}
          {!compactLink && sizeViews.length > 0 && (sizeGuide?.inquiryOnly || sizeGuide?.approximate) && (
            <p className="text-[13px] leading-relaxed text-gold-foreground">{sizeGuide?.referenceNote ? 'Dimensions are shown for reference.' : 'Approximate visual size guide.'}</p>
          )}
        </div>
      )}
      {baseKaratSelected && !savedSizes && !sizeViews.length && lengths.length > 0 && (
        <ToggleRow inline={compactLink} label="Length" options={lengths} value={lengths.length === 1 ? lengths[0] : length ?? ''} onChange={lengths.length > 1 ? (value) => {
          setLength(value)
          sharedVariant?.setLengthInches(parseFloat(value))
        } : undefined} />
      )}

      {compactLink && weightLabel && (
        <p aria-live="polite" className="grid gap-2 text-sm sm:grid-cols-[5.75rem_minmax(0,1fr)]">
          <span className="font-medium">Weight</span><span>{weightLabel}</span>
        </p>
      )}
      {!compactLink && finishControls}
    </div>
  )
}
