import { redirect } from 'next/navigation'
import { CatalogSiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { CatalogView } from '@/components/catalog/catalog-view'

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string; type?: string }>
}) {
  const params = await searchParams
  if (params.collection === 'Diamond' && params.type === 'Chains') redirect('/catalog/diamond-chains')

  return (
    <div className="catalog-theme flex min-h-screen flex-col bg-background">
      <CatalogSiteHeader />
      <main className="flex-1">
        <CatalogView />
      </main>
      <SiteFooter />
    </div>
  )
}
