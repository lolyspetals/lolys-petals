'use client'

import { Languages, ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { InstallAppButton } from '@/components/install-app'
import { Button } from '@/components/ui/button'
import { useCart } from '@/lib/cart'
import { useLang } from '@/lib/i18n'

export function LangToggle() {
  const { t, toggleLang } = useLang()
  return (
    <Button variant="ghost" onClick={toggleLang} className="h-10 gap-2 rounded-full px-3" aria-label={t.switchLangLabel}>
      <Languages className="size-4" aria-hidden="true" />
      <span>{t.switchLang}</span>
    </Button>
  )
}

export function BrandMark() {
  const { t } = useLang()
  return (
    <Link href="/" className="flex items-center gap-3 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Image
        src="/images/logo.jpg"
        alt=""
        width={48}
        height={48}
        className="size-12 rounded-full object-cover ring-1 ring-border"
        priority
      />
      <span className="flex flex-col leading-tight">
        <span className="font-serif text-lg font-semibold">{t.storeName}</span>
        <span className="text-xs text-muted-foreground">{t.tagline}</span>
      </span>
    </Link>
  )
}

export function SiteHeader() {
  const { t } = useLang()
  const { count, setOpen } = useCart()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <BrandMark />
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium md:flex">
          <a href="#shop" className="hover:text-primary">
            {t.navShop}
          </a>
          <a href="#how" className="hover:text-primary">
            {t.navHow}
          </a>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <LangToggle />
          <InstallAppButton compact className="hidden sm:inline-flex" />
          <Button
            onClick={() => setOpen(true)}
            className="relative h-10 gap-2 rounded-full px-4"
            aria-label={`${t.cart} (${count})`}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.cart}</span>
            {count > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-primary-foreground px-1.5 text-xs font-bold text-primary">
                {count}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
