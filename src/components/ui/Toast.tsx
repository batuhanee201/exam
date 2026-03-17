import { create } from 'zustand'
import { cn } from '../../lib/utils'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface ToastItem {
  id: string
  message: string
  type: ToastType
}

interface ToastStore {
  toasts: ToastItem[]
  add: (message: string, type?: ToastType) => void
  remove: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (message, type = 'info') => {
    const id = Math.random().toString(36).slice(2)
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
    }, 4000)
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = {
  success: (msg: string) => useToastStore.getState().add(msg, 'success'),
  error: (msg: string) => useToastStore.getState().add(msg, 'error'),
  warning: (msg: string) => useToastStore.getState().add(msg, 'warning'),
  info: (msg: string) => useToastStore.getState().add(msg, 'info'),
}

const icons: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
}

const colors: Record<ToastType, string> = {
  success: '#00ff88',
  error:   '#ff003c',
  warning: '#ffee00',
  info:    '#00f5ff',
}

function ToastItem({ item }: { item: ToastItem }) {
  const remove = useToastStore((s) => s.remove)
  const color = colors[item.type]

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 text-sm font-terminal min-w-72 max-w-sm"
      style={{
        background: '#0a0a1a',
        border: `1px solid ${color}60`,
        boxShadow: `0 0 20px ${color}30`,
        color,
      }}
    >
      <span className="shrink-0 font-bold">{icons[item.type]}</span>
      <span className="flex-1">{item.message}</span>
      <button
        className="shrink-0 opacity-50 hover:opacity-100 ml-1 transition-opacity"
        onClick={() => remove(item.id)}
      >
        ✕
      </button>
    </div>
  )
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  return (
    <div className={cn('fixed bottom-5 right-5 z-50 flex flex-col gap-2')}>
      {toasts.map((t) => (
        <ToastItem key={t.id} item={t} />
      ))}
    </div>
  )
}
