'use client'

import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { controlClass, Field, selectClass } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Dictionary } from '@/lib/dictionaries'
import { useLang } from '@/lib/i18n'
import { type CategoryInput, createCategory, deleteCategory, updateCategory, useCategories, useProducts } from '@/lib/store'
import type { Category, CustomizationType } from '@/lib/types'

const EMPTY: CategoryInput = { name_ar: '', name_en: '', customization_type: 'colors' }

export function typeLabel(type: CustomizationType, t: Dictionary) {
  return type === 'names_date' ? t.typeNamesDate : type === 'colors' ? t.typeColors : t.typeGift
}

function CategoryFields({ value, onChange, idPrefix }: { value: CategoryInput; onChange: (v: CategoryInput) => void; idPrefix: string }) {
  const { t } = useLang()
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Field id={`${idPrefix}-ar`} label={t.nameAr}>
        <Input id={`${idPrefix}-ar`} dir="rtl" value={value.name_ar} onChange={(e) => onChange({ ...value, name_ar: e.target.value })} className={controlClass} required />
      </Field>
      <Field id={`${idPrefix}-en`} label={t.nameEn}>
        <Input id={`${idPrefix}-en`} dir="ltr" value={value.name_en} onChange={(e) => onChange({ ...value, name_en: e.target.value })} className={controlClass} required />
      </Field>
      <Field id={`${idPrefix}-type`} label={t.customizationType}>
        <select
          id={`${idPrefix}-type`}
          value={value.customization_type}
          onChange={(e) => onChange({ ...value, customization_type: e.target.value as CustomizationType })}
          className={selectClass}
        >
          {(['names_date', 'colors', 'gift'] as CustomizationType[]).map((type) => (
            <option key={type} value={type}>
              {typeLabel(type, t)}
            </option>
          ))}
        </select>
      </Field>
    </div>
  )
}

export function CategoriesManager() {
  const { t } = useLang()
  const { data: categories = [], isLoading } = useCategories()
  const { data: products = [] } = useProducts()
  const [draft, setDraft] = useState<CategoryInput>(EMPTY)
  const [busy, setBusy] = useState(false)

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    try {
      const nextOrder = categories.reduce((max, c) => Math.max(max, c.sort_order), 0) + 1
      await createCategory(draft, nextOrder)
      setDraft(EMPTY)
      toast.success(t.saved)
    } catch (error) {
      toast.error(`${t.errorPrefix} ${(error as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleAdd} className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <h2 className="font-serif text-xl font-semibold">{t.newCategory}</h2>
        <CategoryFields value={draft} onChange={setDraft} idPrefix="new-cat" />
        <Button type="submit" disabled={busy} className="h-10 gap-2 self-start rounded-full px-5">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          {t.addCategory}
        </Button>
      </form>

      {isLoading ? (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" aria-label={t.loading} />
      ) : (
        <ul className="flex flex-col gap-3">
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              productImages={products.filter((p) => p.category_id === category.id).map((p) => p.image_url)}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function CategoryRow({ category, productImages }: { category: Category; productImages: (string | null)[] }) {
  const { t, pick } = useLang()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState<CategoryInput>(category)
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>, message: string) {
    setBusy(true)
    try {
      await action()
      toast.success(message)
      return true
    } catch (error) {
      toast.error(`${t.errorPrefix} ${(error as Error).message}`)
      return false
    } finally {
      setBusy(false)
    }
  }

  if (editing) {
    return (
      <li className="flex flex-col gap-4 rounded-2xl border border-primary/40 bg-card p-5">
        <CategoryFields value={value} onChange={setValue} idPrefix={`cat-${category.id}`} />
        <div className="flex gap-2">
          <Button
            disabled={busy}
            className="rounded-full px-5"
            onClick={async () => {
              if (await run(() => updateCategory(category.id, value), t.saved)) setEditing(false)
            }}
          >
            {busy ? t.saving : t.save}
          </Button>
          <Button variant="ghost" className="rounded-full" onClick={() => { setValue(category); setEditing(false) }}>
            {t.cancel}
          </Button>
        </div>
      </li>
    )
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
      <div className="flex flex-col gap-1">
        <p className="font-semibold">{pick(category.name_ar, category.name_en)}</p>
        <p className="text-xs text-muted-foreground">
          {category.name_ar} · {category.name_en} · {typeLabel(category.customization_type, t)} · {productImages.length} {t.productsCount}
        </p>
      </div>
      <div className="flex gap-1">
        <Button variant="outline" size="sm" className="gap-1.5 rounded-full" onClick={() => setEditing(true)}>
          <Pencil className="size-3.5" aria-hidden="true" />
          {t.edit}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          className="gap-1.5 rounded-full text-destructive hover:text-destructive"
          onClick={() => {
            if (window.confirm(t.confirmDeleteCategory)) run(() => deleteCategory(category.id, productImages), t.deleted)
          }}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          {t.delete}
        </Button>
      </div>
    </li>
  )
}
