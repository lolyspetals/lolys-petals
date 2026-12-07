'use client'

import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, LogOut } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { controlClass, Field } from '@/components/form-field'
import { CategoriesManager } from '@/components/owner/categories-manager'
import { ProductsManager } from '@/components/owner/products-manager'
import { SettingsManager } from '@/components/owner/settings-manager'
import { BrandMark, LangToggle } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLang } from '@/lib/i18n'
import { isSupabaseConfigured } from '@/lib/supabase'
import { cn } from '@/lib/utils'

const OWNER_PASSWORD = 'zozy162007'
type Tab = 'categories' | 'products' | 'settings'

export function OwnerApp() {
  const [unlocked, setUnlocked] = useState(false)
  return unlocked ? <OwnerDashboard onLock={() => setUnlocked(false)} /> : <OwnerGate onUnlock={() => setUnlocked(true)} />
}

function OwnerGate({ onUnlock }: { onUnlock: () => void }) {
  const { t, dir } = useLang()
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (password === OWNER_PASSWORD) {
      setPassword('')
      onUnlock()
    } else {
      setError(t.wrongPassword)
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-10">
      <div className="flex w-full max-w-sm items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <BackIcon className="size-4" aria-hidden="true" />
          {t.backToStore}
        </Link>
        <LangToggle />
      </div>
      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-5 rounded-3xl border bg-card p-8 shadow-sm">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <LockKeyhole className="size-6" aria-hidden="true" />
          </span>
          <h1 className="font-serif text-2xl font-semibold">{t.enterPassword}</h1>
          <p className="text-sm text-muted-foreground">{t.ownerTitle}</p>
        </div>
        <Field id="owner-password" label={t.passwordLabel} error={error}>
          <div className="relative">
            <Input
              id="owner-password"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              className={cn(controlClass, 'pe-11')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'owner-password-error' : undefined}
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="absolute inset-y-0 end-0 grid w-10 place-items-center text-muted-foreground hover:text-foreground"
              aria-label={visible ? t.hidePassword : t.showPassword}
            >
              {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>
        <Button type="submit" className="h-11 rounded-full">
          {t.unlock}
        </Button>
      </form>
    </main>
  )
}

function OwnerDashboard({ onLock }: { onLock: () => void }) {
  const { t } = useLang()
  const [tab, setTab] = useState<Tab>('products')
  const tabs: { id: Tab; label: string }[] = [
    { id: 'products', label: t.tabProducts },
    { id: 'categories', label: t.tabCategories },
    { id: 'settings', label: t.tabSettings },
  ]

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <BrandMark />
          <div className="flex items-center gap-2">
            <LangToggle />
            <Button variant="outline" onClick={onLock} className="h-10 gap-2 rounded-full bg-card px-4">
              <LogOut className="size-4" aria-hidden="true" />
              {t.lock}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-serif text-3xl font-semibold">{t.ownerTitle}</h1>
          <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {t.backToStore}
          </Link>
        </div>

        {!isSupabaseConfigured ? (
          <p className="rounded-2xl border border-destructive/30 bg-card p-6 leading-relaxed" role="alert">
            {t.ownerNotConfigured}
          </p>
        ) : (
          <>
            <div className="flex gap-1 overflow-x-auto rounded-full border bg-card p-1" role="tablist" aria-label={t.ownerTitle}>
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={tab === item.id}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    'h-10 flex-1 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    tab === item.id ? 'bg-foreground text-background' : 'hover:bg-muted',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <section role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
              {tab === 'categories' && <CategoriesManager />}
              {tab === 'products' && <ProductsManager />}
              {tab === 'settings' && <SettingsManager />}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
