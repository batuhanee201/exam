import { create } from 'zustand'
import type { AppMode } from './modeStore'

export type ActivityEventType =
  | 'question_added'
  | 'exam_completed'
  | 'flashcard_reviewed'
  | 'exam_created'

export interface ActivityEvent {
  type: ActivityEventType
  mode: AppMode
  category?: string
  score?: number    // exam_completed için 0-100
  result?: 'known' | 'repeat' | 'unknown'  // flashcard_reviewed için
  timestamp: string // ISO
}

interface ActivityStore {
  events: ActivityEvent[]
  logEvent: (event: Omit<ActivityEvent, 'timestamp'>) => void
  clear: () => void
}

const STORAGE_KEY = 'app-activity'
const MAX_EVENTS = 500

function load(): ActivityEvent[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as ActivityEvent[]
  } catch {
    return []
  }
}

function save(events: ActivityEvent[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

export const useActivityStore = create<ActivityStore>((set, get) => ({
  events: load(),

  logEvent: (event) => {
    const next: ActivityEvent = { ...event, timestamp: new Date().toISOString() }
    const events = [next, ...get().events].slice(0, MAX_EVENTS)
    save(events)
    set({ events })
  },

  clear: () => {
    localStorage.removeItem(STORAGE_KEY)
    set({ events: [] })
  },
}))
