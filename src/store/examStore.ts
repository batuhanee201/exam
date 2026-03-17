import { create } from 'zustand'
import type { Exam } from '../types/exam.types'
import { examRepo } from '../lib/repositories/examRepository'
import { toast } from '../components/ui/Toast'
import { useActivityStore } from './activityStore'

interface ExamStore {
  exams: Exam[]
  loading: boolean
  fetch: (mode: 'KPSS' | 'GENEL') => Promise<void>
  addExam: (data: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Exam>
  updateExam: (id: string, data: Partial<Exam>) => Promise<void>
  deleteExam: (id: string) => Promise<void>
  getById: (id: string) => Exam | undefined
}

export const useExamStore = create<ExamStore>((set, get) => ({
  exams: [],
  loading: false,

  fetch: async (mode) => {
    set({ loading: true })
    try {
      const exams = await examRepo.getAll(mode)
      set({ exams })
    } catch {
      toast.error('Testler yüklenirken hata oluştu')
    } finally {
      set({ loading: false })
    }
  },

  addExam: async (data) => {
    try {
      const exam = await examRepo.insert(data)
      set((s) => ({ exams: [exam, ...s.exams] }))
      toast.success('Test kaydedildi')
      useActivityStore.getState().logEvent({ type: 'exam_created', mode: exam.mode })
      return exam
    } catch {
      toast.error('Test kaydedilemedi, lütfen tekrar deneyin')
      throw new Error('addExam failed')
    }
  },

  updateExam: async (id, data) => {
    try {
      const updated = await examRepo.update(id, data)
      set((s) => ({ exams: s.exams.map((e) => (e.id === id ? updated : e)) }))
      toast.success('Test güncellendi')
    } catch {
      toast.error('Test güncellenemedi, lütfen tekrar deneyin')
      throw new Error('updateExam failed')
    }
  },

  deleteExam: async (id) => {
    try {
      await examRepo.delete(id)
      set((s) => ({ exams: s.exams.filter((e) => e.id !== id) }))
      toast.success('Test silindi')
    } catch {
      toast.error('Test silinemedi, lütfen tekrar deneyin')
      throw new Error('deleteExam failed')
    }
  },

  getById: (id) => get().exams.find((e) => e.id === id),
}))
