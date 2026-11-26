import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

/** Matches the `duration-300` the dialogs use for their enter/leave transitions. */
const TRANSITION_MS = 300

interface ModalProps {
  open: boolean
  onClose: () => void
  /** id of the element that names the dialog. */
  labelledBy: string
  /** Classes for the full-screen backdrop. Clicking it closes the dialog. */
  backdropClassName: string
  /** Classes for the full-screen layer that positions the panel (e.g. `flex justify-end`). */
  className?: string
  onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void
  children: ReactNode
}

/**
 * A modal on the native `<dialog>` element. `showModal()` gives the top layer, an inert page
 * behind it and focus moved into the dialog; closing returns focus to where it was.
 * This component adds what the element doesn't: Esc and backdrop clicks report to `onClose`
 * (so React state stays the source of truth), page scroll lock, `[data-autofocus]`, and
 * enter/leave transitions: the `<dialog>` carries `data-closed` while it is out, so its
 * content can style both states with `group-data-closed/modal:`.
 */
export function Modal({
  open,
  onClose,
  labelledBy,
  backdropClassName,
  className,
  onKeyDown,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  // `rendered`: in the DOM (stays true through the leave transition).
  // `entered`: transitioned in. Starts false, so even the first open plays the enter transition.
  const [rendered, setRendered] = useState(open)
  const [entered, setEntered] = useState(false)
  if (open && !rendered) setRendered(true)
  if (!open && entered) setEntered(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) {
        dialog.showModal()
        dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
      }
      // Paint the closed state once before entering, or there's nothing to transition from.
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setEntered(true))
      })
      return () => cancelAnimationFrame(frame)
    }
    const timer = setTimeout(() => {
      dialog.close()
      setRendered(false)
    }, TRANSITION_MS)
    return () => clearTimeout(timer)
  }, [open])

  // A pointer click on the backdrop, or on the empty part of the layout layer, closes. (Keyboard
  // users have Esc and the close button.) Listened to natively: it's a pointer convenience on
  // the dialog, not a control of its own.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  const attach = useCallback((dialog: HTMLDialogElement | null) => {
    ref.current = dialog
    if (!dialog) return
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof HTMLElement && event.target.dataset.modalLayer !== undefined) {
        onCloseRef.current()
      }
    }
    dialog.addEventListener('click', onClick)
    return () => {
      dialog.removeEventListener('click', onClick)
      ref.current = null
    }
  }, [])

  // Lock page scroll while the dialog is up.
  useEffect(() => {
    if (!rendered) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [rendered])

  if (!rendered) return null

  return (
    <dialog
      ref={attach}
      aria-labelledby={labelledBy}
      data-closed={entered ? undefined : ''}
      className="group/modal fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      // Esc: the browser fires `cancel`; handled here too so it also works where it doesn't.
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
          return
        }
        onKeyDown?.(event)
      }}
    >
      <div aria-hidden data-modal-layer className={backdropClassName} />
      <div data-modal-layer className={cn('fixed inset-0', className)}>
        {children}
      </div>
    </dialog>
  )
}
