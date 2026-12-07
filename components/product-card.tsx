'use client'

import { Button } from '@/components/ui/button'
import { productImage } from '@/lib/defaults'
import { formatPrice } from '@/lib/format'
import { useLang } from '@/lib/i18n'
import type { Product } from '@/lib/types'

export function ProductCard({
  product,
  categoryName,
  onSelect,
}: {
  product: Product
  categoryName: string
  onSelect: (product: Product) => void
}) {
  const { t, lang, pick } = useLang()
  const name = pick(product.name_ar, product.name_en)
  const description = pick(product.description_ar, product.description_en)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote Supabase images */}
        <img
          src={productImage(product) || '/placeholder.svg'}
          alt={name}
          loading="lazy"
          className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {!product.is_available && (
          <span className="absolute inset-x-3 top-3 rounded-full bg-card/95 px-3 py-1 text-center text-xs font-semibold text-foreground">
            {t.unavailable}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium text-muted-foreground">{categoryName}</p>
        <h3 className="font-serif text-lg leading-snug font-semibold text-balance">{name}</h3>
        {description && <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{description}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="font-semibold text-primary">{formatPrice(product.price, lang)}</span>
          <Button
            onClick={() => onSelect(product)}
            disabled={!product.is_available}
            className="h-9 rounded-full px-4"
            aria-label={`${t.customizeAdd}: ${name}`}
          >
            {t.customizeAdd}
          </Button>
        </div>
      </div>
    </article>
  )
}
