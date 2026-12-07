'use client'

import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MAX_QUANTITY } from '@/lib/cart'
import { useLang } from '@/lib/i18n'

export function QuantityStepper({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const { t } = useLang()
  return (
    <div className="inline-flex items-center gap-1 rounded-full border bg-card p-1">
      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-full"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={t.decrease}
      >
        <Minus className="size-4" aria-hidden="true" />
      </Button>
      <span className="min-w-8 text-center font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-full"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label={t.increase}
      >
        <Plus className="size-4" aria-hidden="true" />
      </Button>
    </div>
  )
}
