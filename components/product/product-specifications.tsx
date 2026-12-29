'use client'

import { Info, Minus, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Construction, Product, ProductSize, ProductVariant } from '@/lib/products'
import { usesGoldLinkTemplate } from '@/lib/gold-link-catalog'
import { chainColorLabel, matchingChainVariants, usesBaseKarat } from '@/lib/product-variants'
import { useProductVariant } from '@/components/product/product-variant-context'

type SpecRow = Product['specs'][number]
type Configuration = { metal: string[]; dimensions: string[] }

function listedDimensions(values: (number | undefined)[], unit: string) {
  return [...new Set(values.filter((value): value is number => value != null))]
    .sort((a, b) => a - b).map((value) => `${value}${unit}`).join(', ')
}

function productVariations(product: Product) {
  const rows: SpecRow[] = []
  const variants = product.variants?.filter((variant) => !variant.availabilityByInquiry) ?? []
  const bands = product.weddingBandSizes ?? []
  const options = [...variants, ...bands]
  const construction = [...new Set(options.flatMap((option) => option.construction ? [option.construction] : []))]
  if (construction.length) rows.push({ label: 'Construction', value: construction.join(', ') })

  const colors = new Map<string, Set<string>>()
  for (const option of options) {
    const color = 'finish' in option && option.finish === 'Two-Tone' ? 'Two-Tone Gold' : `${option.color} Gold`
    const constructions = colors.get(color) ?? new Set<string>()
    if (option.construction) constructions.add(option.construction)
    colors.set(color, constructions)
  }
  if (colors.size > 1) {
    for (const [label, constructions] of colors) {
      rows.push({ label, value: constructions.size ? [...constructions].join(', ') : 'Listed' })
    }
  }

  const sizes = [
    ...(product.sizes ?? product.sizeGuide?.views ?? []),
    ...variants.flatMap<ProductSize>((variant) => variant.sizes ?? variant.sizeGuide?.views ?? []),
  ]
  const widths = listedDimensions([...sizes.map(({ widthMm }) => widthMm), ...bands.map(({ widthMm }) => widthMm)], ' mm')
  const savedLengths = listedDimensions(sizes.map(({ lengthInches }) => lengthInches), '"')
  const lengths = savedLengths || product.lengths?.join(', ')
  const heights = listedDimensions(product.pendantSizes?.map(({ heightMm }) => heightMm) ?? [], ' mm')
  const ringSizes = listedDimensions(bands.map(({ sizeUs }) => sizeUs), '')
  if (widths) rows.push({ label: 'Widths', value: widths })
  if (lengths) rows.push({ label: product.sizeGuide?.lengthLabel === 'Wrist size' ? 'Wrist sizes' : 'Lengths', value: lengths })
  if (ringSizes) rows.push({ label: 'US ring sizes', value: ringSizes })
  if (heights) rows.push({ label: 'Pendant heights', value: heights })
  return rows
}

