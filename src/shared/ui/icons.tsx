import type { ReactNode, SVGProps } from 'react'

/**
 * Icons exported from the Figma file (`src/assets/icons/*.svg` are the untouched originals).
 * Inlined as components with `currentColor` so they follow text color, hover and state
 * (e.g. the filled heart) without shipping separate files per color.
 */
type IconProps = SVGProps<SVGSVGElement>

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export function SearchIcon(props: IconProps) {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden {...stroke} {...props}>
      <path d="M14.5835 14.5833L18.3335 18.3333" strokeWidth={1.5} />
      <path
        d="M16.6665 9.16669C16.6665 5.02455 13.3087 1.66669 9.1665 1.66669C5.02437 1.66669 1.6665 5.02455 1.6665 9.16669C1.6665 13.3089 5.02437 16.6667 9.1665 16.6667C13.3087 16.6667 16.6665 13.3089 16.6665 9.16669Z"
        strokeWidth={1.5}
      />
    </svg>
  )
}

export function HeartIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden {...stroke} {...props}>
      <path
        d="M16.2187 3.32846C13.9839 1.95769 12.0335 2.51009 10.8618 3.39001C10.3813 3.7508 10.1412 3.93119 9.99984 3.93119C9.8585 3.93119 9.61834 3.7508 9.13784 3.39001C7.96619 2.51009 6.01574 1.95769 3.78104 3.32846C0.848228 5.12745 0.184604 11.0624 6.94944 16.0695C8.23794 17.0232 8.88217 17.5 9.99984 17.5C11.1175 17.5 11.7618 17.0232 13.0503 16.0695C19.8151 11.0624 19.1514 5.12745 16.2187 3.32846Z"
        strokeWidth={1.5}
        fill={filled ? 'currentColor' : 'none'}
      />
    </svg>
  )
}

export function ShareIcon(props: IconProps) {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden {...stroke} {...props}>
      <path
        d="M15 5.83337C15.6454 5.96719 16.1323 6.19053 16.5237 6.56328C17.5 7.49322 17.5 8.98996 17.5 11.9834C17.5 14.9768 17.5 16.4735 16.5237 17.4035C15.5474 18.3334 13.976 18.3334 10.8333 18.3334H9.16667C6.02397 18.3334 4.45262 18.3334 3.47631 17.4035C2.5 16.4735 2.5 14.9768 2.5 11.9834C2.5 8.98996 2.5 7.49322 3.47631 6.56328C3.86765 6.19053 4.35458 5.96719 5 5.83337"
        strokeWidth={1.25}
      />
      <path
        d="M10.0211 1.66706L10 11.6666M12.5 4.10735C12.5 4.10735 11.1276 2.45027 10.3723 1.81253C10.2635 1.7206 10.1426 1.6721 10.0211 1.66706C9.88558 1.66145 9.74925 1.70989 9.62775 1.8124C8.87242 2.45001 7.5 4.10735 7.5 4.10735"
        strokeWidth={1.25}
      />
    </svg>
  )
}

const ARROW_ROTATION = { left: 0, up: 90, right: 180, down: -90 } as const

/**
 * The design's single chevron, reused everywhere (gallery arrows, newsletter button,
 * dropdown chevrons) by rotating it. Points left by default.
 */
export function ArrowIcon({
  direction = 'left',
  style,
  ...props
}: IconProps & { direction?: keyof typeof ARROW_ROTATION }) {
  const rotation = ARROW_ROTATION[direction]
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      aria-hidden
      {...stroke}
      style={rotation ? { transform: `rotate(${rotation}deg)`, ...style } : style}
      {...props}
    >
      <path d="M12 5C12 5 7.00001 8.68242 7 10C6.99999 11.3177 12 15 12 15" strokeWidth={1.5} />
    </svg>
  )
}

