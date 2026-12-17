import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { CatalogView } from '@/components/catalog/catalog-view'

export const metadata = { title: 'Diamond Chains' }

export default async function DiamondChainsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await searchParams

  return (
    <div className="catalog-theme flex min-h-screen flex-col bg-background">
      <SiteHeader fullWidth activeCollection="Diamond" />
      <main className="flex-1">
        <CatalogView diamondChains />
      </main>
      <SiteFooter />
    </div>
  )
}
