import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Gem, Handshake, LayoutGrid, MessagesSquare, SlidersHorizontal, Store } from 'lucide-react'

const benefits = [
  { icon: Gem, title: 'Diverse Collections', description: 'Explore gold, natural diamonds, lab-grown diamonds and timepieces in one showroom.' },
  { icon: Handshake, title: 'Personalized Service', description: 'Connect directly with our wholesale team to discuss your business needs.' },
  { icon: Store, title: 'Trade-Focused Experience', description: 'Browse product specifications and request quotes tailored to your selections.' },
]

const steps = [
  { icon: LayoutGrid, title: 'Explore', description: 'Browse collections and discover products.' },
  { icon: SlidersHorizontal, title: 'Configure', description: 'Choose your preferred specifications.' },
  { icon: MessagesSquare, title: 'Connect', description: 'Request a quote from our wholesale team.' },
]

export function WholesaleSections() {
  return (
    <>
      <div className="w-full px-6 lg:px-10">
        <section className="py-12 lg:py-20">
          <h2 className="text-center font-serif text-4xl lg:text-5xl">A Partner for Your Business</h2>
          <ul className="mt-8 grid gap-7 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }) => (
              <li key={title} className="px-2 text-center">
                <Icon aria-hidden="true" strokeWidth={1.3} className="mx-auto size-7 text-gold-foreground" />
                <h3 className="mt-3 font-serif text-2xl">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">{description}</p>
              </li>
            ))}
          </ul>
        </section>
        <section id="about" aria-labelledby="our-story" className="grid scroll-mt-24 bg-accent md:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden md:aspect-auto md:min-h-[24rem] xl:min-h-[32rem]">
            <Image src="/images/collection-gold.png" alt="Fine gold jewelry arranged as a still life" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col items-start justify-center px-6 py-9 lg:px-16">
            <p className="text-xs tracking-luxe text-gold-foreground uppercase">Our Story</p>
            <h2 id="our-story" className="mt-4 font-serif text-4xl text-balance lg:text-5xl">Fine Jewelry. Meaningful Partnerships.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Eddie &amp; Co. and Melano Creation bring together fine jewelry collections and a wholesale-focused experience. Our digital showroom is designed to help jewelry retailers discover products, explore specifications and connect with our team.
            </p>
            <Link href="#trade" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">Connect With Our Team <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
        </section>
        <section aria-labelledby="wholesale-process" className="py-10 lg:py-14">
          <div className="rounded-2xl border border-border bg-secondary px-5 py-6 sm:px-7">
            <h2 id="wholesale-process" className="text-center font-serif text-3xl">Wholesale made simple</h2>
            <ol className="mt-5 grid gap-6 text-center sm:grid-cols-3 sm:gap-4">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <li key={title}>
                  <Icon aria-hidden="true" strokeWidth={1.7} className="mx-auto size-7 text-[#8c7043]" />
                  <h3 className="mt-3 text-base font-medium tabular-nums">0{index + 1}. {title}</h3>
                  <p className="mx-auto mt-1 max-w-60 text-sm leading-snug text-muted-foreground">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
      <section id="trade" aria-labelledby="trade-partnership" className="scroll-mt-24 bg-primary px-4 py-12 text-center text-primary-foreground lg:py-20">
        <p className="text-xs tracking-luxe text-gold uppercase">Exclusively for the Trade</p>
        <h2 id="trade-partnership" className="mt-4 font-serif text-4xl text-balance lg:text-5xl">Let&apos;s Grow Your Business Together.</h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80">Connect with our wholesale team and discover jewelry collections for your business.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <a href="mailto:trade@melanocreation.co?subject=Trade%20Partnership%20Inquiry" className="inline-flex min-h-12 items-center gap-2 bg-background px-4 text-xs tracking-luxe text-foreground uppercase hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground">
            Become a Trade Partner <ArrowRight aria-hidden="true" className="size-4" />
          </a>
          <Link href="/catalog" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">Browse the Showroom</Link>
        </div>
      </section>
    </>
  )
}
