'use client'

import useSWR, { mutate } from 'swr'
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, SAMPLE_PRODUCTS } from './defaults'
import { compressImage } from './image'
import { isSupabaseConfigured, PRODUCT_IMAGES_BUCKET, requireSupabase } from './supabase'
import type { Category, CustomizationType, Product, StoreSettings } from './types'

const KEYS = { categories: 'categories', products: 'products', settings: 'store_settings' } as const

function fail(error: { message: string } | null): void {
  if (error) throw new Error(error.message)
}

let seedPromise: Promise<void> | null = null

/** Seeds defaults only when the categories table is completely empty. Never overwrites rows. */
function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const sb = requireSupabase()
      const { count, error } = await sb.from('categories').select('id', { count: 'exact', head: true })
      fail(error)
      if (count === 0) {
        fail((await sb.from('categories').upsert(DEFAULT_CATEGORIES, { onConflict: 'id', ignoreDuplicates: true })).error)
        fail((await sb.from('products').upsert(SAMPLE_PRODUCTS, { onConflict: 'id', ignoreDuplicates: true })).error)
      }
      fail((await sb.from('store_settings').upsert({ id: 1 }, { onConflict: 'id', ignoreDuplicates: true })).error)
    })().catch((error) => {
      seedPromise = null
      throw error
    })
  }
  return seedPromise
}

async function fetchCategories(): Promise<Category[]> {
  await ensureSeeded()
  const { data, error } = await requireSupabase()
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  fail(error)
  return (data ?? []) as Category[]
}

async function fetchProducts(): Promise<Product[]> {
  await ensureSeeded()
  const { data, error } = await requireSupabase()
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  fail(error)
  return ((data ?? []) as Product[]).map((product) => ({ ...product, price: Number(product.price) }))
}

async function fetchSettings(): Promise<StoreSettings> {
  await ensureSeeded()
  const { data, error } = await requireSupabase().from('store_settings').select('*').eq('id', 1).maybeSingle()
  fail(error)
  return { ...DEFAULT_SETTINGS, ...(data ?? {}) } as StoreSettings
}

export function useCategories() {
  return useSWR(isSupabaseConfigured ? KEYS.categories : null, fetchCategories)
}

export function useProducts() {
  return useSWR(isSupabaseConfigured ? KEYS.products : null, fetchProducts)
}

export function useSettings() {
  return useSWR(isSupabaseConfigured ? KEYS.settings : null, fetchSettings, {
    fallbackData: isSupabaseConfigured ? undefined : DEFAULT_SETTINGS,
  })
}

// ---------- Categories ----------

export type CategoryInput = { name_ar: string; name_en: string; customization_type: CustomizationType }

function cleanCategory(input: CategoryInput): CategoryInput {
  const name_ar = input.name_ar.trim()
  const name_en = input.name_en.trim()
  if (!name_ar || !name_en) throw new Error('Both Arabic and English names are required')
  if (name_ar.length > 120 || name_en.length > 120) throw new Error('Name is too long')
  if (!['names_date', 'colors', 'gift'].includes(input.customization_type)) throw new Error('Invalid customization type')
  return { name_ar, name_en, customization_type: input.customization_type }
}

export async function createCategory(input: CategoryInput, sortOrder: number) {
  const { error } = await requireSupabase().from('categories').insert({ ...cleanCategory(input), sort_order: sortOrder })
  fail(error)
  await mutate(KEYS.categories)
}

export async function updateCategory(id: string, input: CategoryInput) {
  const { error } = await requireSupabase().from('categories').update(cleanCategory(input)).eq('id', id)
  fail(error)
  await mutate(KEYS.categories)
}

export async function deleteCategory(id: string, productImages: (string | null)[]) {
  const { error } = await requireSupabase().from('categories').delete().eq('id', id)
  fail(error)
  await removeStoredImages(productImages)
  await Promise.all([mutate(KEYS.categories), mutate(KEYS.products)])
}

// ---------- Products ----------