export function CartIcon(props: IconProps) {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden {...stroke} {...props}>
      <path
        d="M9.58317 6.66669H16.8298C17.3505 6.66669 17.6108 6.66669 17.8014 6.75072C18.6445 7.12244 18.2676 8.05898 18.1258 8.73202C18.1003 8.85294 18.0173 8.95585 17.9012 9.01102C17.4193 9.23969 17.0817 9.67344 16.9931 10.1779L16.4993 12.9899C16.282 14.2271 16.2078 15.9953 15.1235 16.8669C14.328 17.5 13.1818 17.5 10.8894 17.5H9.11026C6.81786 17.5 5.67167 17.5 4.87617 16.8669C3.79194 15.9952 3.71766 14.2271 3.50039 12.9899L3.00656 10.1779C2.91798 9.67344 2.58045 9.23969 2.09851 9.01102C1.98231 8.95585 1.89944 8.85294 1.87396 8.73202C1.73212 8.05898 1.35517 7.12244 2.19827 6.75072C2.38887 6.66669 2.64919 6.66669 3.16981 6.66669H6.24984"
        strokeWidth={1.5}
        strokeLinejoin="miter"
      />
      <path d="M11.6668 10H8.3335" strokeWidth={1.5} />
      <path
        d="M5.4165 9.16667L8.33317 2.5M12.4998 2.5L14.5832 6.66667"
        strokeWidth={1.5}
        strokeLinejoin="miter"
      />
    </svg>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden {...stroke} {...props}>
      <path
        d="M5.48131 12.9013C4.30234 13.6033 1.21114 15.0367 3.09389 16.8305C4.01359 17.7066 5.03791 18.3333 6.32573 18.3333H13.6743C14.9621 18.3333 15.9864 17.7066 16.9061 16.8305C18.7888 15.0367 15.6977 13.6033 14.5187 12.9013C11.754 11.2551 8.24599 11.2551 5.48131 12.9013Z"
        strokeWidth={1.25}
      />
      <path
        d="M13.75 5.41669C13.75 7.48775 12.0711 9.16669 10 9.16669C7.92893 9.16669 6.25 7.48775 6.25 5.41669C6.25 3.34562 7.92893 1.66669 10 1.66669C12.0711 1.66669 13.75 3.34562 13.75 5.41669Z"
        strokeWidth={1.25}
        strokeLinejoin="miter"
      />
    </svg>
  )
}

/** Mobile menu (not exported from Figma; drawn to match the 1.5px line icons). */
export function MenuIcon(props: IconProps) {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden {...stroke} {...props}>
      <path d="M2.5 5H17.5M2.5 10H17.5M2.5 15H17.5" strokeWidth={1.5} />
    </svg>
  )
}

export function BreadcrumbArrowIcon(props: IconProps) {
  return (
    <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden {...stroke} {...props}>
      <path
        d="M4.45508 9.96004L7.71508 6.70004C8.10008 6.31504 8.10008 5.68504 7.71508 5.30004L4.45508 2.04004"
        strokeWidth={1.5}
        strokeMiterlimit={10}
      />
    </svg>
  )
}

export function StarIcon(props: IconProps) {
  return (
    <svg width={19} height={18} viewBox="0 0 19 18" aria-hidden fill="currentColor" {...props}>
      <path d="M8.38586 0.690968C8.68521 -0.230343 9.98862 -0.230344 10.288 0.690967L11.8066 5.36473C11.9404 5.77675 12.3244 6.05571 12.7576 6.05571H17.6719C18.6406 6.05571 19.0434 7.29533 18.2597 7.86473L14.284 10.7533C13.9335 11.0079 13.7868 11.4593 13.9207 11.8713L15.4393 16.5451C15.7386 17.4664 14.6842 18.2325 13.9004 17.6631L9.9247 14.7746C9.57421 14.5199 9.09962 14.5199 8.74913 14.7746L4.77339 17.6631C3.98968 18.2325 2.9352 17.4664 3.23455 16.5451L4.75314 11.8713C4.88702 11.4593 4.74036 11.0079 4.38987 10.7533L0.414135 7.86473C-0.369579 7.29533 0.0331967 6.05571 1.00192 6.05571H5.9162C6.34943 6.05571 6.73339 5.77675 6.86726 5.36473L8.38586 0.690968Z" />
    </svg>
  )
}

/*
 * Review and listing icons ("vuesax" set in the Figma file). All are drawn on a 24px grid and
 * scaled with `size-*`. Line icons take their stroke width from CSS (`[stroke-width:…]` on
 * the svg) so a 20px use can keep the design's 1.5px line instead of a scaled-down 1.25px.
 */

