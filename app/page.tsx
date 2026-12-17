import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Hero } from '@/components/home/hero'
import { CollectionCards } from '@/components/home/collection-cards'
import { CollectionSpotlight } from '@/components/home/collection-spotlight'
import { WholesaleSections } from '@/components/home/wholesale-sections'

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader fullWidth />
      <main className="flex-1">
        <Hero />
        <CollectionCards />
        <CollectionSpotlight />
        <WholesaleSections />
      </main>
      <SiteFooter fullWidth />
    </div>
  )
}
