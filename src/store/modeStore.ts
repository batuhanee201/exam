import { create } from 'zustand'

export type AppMode = 'KPSS' | 'GENEL'

interface ModeStore {
  mode: AppMode | null
  setMode: (mode: AppMode) => void
  clearMode: () => void
}

const STORAGE_KEY = 'app-mode'
const saved = localStorage.getItem(STORAGE_KEY) as AppMode | null
const validModes: AppMode[] = ['KPSS', 'GENEL']
const initialMode: AppMode | null = saved && validModes.includes(saved) ? saved : null

function applyModeAccent(mode: AppMode | null) {
  document.documentElement.style.setProperty(
    '--color-mode-accent',
    mode === 'GENEL' ? '#bf00ff' : '#00f5ff'
  )
}
applyModeAccent(initialMode)

export const useModeStore = create<ModeStore>((set) => ({
  mode: initialMode,
  setMode: (mode) => {
    localStorage.setItem(STORAGE_KEY, mode)
    applyModeAccent(mode)
    set({ mode })
  },
  clearMode: () => {
    localStorage.removeItem(STORAGE_KEY)
    applyModeAccent(null)
    set({ mode: null })
  },
}))
