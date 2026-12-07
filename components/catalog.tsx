'use client'

import { CalendarClock, Loader2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CustomizeDialog } from '@/components/customize-dialog'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { useLang } from '@/lib/i18n'
import { useCategories, useProducts, useSettings } from '@/lib/store'
import { isSupabaseConfigured } from '@/lib/supabase'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

export function Catalog() {
  const { t, pick } = useLang()
  const categoriesQuery = useCategories()
  const productsQuery = useProducts()
  const { data: settings } = useSettings()
  const [activeId, setActiveId] = useState<string>('all')
  const [selected, setSelected] = useState<Product | null>(null)

  const categories = categoriesQuery.data ?? []
  const products = productsQuery.data ?? []
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const visible = activeId === 'all' ? products : products.filter((p) => p.category_id === activeId)
  const leadTime = settings ? pick(settings.lead_time_ar, settings.lead_time_en) : ''

  const isLoading = categoriesQuery.isLoading || productsQuery.isLoading
  const error = categoriesQuery.error || productsQuery.error

  return (
    <section id="shop" className="scroll-mt-20 bg-card/60 py-16 md:py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
        <div className="flex flex-col gap-3 text-center">
          <h2 className="font-serif text-3xl font-semibold text-balance md:text-4xl">{t.collectionTitle}</h2>
          <p className="mx-auto max-w-xl leading-relaxed text-pretty text-muted-foreground">{t.collectionText}</p>
        </div>

        {leadTime && (
          <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-2xl border border-accent/40 bg-background px-5 py-4">
            <CalendarClock className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">{t.bookingNotice}: </span>
              {leadTime}
            </p>
          </div>
        )}

        {!isSupabaseConfigured ? (
          <p className="rounded-2xl bg-muted p-8 text-center text-muted-foreground">{t.notConfigured}</p>
        ) : isLoading ? (
          <p className="flex items-center justify-center gap-2 p-8 text-muted-foreground" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            {t.loading}
          </p>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-muted p-8 text-center" role="alert">
            <p className="text-muted-foreground">{t.loadError}</p>
            <Button
              variant="outline"
              onClick={() => {
                categoriesQuery.mutate()
                productsQuery.mutate()
              }}
            >
              {t.retry}
            </Button>
          </div>
        ) : (
          <>
            <div className="-mx-4 overflow-x-auto px-4 pb-1">
              <div className="flex w-max gap-2 md:mx-auto md:w-auto md:flex-wrap md:justify-center" role="group" aria-label={t.collectionTitle}>
                {[{ id: 'all', label: t.all }, ...categories.map((c) => ({ id: c.id, label: pick(c.name_ar, c.name_en) }))].map(
                  (chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setActiveId(chip.id)}
                      aria-pressed={activeId === chip.id}
                      className={cn(
                        'h-10 rounded-full border px-5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                        activeId === chip.id
                          ? 'border-foreground bg-foreground text-background'
                          : 'bg-background text-foreground hover:border-foreground/40',
                      )}
                    >
                      {chip.label}
                    </button>
                  ),
                )}
              </div>
            </div>

            {visible.length === 0 ? (
              <p className="rounded-2xl bg-muted p-8 text-center text-muted-foreground">{t.noProducts}</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {visible.map((product) => {
                  const category = categoryById.get(product.category_id)
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      categoryName={category ? pick(category.name_ar, category.name_en) : ''}
                      onSelect={setSelected}
                    />
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>

      <CustomizeDialog
        product={selected}
        category={selected ? categoryById.get(selected.category_id) : undefined}
        onClose={() => setSelected(null)}
      />
    </section>
  )
}
