import type { Finish, MetalColor } from '@/lib/products'

const metallicColors: Record<MetalColor, { light: string; dark: string }> = {
  Yellow: { light: '#f1d57d', dark: '#b88926' },
  Rose: { light: '#f4d0c5', dark: '#bd8676' },
  White: { light: '#f0f2f3', dark: '#a3a9b0' },
}

export function MetalColorDot({ color, finish = 'Plain', className = 'size-4 shrink-0' }: {
  color: MetalColor
  finish?: Finish
  className?: string
}) {
  const accent = color === 'White' ? 'Yellow' : 'White'
  const { light, dark } = metallicColors[color]
  const accentMetal = metallicColors[accent]
  const background = finish === 'Two-Tone'
    ? `linear-gradient(135deg, ${light}, ${dark} 50%, ${accentMetal.light} 50%, ${accentMetal.dark})`
    : `linear-gradient(135deg, ${light}, ${dark})`
  const borderColor = color === 'White' && finish === 'Plain' ? '#9198a1' : dark

  return <span aria-hidden="true" className={`block rounded-full border ${className}`}
    style={{ background, borderColor }} />
}

export function MetalSwatch({ color, finish, label, caption = label, selected, onClick }: {
  color: MetalColor
  finish?: Finish
  label: string
  caption?: string
  selected: boolean
  onClick?: () => void
}) {
  const swatchClass = [
    'relative inline-flex size-10 shrink-0 rounded-full border bg-background p-1 transition-colors',
    selected ? 'border-[#987749] ring-1 ring-[#987749]/40' : 'border-transparent',
    onClick ? 'group-hover:border-gold' : '',
  ].join(' ')
  const swatch = <span className={swatchClass}><MetalColorDot color={color} finish={finish} className="size-full" /></span>
  const captionText = <span className={`text-xs text-center ${selected ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>{caption}</span>
  const layoutClass = 'inline-flex flex-col items-center gap-1.5'

  return onClick ? (
    <button type="button" aria-label={label} aria-pressed={selected} onClick={onClick}
      className={`${layoutClass} group cursor-pointer rounded-md hover:text-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80623f]`}>
      {swatch}{captionText}
    </button>
  ) : (
    <span role="img" aria-label={label} className={layoutClass}>{swatch}{captionText}</span>
  )
}