function ChainCompatibility({ variants }: { variants: ProductVariant[] }) {
  const byColor = new Map<string, Set<Construction>>()
  for (const variant of variants) {
    const color = chainColorLabel(variant)
    const constructions = byColor.get(color) ?? new Set<Construction>()
    constructions.add(variant.construction)
    byColor.set(color, constructions)
  }
  if (byColor.size < 2) return null

  return (
    <table aria-label="Gold color and construction compatibility" className="mb-3 w-full text-left text-sm">
      <thead className="border-b border-border/80 text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="py-2 pr-4 font-medium">Gold color</th>
          <th scope="col" className="py-2 font-medium">Construction</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border/60">
        {[...byColor].map(([color, constructions]) => (
          <tr key={color}>
            <th scope="row" className="py-2 pr-4 font-normal">{color}</th>
            <td className="py-2">{[...constructions].join(', ')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function SpecificationSection({ title, rows, initiallyOpen = false, children }: {
  title: string
  rows: SpecRow[]
  initiallyOpen?: boolean
  children?: ReactNode
}) {
  if (!rows.length && !children) return null

  return (
    <details open={initiallyOpen} className="group border-b border-border/80 last:border-b-0">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-open:hidden" />
        <Minus aria-hidden="true" className="hidden size-4 shrink-0 text-muted-foreground group-open:block" />
      </summary>
      {children}
      {rows.length > 0 && <dl className="space-y-2 pb-4">
        {rows.map(({ label, value }) => (
          <div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-3 text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right text-foreground">{value}</dd>
          </div>
        ))}
      </dl>}
    </details>
  )
}

export function ProductSpecifications({ product, rows, karat, isGoldHoop = false, configuration, showSections = true }: {
  product: Product
  rows: SpecRow[]
  karat?: string
  isGoldHoop?: boolean
  configuration?: Configuration
  showSections?: boolean
}) {
  const selection = useProductVariant()
  const variant = selection?.variant
  const selectedKarat = variant?.karat ?? karat
  const baseKaratSelected = usesBaseKarat(variant, product.karat)
  const unconfirmedAppearance = Boolean(variant?.unconfirmedAppearance)
  const selectedRows = baseKaratSelected ? rows : variant?.specs ?? []
  const compactLink = usesGoldLinkTemplate(product.collection, product.type)
  const chainVariants = compactLink ? matchingChainVariants(product.variants)
    .filter((variant) => (variant.karat ?? karat) === selectedKarat && !variant.unconfirmedAppearance) : []
  const hasChainCompatibility = new Set(chainVariants.map(chainColorLabel)).size > 1
  const isGoldChain = compactLink && product.type === 'Chains'
  const chainFinish = variant?.surface ? `${variant.surface} gold finish` : undefined
  const pendant = selection?.pendantSize
  const hoop = isGoldHoop ? selection?.hoopDimensions : undefined
  const hasConfigurableLength = !selection?.sizeGuide && !variant?.sizes?.length && !product.sizes?.length && Boolean(product.lengths?.length)
  const length = selection?.lengthInches != null ? `${selection.lengthInches}"` : !compactLink && hasConfigurableLength ? product.lengths?.[0] : undefined
  const configured = configuration ?? {
    metal: [
      selectedKarat,
      variant?.construction,
      !unconfirmedAppearance && variant && (compactLink ? chainColorLabel(variant) : variant.finish === 'Two-Tone' ? 'Two-Tone Gold' : `${variant.color} Gold`),
      compactLink && variant?.cut,
      compactLink && !unconfirmedAppearance && chainFinish,
    ].filter(Boolean) as string[],
    dimensions: [
      selection?.widthMm != null && `${selection.widthMm} mm${isGoldChain ? '' : ' width'}`,
      length && (isGoldChain
        ? `${selection?.lengthInches}″`
        : `${length} ${selection?.sizeGuide?.lengthLabel?.toLowerCase() ?? 'length'}`),
      pendant?.heightMm != null && `${pendant.heightMm} mm height`,
      hoop && `${hoop.thicknessMm} mm tube thickness`,
      hoop && `${hoop.diameterMm} mm outside diameter`,
    ].filter(Boolean) as string[],
  }
  const showConfiguration = Boolean(configuration || variant || configured.dimensions.length)
  const constructions = compactLink ? [...new Set(matchingChainVariants(product.variants)
    .filter((option) => (option.karat ?? karat) === selectedKarat).map(({ construction }) => construction))] : []
  const sizeRows = chainVariants.flatMap<ProductSize>((option) => option.sizes ?? option.sizeGuide?.views ?? [])
  const variations = compactLink && product.type === 'Chains'
    ? selectedRows.filter(({ label }) => label === 'Widths' || label === 'Lengths')
    : productVariations(product)
  if (product.type === 'Chains' && !baseKaratSelected && constructions.length) {
    variations.unshift({ label: 'Construction', value: constructions.join(', ') })
  }
  if (product.type === 'Chains' && !baseKaratSelected && sizeRows.length) {
    if (!variations.some(({ label }) => label === 'Widths')) {
      const widths = listedDimensions(sizeRows.map(({ widthMm }) => widthMm), ' mm')
      if (widths) variations.push({ label: 'Widths', value: widths })
    }
    if (!variations.some(({ label }) => label === 'Lengths')) {
      const lengths = listedDimensions(sizeRows.map(({ lengthInches }) => lengthInches), '"')
      if (lengths) variations.push({ label: 'Lengths', value: lengths })
    }
  }
  if (compactLink && baseKaratSelected && product.chainDisplay) {
    const { construction, widthsMm } = product.chainDisplay
    variations.unshift({ label: 'Display assortment', value: `${construction}. Widths top to bottom: ${widthsMm.join(', ')} mm.` })
  }
  const specifications = compactLink ? selectedRows
    .filter(({ label, value }) =>
      !['Colors', 'Gold finishes', 'Two-tone', 'Widths', 'Lengths', 'Weight'].includes(label) &&
      (label !== 'Construction' || value === 'By inquiry' || chainVariants.length === 0),
    )
    : rows
  if (compactLink && !baseKaratSelected && selectedKarat && !specifications.some(({ label }) => label === 'Metal' || label === 'Karat')) {
    specifications.unshift({ label: 'Karat', value: selectedKarat })
  }
  if (compactLink && product.style && !specifications.some(({ label }) => label === 'Link style')) {
    specifications.splice(1, 0, { label: 'Link style', value: product.style })
  }
  if (compactLink && !unconfirmedAppearance) {
    const recordedWeight = selectedRows.find(({ label, value }) => label === 'Weight' && /\d/.test(value))
    const weight = recordedWeight?.value ?? (baseKaratSelected ? product.weight : undefined)
    if (weight && (product.type === 'Chains' ? /\d/.test(weight) : !/^(by inquiry|[—-])$/i.test(weight))) specifications.push({ label: 'Weight', value: weight })
  }

  if (!specifications.length && !variations.length && !showConfiguration && !hasChainCompatibility) return null

  return (
    <section aria-label="Product information" className={compactLink ? 'mt-6' : 'mt-8 rounded-xl bg-accent/55 px-4 py-1 sm:px-5'}>
      {compactLink && showConfiguration && (
        <p aria-live="polite" className="rounded-md bg-gold/15 px-3 py-3 text-sm">
          Selected: <span className="font-medium">{[...configured.metal, ...configured.dimensions].join(' · ')}</span>
        </p>
      )}
      {compactLink && (product.type === 'Bracelets' || (selection?.sizeGuide?.views.length ?? 0) > 0) && (
        <p className="mt-3 flex items-center gap-3 rounded-md bg-accent/70 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <Info aria-hidden="true" className="size-4 shrink-0 text-gold-foreground" />
          Visual previews are approximate. Current availability is subject to confirmation.
        </p>
      )}
      {!compactLink && showConfiguration && (
        <div aria-live="polite" className="space-y-1.5 border-b border-border/80 py-4">
          <p className="text-xs tracking-luxe text-muted-foreground uppercase">Selected configuration</p>
          {configured.metal.length > 0 && <p className="text-sm font-medium">{configured.metal.join(' · ')}</p>}
          {configured.dimensions.length > 0 && <p className="text-sm">{configured.dimensions.join(' · ')}</p>}
        </div>
      )}
      {showSections && <div className={compactLink ? 'mt-5 rounded-xl bg-accent/55 px-4 py-1 sm:px-5' : undefined}>
        <SpecificationSection title="Product specifications" rows={specifications} initiallyOpen />
        <SpecificationSection title={compactLink ? 'Catalog variations' : 'Available variations'} rows={variations}>
          {hasChainCompatibility && <ChainCompatibility variants={chainVariants} />}
        </SpecificationSection>
      </div>}
    </section>
  )
}