/** Rounded star used by the review summary, review list and product cards. */
export function RoundedStarIcon(props: IconProps) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden fill="currentColor" {...props}>
      <path d="M13.7299 3.51014L15.4899 7.03014C15.7299 7.52014 16.3699 7.99014 16.9099 8.08014L20.0999 8.61014C22.1399 8.95014 22.6199 10.4301 21.1499 11.8901L18.6699 14.3701C18.2499 14.7901 18.0199 15.6001 18.1499 16.1801L18.8599 19.2501C19.4199 21.6801 18.1299 22.6201 15.9799 21.3501L12.9899 19.5801C12.4499 19.2601 11.5599 19.2601 11.0099 19.5801L8.01991 21.3501C5.87991 22.6201 4.57991 21.6701 5.13991 19.2501L5.84991 16.1801C5.97991 15.6001 5.74991 14.7901 5.32991 14.3701L2.84991 11.8901C1.38991 10.4301 1.85991 8.95014 3.89991 8.61014L7.08991 8.08014C7.61991 7.99014 8.25991 7.52014 8.49991 7.03014L10.2599 3.51014C11.2199 1.60014 12.7799 1.60014 13.7299 3.51014Z" />
    </svg>
  )
}

const line24 = { ...stroke, strokeWidth: 1.5, strokeMiterlimit: 10 } as const

/** Thumbs up. `filled` is the voted state ("vuesax/bold/like"). */
export function LikeIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  if (filled) {
    return (
      <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden fill="currentColor" {...props}>
        <path d="M8.39014 18.49V8.32998C8.39014 7.92998 8.51014 7.53998 8.73014 7.20998L11.4601 3.14998C11.8901 2.49998 12.9601 2.03998 13.8701 2.37998C14.8501 2.70998 15.5001 3.80997 15.2901 4.78997L14.7701 8.05998C14.7301 8.35998 14.8101 8.62998 14.9801 8.83998C15.1501 9.02998 15.4001 9.14997 15.6701 9.14997H19.7801C20.5701 9.14997 21.2501 9.46997 21.6501 10.03C22.0301 10.57 22.1001 11.27 21.8501 11.98L19.3901 19.47C19.0801 20.71 17.7301 21.72 16.3901 21.72H12.4901C11.8201 21.72 10.8801 21.49 10.4501 21.06L9.17014 20.07C8.68014 19.7 8.39014 19.11 8.39014 18.49Z" />
        <path d="M5.21 6.37988H4.18C2.63 6.37988 2 6.97988 2 8.45988V18.5199C2 19.9999 2.63 20.5999 4.18 20.5999H5.21C6.76 20.5999 7.39 19.9999 7.39 18.5199V8.45988C7.39 6.97988 6.76 6.37988 5.21 6.37988Z" />
      </svg>
    )
  }
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden {...line24} {...props}>
      <path
        d="M7.47998 18.35L10.58 20.75C10.98 21.15 11.88 21.35 12.48 21.35H16.28C17.48 21.35 18.78 20.45 19.08 19.25L21.48 11.95C21.98 10.55 21.08 9.34997 19.58 9.34997H15.58C14.98 9.34997 14.48 8.84997 14.58 8.14997L15.08 4.94997C15.28 4.04997 14.68 3.04997 13.78 2.74997C12.98 2.44997 11.98 2.84997 11.58 3.44997L7.47998 9.54997"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path d="M2.37988 18.3499V8.5499C2.37988 7.1499 2.97988 6.6499 4.37988 6.6499H5.37988C6.77988 6.6499 7.37988 7.1499 7.37988 8.5499V18.3499C7.37988 19.7499 6.77988 20.2499 5.37988 20.2499H4.37988C2.97988 20.2499 2.37988 19.7499 2.37988 18.3499Z" />
    </svg>
  )
}

/** Thumbs down ("vuesax/linear/like" flipped in the file). */
export function DislikeIcon(props: IconProps) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden {...line24} {...props}>
      <path
        d="M7.47998 5.65003L10.58 3.25003C10.98 2.85003 11.88 2.65003 12.48 2.65003H16.28C17.48 2.65003 18.78 3.55003 19.08 4.75003L21.48 12.05C21.98 13.45 21.08 14.65 19.58 14.65H15.58C14.98 14.65 14.48 15.15 14.58 15.85L15.08 19.05C15.28 19.95 14.68 20.95 13.78 21.25C12.98 21.55 11.98 21.15 11.58 20.55L7.47998 14.45"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path d="M2.37988 5.6501V15.4501C2.37988 16.8501 2.97988 17.3501 4.37988 17.3501H5.37988C6.77988 17.3501 7.37988 16.8501 7.37988 15.4501V5.6501C7.37988 4.2501 6.77988 3.7501 5.37988 3.7501H4.37988C2.97988 3.7501 2.37988 4.2501 2.37988 5.6501Z" />
    </svg>
  )
}

