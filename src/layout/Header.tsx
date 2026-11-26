import { CartButton } from '@/features/cart/components/CartButton'
import { useWishlistStore } from '@/features/wishlist/store/wishlistStore'
import { cn } from '@/shared/lib/cn'
import { notInDemo } from '@/shared/lib/notInDemo'
import { iconButtonClass } from '@/shared/ui/iconButton'
import { ArrowIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from '@/shared/ui/icons'
import { Rule } from '@/shared/ui/Rule'
import { Logo } from './Logo'

const iconButton = iconButtonClass

const textButton =
  'hidden items-center gap-1 text-base leading-[1.6] font-medium whitespace-nowrap text-ink hover:opacity-70 lg:flex'

export function Header() {
  const wishlistCount = useWishlistStore((state) => state.ids.length)

  return (
    <>
      {/* Figma: mobile 24px below the bar, 27px tall; desktop 31px below, 32px tall. */}
      <header className="page-container mt-6 flex h-6.75 items-center justify-between lg:mt-7.75 lg:h-8">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-5 lg:mr-0.75 lg:gap-8">
          <button
            type="button"
            className={iconButton}
            aria-label="Search"
            onClick={() => notInDemo('Search')}
          >
            <SearchIcon />
          </button>
          {/* Fixed Figma widths keep every icon on its exact x regardless of font metrics. */}
          <button
            type="button"
            className={cn(textButton, 'lg:w-25.75')}
            onClick={() => notInDemo('Browsing categories')}
          >
            Categories <ArrowIcon direction="down" />
          </button>
          <button
            type="button"
            className={cn(textButton, 'lg:w-17.75')}
            onClick={() => notInDemo('Signing in')}
          >
            <UserIcon /> Sign in
          </button>
          <button
            type="button"
            className={cn(iconButton, 'hidden lg:flex')}
            aria-label={`Wishlist, ${wishlistCount} item${wishlistCount === 1 ? '' : 's'}`}
            onClick={() => notInDemo('A wishlist page')}
          >
            <HeartIcon />
            {/* Same badge as the cart, so a saved product shows up in the header. */}
            {wishlistCount > 0 && (
              <span
                key={wishlistCount}
                aria-hidden
                data-testid="wishlist-count"
                className="absolute -top-1 left-2.5 flex h-3.25 min-w-3.25 animate-fade-in items-center justify-center rounded-full bg-ink px-0.75 text-[8px] leading-none font-medium text-white"
              >
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </button>
          <CartButton />
          <button
            type="button"
            className={cn(iconButton, 'lg:hidden')}
            aria-label="Open menu"
            onClick={() => notInDemo('The site menu')}
          >
            <MenuIcon />
          </button>
        </nav>
      </header>
      <div className="page-container mt-6 lg:mt-7.75">
        <Rule />
      </div>
    </>
  )
}
