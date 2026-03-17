import { supabase } from '../supabase'
import type { Question } from '../../types/question.types'

// DB satırını frontend modeline dönüştür
function fromRow(row: Record<string, unknown>): Question {
  return {
    id: row.id as string,
    mode: (row.mode as Question['mode']) ?? 'KPSS',
    type: row.type as Question['type'],
    text: row.text as string,
    category: row.category as string,
    difficulty: row.difficulty as Question['difficulty'],
    points: row.points as number,
    options: row.options as Question['options'] | undefined,
    correctOption: row.correct_option as Question['correctOption'] | undefined,
    sampleAnswer: row.sample_answer as string | undefined,
    maxCharLimit: row.max_char_limit as number | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

// Frontend modelini DB satırına dönüştür
function toRow(q: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>) {
  return {
    mode: q.mode,
    type: q.type,
    text: q.text,
    category: q.category,
    difficulty: q.difficulty,
    points: q.points,
    options: q.options ?? null,
    correct_option: q.correctOption ?? null,
    sample_answer: q.sampleAnswer ?? null,
    max_char_limit: q.maxCharLimit ?? null,
  }
}

export const questionRepo = {
  async getAll(mode: 'KPSS' | 'GENEL'): Promise<Question[]> {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('mode', mode)
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data ?? []).map(fromRow)
  },

  async insert(q: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<Question> {
    const { data, error } = await supabase
      .from('questions')
      .insert(toRow(q))
      .select()
      .single()
    if (error) throw error
    return fromRow(data)
  },

  async update(id: string, q: Partial<Question>): Promise<Question> {
    const partial: Record<string, unknown> = {}
    if (q.type !== undefined) partial.type = q.type
    if (q.text !== undefined) partial.text = q.text
    if (q.category !== undefined) partial.category = q.category
    if (q.difficulty !== undefined) partial.difficulty = q.difficulty
    if (q.points !== undefined) partial.points = q.points
    if (q.options !== undefined) partial.options = q.options
    if (q.correctOption !== undefined) partial.correct_option = q.correctOption
    if (q.sampleAnswer !== undefined) partial.sample_answer = q.sampleAnswer
    if (q.maxCharLimit !== undefined) partial.max_char_limit = q.maxCharLimit

    const { data, error } = await supabase
      .from('questions')
      .update(partial)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return fromRow(data)
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('questions').delete().eq('id', id)
    if (error) throw error
  },
}
