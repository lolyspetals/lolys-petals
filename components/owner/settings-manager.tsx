'use client'

import { Loader2, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { controlClass, Field, selectClass } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { buildSlot, formatSlot, sortSlots } from '@/lib/format'
import { useLang } from '@/lib/i18n'
import { updateSettings, useSettings } from '@/lib/store'
import type { StoreSettings } from '@/lib/types'

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
const MINUTES = ['00', '15', '30', '45']

export function SettingsManager() {
  const { t } = useLang()
  const { data, isLoading } = useSettings()
  if (isLoading || !data) return <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" aria-label={t.loading} />
  return <SettingsForm key={JSON.stringify(data)} settings={data} />
}

function SettingsForm({ settings }: { settings: StoreSettings }) {
  const { t, lang } = useLang()
  const [leadAr, setLeadAr] = useState(settings.lead_time_ar)
  const [leadEn, setLeadEn] = useState(settings.lead_time_en)
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp_number)
  const [slots, setSlots] = useState(() => sortSlots(settings.time_slots))
  const [hour, setHour] = useState('06')
  const [minute, setMinute] = useState('00')
  const [period, setPeriod] = useState<'AM' | 'PM'>('PM')
  const [saving, setSaving] = useState(false)

  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      await updateSettings({ lead_time_ar: leadAr, lead_time_en: leadEn, whatsapp_number: whatsapp, time_slots: slots })
      toast.success(t.saved)
    } catch (error) {
      toast.error(`${t.errorPrefix} ${(error as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      <div className="grid gap-4 rounded-2xl border bg-card p-5 md:grid-cols-2">
        <Field id="s-lead-ar" label={t.leadTimeAr}>
          <Textarea id="s-lead-ar" dir="rtl" rows={3} value={leadAr} onChange={(e) => setLeadAr(e.target.value)} className="bg-background" />
        </Field>
        <Field id="s-lead-en" label={t.leadTimeEn}>
          <Textarea id="s-lead-en" dir="ltr" rows={3} value={leadEn} onChange={(e) => setLeadEn(e.target.value)} className="bg-background" />
        </Field>
        <Field id="s-whatsapp" label={t.whatsappNumber} className="md:col-span-2 md:max-w-xs">
          <Input
            id="s-whatsapp"
            type="tel"
            inputMode="numeric"
            dir="ltr"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value.replace(/[^\d]/g, '').slice(0, 15))}
            className={controlClass}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <h2 className="font-serif text-xl font-semibold">{t.timeSlots}</h2>
        {slots.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.noSlots}</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {slots.map((slot) => (
              <li key={slot} className="flex items-center gap-1 rounded-full border bg-background py-1 ps-3 pe-1 text-sm font-medium tabular-nums">
                {formatSlot(slot, lang)}
                <button
                  type="button"
                  onClick={() => setSlots((current) => current.filter((s) => s !== slot))}
                  className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                  aria-label={`${t.removeSlot} ${formatSlot(slot, lang)}`}
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-end gap-2">
          <Field id="s-hour" label={t.hour} className="w-24">
            <select id="s-hour" value={hour} onChange={(e) => setHour(e.target.value)} className={selectClass}>
              {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </Field>
          <Field id="s-minute" label={t.minute} className="w-24">
            <select id="s-minute" value={minute} onChange={(e) => setMinute(e.target.value)} className={selectClass}>
              {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          <Field id="s-period" label={t.period} className="w-24">
            <select id="s-period" value={period} onChange={(e) => setPeriod(e.target.value as 'AM' | 'PM')} className={selectClass}>
              <option value="AM">{lang === 'ar' ? 'ص' : 'AM'}</option>
              <option value="PM">{lang === 'ar' ? 'م' : 'PM'}</option>
            </select>
          </Field>
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-2 rounded-full bg-background px-4"
            onClick={() => setSlots((current) => sortSlots([...current, buildSlot(hour, minute, period)]))}
          >
            <Plus className="size-4" aria-hidden="true" />
            {t.addSlot}
          </Button>
        </div>
      </div>

      <Button type="submit" disabled={saving} className="h-11 self-start rounded-full px-8">
        {saving ? t.saving : t.saveSettings}
      </Button>
    </form>
  )
}
