export type CustomizationType = 'names_date' | 'colors' | 'gift'

export type Category = {
  id: string
  name_ar: string
  name_en: string
  customization_type: CustomizationType
  sort_order: number
  created_at?: string
}

export type Product = {
  id: string
  category_id: string
  name_ar: string
  name_en: string
  description_ar: string
  description_en: string
  price: number
  image_url: string | null
  is_available: boolean
  sort_order: number
  created_at?: string
}

export type StoreSettings = {
  id: number
  lead_time_ar: string
  lead_time_en: string
  time_slots: string[]
  whatsapp_number: string
}

export type Customization = {
  names?: string
  occasionDate?: string
  threadColor?: string
  colors?: string
  outfitColor?: string
  designNotes?: string
  giftMessage?: string
}

export type CartItem = {
  lineId: string
  productId: string
  nameAr: string
  nameEn: string
  categoryAr: string
  categoryEn: string
  unitPrice: number
  imageUrl: string
  quantity: number
  customization: Customization
}

export type FulfillmentMethod = 'pickup' | 'delivery'
