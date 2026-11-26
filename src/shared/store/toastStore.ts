import { create } from 'zustand'

export type ToastTone = 'success' | 'info' | 'error'

export interface Toast {
  id: number
  message: string
  tone: ToastTone
  action?: { label: string; onClick: () => void }
}

interface ToastState {
  toasts: Toast[]
  show: (toast: Omit<Toast, 'id'>, durationMs?: number) => number
  dismiss: (id: number) => void
}

let nextId = 1
const MAX_VISIBLE = 3

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (toast, durationMs = 3500) => {
    const id = nextId++
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }].slice(-MAX_VISIBLE) }))
    if (durationMs > 0) setTimeout(() => get().dismiss(id), durationMs)
    return id
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

/** Imperative helper for non-React code paths. */
export const toast = (message: string, options: Partial<Omit<Toast, 'id' | 'message'>> = {}) =>
  useToastStore.getState().show({ message, tone: options.tone ?? 'info', ...options })
