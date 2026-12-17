import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

export function CatalogBreadcrumbItem({ label, href, current = false, root = false, onSelect }: {
  label: string
  href?: string
  current?: boolean
  root?: boolean
  onSelect?: () => void
}) {
  const linkClass = 'inline-flex min-h-8 items-center whitespace-nowrap underline-offset-4 hover:underline'
  return (
    <span className="inline-flex items-center">
      {!root && <ChevronRight aria-hidden="true" className="mr-2 size-3.5 text-muted-foreground/60" />}
      {current ? (
        <span aria-current="page" className="text-foreground">{label}</span>
      ) : onSelect ? (
        <a href={href} onClick={(event) => {
          if (!onSelect || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onSelect()
        }} className={linkClass}>{label}</a>
      ) : href ? <Link href={href} className={linkClass}>{label}</Link> : null}
    </span>
  )
}
