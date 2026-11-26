import { useEffect, useState } from 'react'

const DURATION_MS = 60 * 60_000 // a rolling one-hour offer window

function useCountdown(durationMs: number) {
  const [deadline] = useState(() => Date.now() + durationMs)
  const [remaining, setRemaining] = useState(durationMs)

  useEffect(() => {
    const id = setInterval(() => {
      const left = deadline - Date.now()
      setRemaining(left > 0 ? left : durationMs)
    }, 1000)
    return () => clearInterval(id)
  }, [deadline, durationMs])

  const totalSeconds = Math.floor(remaining / 1000)
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

/**
 * Figma: desktop (and tablet, from `md`) is one centred line with the timer 16px after the text (42px tall).
 * Mobile is a 243px block: the text breaks after "Discount 10%" and the timer sits on the
 * second line, right after "Checkout Now!" (58px tall). The break is explicit so it doesn't
 * depend on font metrics.
 */
export function AnnouncementBar() {
  const time = useCountdown(DURATION_MS)
  return (
    <div className="bg-ink py-3 text-white">
      {/* Desktop: Figma centres a 540px frame and starts the text at its left edge. */}
      <p className="mx-auto w-fit text-sm leading-[1.2] font-medium whitespace-pre md:flex md:items-center md:justify-center md:gap-4 lg:w-135 lg:justify-start">
        <span>
          {'New season coming!  Discount 10%'}
          <br className="md:hidden" />
          <span className="hidden md:inline"> </span>
          {'for all product!  Checkout Now!'}
        </span>
        <span
          className="ml-2 inline-flex h-4 w-11 items-center justify-center rounded-[23px] bg-chip-dark align-bottom text-[11px] leading-none tabular-nums md:ml-0 md:h-4.5 md:w-12.25 md:text-xs"
          aria-label={`Offer ends in ${time}`}
        >
          {time}
        </span>
      </p>
    </div>
  )
}
