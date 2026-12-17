import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

const collections = [
  { title: 'Fine Gold', collection: 'Gold', image: '/images/homepage/collection-gold.webp', alt: 'Gold chains, bangles, and hoops on cream stone with silk ribbon', description: 'Everyday essentials and statement pieces in fine gold.' },
  { title: 'Natural Diamonds', collection: 'Diamond', image: '/images/homepage/collection-diamond.webp', alt: 'Diamond ring, studs, bracelet, and pendant on champagne satin', description: 'Natural diamond jewelry for bridal and fine jewelry assortments.' },
  { title: 'Lab-Grown Diamonds', collection: 'Lab Diamond', image: '/images/homepage/collection-lab-diamond.webp', alt: 'An oval green center stone and matching gold band on ivory stone', description: 'Lab-grown diamond designs for everyday wear and special occasions.' },
  { title: 'Timepieces', collection: 'Watches', image: '/images/homepage/collection-watches.webp', alt: 'Gold and two-tone watches arranged on white marble', description: 'Watches in a range of finishes and styles.' },
]

export function CollectionCards() {
  return (
    <section aria-labelledby="house-collections" className="w-full px-6 py-12 lg:px-10 lg:py-20">
      <div className="mb-7 text-center lg:mb-10">
        <p className="text-xs tracking-luxe text-gold-foreground uppercase">The House Collections</p>
        <h2 id="house-collections" className="mt-3 font-serif text-4xl lg:text-5xl">Discover Our Collections</h2>
        <p className="mt-3 text-sm text-muted-foreground">Explore a diverse selection of fine jewelry for your business.</p>
      </div>
      <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
        {collections.map((collection) => (
          <Link key={collection.collection} href={`/catalog?collection=${encodeURIComponent(collection.collection)}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-accent">
              <Image src={collection.image} alt={collection.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]" />
            </div>
            <div className="pt-3">
              <h3 className="font-serif text-3xl">{collection.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{collection.description}</p>
              <span className="inline-flex min-h-11 items-center gap-2 text-sm underline-offset-4 group-hover:underline">Explore Collection <ArrowRight aria-hidden="true" className="size-4" /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
