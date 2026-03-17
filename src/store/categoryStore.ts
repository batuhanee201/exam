import { create } from 'zustand'
import type { Category } from '../types/category.types'
import { categoryRepo } from '../lib/repositories/categoryRepository'
import { toast } from '../components/ui/Toast'

interface CategoryStore {
  categories: Category[]
  loading: boolean
  fetch: (mode: 'KPSS' | 'GENEL') => Promise<void>
  addCategory: (data: { mode: 'KPSS' | 'GENEL'; name: string; color: string; parentId?: string | null }) => Promise<void>
  updateCategory: (id: string, data: { name: string; color: string; parentId?: string | null }) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  getById: (id: string) => Category | undefined
}

export const useCategoryStore = create<CategoryStore>((set, get) => ({
  categories: [],
  loading: false,

  fetch: async (mode) => {
    set({ loading: true })
    try {
      const categories = await categoryRepo.getAll(mode)
      set({ categories })
    } catch {
      toast.error('Kategoriler yüklenemedi')
    } finally {
      set({ loading: false })
    }
  },

  addCategory: async (data) => {
    try {
      const cat = await categoryRepo.insert(data)
      set((s) => ({ categories: [...s.categories, cat] }))
      toast.success('Kategori oluşturuldu')
    } catch {
      toast.error('Kategori oluşturulamadı — bu isim zaten kullanılıyor olabilir')
      throw new Error('addCategory failed')
    }
  },

  updateCategory: async (id, data) => {
    try {
      const updated = await categoryRepo.update(id, data)
      set((s) => ({ categories: s.categories.map((c) => (c.id === id ? updated : c)) }))
      toast.success('Kategori güncellendi')
    } catch {
      toast.error('Kategori güncellenemedi')
      throw new Error('updateCategory failed')
    }
  },

  deleteCategory: async (id) => {
    try {
      await categoryRepo.delete(id)
      set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }))
      toast.success('Kategori silindi')
    } catch {
      toast.error('Kategori silinemedi')
      throw new Error('deleteCategory failed')
    }
  },

  getById: (id) => get().categories.find((c) => c.id === id),
}))
