'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { dictionaries, type Dictionary, type Lang } from './dictionaries'

type LangContextValue = {
  lang: Lang
  dir: 'rtl' | 'ltr'
  t: Dictionary
  toggleLang: () => void
  pick: (ar: string | null | undefined, en: string | null | undefined) => string
}

const LangContext = createContext<LangContextValue | null>(null)
const STORAGE_KEY = 'lolys-petals-lang'

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('ar')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'ar' || saved === 'en') setLang(saved)
    setReady(true)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    if (ready) window.localStorage.setItem(STORAGE_KEY, lang)
  }, [lang, ready])

  const toggleLang = useCallback(() => setLang((current) => (current === 'ar' ? 'en' : 'ar')), [])

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      t: dictionaries[lang],
      toggleLang,
      pick: (arText, enText) => (lang === 'ar' ? arText || enText || '' : enText || arText || ''),
    }),
    [lang, toggleLang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangContextValue {
  const context = useContext(LangContext)
  if (!context) throw new Error('useLang must be used inside LangProvider')
  return context
}
