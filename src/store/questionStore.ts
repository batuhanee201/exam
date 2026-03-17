import { create } from 'zustand'
import type { Question, QuestionType, Difficulty } from '../types/question.types'
import { questionRepo } from '../lib/repositories/questionRepository'
import { toast } from '../components/ui/Toast'
import { useActivityStore } from './activityStore'

interface Filters {
  type: QuestionType | 'all'
  difficulty: Difficulty | 'all'
  category: string
  search: string
}

interface QuestionStore {
  questions: Question[]
  loading: boolean
  filters: Filters
  fetch: (mode: 'KPSS' | 'GENEL') => Promise<void>
  addQuestion: (data: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateQuestion: (id: string, data: Partial<Question>) => Promise<void>
  deleteQuestion: (id: string) => Promise<void>
  duplicateQuestion: (id: string) => Promise<void>
  setFilter: (filter: Partial<Filters>) => void
  getFiltered: () => Question[]
  getById: (id: string) => Question | undefined
  categories: () => string[]
}

export const useQuestionStore = create<QuestionStore>((set, get) => ({
  questions: [],
  loading: false,
  filters: { type: 'all', difficulty: 'all', category: '', search: '' },

  fetch: async (mode) => {
    set({ loading: true })
    try {
      const questions = await questionRepo.getAll(mode)
      set({ questions })
    } catch {
      toast.error('Sorular yüklenirken hata oluştu')
    } finally {
      set({ loading: false })
    }
  },

  addQuestion: async (data) => {
    try {
      const q = await questionRepo.insert(data)
      set((s) => ({ questions: [q, ...s.questions] }))
      toast.success('Soru kaydedildi')
      useActivityStore.getState().logEvent({ type: 'question_added', mode: q.mode, category: q.category })
    } catch {
      toast.error('Soru kaydedilemedi, lütfen tekrar deneyin')
      throw new Error('addQuestion failed')
    }
  },

  updateQuestion: async (id, data) => {
    try {
      const updated = await questionRepo.update(id, data)
      set((s) => ({ questions: s.questions.map((q) => (q.id === id ? updated : q)) }))
      toast.success('Soru güncellendi')
    } catch {
      toast.error('Soru güncellenemedi, lütfen tekrar deneyin')
      throw new Error('updateQuestion failed')
    }
  },

  deleteQuestion: async (id) => {
    try {
      await questionRepo.delete(id)
      set((s) => ({ questions: s.questions.filter((q) => q.id !== id) }))
      toast.success('Soru silindi')
    } catch {
      toast.error('Soru silinemedi, lütfen tekrar deneyin')
      throw new Error('deleteQuestion failed')
    }
  },

  duplicateQuestion: async (id) => {
    const original = get().questions.find((q) => q.id === id)
    if (!original) return
    const { id: _id, createdAt: _c, updatedAt: _u, ...data } = original
    try {
      const q = await questionRepo.insert({ ...data, text: `${data.text} (kopya)` })
      set((s) => ({ questions: [q, ...s.questions] }))
      toast.success('Soru kopyalandı')
    } catch {
      toast.error('Kopyalama başarısız')
      throw new Error('duplicateQuestion failed')
    }
  },

  setFilter: (filter) => set((s) => ({ filters: { ...s.filters, ...filter } })),

  getFiltered: () => {
    const { questions, filters } = get()
    return questions.filter((q) => {
      if (filters.type !== 'all' && q.type !== filters.type) return false
      if (filters.difficulty !== 'all' && q.difficulty !== filters.difficulty) return false
      if (filters.category && q.category !== filters.category) return false
      if (filters.search && !q.text.toLowerCase().includes(filters.search.toLowerCase())) return false
      return true
    })
  },

  getById: (id) => get().questions.find((q) => q.id === id),
  categories: () => [...new Set(get().questions.map((q) => q.category).filter(Boolean))],
}))
