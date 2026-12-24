export function ToggleRow<T extends string>({
  label,
  options,
  value,
  onChange,
  inline = false,
  fullWidth = false,
}: {
  label: string
  options: T[]
  value: T
  onChange?: (v: T) => void
  inline?: boolean
  fullWidth?: boolean
}) {
  return (
    <div className={inline ? 'grid gap-2 sm:grid-cols-[5.75rem_minmax(0,1fr)] sm:items-center' : undefined}>
      <p className={inline || fullWidth ? `text-sm font-medium ${fullWidth ? 'mb-3' : ''}` : 'mb-3 text-xs tracking-luxe text-muted-foreground uppercase'}>{label}</p>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => onChange ? (
          <button
            key={o}
            type="button"
            aria-pressed={o === value}
            onClick={() => onChange(o)}
            className={[
              'relative inline-flex min-h-10 min-w-12 cursor-pointer items-center justify-center rounded-md border px-4 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80623f]',
              fullWidth ? 'flex-1 font-serif text-base tracking-normal' : 'text-xs tracking-[0.14em] uppercase',
              o === value
                ? 'border-[#987749] bg-gold/20 font-semibold text-foreground shadow-[inset_0_0_0_1px_rgba(152,119,73,0.18)]'
                : 'border-border bg-card text-muted-foreground hover:border-gold hover:bg-accent hover:text-foreground',
            ].join(' ')}
          >
            {o}
          </button>
        ) : (
          <span key={o} className="inline-flex min-h-9 min-w-16 items-center justify-center rounded-md border border-[#987749] bg-gold/20 px-3 text-xs font-semibold">
            {o}
          </span>
        ))}
      </div>
    </div>
  )
}
