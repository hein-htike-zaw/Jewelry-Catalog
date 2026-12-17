export function BrandWordmark() {
  return (
    <span className="inline-flex flex-col text-foreground">
      <span className="flex items-center gap-3 sm:gap-4">
        <span className="font-serif text-lg font-medium whitespace-nowrap sm:text-2xl">
          Eddie &amp; Co.
        </span>
        <span aria-hidden="true" className="h-7 w-px bg-gold/70" />
        <span className="font-serif text-lg font-medium whitespace-nowrap sm:text-2xl">
          Melano Creation
        </span>
      </span>
      <span className="mt-2 text-[8px] tracking-[0.22em] text-muted-foreground uppercase sm:text-[9px]">
        Wholesale Jewelry
      </span>
    </span>
  )
}
