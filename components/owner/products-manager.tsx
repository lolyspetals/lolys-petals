'use client'

import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Field, selectClass } from '@/components/form-field'
import { ProductForm } from '@/components/owner/product-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { productImage } from '@/lib/defaults'
import { useLang } from '@/lib/i18n'
import { deleteProduct, setProductAvailability, updateProductPrice, useCategories, useProducts } from '@/lib/store'
import type { Product } from '@/lib/types'

export function ProductsManager() {
  const { t, pick } = useLang()
  const { data: categories = [] } = useCategories()
  const { data: products = [], isLoading } = useProducts()
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.id, pick(c.name_ar, c.name_en)])),
    [categories, pick],
  )
  const visible = filter === 'all' ? products : products.filter((p) => p.category_id === filter)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Field id="filter-category" label={t.filterCategory} className="w-full sm:w-64">
          <select id="filter-category" value={filter} onChange={(e) => setFilter(e.target.value)} className={selectClass}>
            <option value="all">{t.all}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {pick(c.name_ar, c.name_en)}
              </option>
            ))}
          </select>
        </Field>
        <Button
          onClick={() => setEditing('new')}
          disabled={categories.length === 0}
          className="h-10 gap-2 rounded-full px-5"
          title={categories.length === 0 ? t.noCategoriesYet : undefined}
        >
          <Plus className="size-4" aria-hidden="true" />
          {t.addProduct}
        </Button>
      </div>

      {isLoading ? (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" aria-label={t.loading} />
      ) : visible.length === 0 ? (
        <p className="rounded-2xl bg-muted p-8 text-center text-muted-foreground">{t.noProducts}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((product) => (
            <ProductRow
              key={`${product.id}-${product.price}`}
              product={product}
              categoryName={categoryName.get(product.category_id) ?? ''}
              onEdit={() => setEditing(product)}
            />
          ))}
        </ul>
      )}

      <ProductForm
        open={editing !== null}
        product={editing === 'new' ? null : editing}
        categories={categories}
        defaultCategoryId={filter !== 'all' ? filter : categories[0]?.id}
        nextSortOrder={products.reduce((max, p) => Math.max(max, p.sort_order), 0) + 1}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}

function ProductRow({ product, categoryName, onEdit }: { product: Product; categoryName: string; onEdit: () => void }) {
  const { t, pick } = useLang()
  const [price, setPrice] = useState(String(product.price))
  const [busy, setBusy] = useState(false)
  const name = pick(product.name_ar, product.name_en)
  const priceChanged = Number(price) !== product.price

  async function run(action: () => Promise<void>, message: string) {
    setBusy(true)
    try {
      await action()
      toast.success(message)
    } catch (error) {
      toast.error(`${t.errorPrefix} ${(error as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  function savePrice() {
    const value = Number(price)
    if (price.trim() === '' || !Number.isFinite(value) || value < 0) {
      toast.error(t.invalidPrice)
      return
    }
    run(() => updateProductPrice(product.id, value), t.saved)
  }

  return (
    <li className="flex flex-col gap-4 rounded-2xl border bg-card p-4 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote Supabase images */}
        <img src={productImage(product) || '/placeholder.svg'} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate font-semibold">{name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {categoryName} · {product.name_ar} / {product.name_en}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor={`price-${product.id}`} className="sr-only">
            {t.price}
          </label>
          <Input
            id={`price-${product.id}`}
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            dir="ltr"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                savePrice()
              }
            }}
            className="h-9 w-28 bg-background"
          />
          <Button size="sm" variant={priceChanged ? 'default' : 'outline'} disabled={busy || !priceChanged} onClick={savePrice} className="h-9 rounded-full">
            {t.savePrice}
          </Button>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={product.is_available}
            disabled={busy}
            onCheckedChange={(checked) => run(() => setProductAvailability(product.id, checked), t.saved)}
            aria-label={`${t.available}: ${name}`}
          />
          {t.available}
        </label>

        <div className="flex gap-1">
          <Button variant="outline" size="sm" className="h-9 gap-1.5 rounded-full" onClick={onEdit}>
            <Pencil className="size-3.5" aria-hidden="true" />
            {t.edit}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            className="h-9 gap-1.5 rounded-full text-destructive hover:text-destructive"
            onClick={() => {
              if (window.confirm(t.confirmDeleteProduct)) run(() => deleteProduct(product.id, product.image_url), t.deleted)
            }}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            {t.delete}
          </Button>
        </div>
      </div>
    </li>
  )
}
