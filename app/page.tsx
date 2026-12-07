import { CartSheet } from '@/components/cart-sheet'
import { Catalog } from '@/components/catalog'
import { Hero } from '@/components/hero'
import { HowToOrder } from '@/components/how-to-order'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Catalog />
        <HowToOrder />
      </main>
      <SiteFooter />
      <CartSheet />
    </>
  )
}
