import { AlertIcon, CloseIcon, InfoIcon, SuccessIcon } from './icons'
import { useToastStore, type ToastTone } from '@/shared/store/toastStore'
import { cn } from '@/shared/lib/cn'

const icons: Record<ToastTone, typeof InfoIcon> = {
  success: SuccessIcon,
  info: InfoIcon,
  error: AlertIcon,
}

/** Announces messages politely to screen readers; visually stacks at the bottom. */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <output
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-60 flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const Icon = icons[toast.tone]
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex w-full max-w-sm animate-slide-up items-center gap-3 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-lg"
          >
            <Icon
              aria-hidden
              className={cn(
                'size-5 shrink-0',
                toast.tone === 'success' && 'text-emerald-400',
                toast.tone === 'error' && 'text-red-400',
              )}
            />
            <p className="flex-1">{toast.message}</p>
            {toast.action && (
              <button
                type="button"
                className="font-semibold underline decoration-from-font [text-underline-position:from-font]"
                onClick={() => {
                  toast.action?.onClick()
                  dismiss(toast.id)
                }}
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss notification"
              className="text-white/70 hover:text-white"
              onClick={() => dismiss(toast.id)}
            >
              <CloseIcon className="size-4" aria-hidden />
            </button>
          </div>
        )
      })}
    </output>
  )
}
