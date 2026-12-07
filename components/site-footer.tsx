'use client'

import { MessageCircle } from 'lucide-react'
import Image from 'next/image'
import { InstallAppButton } from '@/components/install-app'
import { buttonVariants } from '@/components/ui/button'
import { DEFAULT_WHATSAPP } from '@/lib/defaults'
import { useLang } from '@/lib/i18n'
import { useSettings } from '@/lib/store'
import { cn } from '@/lib/utils'

export function SiteFooter() {
  const { t } = useLang()
  const { data: settings } = useSettings()
  const number = settings?.whatsapp_number || DEFAULT_WHATSAPP

  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-12 text-center">
        <Image
          src="/images/logo.jpg"
          alt={`${t.storeName} — ${t.tagline}`}
          width={200}
          height={160}
          className="h-40 w-auto rounded-2xl"
        />
        <p className="max-w-md leading-relaxed text-muted-foreground">{t.footerText}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={`https://wa.me/${number}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants(), 'h-10 gap-2 rounded-full px-5')}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {t.orderOnWhatsapp}
          </a>
          <InstallAppButton />
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Loly&apos;s Petals. {t.rights}
        </p>
      </div>
    </footer>
  )
}
