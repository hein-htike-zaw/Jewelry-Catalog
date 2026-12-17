import Link from 'next/link'
import { TermsOfTrade } from '@/components/terms-of-trade'
import { BrandWordmark } from '@/components/brand-wordmark'

export function SiteFooter({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className={`mx-auto px-6 py-16 lg:px-10 ${fullWidth ? 'w-full' : 'max-w-7xl'}`}>
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div className="lg:col-span-1">
            <Link href="/" aria-label="Eddie & Co. and Melano Creation home"><BrandWordmark /></Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Eddie &amp; Co. and Melano Creation bring fine gold, natural diamonds
              and lab-grown brilliance to the trade.
            </p>
          </div>

          <div>
            <h4 className="text-xs tracking-luxe text-muted-foreground uppercase">
              Collections
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-foreground/80">
              <li><Link href="/catalog?collection=Gold" className="hover:text-foreground">Gold</Link></li>
              <li><Link href="/catalog?collection=Diamond" className="hover:text-foreground">Diamond</Link></li>
              <li><Link href="/catalog?collection=Lab+Diamond" className="hover:text-foreground">Lab Diamond</Link></li>
              <li><Link href="/catalog?collection=Watches" className="hover:text-foreground">Watches</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-luxe text-muted-foreground uppercase">Company</h4>
            <ul className="mt-5 space-y-3 text-sm text-foreground/80">
              <li><Link href="/#about" className="hover:text-foreground">About Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-luxe text-muted-foreground uppercase">
              Wholesale
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-foreground/80">
              <li><Link href="/catalog" className="hover:text-foreground">Full Catalog</Link></li>
              <li><Link href="/#trade" className="hover:text-foreground">Open an Account</Link></li>
              <li><TermsOfTrade /></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-luxe text-muted-foreground uppercase">
              Contact
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-foreground/80">
              <li>Diamond District</li>
              <li>New York, NY</li>
              <li><a href="mailto:trade@melanocreation.co" className="hover:text-foreground">trade@melanocreation.co</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-8 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Eddie &amp; Co. &middot; Melano Creation. Wholesale trade only.</p>
          <p className="tracking-[0.14em] uppercase">By appointment</p>
        </div>
      </div>
    </footer>
  )
}
