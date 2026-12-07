'use client'

import { useLang } from '@/lib/i18n'

export function HowToOrder() {
  const { t } = useLang()
  return (
    <section id="how" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-10 px-4 py-16 md:py-20">
      <h2 className="text-center font-serif text-3xl font-semibold text-balance md:text-4xl">{t.howTitle}</h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {t.howSteps.map((step, index) => (
          <li key={step.title} className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
            <span className="grid size-10 place-items-center rounded-full bg-secondary font-serif text-lg font-semibold text-primary">
              {index + 1}
            </span>
            <h3 className="font-serif text-xl font-semibold">{step.title}</h3>
            <p className="leading-relaxed text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
