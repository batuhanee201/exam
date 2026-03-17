import { z } from 'zod'

export const examSchema = z.object({
  title: z.string().min(3, 'Başlık en az 3 karakter olmalı').max(200),
  description: z.string().max(1000).optional(),
  timeLimitMin: z.number().min(1, 'En az 1 dakika olmalı').max(300).nullable(),
})

export type ExamFormData = z.infer<typeof examSchema>
