import type { Dictionary, Lang } from './dictionaries'
import { formatDate, formatPrice, formatSlot } from './format'
import type { CartItem, Customization, FulfillmentMethod } from './types'

export type OrderDetails = {
  customerName: string
  phone: string
  eventDate: string
  fulfillment: FulfillmentMethod
  fulfillDate: string
  timeSlot: string
  address: string
  note: string
}

const CUSTOMIZATION_ORDER: (keyof Customization)[] = [
  'names',
  'occasionDate',
  'threadColor',
  'colors',
  'outfitColor',
  'designNotes',
  'giftMessage',
]

export function customizationLines(customization: Customization, t: Dictionary, lang: Lang): [string, string][] {
  return CUSTOMIZATION_ORDER.flatMap((key) => {
    const value = customization[key]?.trim()
    if (!value) return []
    return [[t[key], key === 'occasionDate' ? formatDate(value, lang) : value] as [string, string]]
  })
}

export function buildOrderMessage(
  items: CartItem[],
  details: OrderDetails,
  total: number,
  t: Dictionary,
  lang: Lang,
): string {
  const divider = '------------------------------'
  const lines: string[] = [
    `*Loly's Petals — ${t.msgTitle}*`,
    divider,
    `${t.msgCustomer}: ${details.customerName.trim()}`,
    `${t.msgPhone}: ${details.phone.trim()}`,
    `${t.eventDate}: ${formatDate(details.eventDate, lang)}`,
    `${t.fulfillment}: ${details.fulfillment === 'delivery' ? t.delivery : t.pickup}`,
    `${t.fulfillDate}: ${formatDate(details.fulfillDate, lang)}`,
    `${t.msgTime}: ${formatSlot(details.timeSlot, lang)}`,
  ]
  if (details.fulfillment === 'delivery') lines.push(`${t.msgAddress}: ${details.address.trim()}`)

  lines.push(divider, `*${t.msgItems}:*`)
  items.forEach((item, index) => {
    const name = lang === 'ar' ? item.nameAr || item.nameEn : item.nameEn || item.nameAr
    const category = lang === 'ar' ? item.categoryAr || item.categoryEn : item.categoryEn || item.categoryAr
    lines.push(`${index + 1}) ${name}`)
    lines.push(`   ${t.msgCategory}: ${category}`)
    lines.push(
      `   ${t.quantity}: ${item.quantity} × ${formatPrice(item.unitPrice, lang)} = ${formatPrice(item.quantity * item.unitPrice, lang)}`,
    )
    customizationLines(item.customization, t, lang).forEach(([label, value]) => {
      lines.push(`   ${label}: ${value}`)
    })
  })

  if (details.note.trim()) lines.push(divider, `${t.msgNote}: ${details.note.trim()}`)
  lines.push(divider, `*${t.total}: ${formatPrice(total, lang)}*`)
  return lines.join('\n')
}

export function whatsappUrl(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}
