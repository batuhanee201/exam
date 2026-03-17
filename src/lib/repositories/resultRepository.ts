import { supabase } from '../supabase'
import type { ExamResult } from '../../types/result.types'

function fromRow(row: Record<string, unknown>): ExamResult {
  return {
    id: row.id as string,
    mode: (row.mode as ExamResult['mode']) ?? 'KPSS',
    examId: row.exam_id as string,
    examTitle: row.exam_title as string,
    startedAt: row.started_at as string,
    completedAt: row.completed_at as string,
    totalScore: row.total_score as number,
    maxScore: row.max_score as number,
    answers: row.answers as ExamResult['answers'],
  }
}

export const resultRepo = {
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('exam_results').delete().eq('id', id)
    if (error) throw error
  },

  async getAll(mode: 'KPSS' | 'GENEL'): Promise<ExamResult[]> {
    const { data, error } = await supabase
      .from('exam_results')
      .select('*')
      .eq('mode', mode)
      .order('completed_at', { ascending: false })
    if (error) throw error
    return (data ?? []).map(fromRow)
  },

  async insert(r: ExamResult): Promise<ExamResult> {
    const { data, error } = await supabase
      .from('exam_results')
      .insert({
        id: r.id,
        mode: r.mode,
        exam_id: r.examId,
        exam_title: r.examTitle,
        started_at: r.startedAt,
        completed_at: r.completedAt,
        total_score: r.totalScore,
        max_score: r.maxScore,
        answers: r.answers,
      })
      .select()
      .single()
    if (error) throw error
    return fromRow(data)
  },
}
