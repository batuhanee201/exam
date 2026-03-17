export type QuestionType = 'multiple_choice' | 'open_ended'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E'

export interface QuestionOptions {
  A: string
  B: string
  C: string
  D: string
  E: string
}

export interface Question {
  id: string
  mode: 'KPSS' | 'GENEL'
  type: QuestionType
  text: string
  category: string
  difficulty: Difficulty
  points: number
  createdAt: string
  updatedAt: string
  // multiple_choice only
  options?: QuestionOptions
  correctOption?: OptionKey
  // open_ended only
  sampleAnswer?: string
  maxCharLimit?: number
}
