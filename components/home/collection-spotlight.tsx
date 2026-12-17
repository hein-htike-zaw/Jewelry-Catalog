'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const spotlights = [
  { title: 'The Gold Essentials', description: 'Everyday wholesale staples.', image: 'gold', alt: 'Gold chains and rings on ivory silk', href: '/catalog?collection=Gold&type=Chains' },
  { title: 'The Bridal Collection', description: 'Engagement rings and wedding bands.', image: 'bridal', alt: 'White metal engagement rings on a warm ivory surface', href: '/catalog?collection=Diamond&type=Rings' },
  { title: 'Timeless Brilliance', description: 'Explore diamond essentials.', image: 'diamonds', alt: 'Diamond tennis necklace on dark teal satin', href: '/catalog?collection=Diamond' },
  { title: 'The Gold Ring Edit', description: 'Discover sculptural gold styles.', image: 'gold-rings', alt: 'A sculptural gold ring worn against a brown top', href: '/catalog?collection=Gold&type=Rings' },
]

export function CollectionSpotlight() {
  const trackRef = useRef<HTMLUListElement>(null)

  function scrollCards(direction: -1 | 1) {
    const track = trackRef.current
    if (!track) return

    const first = track.children[0] as HTMLElement
    const second = track.children[1] as HTMLElement
    const step = second.offsetLeft - first.offsetLeft
    const end = track.scrollWidth - track.clientWidth
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    const atEdge = direction > 0 ? track.scrollLeft >= end - 2 : track.scrollLeft <= 2

    track.scrollTo({ left: atEdge ? (direction > 0 ? 0 : end) : track.scrollLeft + step * direction, behavior })
  }

  return (
    <section aria-labelledby="collection-spotlight" className="w-full px-6 lg:px-10">
      <div className="mb-5 flex items-center justify-between gap-3 border-t border-border pt-6">
        <h2 id="collection-spotlight" className="font-serif text-3xl sm:text-4xl">Collection Spotlight</h2>
        <div className="flex shrink-0 gap-1.5">
          {([{ label: 'Previous collections', Icon: ChevronLeft, direction: -1 }, { label: 'Next collections', Icon: ChevronRight, direction: 1 }] as const).map(({ label, Icon, direction }) => (
            <button key={label} type="button" aria-label={label} aria-controls="spotlight-track" onClick={() => scrollCards(direction)} className="grid size-11 place-items-center rounded-full border border-border bg-background transition-colors hover:bg-gold/25 focus-visible:outline-2 focus-visible:outline-offset-2">
              <Icon aria-hidden="true" className="size-5" />
            </button>
          ))}
        </div>
      </div>
      <ul id="spotlight-track" ref={trackRef} className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto p-1 [scrollbar-width:none] sm:gap-4">
        {spotlights.map((card) => (
          <li key={card.image} className="w-[82%] shrink-0 snap-start sm:w-[44%] lg:w-[30%]">
            <Link href={card.href} className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-accent">
                <Image src={`/images/homepage/spotlight-${card.image}.webp`} alt={card.alt} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 44vw, 82vw" className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]" />
              </div>
              <h3 className="mt-3 font-serif text-2xl group-hover:underline group-hover:underline-offset-4">{card.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{card.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
