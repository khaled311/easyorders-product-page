/**
 * Header-style icon button: exactly the icon's 20px so Figma's spacing lands precisely, with an
 * invisible 40px hit area (`::after`) so it stays comfortable to tap.
 */
export const iconButtonClass =
  'relative flex size-5 shrink-0 items-center justify-center text-ink transition-opacity after:absolute after:-inset-2.5 hover:opacity-70'
