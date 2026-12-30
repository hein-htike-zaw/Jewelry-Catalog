import { useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function CatalogFilterDrawer({ count, activeCount, onClose, onReset, note, children }: {
  count: number
  activeCount: number
  onClose: () => void
  onReset: () => void
  note?: string
  children: ReactNode
}) {
  const closeButton = useRef<HTMLButtonElement>(null)
  return (
    <div className="fixed inset-0 z-[60]">
      <div
        className="absolute inset-0 bg-foreground/40"
        onClick={onClose}
      />
      <div role="dialog" aria-modal="true" aria-label="Catalog filters" onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
        if (event.key !== 'Tab') return
        const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), summary, [tabindex="0"]',
        )].filter((element) => element.getClientRects().length > 0)
        const first = controls[0]
        const last = controls.at(-1)
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }} className="absolute inset-y-0 right-0 flex w-[90%] max-w-sm flex-col bg-background">
        <div className="flex items-center justify-between border-b border-border/70 px-6 py-5">
          <span className="text-xs tracking-luxe text-foreground uppercase">
            Filters
          </span>
          <button type="button" ref={closeButton} autoFocus aria-label="Close filters" onClick={onClose}>
            <X className="size-5 text-foreground" />
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
        <div className="shrink-0 space-y-3 border-t border-border/70 bg-background px-6 py-4">
          {note && (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {note}
            </p>
          )}
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => { closeButton.current?.focus(); onReset() }} disabled={activeCount === 0}
              className="min-h-11 shrink-0 text-sm underline underline-offset-4 disabled:opacity-40">Clear All</button>
            <button type="button" onClick={onClose}
              className="min-h-11 flex-1 bg-foreground px-3 text-xs tracking-luxe text-primary-foreground uppercase">
              Show Results <span aria-live="polite">({count})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
