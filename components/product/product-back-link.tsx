'use client'

import type { MouseEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

export function ProductBackLink({ href, inline = false }: { href: string; inline?: boolean }) {
  const router = useRouter()

  function goBack(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const navigation = (window as Window & { navigation?: { canGoBack: boolean } }).navigation
    const canGoBack = navigation?.canGoBack
      ?? (window.history.length > 1 && document.referrer.startsWith(`${window.location.origin}/`))
    if (!canGoBack) return

    event.preventDefault()
    router.back()
  }

  return (
    <Link href={href} onClick={goBack}
      className={`inline-flex min-h-11 items-center gap-2 text-xs text-muted-foreground hover:text-foreground ${inline ? 'shrink-0' : 'mb-4 tracking-[0.12em] uppercase'}`}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back
    </Link>
  )
}
