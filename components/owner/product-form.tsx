'use client'

import { ImageUp, Loader2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { controlClass, Field, selectClass } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useLang } from '@/lib/i18n'
import { createProduct, type ProductInput, updateProduct, uploadProductImage } from '@/lib/store'
import type { Category, Product } from '@/lib/types'

type Props = {
  open: boolean
  product: Product | null
  categories: Category[]
  defaultCategoryId?: string
  nextSortOrder: number
  onClose: () => void
}

export function ProductForm(props: Props) {
  const { t } = useLang()
  return (
    <Dialog open={props.open} onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-6 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">{props.product ? t.editProduct : t.addProduct}</DialogTitle>
          <DialogDescription className="sr-only">{props.product ? t.editProduct : t.addProduct}</DialogDescription>
        </DialogHeader>
        {props.open && <ProductFormBody key={props.product?.id ?? 'new'} {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function ProductFormBody({ product, categories, defaultCategoryId, nextSortOrder, onClose }: Props) {
  const { t, pick } = useLang()
  const fileRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState<ProductInput & { priceText: string }>(() => ({
    category_id: product?.category_id ?? defaultCategoryId ?? categories[0]?.id ?? '',
    name_ar: product?.name_ar ?? '',
    name_en: product?.name_en ?? '',
    description_ar: product?.description_ar ?? '',
    description_en: product?.description_en ?? '',
    price: product?.price ?? 0,
    priceText: product ? String(product.price) : '',
    image_url: product?.image_url ?? null,
    is_available: product?.is_available ?? true,
  }))
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof typeof value>(key: K, next: (typeof value)[K]) =>
    setValue((current) => ({ ...current, [key]: next }))

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      set('image_url', await uploadProductImage(file))
    } catch (error) {
      toast.error(`${t.errorPrefix} ${(error as Error).message}`)
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const price = Number(value.priceText)
    if (value.priceText.trim() === '' || !Number.isFinite(price) || price < 0) {
      toast.error(t.invalidPrice)
      return
    }
    setSaving(true)
    try {
      const { priceText: _priceText, ...input } = value
      const payload = { ...input, price }
      if (product) await updateProduct(product.id, payload, product.image_url)
      else await createProduct(payload, nextSortOrder)
      toast.success(t.saved)
      onClose()
    } catch (error) {
      toast.error(`${t.errorPrefix} ${(error as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="p-category" label={t.category}>
          <select id="p-category" value={value.category_id} onChange={(e) => set('category_id', e.target.value)} className={selectClass} required>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {pick(c.name_ar, c.name_en)}
              </option>
            ))}
          </select>
        </Field>
        <Field id="p-price" label={t.price}>
          <Input
            id="p-price"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            dir="ltr"
            value={value.priceText}
            onChange={(e) => set('priceText', e.target.value)}
            className={controlClass}
            required
          />
        </Field>
        <Field id="p-name-ar" label={t.nameAr}>
          <Input id="p-name-ar" dir="rtl" value={value.name_ar} onChange={(e) => set('name_ar', e.target.value)} className={controlClass} required />
        </Field>
        <Field id="p-name-en" label={t.nameEn}>
          <Input id="p-name-en" dir="ltr" value={value.name_en} onChange={(e) => set('name_en', e.target.value)} className={controlClass} required />
        </Field>
        <Field id="p-desc-ar" label={t.descAr}>
          <Textarea id="p-desc-ar" dir="rtl" rows={3} value={value.description_ar} onChange={(e) => set('description_ar', e.target.value)} className="bg-card" />
        </Field>
        <Field id="p-desc-en" label={t.descEn}>
          <Textarea id="p-desc-en" dir="ltr" rows={3} value={value.description_en} onChange={(e) => set('description_en', e.target.value)} className="bg-card" />
        </Field>
      </div>

      <div className="flex flex-col gap-3 rounded-xl bg-muted p-4">
        <span className="text-sm font-medium">{t.image}</span>
        <div className="flex flex-wrap items-center gap-3">
          {value.image_url ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- remote Supabase images */}
              <img src={value.image_url || '/placeholder.svg'} alt="" className="size-20 rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => set('image_url', null)}
                className="absolute -end-2 -top-2 grid size-6 place-items-center rounded-full bg-foreground text-background"
                aria-label={t.removeImage}
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="grid size-20 place-items-center rounded-lg border border-dashed bg-card text-muted-foreground">
              <ImageUp className="size-6" aria-hidden="true" />
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={handleFile} tabIndex={-1} aria-hidden="true" />
          <Button type="button" variant="outline" className="gap-2 rounded-full bg-card" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ImageUp className="size-4" aria-hidden="true" />}
            {uploading ? t.uploading : t.uploadImage}
          </Button>
        </div>
        <Field id="p-image-url" label={t.imageUrl}>
          <Input
            id="p-image-url"
            type="url"
            dir="ltr"
            placeholder="https://"
            value={value.image_url ?? ''}
            onChange={(e) => set('image_url', e.target.value || null)}
            className={controlClass}
          />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <Switch checked={value.is_available} onCheckedChange={(checked) => set('is_available', checked)} />
        {t.available}
      </label>

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" className="rounded-full" onClick={onClose}>
          {t.cancel}
        </Button>
        <Button type="submit" disabled={saving || uploading} className="rounded-full px-6">
          {saving ? t.saving : t.save}
        </Button>
      </div>
    </form>
  )
}
