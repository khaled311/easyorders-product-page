import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

type Variant = 'primary' | 'outline' | 'ghost'
type Size = 'lg' | 'md' | 'icon'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:bg-ink-soft disabled:bg-ink/60',
  outline: 'border border-line-strong bg-white text-ink-muted hover:border-ink hover:text-ink',
  ghost: 'text-ink hover:bg-surface',
}

const sizes: Record<Size, string> = {
  // 58px tall CTAs from the design (17px vertical padding + 24px line).
  lg: 'h-14 rounded-md px-6 text-lg lg:h-14.5 lg:rounded-lg lg:text-xl',
  md: 'h-11 rounded-lg px-4 text-base',
  icon: 'size-11 rounded-md lg:size-13 lg:rounded-lg',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 leading-[1.2] whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed',
        variant === 'primary' ? 'font-semibold' : 'font-medium',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
