'use client'

import { useId, useRef, useState } from 'react'
import { X, Check } from 'lucide-react'
import type { Construction, Product, WeddingBandColor } from '@/lib/products'
import { useProductVariant } from '@/components/product/product-variant-context'

export function InquiryDialog({ product, ringRequest, includeHoopDimensions }: { product: Product; ringRequest?: { color: WeddingBandColor; construction?: Construction; widthMm?: number; sizeUs?: number }; includeHoopDimensions?: boolean }) {
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const headingId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const selection = useProductVariant()
  const sizes = selection?.variant?.sizes ?? product.sizes
  const pendantSize = selection?.pendantSize
  const hoop = includeHoopDimensions ? selection?.hoopDimensions : undefined
  const quoteByEmail = product.quoteByEmail || sizes != null || ringRequest != null || pendantSize != null || hoop != null
  const assortmentLengths = product.type === 'Bracelets' && product.showLengthAssortment
    ? (product.lengths ?? []).map((length) => parseFloat(length)).filter(Number.isFinite)
    : []
  const lengths = sizes?.every((size) => size.widthMm == null)
    ? [...new Set(sizes.flatMap((size) => size.lengthInches == null ? [] : [size.lengthInches]))].sort((a, b) => a - b)
    : sizes ? [] : assortmentLengths

  const close = () => {
    setOpen(false)
    trigger.current?.focus()
    setTimeout(() => setSubmitted(false), 300)
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="w-full bg-foreground py-4 text-xs tracking-[0.18em] text-primary-foreground uppercase transition-opacity hover:opacity-90"
      >
        Request Wholesale Quote
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/50" onClick={close} />
          <div role="dialog" aria-modal="true" aria-labelledby={headingId} onKeyDown={(event) => {
            if (event.key === 'Escape') close()
            if (event.key !== 'Tab') return
            const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), textarea:not(:disabled)')]
            const first = controls[0]
            const last = controls.at(-1)
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault()
              last?.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault()
              first?.focus()
            }
          }} className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto border border-border/70 bg-background p-8 lg:p-10">
            <button
              type="button"
              autoFocus
              aria-label="Close"
              onClick={close}
              className="absolute top-5 right-5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-5" />
            </button>

            {submitted ? (
              <div className="py-10 text-center">
                <span className="mx-auto flex size-14 items-center justify-center border border-gold">
                  <Check className="size-6 text-gold-foreground" />
                </span>
                <h3 id={headingId} className="mt-6 font-serif text-3xl text-foreground">
                  Inquiry received
                </h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Our trade team will respond with wholesale pricing for{' '}
                  <span className="text-foreground">{product.name}</span> within
                  one business day.
                </p>
                <button
                  onClick={close}
                  className="mt-8 border border-foreground/80 px-8 py-3 text-xs tracking-[0.16em] text-foreground uppercase hover:bg-foreground hover:text-primary-foreground"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs tracking-luxe text-gold-foreground uppercase">
                  Wholesale Inquiry
                </p>
                <h3 id={headingId} className="mt-3 font-serif text-3xl text-foreground">
                  {product.name}
                </h3>
                {pendantSize && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {[pendantSize.label, `${pendantSize.heightMm}${pendantSize.widthMm != null ? ` × ${pendantSize.widthMm}` : ''} mm`, pendantSize.weight].filter(Boolean).join(' · ')}
                    {pendantSize.mockMeasurements && ' · Mock measurements and weight'}
                  </p>
                )}
                {hoop && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {hoop.diameterMm} mm outside diameter · {hoop.thicknessMm} mm tube thickness
                  </p>
                )}
                {product.sku && (
                  <p className="mt-1 text-xs tracking-[0.12em] text-muted-foreground uppercase">
                    SKU {product.sku}
                  </p>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (quoteByEmail) {
                      const form = new FormData(e.currentTarget)
                      const order = lengths.length
                        ? lengths.filter((length) => Number(form.get(`length-${length}`)) > 0)
                            .map((length) => `${length}″ — ${form.get(`length-${length}`)} pcs`)
                        : [`Quantity: ${form.get('quantity')} pcs`]
                      if (!order.length) {
                        const field = e.currentTarget.elements.namedItem(`length-${lengths[0]}`)
                        if (field instanceof HTMLInputElement) {
                          field.setCustomValidity('Enter a quantity for at least one length.')
                          field.reportValidity()
                          field.setCustomValidity('')
                        }
                        return
                      }
                      const variant = selection?.variant
                      const body = [
                        `Wholesale quote for ${product.karat ?? ''} ${product.name}`.replace(/ +/g, ' '),
                        ...(ringRequest ? [`Gold color: ${ringRequest.color}`] : []),
                        ...(ringRequest?.construction ? [`Construction: ${ringRequest.construction}`] : []),
                        ...(ringRequest?.widthMm != null ? [`Band width: ${ringRequest.widthMm} mm`] : []),
                        ...(ringRequest?.sizeUs != null ? [`US ring size: ${ringRequest.sizeUs}`] : []),
                        ...(pendantSize?.label ? [`Pendant size: ${pendantSize.label}`] : []),
                        ...(pendantSize?.mockMeasurements ? ['Measurements and weight below are mock values. Please confirm.'] : []),
                        ...(pendantSize ? [`Pendant height: ${pendantSize.heightMm} mm`, `Weight: ${pendantSize.weight}`] : []),
                        ...(pendantSize?.widthMm != null ? [`Pendant width: ${pendantSize.widthMm} mm`] : []),
                        ...(pendantSize?.bailOpening ? [`Bail opening: ${pendantSize.bailOpening}`] : []),
                        ...(product.type === 'Pendants' && product.sku ? [`SKU: ${product.sku}`] : []),
                        ...(hoop ? [`Outside diameter: ${hoop.diameterMm} mm`, `Tube thickness: ${hoop.thicknessMm} mm`] : []),
                        ...(variant ? [`${variant.construction} · ${variant.color} · ${variant.finish}`] : []),
                        ...(selection?.widthMm != null ? [`Width: ${selection.widthMm} mm`] : []),
                        ...(!lengths.length && selection?.lengthInches != null ? [`${selection.sizeGuide?.lengthLabel ?? 'Length'}: ${selection.lengthInches}″`] : []),
                        ...order,
                        ...(lengths.length ? ['Preferred widths:'] : []),
                        '',
                        `Business: ${form.get('business')}`,
                        `Contact: ${form.get('name')}`,
                        `Email: ${form.get('email')}`,
                        `Phone: ${form.get('phone')}`,
                      ].join('\r\n')
                      window.location.href = `mailto:trade@melanocreation.co?subject=${encodeURIComponent(`Wholesale quote — ${product.name}`)}&body=${encodeURIComponent(body)}`
                      return
                    }
                    setSubmitted(true)
                  }}
                  className="mt-7 space-y-4"
                >
                  <Field label="Business Name" name="business" />
                  <Field label="Contact Name" name="name" />
                  <Field label="Email" name="email" type="email" />
                  <Field label="Phone Number" name="phone" type="tel" />
                  {lengths.length > 0 ? (
                    <fieldset className="space-y-2">
                      <legend className="mb-2 text-xs tracking-[0.14em] text-muted-foreground uppercase">Quantity by length</legend>
                      {lengths.map((length) => (
                        <label key={length} className="flex items-center justify-between border-b border-border/70 pb-2 text-sm">
                          <span>{length}″</span>
                          <input type="number" name={`length-${length}`} min={0} placeholder="0" className="w-24 border border-border bg-card px-3 py-2 text-right" />
                        </label>
                      ))}
                    </fieldset>
                  ) : <div>
                    <label className="mb-2 block text-xs tracking-[0.14em] text-muted-foreground uppercase">
                      Estimated Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      min={1}
                      defaultValue={1}
                      required
                      className="w-full border border-border bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-foreground"
                    />
                  </div>}
                  <button
                    type="submit"
                    className="w-full bg-foreground py-4 text-xs tracking-[0.18em] text-primary-foreground uppercase transition-opacity hover:opacity-90"
                  >
                    {quoteByEmail ? 'Open Quote Email' : 'Submit Inquiry'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

function Field({
  label,
  name,
  type = 'text',
}: {
  label: string
  name: string
  type?: string
}) {
  return (
    <div>
      <label className="mb-2 block text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </label>
      <input
        name={name}
        type={type}
        autoComplete={type === 'tel' ? 'tel' : undefined}
        required
        className="w-full border border-border bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-foreground"
      />
    </div>
  )
}
