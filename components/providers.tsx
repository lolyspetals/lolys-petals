'use client'

import { useEffect } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { CartProvider } from '@/lib/cart'
import { LangProvider } from '@/lib/i18n'

function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined)
  }, [])
  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <CartProvider>
        {children}
        <Toaster position="top-center" richColors />
        <ServiceWorkerRegister />
      </CartProvider>
    </LangProvider>
  )
}
