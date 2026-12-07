import type { Category, Product, StoreSettings } from './types'

export const CATEGORY_IDS = {
  bouquets: '11111111-1111-4111-8111-000000000001',
  trays: '11111111-1111-4111-8111-000000000002',
  handkerchiefs: '11111111-1111-4111-8111-000000000003',
  thumbprints: '11111111-1111-4111-8111-000000000004',
  boutonnieres: '11111111-1111-4111-8111-000000000005',
  gifts: '11111111-1111-4111-8111-000000000006',
} as const

export const DEFAULT_CATEGORIES: Category[] = [
  { id: CATEGORY_IDS.bouquets, name_ar: 'بوكيهات', name_en: 'Bouquets', customization_type: 'colors', sort_order: 1 },
  { id: CATEGORY_IDS.trays, name_ar: 'صواني شبكة', name_en: 'Engagement Trays', customization_type: 'colors', sort_order: 2 },
  { id: CATEGORY_IDS.handkerchiefs, name_ar: 'مناديل كتب الكتاب', name_en: 'Katb El-Kitab Handkerchiefs', customization_type: 'names_date', sort_order: 3 },
  { id: CATEGORY_IDS.thumbprints, name_ar: 'بصمات كتب الكتاب', name_en: 'Thumbprint Keepsakes', customization_type: 'names_date', sort_order: 4 },
  { id: CATEGORY_IDS.boutonnieres, name_ar: 'دبوس بدله', name_en: 'Boutonnieres / Suit Pins', customization_type: 'colors', sort_order: 5 },
  { id: CATEGORY_IDS.gifts, name_ar: 'هدايا', name_en: 'Gifts', customization_type: 'gift', sort_order: 6 },
]

export const SAMPLE_PRODUCTS: Omit<Product, 'created_at'>[] = [
  { id: '22222222-2222-4222-8222-000000000001', category_id: CATEGORY_IDS.bouquets, name_ar: 'بوكيه ورد بلش', name_en: 'Blush Rose Bouquet', description_ar: 'بوكيه من الورد البلش مع أوراق الأوكالبتوس.', description_en: 'Blush roses with eucalyptus greenery.', price: 850, image_url: null, is_available: true, sort_order: 1 },
  { id: '22222222-2222-4222-8222-000000000002', category_id: CATEGORY_IDS.trays, name_ar: 'صينية شبكة ذهبية', name_en: 'Golden Engagement Tray', description_ar: 'صينية شبكة مزينة بالورد واللمسات الذهبية.', description_en: 'Engagement tray with roses and gold accents.', price: 1200, image_url: null, is_available: true, sort_order: 1 },
  { id: '22222222-2222-4222-8222-000000000003', category_id: CATEGORY_IDS.handkerchiefs, name_ar: 'منديل كتب كتاب مطرز', name_en: 'Embroidered Handkerchief', description_ar: 'منديل ساتان مطرز بأسماء العروسين.', description_en: 'Satin handkerchief embroidered with names.', price: 450, image_url: null, is_available: true, sort_order: 1 },
  { id: '22222222-2222-4222-8222-000000000004', category_id: CATEGORY_IDS.thumbprints, name_ar: 'لوحة بصمات', name_en: 'Thumbprint Keepsake Frame', description_ar: 'لوحة تذكارية لبصمات المعازيم.', description_en: 'Keepsake frame for guest thumbprints.', price: 650, image_url: null, is_available: true, sort_order: 1 },
  { id: '22222222-2222-4222-8222-000000000005', category_id: CATEGORY_IDS.boutonnieres, name_ar: 'دبوس بدلة ورد', name_en: 'Rose Boutonniere', description_ar: 'دبوس بدلة من الورد الطبيعي.', description_en: 'Fresh rose boutonniere for the groom.', price: 200, image_url: null, is_available: true, sort_order: 1 },
  { id: '22222222-2222-4222-8222-000000000006', category_id: CATEGORY_IDS.gifts, name_ar: 'بوكس هدية ورد', name_en: 'Floral Gift Box', description_ar: 'بوكس هدية بالورد وكارت إهداء.', description_en: 'Floral gift box with a message card.', price: 750, image_url: null, is_available: true, sort_order: 1 },
]

export const DEFAULT_TIME_SLOTS = [
  '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
  '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM', '09:00 PM',
]

export const DEFAULT_WHATSAPP = '201152690576'

export const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  lead_time_ar: 'يرجى الحجز قبل المناسبة بـ 3 أيام على الأقل.',
  lead_time_en: 'Please book at least 3 days before your event.',
  time_slots: DEFAULT_TIME_SLOTS,
  whatsapp_number: DEFAULT_WHATSAPP,
}

const CATEGORY_IMAGES: Record<string, string> = {
  [CATEGORY_IDS.bouquets]: '/images/cat-bouquets.jpg',
  [CATEGORY_IDS.trays]: '/images/cat-trays.jpg',
  [CATEGORY_IDS.handkerchiefs]: '/images/cat-handkerchiefs.jpg',
  [CATEGORY_IDS.thumbprints]: '/images/cat-thumbprints.jpg',
  [CATEGORY_IDS.boutonnieres]: '/images/cat-boutonnieres.jpg',
  [CATEGORY_IDS.gifts]: '/images/cat-gifts.jpg',
}

export function productImage(product: Pick<Product, 'image_url' | 'category_id'>): string {
  return product.image_url || CATEGORY_IMAGES[product.category_id] || '/images/cat-gifts.jpg'
}
