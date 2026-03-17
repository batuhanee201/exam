export type ExamStatus = 'draft' | 'published'

export interface Exam {
  id: string
  mode: 'KPSS' | 'GENEL'
  title: string
  description: string
  status: ExamStatus
  timeLimitMin: number | null
  questionIds: string[]
  createdAt: string
  updatedAt: string
}
