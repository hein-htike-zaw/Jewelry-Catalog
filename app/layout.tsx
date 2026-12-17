import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const cormorant = localFont({
  src: './fonts/cormorant-garamond-latin.woff2',
  weight: '400 700',
  variable: '--font-cormorant',
  display: 'swap',
})

const jost = localFont({
  src: './fonts/jost-latin.woff2',
  weight: '300 600',
  variable: '--font-jost',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Eddie & Co. | Melano Creation — Wholesale Fine Jewelry',
  description:
    'Wholesale jewelry from Eddie & Co. and Melano Creation: fine gold, natural and lab-grown diamond jewelry, and timepieces for the trade.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#eeeae2',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
