'use client'

import { useState } from 'react'
import { Info } from 'lucide-react'
import { ToggleRow } from './toggle-row'
import { MetalSwatch } from './metal-swatch'
import { catalogMetalSwatch, type ChainFilterColor } from '@/lib/product-variants'

export function BangleSizeOptions({ sizes, karat, color }: { sizes: number[]; karat: string; color: ChainFilterColor }) {
  const [size, setSize] = useState(String(sizes[Math.floor(sizes.length / 2)]))

  return (
    <section aria-label="Bangle configuration" className="mt-7 space-y-3">
      <ToggleRow inline label="Karat" options={[karat]} value={karat} />
      <div className="grid gap-2 sm:grid-cols-[5.75rem_minmax(0,1fr)] sm:items-center">
        <p className="text-sm font-medium">Gold Color</p>
        <div className="flex items-start">
          <MetalSwatch {...catalogMetalSwatch(color)} label={`${color} Gold`} selected />
        </div>
      </div>
      <div className="mt-5 border-t border-border/70 pt-5">
        <ToggleRow fullWidth label="Bangle Size" options={sizes.map(String)} value={size} onChange={setSize} />
      </div>
      <p aria-live="polite" className="mt-6 rounded-md bg-gold/15 px-4 py-3 text-sm">Selected: <span className="font-medium">{karat} · {color} Gold · Size {size}</span></p>
      <p className="mt-4 flex items-center gap-3 text-xs leading-relaxed text-muted-foreground">
        <Info aria-hidden="true" className="size-4 shrink-0 text-gold-foreground" />
        Current availability is subject to confirmation.
      </p>
    </section>
  )
}
