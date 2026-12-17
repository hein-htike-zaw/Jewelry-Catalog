import Image from 'next/image'
import type { DesignStyle, DiamondShape, SettingType } from '@/lib/products'

const ringDesigns: readonly DesignStyle[] = [
  'Solitaire', 'Three Stone', 'Halo', 'Hidden Halo', 'Cathedral',
  'Accents', 'East West', 'Vintage', 'Classic', 'Luxe',
  'Unique', 'Nature Inspired', 'Sculptural', 'Stacks / Flush', 'Gemstone',
]

const diamondCuts: readonly DiamondShape[] = [
  'Round', 'Oval', 'Emerald', 'Cushion',
  'Elongated Cushion', 'Pear', 'Radiant', 'Princess',
  'Marquise', 'Asscher', 'Heart',
]

const ringSettings: readonly SettingType[] = ['Prong', 'Bezel', 'Channel']

export function RingDesignPhoto({ style }: { style: DesignStyle }) {
  return <FilterPhoto index={ringDesigns.indexOf(style)} columns={5} file="ring-designs" />
}

export function DiamondShapePhoto({ shape }: { shape: DiamondShape }) {
  return <FilterPhoto index={diamondCuts.indexOf(shape)} columns={4} file="diamond-shapes" />
}

export function RingSettingPhoto({ setting }: { setting: SettingType }) {
  return <FilterPhoto index={ringSettings.indexOf(setting)} columns={3} rows={1} file="ring-settings" />
}

export function BandStylePhoto({ src }: { src?: string }) {
  return (
    <span aria-hidden="true" className="relative block aspect-square w-full overflow-hidden">
      {src && <Image src={src} alt="" fill sizes="112px" className="object-cover" />}
    </span>
  )
}

function FilterPhoto({ index, columns, rows = 3, file }: { index: number; columns: number; rows?: number; file: string }) {
  if (index < 0) return null
  const x = (index % columns) / (columns - 1) * 100
  const y = rows === 1 ? 0 : Math.floor(index / columns) / (rows - 1) * 100
  return (
    <span aria-hidden="true" className="grid aspect-square w-full place-items-center overflow-hidden">
      <span className={`block ${columns === 4 ? 'aspect-[3/4] w-3/4' : 'aspect-square w-full'}`}
        style={{
          backgroundImage: `url(/images/filters/${file}.webp)`,
          backgroundSize: `${columns * 100}% ${rows * 100}%`,
          backgroundPosition: `${x}% ${y}%`,
          backgroundRepeat: 'no-repeat',
        }} />
    </span>
  )
}
