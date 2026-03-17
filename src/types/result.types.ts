import type { OptionKey, QuestionType } from './question.types'

export interface Answer {
  questionId: string
  questionType: QuestionType
  selectedOption?: OptionKey
  textAnswer?: string
  isCorrect?: boolean
  earnedPoints: number
  answeredAt: string
}

export interface ExamResult {
  id: string
  mode: 'KPSS' | 'GENEL'
  examId: string
  examTitle: string
  startedAt: string
  completedAt: string
  totalScore: number
  maxScore: number
  answers: Answer[]
}
