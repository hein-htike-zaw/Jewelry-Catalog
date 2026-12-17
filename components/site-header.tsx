'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandWordmark } from '@/components/brand-wordmark'

const nav = [
  { label: 'Collections', href: '/catalog' },
  { label: 'Gold', href: '/catalog?collection=Gold' },
  { label: 'Diamond', href: '/catalog?collection=Diamond' },
  { label: 'Lab Diamond', href: '/catalog?collection=Lab+Diamond' },
  { label: 'Watches', href: '/catalog?collection=Watches' },
  { label: 'About Us', href: '/#about' },
]

const collectionLinkClass = 'inline-flex min-h-11 items-center rounded-full px-4 font-serif text-base leading-tight whitespace-nowrap text-foreground/80 transition-colors hover:bg-gold/15 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-foreground aria-[current=page]:bg-gold/30 aria-[current=page]:text-foreground'

export function CatalogSiteHeader() {
  const collection = useSearchParams().get('collection')
  const active = nav.find(({ label, href }) => href.startsWith('/catalog?') && label === collection)
  return <SiteHeader fullWidth activeCollection={active?.label ?? 'Collections'} />
}

export function SiteHeader({ fullWidth = false, activeCollection }: { fullWidth?: boolean; activeCollection?: string }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className={`mx-auto flex h-20 items-center justify-between px-6 lg:px-10 ${fullWidth ? 'w-full' : 'max-w-7xl'}`}>
        <Link href="/" aria-label="Eddie & Co. and Melano Creation home" className="flex flex-col leading-none">
          <BrandWordmark />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {nav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={activeCollection === item.label ? 'page' : undefined}
              className={collectionLinkClass}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden xl:block">
          <Link
            href="/#trade"
            className="border border-foreground/80 px-6 py-2.5 text-xs tracking-[0.18em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-primary-foreground"
          >
            Trade Inquiry
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="ml-3 shrink-0 text-foreground xl:hidden"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/70 bg-background xl:hidden">
          <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-col items-start gap-1 px-6 py-4">
            {nav.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={activeCollection === item.label ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={collectionLinkClass}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#trade"
              onClick={() => setOpen(false)}
              className="mt-4 self-stretch bg-foreground px-6 py-3 text-center text-xs tracking-[0.18em] text-primary-foreground uppercase"
            >
              Trade Inquiry
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
