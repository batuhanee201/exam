import { useEffect } from 'react'
import type { OptionKey } from '../types/question.types'

const OPTION_MAP: Record<string, OptionKey> = {
  '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E',
}

interface Params {
  questionType: 'multiple_choice' | 'open_ended'
  totalQuestions: number
  currentIdx: number
  onSelectOption: (key: OptionKey) => void
  onNavigate: (idx: number) => void
  onFinish: () => void
}

export function useExamKeyboard({
  questionType,
  totalQuestions,
  currentIdx,
  onSelectOption,
  onNavigate,
  onFinish,
}: Params) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't intercept when typing in textarea/input
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return

      if (questionType === 'multiple_choice' && OPTION_MAP[e.key]) {
        e.preventDefault()
        onSelectOption(OPTION_MAP[e.key])
        return
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        if (currentIdx < totalQuestions - 1) onNavigate(currentIdx + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        if (currentIdx > 0) onNavigate(currentIdx - 1)
      } else if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault()
        if (currentIdx === totalQuestions - 1) onFinish()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [questionType, totalQuestions, currentIdx, onSelectOption, onNavigate, onFinish])
}
