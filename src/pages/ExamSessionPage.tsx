import { useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExamStore } from '../store/examStore'
import { useQuestionStore } from '../store/questionStore'
import { useResultStore } from '../store/resultStore'
import { useModeStore } from '../store/modeStore'
import { useExamTimer } from '../hooks/useExamTimer'
import { useExamKeyboard } from '../hooks/useExamKeyboard'
import { ExamTimer } from '../components/exam/ExamTimer'
import { ExamProgress } from '../components/exam/ExamProgress'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import type { Answer } from '../types/result.types'
import type { OptionKey } from '../types/question.types'
import { generateId, now } from '../lib/utils'
import { Breadcrumb } from '../components/ui/Breadcrumb'

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E']

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function ExamSessionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const mode = useModeStore((s) => s.mode)
  const accent = mode === 'GENEL' ? '#bf00ff' : '#00f5ff'
  const getExam = useExamStore((s) => s.getById)
  const getQuestion = useQuestionStore((s) => s.getById)
  const addResult = useResultStore((s) => s.addResult)

  const exam = id ? getExam(id) : undefined

  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [started, setStarted] = useState(false)
  const [startedAt] = useState(now())
  const [showFinish, setShowFinish] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [shuffledOrders] = useState<Record<string, OptionKey[]>>(() => {
    if (!exam) return {}
    const result: Record<string, OptionKey[]> = {}
    exam.questionIds.forEach((qId) => {
      const q = getQuestion(qId)
      if (q?.type === 'multiple_choice') {
        result[q.id] = shuffleArray([...OPTION_KEYS])
      }
    })
    return result
  })

  const answersRef = useRef(answers)
  answersRef.current = answers

  const finishExam = async (currentAnswers: Record<string, Answer>) => {
    if (submitting) return
    setSubmitting(true)
    const qs = exam!.questionIds.map((qId) => getQuestion(qId)).filter(Boolean)

    const finalAnswers: Answer[] = qs.map((q) => {
      const a = currentAnswers[q!.id]
      if (!a) {
        return { questionId: q!.id, questionType: q!.type, earnedPoints: 0, answeredAt: now() }
      }
      if (q!.type === 'multiple_choice') {
        const isCorrect = a.selectedOption === q!.correctOption
        return { ...a, isCorrect, earnedPoints: isCorrect ? q!.points : 0 }
      }
      return { ...a, earnedPoints: 0 }
    })

    const totalScore = finalAnswers.reduce((sum, a) => sum + a.earnedPoints, 0)
    const maxScore = qs.reduce((sum, q) => sum + q!.points, 0)

    const result = {
      id: generateId(),
      mode: mode as 'KPSS' | 'GENEL',
      examId: exam!.id,
      examTitle: exam!.title,
      startedAt,
      completedAt: now(),
      totalScore,
      maxScore,
      answers: finalAnswers,
    }
    try {
      await addResult(result)
      navigate(`/results/${result.id}`)
    } catch {
      setSubmitting(false)
    }
  }

  const handleExpire = () => { void finishExam(answersRef.current) }
  const { secondsLeft, elapsed } = useExamTimer(started ? exam?.timeLimitMin ?? null : null, handleExpire)

  if (!exam) {
    return (
      <div className="text-center py-16 font-terminal text-cyber-cyan opacity-40">
        <p>Test bulunamadı.</p>
        <button className="mt-2 opacity-70 hover:opacity-100 transition-opacity" style={{ color: accent }} onClick={() => navigate('/exams')}>
          Testlere dön
        </button>
      </div>
    )
  }

  const questions = exam.questionIds.map((qId) => getQuestion(qId)).filter(Boolean) as ReturnType<typeof getQuestion>[]

  if (questions.length === 0) {
    return (
      <div className="text-center py-16 font-terminal text-cyber-cyan opacity-40">
        <p>Bu testte soru yok.</p>
        <button className="mt-2 opacity-70 hover:opacity-100 transition-opacity" style={{ color: accent }} onClick={() => navigate('/exams')}>
          Geri dön
        </button>
      </div>
    )
  }

  const currentQuestion = questions[currentIdx]!
  const answeredCount = Object.keys(answers).filter((qId) => {
    const a = answers[qId]
    return a?.selectedOption !== undefined || (a?.textAnswer !== undefined && a.textAnswer.trim() !== '')
  }).length
  const unansweredCount = questions.length - answeredCount

  const toggleFlag = useCallback((qId: string) => {
    setFlagged((prev) => {
      const next = new Set(prev)
      next.has(qId) ? next.delete(qId) : next.add(qId)
      return next
    })
  }, [])

  const setAnswer = useCallback((answer: Partial<Answer>) => {
    setAnswers((prev) => {
      const base: Answer = prev[currentQuestion.id] ?? {
        questionId: currentQuestion.id,
        questionType: currentQuestion.type,
        earnedPoints: 0,
        answeredAt: now(),
      }
      return { ...prev, [currentQuestion.id]: { ...base, ...answer } }
    })
  }, [currentQuestion.id, currentQuestion.type])

  const handleKeySelect = useCallback((displayKey: OptionKey) => {
    const displayIdx = OPTION_KEYS.indexOf(displayKey)
    const actualKey = shuffledOrders[currentQuestion.id]?.[displayIdx] ?? displayKey
    setAnswer({ selectedOption: actualKey })
  }, [setAnswer, shuffledOrders, currentQuestion.id])

  useExamKeyboard({
    questionType: currentQuestion.type,
    totalQuestions: questions.length,
    currentIdx,
    onSelectOption: handleKeySelect,
    onNavigate: setCurrentIdx,
    onFinish: () => setShowFinish(true),
  })

  if (!started) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div
          className="p-8 text-center flex flex-col gap-4 relative"
          style={{ background: '#0a0a1a', border: `1px solid ${accent}40`, boxShadow: `0 0 40px ${accent}10` }}
        >
          <div className="absolute top-3 left-3 w-4 h-4 border-t border-l" style={{ borderColor: accent }} />
          <div className="absolute top-3 right-3 w-4 h-4 border-t border-r" style={{ borderColor: accent }} />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l" style={{ borderColor: accent }} />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r" style={{ borderColor: accent }} />
          <div className="text-4xl" style={{ filter: `drop-shadow(0 0 12px ${accent})` }}>⬡</div>
          <h1 className="font-display text-xl font-black tracking-widest" style={{ color: accent, textShadow: `0 0 15px ${accent}` }}>
            {exam.title}
          </h1>
          {exam.description && (
            <p className="font-terminal text-sm opacity-50" style={{ color: accent }}>{exam.description}</p>
          )}
          <div className="flex justify-center gap-6 font-terminal text-sm" style={{ color: accent }}>
            <span><strong>{questions.length}</strong> soru</span>
            <span><strong>{exam.timeLimitMin ? `${exam.timeLimitMin} dk` : 'Süresiz'}</strong></span>
          </div>
          <Button size="lg" onClick={() => setStarted(true)} variant="outline">Başla &gt;_</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4">
      <Breadcrumb crumbs={[
        { label: 'Ana Sayfa', to: '/' },
        { label: 'Testler', to: '/exams' },
        { label: exam.title },
      ]} />

      {/* Top bar */}
      <div className="p-4 flex flex-col gap-3" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
        <div className="flex items-center justify-between">
          <h2 className="font-terminal text-sm text-cyber-cyan truncate">{exam.title}</h2>
          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1 font-terminal text-xs opacity-30 text-cyber-cyan">
              <kbd className="px-1.5 py-0.5 border border-cyber-border">1-5</kbd> şık
              <kbd className="px-1.5 py-0.5 border border-cyber-border ml-1">←→</kbd> geçiş
            </span>
            <ExamTimer secondsLeft={secondsLeft} elapsed={elapsed} />
          </div>
        </div>
        <ExamProgress current={currentIdx} total={questions.length} answered={answeredCount} />
      </div>

      {/* Question card */}
      <div className="p-6 flex flex-col gap-5" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
        <div className="flex items-start gap-3">
          <span
            className="w-7 h-7 flex items-center justify-center text-cyber-bg text-xs font-bold font-terminal shrink-0 mt-0.5"
            style={{ background: accent, boxShadow: `0 0 10px ${accent}` }}
          >
            {currentIdx + 1}
          </span>
          <p className="font-terminal text-sm text-cyber-cyan leading-relaxed flex-1 whitespace-pre-wrap">{currentQuestion.text}</p>
          <button
            type="button"
            onClick={() => toggleFlag(currentQuestion.id)}
            title={flagged.has(currentQuestion.id) ? 'İşareti kaldır' : 'Soruyu işaretle'}
            className="shrink-0 w-7 h-7 flex items-center justify-center font-terminal text-sm transition-all"
            style={{ color: flagged.has(currentQuestion.id) ? '#ffee00' : '#1e1e42' }}
          >
            🚩
          </button>
        </div>

        {/* Multiple choice */}
        {currentQuestion.type === 'multiple_choice' && currentQuestion.options && (
          <div className="flex flex-col gap-2 sm:ml-10">
            {(shuffledOrders[currentQuestion.id] ?? OPTION_KEYS).map((actualKey, idx) => {
              const displayLabel = OPTION_KEYS[idx]
              const selected = answers[currentQuestion.id]?.selectedOption === actualKey
              return (
                <button
                  key={actualKey}
                  type="button"
                  onClick={() => setAnswer({ selectedOption: actualKey })}
                  className="text-left flex items-center gap-3 px-4 py-3 text-sm font-terminal transition-all"
                  style={
                    selected
                      ? { border: `1px solid ${accent}`, background: `${accent}10`, color: accent, boxShadow: `0 0 10px ${accent}20` }
                      : { border: '1px solid #1e1e42', background: '#050510', color: '#00f5ff', opacity: 0.7 }
                  }
                  onMouseEnter={(e) => { if (!selected) (e.currentTarget as HTMLElement).style.opacity = '1' }}
                  onMouseLeave={(e) => { if (!selected) (e.currentTarget as HTMLElement).style.opacity = '0.7' }}
                >
                  <span
                    className="w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0"
                    style={
                      selected
                        ? { background: accent, color: '#050510', boxShadow: `0 0 8px ${accent}` }
                        : { border: `1px solid #1e1e42`, color: '#00f5ff' }
                    }
                  >
                    {displayLabel}
                  </span>
                  {currentQuestion.options![actualKey]}
                </button>
              )
            })}
          </div>
        )}

        {/* Open ended */}
        {currentQuestion.type === 'open_ended' && (
          <div className="sm:ml-10">
            <textarea
              className="w-full bg-cyber-surface border border-cyber-border px-3 py-3 text-sm text-cyber-cyan font-terminal placeholder:opacity-30 focus:outline-none focus:border-cyber-cyan transition-colors resize-none"
              rows={6}
              placeholder="Cevabınızı buraya yazın..."
              value={answers[currentQuestion.id]?.textAnswer ?? ''}
              onChange={(e) => setAnswer({ textAnswer: e.target.value })}
              onKeyDown={(e) => {
                if (e.key !== 'Tab') return
                e.preventDefault()
                const el = e.currentTarget
                const start = el.selectionStart
                const newVal = el.value.substring(0, start) + '  ' + el.value.substring(el.selectionEnd)
                setAnswer({ textAnswer: newVal })
                requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2 })
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom navigation */}
      <div className="flex flex-col gap-3">
        {/* Prev / Next row */}
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" onClick={() => setCurrentIdx((i) => i - 1)} disabled={currentIdx === 0}>
            ← Önceki
          </Button>
          {currentIdx < questions.length - 1 ? (
            <Button onClick={() => setCurrentIdx((i) => i + 1)}>Sonraki →</Button>
          ) : (
            <Button variant="danger" onClick={() => setShowFinish(true)} disabled={submitting}>
              Bitir
            </Button>
          )}
        </div>

        {/* Question grid */}
        <div className="flex gap-1 flex-wrap justify-center">
          {questions.map((_, idx) => {
            const q = questions[idx]!
            const a = answers[q.id]
            const isAnswered = a?.selectedOption !== undefined || (a?.textAnswer !== undefined && a.textAnswer.trim() !== '')
            const isFlagged = flagged.has(q.id)
            const isCurrent = idx === currentIdx
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className="w-8 h-8 text-xs font-terminal transition-all"
                style={
                  isCurrent
                    ? { background: accent, color: '#050510', boxShadow: `0 0 8px ${accent}` }
                    : isFlagged
                    ? { background: '#ffee0020', color: '#ffee00', border: '1px solid #ffee0060' }
                    : isAnswered
                    ? { background: '#00ff8820', color: '#00ff88', border: '1px solid #00ff8860' }
                    : { background: '#0a0a1a', color: '#00f5ff', border: '1px solid #1e1e42', opacity: 0.5 }
                }
              >
                {idx + 1}
              </button>
            )
          })}
        </div>
      </div>

      <Modal open={showFinish} onClose={() => setShowFinish(false)} title="TESTİ BİTİR">
        <div className="flex flex-col gap-3">
          {unansweredCount > 0 && (
            <div className="p-3 font-terminal text-xs" style={{ background: '#ffee0010', border: '1px solid #ffee0040', color: '#ffee00' }}>
              <strong>{unansweredCount} soru</strong> boş bırakılacak.
            </div>
          )}
          {flagged.size > 0 && (
            <div className="p-3 font-terminal text-xs" style={{ background: '#ffee0010', border: '1px solid #ffee0040', color: '#ffee00' }}>
              🚩 <strong>{flagged.size} soru</strong> işaretli (gözden geçirilmedi).
            </div>
          )}
          <p className="font-terminal text-sm text-cyber-cyan opacity-70">Testi bitirmek istediğinize emin misiniz?</p>
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="outline" onClick={() => setShowFinish(false)} disabled={submitting}>İptal</Button>
            <Button
              variant="danger"
              disabled={submitting}
              onClick={() => { setShowFinish(false); void finishExam(answers) }}
            >
              {submitting ? 'Gönderiliyor...' : 'Gönder'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
