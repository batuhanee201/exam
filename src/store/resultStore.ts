import { create } from 'zustand'
import type { ExamResult } from '../types/result.types'
import { resultRepo } from '../lib/repositories/resultRepository'
import { toast } from '../components/ui/Toast'
import { useActivityStore } from './activityStore'

interface ResultStore {
  results: ExamResult[]
  loading: boolean
  fetch: (mode: 'KPSS' | 'GENEL') => Promise<void>
  addResult: (r: ExamResult) => Promise<void>
  deleteResult: (id: string) => Promise<void>
  getById: (id: string) => ExamResult | undefined
  getByExamId: (examId: string) => ExamResult[]
}

export const useResultStore = create<ResultStore>((set, get) => ({
  results: [],
  loading: false,

  fetch: async (mode) => {
    set({ loading: true })
    try {
      const results = await resultRepo.getAll(mode)
      set({ results })
    } catch {
      toast.error('Sonuçlar yüklenirken hata oluştu')
    } finally {
      set({ loading: false })
    }
  },

  addResult: async (r) => {
    try {
      const saved = await resultRepo.insert(r)
      set((s) => ({ results: [saved, ...s.results] }))
      const score = r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0
      useActivityStore.getState().logEvent({ type: 'exam_completed', mode: saved.mode, score })
    } catch {
      toast.error('Sonuç kaydedilemedi')
      throw new Error('addResult failed')
    }
  },

  deleteResult: async (id) => {
    try {
      await resultRepo.delete(id)
      set((s) => ({ results: s.results.filter((r) => r.id !== id) }))
      toast.success('Sonuç silindi')
    } catch {
      toast.error('Sonuç silinemedi')
      throw new Error('deleteResult failed')
    }
  },

  getById: (id) => get().results.find((r) => r.id === id),
  getByExamId: (examId) => get().results.filter((r) => r.examId === examId),
}))
