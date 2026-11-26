import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

/**
 * Lines and dashed boxes drawn exactly as Figma strokes them.
 *
 * CSS `border-style: dashed` can't control dash/gap length, ignores round caps, and snaps
 * sub-pixel widths (0.5px) to whole pixels, so it never matches the design. An inline SVG
 * stroke uses the same model Figma does (`stroke-dasharray`, `stroke-linecap`, fractional
 * width) and stays crisp at any zoom or device-pixel ratio.
 *
 * Specs from the Figma file:
 * - dividers:            0.5px, dash 6 / gap 6, round caps, #A3A3A3
 * - footer bottom rule:  1px,   dash 6 / gap 6, butt caps,  #A3A3A3 (desktop)
 * - newsletter underline: 0.5px, solid,          round caps, #141414
 * - review boxes:        0.8px, dash 6 / gap 6, inside, radius 8, #B8B8B8
 */
interface RuleProps {
  weight?: number
  /** `[dash, gap]`; `null` draws a solid line. */
  dash?: readonly [number, number] | null
  cap?: 'round' | 'butt'
  color?: string
  className?: string
}

export function Rule({
  weight = 0.5,
  dash = [6, 6],
  cap = 'round',
  color = 'var(--color-line-dashed)',
  className,
}: RuleProps) {
  // Round caps add weight/2 on each end; start inset so the first dash isn't clipped.
  const start = cap === 'round' ? weight / 2 : 0
  return (
    <svg
      aria-hidden
      focusable="false"
      className={cn('block h-px w-full overflow-visible', className)}
    >
      <line
        x1={start}
        y1="0.5"
        x2="100%"
        y2="0.5"
        stroke={color}
        strokeWidth={weight}
        strokeDasharray={dash ? dash.join(' ') : undefined}
        strokeLinecap={cap}
      />
    </svg>
  )
}

interface DashedBoxProps {
  children: ReactNode
  className?: string
  weight?: number
  /** One radius, or `[mobile, desktop]` when the design rounds the box differently from `lg`. */
  radius?: number | readonly [number, number]
  color?: string
}

/** A box with Figma's "inside" dashed stroke and rounded corners. */
export function DashedBox({
  children,
  className,
  weight = 0.8,
  radius = 8,
  color = 'var(--color-line-strong)',
}: DashedBoxProps) {
  const half = weight / 2
  const [base, desktop] = typeof radius === 'number' ? [radius, radius] : radius
  const rect = (rx: number, rectClassName?: string) => (
    <rect
      width="100%"
      height="100%"
      rx={rx - half}
      fill="none"
      stroke={color}
      strokeWidth={weight}
      strokeDasharray="6 6"
      className={rectClassName}
    />
  )
  return (
    <div className={cn('relative', className)} style={{ borderRadius: base }}>
      {/* Inset by half the stroke so the stroke sits fully inside the box, like Figma. */}
      <svg
        aria-hidden
        focusable="false"
        className="pointer-events-none absolute overflow-visible"
        style={{
          inset: half,
          width: `calc(100% - ${weight}px)`,
          height: `calc(100% - ${weight}px)`,
        }}
      >
        {base === desktop ? (
          rect(base)
        ) : (
          <>
            {rect(base, 'lg:hidden')}
            {rect(desktop, 'hidden lg:inline')}
          </>
        )}
      </svg>
      {children}
    </div>
  )
}
