import type { ReactNode, RefObject } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'

export function CatalogToolbar({ showFilterControl, hasFilterOptions, drawerOpen, activeCount, buttonRef, onOpen, count, query, onQueryChange, children }: {
  showFilterControl: boolean
  hasFilterOptions: boolean
  drawerOpen: boolean
  activeCount: number
  buttonRef: RefObject<HTMLButtonElement | null>
  onOpen: () => void
  count: number
  query: string
  onQueryChange: (query: string) => void
  children?: ReactNode
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
      {showFilterControl && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button ref={buttonRef} type="button" aria-haspopup="dialog" aria-expanded={hasFilterOptions && drawerOpen}
            aria-describedby={hasFilterOptions ? undefined : 'catalog-filters-unavailable'}
            disabled={!hasFilterOptions} onClick={() => onOpen()}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm enabled:hover:border-gold-foreground enabled:hover:bg-gold/10 disabled:cursor-default disabled:opacity-55">
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </button>
          {!hasFilterOptions && <span id="catalog-filters-unavailable" className="text-xs text-muted-foreground">
            No filters are available for these designs.
          </span>}
        </div>
      )}
      {children}
      <p aria-live="polite" className="ml-auto text-sm text-muted-foreground">
        {count} {count === 1 ? 'design' : 'designs'}
      </p>
      <div className="relative min-w-0 basis-full sm:w-56 sm:basis-auto">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          aria-label="Search catalog"
          value={query}
          onChange={(e) => { onQueryChange(e.target.value) }}
          placeholder="Search catalog"
          className="w-full border border-border bg-card py-3 pr-10 pl-11 text-sm text-foreground outline-none focus:border-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            onClick={() => { onQueryChange('') }}
            aria-label="Clear search"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    </div>
  )
}