export type ProductInput = {
  category_id: string
  name_ar: string
  name_en: string
  description_ar: string
  description_en: string
  price: number
  image_url: string | null
  is_available: boolean
}

function cleanPrice(price: number): number {
  if (!Number.isFinite(price) || price < 0 || price > 10_000_000) throw new Error('Invalid price')
  return Math.round(price * 100) / 100
}

function cleanImageUrl(url: string | null): string | null {
  const value = url?.trim()
  if (!value) return null
  if (!/^https:\/\//i.test(value)) throw new Error('Image URL must start with https://')
  return value
}

function cleanProduct(input: ProductInput): ProductInput {
  const name_ar = input.name_ar.trim()
  const name_en = input.name_en.trim()
  if (!input.category_id) throw new Error('Category is required')
  if (!name_ar || !name_en) throw new Error('Both Arabic and English names are required')
  return {
    category_id: input.category_id,
    name_ar: name_ar.slice(0, 160),
    name_en: name_en.slice(0, 160),
    description_ar: input.description_ar.trim().slice(0, 2000),
    description_en: input.description_en.trim().slice(0, 2000),
    price: cleanPrice(input.price),
    image_url: cleanImageUrl(input.image_url),
    is_available: Boolean(input.is_available),
  }
}

export async function createProduct(input: ProductInput, sortOrder: number) {
  const { error } = await requireSupabase().from('products').insert({ ...cleanProduct(input), sort_order: sortOrder })
  fail(error)
  await mutate(KEYS.products)
}

export async function updateProduct(id: string, input: ProductInput, previousImage: string | null) {
  const clean = cleanProduct(input)
  const { error } = await requireSupabase().from('products').update(clean).eq('id', id)
  fail(error)
  if (previousImage && previousImage !== clean.image_url) await removeStoredImages([previousImage])
  await mutate(KEYS.products)
}

export async function updateProductPrice(id: string, price: number) {
  const { error } = await requireSupabase().from('products').update({ price: cleanPrice(price) }).eq('id', id)
  fail(error)
  await mutate(KEYS.products)
}

export async function setProductAvailability(id: string, isAvailable: boolean) {
  const { error } = await requireSupabase().from('products').update({ is_available: isAvailable }).eq('id', id)
  fail(error)
  await mutate(KEYS.products)
}

export async function deleteProduct(id: string, imageUrl: string | null) {
  const { error } = await requireSupabase().from('products').delete().eq('id', id)
  fail(error)
  await removeStoredImages([imageUrl])
  await mutate(KEYS.products)
}

// ---------- Images ----------

export async function uploadProductImage(file: File): Promise<string> {
  const blob = await compressImage(file)
  const path = `products/${crypto.randomUUID()}.jpg`
  const sb = requireSupabase()
  const { error } = await sb.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false })
  fail(error)
  return sb.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl
}

function storagePathFromUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`
  const index = url.indexOf(marker)
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length))
}

async function removeStoredImages(urls: (string | null)[]) {
  const paths = urls.map((url) => (url ? storagePathFromUrl(url) : null)).filter((p): p is string => Boolean(p))
  if (paths.length === 0) return
  // Best effort: a leftover file never breaks the store.
  await requireSupabase().storage.from(PRODUCT_IMAGES_BUCKET).remove(paths).catch(() => undefined)
}

// ---------- Settings ----------

export async function updateSettings(input: Omit<StoreSettings, 'id'>) {
  const whatsapp = input.whatsapp_number.replace(/\D/g, '')
  if (whatsapp.length < 8 || whatsapp.length > 15) throw new Error('Invalid WhatsApp number')
  const { error } = await requireSupabase()
    .from('store_settings')
    .upsert({
      id: 1,
      lead_time_ar: input.lead_time_ar.trim().slice(0, 1000),
      lead_time_en: input.lead_time_en.trim().slice(0, 1000),
      time_slots: input.time_slots,
      whatsapp_number: whatsapp,
    })
  fail(error)
  await mutate(KEYS.settings)
}
