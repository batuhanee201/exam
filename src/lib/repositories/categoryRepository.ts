import { supabase } from '../supabase'
import type { Category } from '../../types/category.types'

interface CategoryRow {
  id: string
  mode: 'KPSS' | 'GENEL'
  name: string
  color: string
  parent_id: string | null
  created_at: string
}

function fromRow(row: CategoryRow): Category {
  return {
    id: row.id,
    mode: row.mode ?? 'KPSS',
    name: row.name,
    color: row.color,
    parentId: row.parent_id ?? null,
    createdAt: row.created_at,
  }
}

export const categoryRepo = {
  async getAll(mode: 'KPSS' | 'GENEL'): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('mode', mode)
      .order('created_at', { ascending: true })
    if (error) throw error
    return (data as CategoryRow[]).map(fromRow)
  },

  async insert(data: { mode: 'KPSS' | 'GENEL'; name: string; color: string; parentId?: string | null }): Promise<Category> {
    const { data: row, error } = await supabase
      .from('categories')
      .insert({ mode: data.mode, name: data.name, color: data.color, parent_id: data.parentId ?? null })
      .select()
      .single()
    if (error) throw error
    return fromRow(row as CategoryRow)
  },

  async update(id: string, data: { name?: string; color?: string; parentId?: string | null }): Promise<Category> {
    const payload: Record<string, unknown> = {}
    if (data.name !== undefined) payload.name = data.name
    if (data.color !== undefined) payload.color = data.color
    if ('parentId' in data) payload.parent_id = data.parentId ?? null

    const { data: row, error } = await supabase
      .from('categories')
      .update(payload)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return fromRow(row as CategoryRow)
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) throw error
  },
}
