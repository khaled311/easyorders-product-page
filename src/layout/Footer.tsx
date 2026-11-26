import flagUsUrl from '@/assets/icons/flag-us.svg'
import { notInDemo } from '@/shared/lib/notInDemo'
import { ArrowIcon, EmailIcon, FacebookIcon, InstagramIcon, TwitterIcon } from '@/shared/ui/icons'
import { Rule } from '@/shared/ui/Rule'
import { Logo } from './Logo'

const columns = [
  { title: 'Shop', links: ['My account', 'Login', 'Wishlist', 'Cart'] },
  {
    title: 'Information',
    links: ['Shipping Policy', 'Returns & Refunds', 'Cookies Policy', 'Frequently asked'],
  },
  { title: 'Company', links: ['About us', 'Privacy Policy', 'Terms & Conditions', 'Contact Us'] },
]

const socials = [
  { label: 'Facebook', Icon: FacebookIcon },
  { label: 'Instagram', Icon: InstagramIcon },
  { label: 'Twitter', Icon: TwitterIcon },
  { label: 'Email', Icon: EmailIcon },
]

/**
 * Figma measurements:
 * - Mobile (375): padding 62/20, columns wrap 2-up (134px, gaps 58 × 25) with 18px titles,
 *   dashed line, copyright, then language/currency right-aligned on their own row.
 * - Desktop (1512): padding 72/52, logo block left, three 134px columns 120px apart on the
 *   right, 72px to a dashed rule with copyright left and selectors right.
 */
export function Footer() {
  return (
    <footer className="mt-14 bg-surface px-5 pt-15.5 pb-5.5 lg:mt-20 lg:px-13 lg:pt-18 lg:pb-8">
      <div className="mx-auto flex max-w-page flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-0">
        {/* Figma sizes this block at 160px; the social row overhangs it by 4px. */}
        <div className="flex flex-col items-start lg:h-40">
          <Logo size="lg" />
          <form
            className="mt-10 w-74.5"
            onSubmit={(event) => {
              event.preventDefault()
              notInDemo('The newsletter')
            }}
            aria-label="Newsletter"
          >
            <div className="flex items-center justify-between">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="Get latest offers to your inbox"
                className="min-w-0 flex-1 bg-transparent text-base leading-[1.6] tracking-[0.01em] text-ink outline-none placeholder:text-footer-muted focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="ml-8 flex shrink-0 items-center rounded-md bg-ink px-4 py-2 text-white lg:rounded-lg"
              >
                <ArrowIcon direction="right" />
              </button>
            </div>
            {/* Figma: solid 0.5px #141414 underline. */}
            <Rule dash={null} color="var(--color-ink)" />
          </form>
          <ul className="mt-6 flex gap-4 lg:mt-5">
            {socials.map(({ label, Icon }) => (
              <li key={label}>
                <a
                  href="#social"
                  onClick={(event) => {
                    event.preventDefault()
                    notInDemo(`The store’s ${label} page`)
                  }}
                  aria-label={label}
                  className="block rounded-full text-[#121212] transition-opacity hover:opacity-70"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-x-14.5 gap-y-6.25 lg:-mr-1.5 lg:flex-nowrap lg:gap-x-30">
          {columns.map((column) => (
            <nav
              key={column.title}
              aria-label={column.title}
              className="flex w-33.5 flex-col gap-4"
            >
              <p className="h-5.5 text-lg leading-6 font-medium text-[#121212] lg:text-sm lg:font-semibold">
                {column.title}
              </p>
              <ul className="flex flex-col gap-3 text-sm leading-5.5">
                {column.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#footer"
                      onClick={(event) => {
                        event.preventDefault()
                        notInDemo(`The “${link}” page`)
                      }}
                      className="whitespace-nowrap text-footnote hover:underline lg:text-ink"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-8.25 max-w-page lg:mt-18">
        {/* Figma: 0.5px round-cap dashes on mobile, a 1px butt-cap dashed top border on desktop. */}
        <Rule className="lg:hidden" />
        <Rule weight={1} cap="butt" className="hidden lg:block" />
      </div>
      <div className="mx-auto max-w-page pt-9 lg:flex lg:items-start lg:justify-between lg:pt-5.75">
        <p className="text-sm leading-5.5 text-footnote">© John Lewis plc 2001 - 2024</p>
        <div className="mt-6.25 flex justify-end gap-4 text-sm leading-6 font-medium text-[#121212] lg:mt-0 lg:h-5.5 lg:gap-8">
          <button type="button" className="flex items-center gap-2">
            <img src={flagUsUrl} alt="" width={18} height={14} />
            <span className="flex items-center gap-0.5">
              English <ArrowIcon direction="down" className="size-4.5" />
            </span>
          </button>
          <button type="button" className="flex items-center gap-0.5">
            USD <ArrowIcon direction="down" className="size-4.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}
