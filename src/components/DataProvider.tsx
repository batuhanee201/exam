import { useEffect } from 'react'
import { useQuestionStore } from '../store/questionStore'
import { useExamStore } from '../store/examStore'
import { useResultStore } from '../store/resultStore'
import { useCategoryStore } from '../store/categoryStore'
import { useModeStore } from '../store/modeStore'

export function DataProvider({ children }: { children: React.ReactNode }) {
  const mode = useModeStore((s) => s.mode)
  const fetchQuestions = useQuestionStore((s) => s.fetch)
  const fetchExams = useExamStore((s) => s.fetch)
  const fetchResults = useResultStore((s) => s.fetch)
  const fetchCategories = useCategoryStore((s) => s.fetch)

  useEffect(() => {
    if (!mode) return
    void fetchQuestions(mode)
    void fetchExams(mode)
    void fetchResults(mode)
    void fetchCategories(mode)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  return <>{children}</>
}
