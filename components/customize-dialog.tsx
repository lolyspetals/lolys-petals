'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { controlClass, Field } from '@/components/form-field'
import { QuantityStepper } from '@/components/quantity-stepper'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useCart } from '@/lib/cart'
import { productImage } from '@/lib/defaults'
import { formatPrice, todayIso } from '@/lib/format'
import { useLang } from '@/lib/i18n'
import type { Category, Customization, Product } from '@/lib/types'

type Props = { product: Product | null; category: Category | undefined; onClose: () => void }

export function CustomizeDialog({ product, category, onClose }: Props) {
  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-lg">
        {product && <CustomizeForm key={product.id} product={product} category={category} onDone={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function CustomizeForm({ product, category, onDone }: { product: Product; category: Category | undefined; onDone: () => void }) {
  const { t, lang, pick } = useLang()
  const { addItem } = useCart()
  const [values, setValues] = useState<Customization>({})
  const [quantity, setQuantity] = useState(1)
  const [errors, setErrors] = useState<Partial<Record<keyof Customization, string>>>({})
  const type = category?.customization_type ?? 'gift'
  const name = pick(product.name_ar, product.name_en)

  const set = (key: keyof Customization) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value.slice(0, 500) }))

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (type === 'names_date' && !values.names?.trim()) nextErrors.names = t.required
    if (values.occasionDate && values.occasionDate < todayIso()) nextErrors.occasionDate = t.pastDate
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const customization = Object.fromEntries(
      Object.entries(values).filter(([, value]) => typeof value === 'string' && value.trim()),
    ) as Customization
    addItem({
      productId: product.id,
      nameAr: product.name_ar,
      nameEn: product.name_en,
      categoryAr: category?.name_ar ?? '',
      categoryEn: category?.name_en ?? '',
      unitPrice: product.price,
      imageUrl: productImage(product),
      quantity,
      customization,
    })
    toast.success(t.added, { description: name })
    onDone()
  }

  const textField = (key: keyof Customization, label: string, placeholder: string, required = false) => (
    <Field id={`c-${key}`} label={required ? `${label} *` : label} error={errors[key]}>
      <Input
        id={`c-${key}`}
        value={values[key] ?? ''}
        onChange={set(key)}
        placeholder={placeholder}
        className={controlClass}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `c-${key}-error` : undefined}
        required={required}
      />
    </Field>
  )

  const notesField = (key: 'designNotes' | 'giftMessage', label: string, placeholder: string) => (
    <Field id={`c-${key}`} label={label}>
      <Textarea
        id={`c-${key}`}
        value={values[key] ?? ''}
        onChange={set(key)}
        placeholder={placeholder}
        rows={3}
        className="bg-card"
      />
    </Field>
  )

  return (
    <form onSubmit={handleSubmit} className="flex flex-col" noValidate>
      <div className="flex gap-4 border-b p-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote Supabase images */}
        <img src={productImage(product) || '/placeholder.svg'} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
        <DialogHeader className="gap-1 text-start">
          <DialogTitle className="font-serif text-xl leading-snug">{name}</DialogTitle>
          <DialogDescription>
            {t.customizeTitle} · <span className="font-semibold text-primary">{formatPrice(product.price, lang)}</span>
          </DialogDescription>
        </DialogHeader>
      </div>

      <div className="flex flex-col gap-4 p-5">
        {type === 'names_date' && (
          <>
            {textField('names', t.names, t.namesPlaceholder, true)}
            <Field id="c-occasionDate" label={t.occasionDate} error={errors.occasionDate}>
              <Input
                id="c-occasionDate"
                type="date"
                min={todayIso()}
                value={values.occasionDate ?? ''}
                onChange={set('occasionDate')}
                className={controlClass}
                aria-invalid={Boolean(errors.occasionDate)}
              />
            </Field>
            {textField('threadColor', t.threadColor, t.threadColorPlaceholder)}
            {notesField('designNotes', t.designNotes, t.designNotesPlaceholder)}
          </>
        )}
        {type === 'colors' && (
          <>
            {textField('colors', t.colors, t.colorsPlaceholder)}
            {textField('outfitColor', t.outfitColor, t.outfitColorPlaceholder)}
            {notesField('designNotes', t.designNotes, t.designNotesPlaceholder)}
          </>
        )}
        {type === 'gift' && (
          <>
            {notesField('giftMessage', t.giftMessage, t.giftMessagePlaceholder)}
            {notesField('designNotes', t.designNotes, t.designNotesPlaceholder)}
          </>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium">{t.quantity}</span>
          <QuantityStepper value={quantity} onChange={setQuantity} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t bg-muted/60 p-5">
        <span className="font-semibold">{formatPrice(product.price * quantity, lang)}</span>
        <Button type="submit" className="h-11 rounded-full px-6">
          {t.addToCart}
        </Button>
      </div>
    </form>
  )
}
