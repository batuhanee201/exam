import { z } from 'zod'

const optionKeyEnum = z.enum(['A', 'B', 'C', 'D', 'E'])

export const multipleChoiceSchema = z.object({
  type: z.literal('multiple_choice'),
  text: z.string().min(5, 'Soru metni en az 5 karakter olmalı').max(2000),
  category: z.string().min(1, 'Kategori gerekli'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  points: z.number().min(1).max(100),
  options: z.object({
    A: z.string().min(1, 'A şıkkı boş bırakılamaz').max(500),
    B: z.string().min(1, 'B şıkkı boş bırakılamaz').max(500),
    C: z.string().min(1, 'C şıkkı boş bırakılamaz').max(500),
    D: z.string().min(1, 'D şıkkı boş bırakılamaz').max(500),
    E: z.string().min(1, 'E şıkkı boş bırakılamaz').max(500),
  }),
  correctOption: optionKeyEnum,
})

export const openEndedSchema = z.object({
  type: z.literal('open_ended'),
  text: z.string().min(5, 'Soru metni en az 5 karakter olmalı').max(2000),
  category: z.string().min(1, 'Kategori gerekli'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  points: z.number().min(1).max(100),
  sampleAnswer: z.string().optional(),
})

export type MultipleChoiceFormData = z.infer<typeof multipleChoiceSchema>
export type OpenEndedFormData = z.infer<typeof openEndedSchema>
