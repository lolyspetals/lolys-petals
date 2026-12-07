'use client'

import { ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { controlClass, Field, selectClass } from '@/components/form-field'
import { QuantityStepper } from '@/components/quantity-stepper'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { useCart } from '@/lib/cart'
import { DEFAULT_SETTINGS } from '@/lib/defaults'
import { formatPrice, formatSlot, isValidSlot, sortSlots, todayIso } from '@/lib/format'
import { useLang } from '@/lib/i18n'
import { useSettings } from '@/lib/store'
import type { FulfillmentMethod } from '@/lib/types'
import { cn } from '@/lib/utils'
import { buildOrderMessage, customizationLines, type OrderDetails, whatsappUrl } from '@/lib/whatsapp'

const EMPTY_DETAILS: OrderDetails = {
  customerName: '',
  phone: '',
  eventDate: '',
  fulfillment: 'pickup',
  fulfillDate: '',
  timeSlot: '',
  address: '',
  note: '',
}

type Errors = Partial<Record<keyof OrderDetails, string>>

export function CartSheet() {
  const { t, lang, dir, pick } = useLang()
  const { items, total, isOpen, setOpen, setQuantity, removeItem, clear } = useCart()
  const { data: settings } = useSettings()
  const [details, setDetails] = useState<OrderDetails>(EMPTY_DETAILS)
  const [errors, setErrors] = useState<Errors>({})

  const slots = sortSlots(settings?.time_slots?.length ? settings.time_slots : DEFAULT_SETTINGS.time_slots)
  const whatsappNumber = settings?.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number
  const today = todayIso()

  const update = <K extends keyof OrderDetails>(key: K, value: OrderDetails[K]) =>
    setDetails((current) => ({ ...current, [key]: value }))

  function validate(): Errors {
    const next: Errors = {}
    if (!details.customerName.trim()) next.customerName = t.required
    const digits = details.phone.replace(/\D/g, '')
    if (!details.phone.trim()) next.phone = t.required
    else if (digits.length < 8 || digits.length > 15 || !/^[+\d\s()-]+$/.test(details.phone)) next.phone = t.invalidPhone
    if (!details.eventDate) next.eventDate = t.required
    else if (details.eventDate < today) next.eventDate = t.pastDate
    if (!details.fulfillDate) next.fulfillDate = t.required
    else if (details.fulfillDate < today) next.fulfillDate = t.pastDate
    if (!details.timeSlot || !isValidSlot(details.timeSlot)) next.timeSlot = t.required
    if (details.fulfillment === 'delivery' && !details.address.trim()) next.address = t.required
    return next
  }

  function handleSend(event: React.FormEvent) {
    event.preventDefault()
    if (items.length === 0) return
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error(t.fixErrors)
      return
    }
    const url = whatsappUrl(whatsappNumber, buildOrderMessage(items, details, total, t, lang))
    const opened = window.open(url, '_blank', 'noopener,noreferrer')
    if (!opened) window.location.href = url
    toast.success(t.whatsappOpened)
  }

  const errorProps = (key: keyof OrderDetails) => ({
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `o-${key}-error` : undefined,
  })

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side={dir === 'rtl' ? 'left' : 'right'} className="w-full gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4 pe-12">
          <SheetTitle className="font-serif text-xl">{t.cartTitle}</SheetTitle>
          <SheetDescription className="sr-only">{t.orderDetails}</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <ShoppingBag className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="font-semibold">{t.cartEmpty}</p>
            <p className="text-sm text-muted-foreground">{t.cartEmptyHint}</p>
            <Button variant="outline" className="mt-2 rounded-full" onClick={() => setOpen(false)}>
              {t.close}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSend} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5">
              <ul className="flex flex-col gap-4">
                {items.map((item) => {
                  const lines = customizationLines(item.customization, t, lang)
                  return (
                    <li key={item.lineId} className="flex gap-3 rounded-xl border bg-card p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element -- remote Supabase images */}
                      <img src={item.imageUrl || '/placeholder.svg'} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="leading-snug font-semibold">{pick(item.nameAr, item.nameEn)}</p>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => removeItem(item.lineId)}
                            aria-label={`${t.remove}: ${pick(item.nameAr, item.nameEn)}`}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                        {lines.length > 0 && (
                          <dl className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                            {lines.map(([label, value]) => (
                              <div key={label} className="flex flex-wrap gap-1">
                                <dt className="font-medium">{label}:</dt>
                                <dd className="break-words">{value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <QuantityStepper value={item.quantity} onChange={(q) => setQuantity(item.lineId, q)} />
                          <span className="text-sm font-semibold">{formatPrice(item.unitPrice * item.quantity, lang)}</span>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <fieldset className="flex flex-col gap-4">
                <legend className="mb-3 font-serif text-lg font-semibold">{t.orderDetails}</legend>
                <Field id="o-customerName" label={`${t.customerName} *`} error={errors.customerName}>
                  <Input
                    id="o-customerName"
                    autoComplete="name"
                    value={details.customerName}
                    onChange={(e) => update('customerName', e.target.value.slice(0, 100))}
                    className={controlClass}
                    {...errorProps('customerName')}
                  />
                </Field>
                <Field id="o-phone" label={`${t.phone} *`} error={errors.phone}>
                  <Input
                    id="o-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder="01xxxxxxxxx"
                    value={details.phone}
                    onChange={(e) => update('phone', e.target.value.slice(0, 20))}
                    className={cn(controlClass, 'text-start')}
                    {...errorProps('phone')}
                  />
                </Field>
                <Field id="o-eventDate" label={`${t.eventDate} *`} error={errors.eventDate}>
                  <Input
                    id="o-eventDate"
                    type="date"
                    min={today}
                    value={details.eventDate}
                    onChange={(e) => update('eventDate', e.target.value)}
                    className={controlClass}
                    {...errorProps('eventDate')}
                  />
                </Field>

                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium" id="o-fulfillment-label">
                    {t.fulfillment} *
                  </span>
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="o-fulfillment-label">
                    {(['pickup', 'delivery'] as FulfillmentMethod[]).map((method) => (
                      <button
                        key={method}
                        type="button"
                        role="radio"
                        aria-checked={details.fulfillment === method}
                        onClick={() => update('fulfillment', method)}
                        className={cn(
                          'h-10 rounded-lg border text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                          details.fulfillment === method
                            ? 'border-primary bg-secondary text-foreground'
                            : 'bg-card hover:border-foreground/40',
                        )}
                      >
                        {method === 'pickup' ? t.pickup : t.delivery}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="o-fulfillDate" label={`${t.fulfillDate} *`} error={errors.fulfillDate}>
                    <Input
                      id="o-fulfillDate"
                      type="date"
                      min={today}
                      value={details.fulfillDate}
                      onChange={(e) => update('fulfillDate', e.target.value)}
                      className={controlClass}
                      {...errorProps('fulfillDate')}
                    />
                  </Field>
                  <Field id="o-timeSlot" label={`${t.timeSlot} *`} error={errors.timeSlot}>
                    <select
                      id="o-timeSlot"
                      value={details.timeSlot}
                      onChange={(e) => update('timeSlot', e.target.value)}
                      className={selectClass}
                      {...errorProps('timeSlot')}
                    >
                      <option value="">{t.chooseSlot}</option>
                      {slots.map((slot) => (
                        <option key={slot} value={slot}>
                          {formatSlot(slot, lang)}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                {details.fulfillment === 'delivery' && (
                  <Field id="o-address" label={`${t.address} *`} error={errors.address}>
                    <Textarea
                      id="o-address"
                      autoComplete="street-address"
                      rows={2}
                      placeholder={t.addressPlaceholder}
                      value={details.address}
                      onChange={(e) => update('address', e.target.value.slice(0, 300))}
                      className="bg-card"
                      {...errorProps('address')}
                    />
                  </Field>
                )}

                <Field id="o-note" label={t.orderNote}>
                  <Textarea
                    id="o-note"
                    rows={2}
                    placeholder={t.orderNotePlaceholder}
                    value={details.note}
                    onChange={(e) => update('note', e.target.value.slice(0, 500))}
                    className="bg-card"
                  />
                </Field>
              </fieldset>
            </div>

            <div className="flex flex-col gap-3 border-t bg-muted/60 p-5">
              <div className="flex items-center justify-between">
                <span className="font-medium">{t.total}</span>
                <span className="font-serif text-xl font-semibold text-primary">{formatPrice(total, lang)}</span>
              </div>
              <Button type="submit" className="h-12 rounded-full text-base">
                {t.sendWhatsapp}
              </Button>
              <Button type="button" variant="ghost" className="h-9 text-muted-foreground" onClick={clear}>
                {t.clearCart}
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  )
}
