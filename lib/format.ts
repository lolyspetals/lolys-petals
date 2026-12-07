import type { Lang } from './dictionaries'

const SLOT_PATTERN = /^(0[1-9]|1[0-2]):([0-5][0-9]) (AM|PM)$/

export function isValidSlot(slot: string): boolean {
  return SLOT_PATTERN.test(slot)
}

export function buildSlot(hour: string, minute: string, period: 'AM' | 'PM'): string {
  return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')} ${period}`
}

export function slotToMinutes(slot: string): number {
  const match = SLOT_PATTERN.exec(slot)
  if (!match) return Number.MAX_SAFE_INTEGER
  const hour12 = Number(match[1]) % 12
  const hour24 = match[3] === 'PM' ? hour12 + 12 : hour12
  return hour24 * 60 + Number(match[2])
}

export function sortSlots(slots: string[]): string[] {
  return [...new Set(slots.filter(isValidSlot))].sort((a, b) => slotToMinutes(a) - slotToMinutes(b))
}

/** Always 12-hour: "06:30 PM" or "06:30 م". */
export function formatSlot(slot: string, lang: Lang): string {
  if (lang === 'en') return slot
  return slot.replace('AM', 'ص').replace('PM', 'م')
}

function parseIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function formatDate(iso: string, lang: Lang): string {
  const date = parseIsoDate(iso)
  if (!date) return iso
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function todayIso(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function formatPrice(amount: number, lang: Lang): string {
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
    maximumFractionDigits: 2,
  }).format(amount)
  return lang === 'ar' ? `${number} ج.م` : `EGP ${number}`
}