export function FilterIcon(props: IconProps) {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden {...line24} {...props}>
      <path d="M4.50016 1.75H15.5002C16.4168 1.75 17.1668 2.5 17.1668 3.41667V5.25C17.1668 5.91667 16.7502 6.75 16.3335 7.16667L12.7502 10.3333C12.2502 10.75 11.9168 11.5833 11.9168 12.25V15.8333C11.9168 16.3333 11.5835 17 11.1668 17.25L10.0002 18C8.91683 18.6667 7.41683 17.9167 7.41683 16.5833V12.1667C7.41683 11.5833 7.0835 10.8333 6.75016 10.4167L3.5835 7.08333C3.16683 6.66667 2.8335 5.91667 2.8335 5.41667V3.5C2.8335 2.5 3.5835 1.75 4.50016 1.75Z" />
    </svg>
  )
}

const CHEVRON_ROTATION = { right: 0, down: 90, left: 180, up: -90 } as const

/** "vuesax/linear/arrow" chevron (filter groups, pagination). Points right by default. */
export function ChevronIcon({
  direction = 'right',
  style,
  ...props
}: IconProps & { direction?: keyof typeof CHEVRON_ROTATION }) {
  const rotation = CHEVRON_ROTATION[direction]
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      aria-hidden
      {...line24}
      style={rotation ? { transform: `rotate(${rotation}deg)`, ...style } : style}
      {...props}
    >
      <path d="M8.9502 4.07992L15.4702 10.5999C16.2402 11.3699 16.2402 12.6299 15.4702 13.3999L8.9502 19.9199" />
    </svg>
  )
}

