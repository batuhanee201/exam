import { create } from 'zustand'

interface ThemeStore {
  dark: boolean
  toggle: () => void
}

const saved = localStorage.getItem('theme') === 'dark'
if (saved) document.documentElement.classList.add('dark')

export const useThemeStore = create<ThemeStore>((set) => ({
  dark: saved,
  toggle: () =>
    set((state) => {
      const next = !state.dark
      document.documentElement.classList.toggle('dark', next)
      localStorage.setItem('theme', next ? 'dark' : 'light')
      return { dark: next }
    }),
}))
