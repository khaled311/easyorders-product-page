import { CartDrawerHost } from '@/features/cart/components/CartDrawerHost'
import { ProductPage } from '@/features/product/components/page/ProductPage'
import { getProductSlug } from '@/app/routing'
import { AnnouncementBar } from '@/layout/AnnouncementBar'
import { Footer } from '@/layout/Footer'
import { Header } from '@/layout/Header'
import { Toaster } from '@/shared/ui/Toaster'

export default function App({
  slug = getProductSlug(window.location.pathname),
}: {
  slug?: string
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-70 focus:rounded-md focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main">
        <ProductPage slug={slug} />
      </main>
      <Footer />
      <CartDrawerHost />
      <Toaster />
    </>
  )
}
