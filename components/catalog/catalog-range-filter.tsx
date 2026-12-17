'use client'

import { useState } from 'react'
import { Slider } from '@base-ui/react/slider'

export type CatalogRange = [number, number]

export function matchesCatalogRange(value: number | undefined, range: CatalogRange | null) {
  return range == null || (value != null && value >= range[0] && value <= range[1])
}

export function CatalogRangeFilter({ options, value, onChange, unit }: {
  options: number[]
  value: CatalogRange | null
  onChange: (value: CatalogRange | null) => void
  unit: 'ct' | 'ctw' | 'USD'
}) {
  const min = Math.floor(Math.min(...options) * 100 + 1e-8)
  const max = Math.ceil(Math.max(...options) * 100 - 1e-8)
  const ticks: CatalogRange = value ? [Math.round(value[0] * 100), Math.round(value[1] * 100)] : [min, max]
  const [draft, setDraft] = useState<{ index: number; text: string } | null>(null)
  const format = (tick: number) => (tick / 100).toFixed(2)

  const isPrice = unit === 'USD'
  const fieldName = isPrice ? 'price' : 'carat weight'
  const change = ([low, high]: CatalogRange) => {
    onChange(low === min && high === max ? null : [low / 100, high / 100])
  }

  const commit = (index: 0 | 1, text: string) => {
    setDraft(null)
    const input = text.trim().replace(',', '.')
    if (input !== '' && !/^\d*\.?\d+$/.test(input)) return
    const target = input === '' ? (index === 0 ? min : max) : Math.round(Number(input) * 100)
    if (!Number.isFinite(target)) return
    const tick = Math.max(min, Math.min(max, target))
    change(index === 0 ? [Math.min(tick, ticks[1]), ticks[1]] : [ticks[0], Math.max(tick, ticks[0])])
  }

  return (
    <div className="space-y-2">
      {min < max && (
        <Slider.Root
          min={min} max={max} step={1} largeStep={isPrice ? 10000 : 10} value={ticks} thumbCollisionBehavior="none"
          onValueChange={([low, high]) => { setDraft(null); change([low, high]) }}
        >
          <Slider.Control className="flex h-9 touch-none items-center px-2.5">
            <Slider.Track className="relative h-px w-full bg-border">
              <Slider.Indicator className="absolute h-full bg-gold" />
              {(['Minimum', 'Maximum'] as const).map((label, index) => (
                <Slider.Thumb key={label} index={index} getAriaLabel={() => `${label} ${isPrice ? 'price' : 'carat'} slider`}
                  getAriaValueText={(_, tick) => isPrice ? `$${format(tick)}` : `${format(tick)} ${unit}`}
                  className="size-5 rounded-full border border-gold bg-background shadow-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold" />
              ))}
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>
      )}
      <div className="grid grid-cols-2 gap-2">
        {(['Min', 'Max'] as const).map((label, index) => (
          <label key={label} className="block min-w-0">
            <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
            <span className="flex items-center gap-1 border border-border/70 px-2 focus-within:border-gold">
              {isPrice && <span aria-hidden="true" className="text-xs text-muted-foreground">$</span>}
              <input type="text" inputMode="decimal" aria-label={`${label} ${fieldName}`}
                value={draft?.index === index ? draft.text : format(ticks[index])}
                onChange={(event) => setDraft({ index, text: event.target.value })}
                onBlur={(event) => commit(index === 0 ? 0 : 1, event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }}
                className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none" />
              {!isPrice && <span aria-hidden="true" className="text-xs text-muted-foreground">{unit}</span>}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
