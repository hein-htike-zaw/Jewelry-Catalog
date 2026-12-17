import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function Hero() {
  return (
    <section aria-labelledby="home-title" className="w-full px-6 pt-4 lg:px-10 lg:pt-8">
      <div className="grid bg-accent md:grid-cols-[45fr_55fr] lg:min-h-[35rem] xl:min-h-[38rem]">
        <div className="flex flex-col items-start justify-center px-5 py-10 sm:px-9 lg:px-12 xl:px-16">
          <p className="text-xs tracking-luxe text-gold-foreground uppercase">Fine Jewelry · Exclusively for the Trade</p>
          <h1 id="home-title" className="mt-5 font-serif text-4xl leading-[1.02] sm:text-5xl xl:text-7xl">
            Exceptional jewelry.<br />Built for your business.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Discover fine gold, diamonds and timeless collections curated for jewelry retailers and wholesale partners.
          </p>
          <div className="mt-6 flex w-full max-w-sm flex-col items-start gap-2">
            <Link href="/catalog" className="inline-flex min-h-12 w-full items-center justify-center gap-3 bg-primary px-3 text-center text-xs tracking-luxe text-primary-foreground uppercase transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-4">
              Explore the Showroom <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
            <Link href="#trade" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
              Become a Trade Partner
            </Link>
          </div>
        </div>
        <div className="relative aspect-[5/4] overflow-hidden md:aspect-auto">
          <Image src="/images/products/gold-pendant-saint-michael-worn-woman-ivory.webp" alt="A gold Saint Michael pendant worn on a gold chain" fill preload sizes="(min-width: 768px) 55vw, 100vw" className="object-cover object-center" />
        </div>
      </div>
      <ul aria-label="Wholesale service" className="grid grid-cols-3 divide-x divide-border border-b border-border py-5 text-center sm:py-7">
        {['Wholesale Focused', 'Diverse Collections', 'Personalized Service'].map((item) => (
          <li key={item} className="px-2 font-serif text-base leading-tight text-gold-foreground sm:text-2xl">{item}</li>
        ))}
      </ul>
    </section>
  )
}