/** The design's square checkbox (unchecked as drawn in Figma; checked fills it). */
export function CheckboxIcon({ checked = false, ...props }: IconProps & { checked?: boolean }) {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden fill="none" {...props}>
      <rect
        x="3.75"
        y="3.67"
        width="16.5"
        height="16.5"
        strokeWidth={1.5}
        className={checked ? 'fill-ink stroke-ink' : 'stroke-checkbox'}
      />
      {checked && (
        <path
          d="M8.5 12.1L10.9 14.5L15.5 9.9"
          stroke="white"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

/* Footer social icons: 36px round white badge with the glyph, exactly as exported. */

function SocialBadge({ children, ...props }: IconProps) {
  return (
    <svg width={36} height={36} viewBox="0 0 36 36" aria-hidden fill="none" {...props}>
      <rect width="36" height="36" rx="18" fill="white" />
      {children}
    </svg>
  )
}

export function FacebookIcon(props: IconProps) {
  return (
    <SocialBadge {...props}>
      <path
        d="M13.938 16.4609V19.4609H16.188V24.7109H19.188V19.4609H21.438L22.188 16.4609H19.188V14.9609C19.188 14.762 19.267 14.5713 19.4077 14.4306C19.5483 14.29 19.7391 14.2109 19.938 14.2109H22.188V11.2109H19.938C18.9434 11.2109 17.9896 11.606 17.2863 12.3093C16.5831 13.0125 16.188 13.9664 16.188 14.9609V16.4609H13.938Z"
        {...stroke}
        strokeWidth={1.5}
      />
    </SocialBadge>
  )
}

export function InstagramIcon(props: IconProps) {
  return (
    <SocialBadge {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M23.4932 14.9609C23.4932 13.7183 22.4858 12.7109 21.2432 12.7109H15.2432C14.0005 12.7109 12.9932 13.7183 12.9932 14.9609V20.9609C12.9932 22.2036 14.0005 23.2109 15.2432 23.2109H21.2432C22.4858 23.2109 23.4932 22.2036 23.4932 20.9609V14.9609ZM24.9932 20.9609C24.9932 23.032 23.3142 24.7109 21.2432 24.7109H15.2432C13.1721 24.7109 11.4932 23.032 11.4932 20.9609V14.9609C11.4932 12.8899 13.1721 11.2109 15.2432 11.2109H21.2432C23.3142 11.2109 24.9932 12.8899 24.9932 14.9609V20.9609ZM19.7432 17.9609C19.7432 17.1325 19.0716 16.4609 18.2432 16.4609C17.4147 16.4609 16.7432 17.1325 16.7432 17.9609C16.7432 18.7894 17.4147 19.4609 18.2432 19.4609C19.0716 19.4609 19.7432 18.7894 19.7432 17.9609ZM21.2432 17.9609C21.2432 19.6178 19.9 20.9609 18.2432 20.9609C16.5863 20.9609 15.2432 19.6178 15.2432 17.9609C15.2432 16.3041 16.5863 14.9609 18.2432 14.9609C19.9 14.9609 21.2432 16.3041 21.2432 17.9609ZM21.6182 13.8359C21.204 13.8359 20.8682 14.1727 20.8682 14.5869C20.8683 15.001 21.204 15.3369 21.6182 15.3369C22.0323 15.3369 22.368 15.001 22.3682 14.5869C22.3682 14.1727 22.0324 13.8359 21.6182 13.8359Z"
      />
    </SocialBadge>
  )
}

export function TwitterIcon(props: IconProps) {
  return (
    <SocialBadge {...props}>
      <path
        d="M25.2271 11.9296C24.4771 12.2971 23.7421 12.4464 22.9771 12.6721C22.1363 11.7234 20.8898 11.6709 19.6921 12.1194C18.4943 12.5679 17.7098 13.6644 17.7271 14.9221V15.6721C15.2933 15.7344 13.1258 14.6259 11.7271 12.6721C11.7271 12.6721 8.59055 18.2469 14.7271 20.9221C13.3231 21.8574 11.9228 22.4881 10.2271 22.4221C12.7081 23.7744 15.4118 24.2394 17.7526 23.5599C20.4376 22.7799 22.6441 20.7676 23.4908 17.7534C23.7434 16.8366 23.8688 15.8895 23.8636 14.9386C23.8621 14.7519 24.9961 12.8596 25.2271 11.9289V11.9296Z"
        {...stroke}
        strokeWidth={1.5}
      />
    </SocialBadge>
  )
}

export function EmailIcon(props: IconProps) {
  return (
    <SocialBadge {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M24.2042 15.5732L18.6202 19.2959C18.3683 19.4638 18.0401 19.4638 17.7882 19.2959L12.2042 15.5732V21.6719C12.2042 22.0861 12.54 22.4219 12.9542 22.4219H23.4542C23.8684 22.4219 24.2042 22.0861 24.2042 21.6719V15.5732ZM12.2882 13.8265L18.2042 17.7705L24.1201 13.8265C23.9952 13.5861 23.7439 13.4219 23.4542 13.4219H12.9542C12.6645 13.4219 12.4132 13.5861 12.2882 13.8265ZM25.7041 14.1586C25.697 12.9221 24.6924 11.9219 23.4542 11.9219H12.9542C11.716 11.9219 10.7113 12.9221 10.7042 14.1586M25.7042 14.1812V21.6719C25.7042 22.9145 24.6968 23.9219 23.4542 23.9219H12.9542C11.7115 23.9219 10.7042 22.9145 10.7042 21.6719V14.1812M25.7042 14.1719V14.1812Z"
      />
    </SocialBadge>
  )
}

/*
 * UI icons the design doesn't draw (dialog close, stepper, toasts, error and empty states).
 * Path data from Lucide (https://lucide.dev, ISC license), inlined so the app doesn't ship an
 * icon package for ten glyphs. 24×24 grid, 2px stroke by default; `strokeWidth` and `className`
 * can be overridden like any SVG prop.
 */
function LineIcon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      strokeWidth={2}
      aria-hidden
      {...stroke}
      {...props}
    >
      {children}
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </LineIcon>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M20 6 9 17l-5-5" />
    </LineIcon>
  )
}

export function MinusIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 12h14" />
    </LineIcon>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </LineIcon>
  )
}

export function AlertIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </LineIcon>
  )
}

export function SuccessIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="m16 9-5.5 5.5L8 12" />
    </LineIcon>
  )
}

export function InfoIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </LineIcon>
  )
}

export function RetryIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </LineIcon>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </LineIcon>
  )
}

export function MessageIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
      <path d="M7 11h10" />
      <path d="M7 15h6" />
      <path d="M7 7h8" />
    </LineIcon>
  )
}
