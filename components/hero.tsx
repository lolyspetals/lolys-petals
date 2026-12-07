'use client'

import Image from 'next/image'
import { buttonVariants } from '@/components/ui/button'
import { useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function Hero() {
  const { t } = useLang()
  return (
    <section className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-10 px-4 pt-8 pb-16 md:flex-row md:gap-14 md:pt-14 md:pb-24">
      <div className="flex flex-1 flex-col items-start gap-6">
        <p className="rounded-full border border-accent/50 bg-card px-4 py-1.5 text-sm font-medium text-foreground">
          {t.heroEyebrow}
        </p>
        <h1 className="font-serif text-4xl leading-tight font-semibold text-balance md:text-6xl md:leading-tight">
          {t.heroTitle}
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">{t.heroText}</p>
        <div className="flex flex-wrap items-center gap-3">
          <a href="#shop" className={cn(buttonVariants(), 'h-12 rounded-full px-7 text-base')}>
            {t.heroCta}
          </a>
          <a
            href="#how"
            className={cn(buttonVariants({ variant: 'outline' }), 'h-12 rounded-full bg-card px-7 text-base')}
          >
            {t.heroSecondary}
          </a>
        </div>
      </div>
      <div className="relative w-full max-w-sm flex-1 md:max-w-md">
        <div className="overflow-hidden rounded-t-full rounded-b-3xl border-8 border-card shadow-xl ring-1 ring-border">
          <Image
            src="/images/hero.jpg"
            alt="Blush and ivory wedding bouquet beside an engagement tray"
            width={800}
            height={1000}
            className="aspect-[4/5] w-full object-cover"
            priority
          />
        </div>
      </div>
    </section>
  )
}
