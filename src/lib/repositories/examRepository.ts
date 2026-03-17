import { supabase } from '../supabase'
import type { Exam } from '../../types/exam.types'

function fromRow(row: Record<string, unknown>): Exam {
  return {
    id: row.id as string,
    mode: (row.mode as Exam['mode']) ?? 'KPSS',
    title: row.title as string,
    description: row.description as string,
    status: row.status as Exam['status'],
    timeLimitMin: row.time_limit_min as number | null,
    questionIds: row.question_ids as string[],
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

function toRow(e: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>) {
  return {
    mode: e.mode,
    title: e.title,
    description: e.description,
    status: e.status,
    time_limit_min: e.timeLimitMin ?? null,
    question_ids: e.questionIds,
  }
}

export const examRepo = {
  async getAll(mode: 'KPSS' | 'GENEL'): Promise<Exam[]> {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('mode', mode)
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data ?? []).map(fromRow)
  },

  async insert(e: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>): Promise<Exam> {
    const { data, error } = await supabase
      .from('exams')
      .insert(toRow(e))
      .select()
      .single()
    if (error) throw error
    return fromRow(data)
  },

  async update(id: string, e: Partial<Exam>): Promise<Exam> {
    const partial: Record<string, unknown> = {}
    if (e.title !== undefined) partial.title = e.title
    if (e.description !== undefined) partial.description = e.description
    if (e.status !== undefined) partial.status = e.status
    if (e.timeLimitMin !== undefined) partial.time_limit_min = e.timeLimitMin
    if (e.questionIds !== undefined) partial.question_ids = e.questionIds

    const { data, error } = await supabase
      .from('exams')
      .update(partial)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return fromRow(data)
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('exams').delete().eq('id', id)
    if (error) throw error
  },
}
