import { useForm } from 'react-hook-form'
import { useRef, useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, Link } from 'react-router-dom'
import type { Question, QuestionType, Difficulty } from '../../types/question.types'
import {
  multipleChoiceSchema,
  openEndedSchema,
  type MultipleChoiceFormData,
  type OpenEndedFormData,
} from '../../lib/validators/questionSchema'
import { useQuestionStore } from '../../store/questionStore'
import { useCategoryStore } from '../../store/categoryStore'
import { useModeStore } from '../../store/modeStore'
import { getCategoryColor } from '../../lib/categoryColors'
import { Button } from '../ui/Button'

/* ─── Sample Answer Editor ────────────────────────────────────────────── */
function SampleAnswerEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }, [value])

  const lineCount = value ? value.split('\n').filter((l) => l.trim()).length : 0

  const getLineStart = (val: string, cursor: number) => val.lastIndexOf('\n', cursor - 1) + 1

  const insertPrefix = (prefix: string) => {
    const el = ref.current
    if (!el) return
    const start = el.selectionStart
    const lineStart = getLineStart(value, start)
    const already = value.substring(lineStart).startsWith(prefix)
    const newVal = already
      ? value.substring(0, lineStart) + value.substring(lineStart + prefix.length)
      : value.substring(0, lineStart) + prefix + value.substring(lineStart)
    const delta = already ? -prefix.length : prefix.length
    onChange(newVal)
    requestAnimationFrame(() => {
      el.focus()
      el.selectionStart = el.selectionEnd = Math.max(lineStart, start + delta)
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    const start = el.selectionStart

    if (e.key === 'Tab') {
      e.preventDefault()
      const newVal = value.substring(0, start) + '  ' + value.substring(el.selectionEnd)
      onChange(newVal)
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2 })
      return
    }

    if (e.key === 'Enter') {
      const lineStart = getLineStart(value, start)
      const currentLine = value.substring(lineStart, start)
      const bulletMatch = currentLine.match(/^(- )/)
      const numMatch = currentLine.match(/^(\d+)\. /)

      if (bulletMatch && currentLine.trim() === '-') {
        // empty bullet → remove it
        e.preventDefault()
        const newVal = value.substring(0, lineStart) + value.substring(start)
        onChange(newVal)
        requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = lineStart })
      } else if (bulletMatch) {
        e.preventDefault()
        const ins = '\n- '
        const newVal = value.substring(0, start) + ins + value.substring(el.selectionEnd)
        onChange(newVal)
        requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + ins.length })
      } else if (numMatch) {
        e.preventDefault()
        const next = parseInt(numMatch[1]) + 1
        const ins = `\n${next}. `
        const newVal = value.substring(0, start) + ins + value.substring(el.selectionEnd)
        onChange(newVal)
        requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + ins.length })
      }
    }
  }

  const ToolBtn = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="font-terminal text-xs px-2 py-1 transition-all"
      style={{ color: '#00f5ff', border: '1px solid #1e1e4250', background: '#050510' }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#00f5ff80'; (e.currentTarget as HTMLElement).style.background = '#00f5ff10' }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#1e1e4250'; (e.currentTarget as HTMLElement).style.background = '#050510' }}
    >
      {label}
    </button>
  )

  return (
    <div style={{ border: '1px solid #1e1e42', background: '#050510' }}>
      {/* Toolbar */}
      <div className="flex items-center gap-1.5 px-3 py-2 flex-wrap" style={{ borderBottom: '1px solid #1e1e42' }}>
        <ToolBtn label="● Madde"   onClick={() => insertPrefix('- ')} />
        <ToolBtn label="1. Sıralı" onClick={() => insertPrefix('1. ')} />
        <ToolBtn label="→ Girinti" onClick={() => insertPrefix('  ')} />
        <div className="flex-1" />
        {lineCount > 0 && (
          <span className="font-terminal text-xs opacity-40" style={{ color: '#00f5ff' }}>
            {lineCount} madde
          </span>
        )}
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="font-terminal text-xs opacity-30 hover:opacity-70 transition-opacity"
            style={{ color: '#ff003c' }}
          >
            ✕ Temizle
          </button>
        )}
      </div>

      {/* Editor area */}
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Referans cevabı buraya yazın...&#10;&#10;● Madde veya 1. Sıralı butonu ile liste oluşturun.&#10;Enter'da otomatik devam eder."
        className="w-full bg-transparent font-terminal text-sm text-cyber-cyan placeholder:opacity-20 focus:outline-none leading-relaxed resize-none px-4 py-3"
        style={{ minHeight: '140px' }}
        rows={1}
      />

      {/* Footer */}
      <div className="flex items-center justify-between px-3 py-1.5" style={{ borderTop: '1px solid #1e1e42' }}>
        <span className="font-terminal text-xs opacity-20 text-cyber-cyan">Tab → girinti · Enter → liste devam</span>
        <span className="font-terminal text-xs tabular-nums opacity-30 text-cyber-cyan">{value.length} kr</span>
      </div>
    </div>
  )
}

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'] as const

const DIFFICULTY_OPTS: { value: Difficulty; label: string; color: string; hex: string }[] = [
  { value: 'easy',   label: 'Kolay', color: 'text-cyber-green border border-cyber-green/40 bg-cyber-green/10',  hex: '#00ff88' },
  { value: 'medium', label: 'Orta',  color: 'text-cyber-yellow border border-cyber-yellow/40 bg-cyber-yellow/10', hex: '#ffee00' },
  { value: 'hard',   label: 'Zor',   color: 'text-cyber-red border border-cyber-red/40 bg-cyber-red/10',        hex: '#ff003c' },
]

const LABEL = 'font-terminal text-xs tracking-wider text-cyber-cyan opacity-60 mb-1.5 block'
const DIVIDER = 'h-px bg-cyber-border'

interface Props {
  type: QuestionType
  existing?: Question
}

/* ─── Çoktan Seçmeli ──────────────────────────────────────────────────── */
export function MultipleChoiceEditor({ existing }: { existing?: Question }) {
  const navigate = useNavigate()
  const { addQuestion, updateQuestion } = useQuestionStore()
  const categories = useCategoryStore((s) => s.categories)
  const mode = useModeStore((s) => s.mode!)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MultipleChoiceFormData>({
    resolver: zodResolver(multipleChoiceSchema),
    defaultValues: existing
      ? {
          type: 'multiple_choice',
          text: existing.text,
          category: existing.category,
          difficulty: existing.difficulty,
          points: existing.points,
          options: existing.options,
          correctOption: existing.correctOption,
        }
      : {
          type: 'multiple_choice',
          difficulty: 'medium',
          points: 1,
          options: { A: '', B: '', C: '', D: '', E: '' },
          category: localStorage.getItem('last-question-category') ?? '',
        },
  })

  const correctOption = watch('correctOption')
  const difficulty = watch('difficulty')

  const onSubmit = async (data: MultipleChoiceFormData) => {
    if (existing) await updateQuestion(existing.id, data)
    else {
      await addQuestion({ ...data, mode })
      if (data.category) localStorage.setItem('last-question-category', data.category)
    }
    navigate('/questions')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <input type="hidden" {...register('type')} />

      {/* Question text */}
      <div>
        <textarea
          rows={3}
          placeholder="Soruyu buraya yazın..."
          className={`w-full font-terminal text-sm text-cyber-cyan bg-transparent resize-none focus:outline-none leading-relaxed placeholder:opacity-30 ${
            errors.text ? 'placeholder:text-cyber-red' : ''
          }`}
          {...register('text')}
        />
        {errors.text && (
          <p className="font-terminal text-xs text-cyber-red mt-1">{errors.text.message}</p>
        )}
      </div>

      <div className={DIVIDER} />

      {/* Meta: Category | Difficulty | Points */}
      <div className="grid grid-cols-3 gap-6">
        <div>
          <label className={LABEL}>Kategori</label>
          {categories.length > 0 ? (
            <div className="relative">
              <select
                className="w-full bg-transparent font-terminal text-sm text-cyber-cyan border-b border-cyber-border pb-1.5 focus:outline-none focus:border-cyber-cyan pr-6 appearance-none cursor-pointer transition-colors"
                {...register('category')}
              >
                <option value="" className="bg-cyber-surface">Seçiniz...</option>
                {existing?.category && !categories.find((c) => c.name === existing.category) && (
                  <option value={existing.category} className="bg-cyber-surface">{existing.category}</option>
                )}
                {categories.map((c) => (
                  <option key={c.id} value={c.name} className="bg-cyber-surface">
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="absolute right-0 bottom-2 text-cyber-cyan opacity-40 text-xs pointer-events-none">▾</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 pb-1.5 border-b border-cyber-border">
              <span className="font-terminal text-xs opacity-40 text-cyber-cyan">Henüz kategori yok</span>
              <Link to="/categories" className="font-terminal text-xs text-cyber-cyan hover:opacity-100 opacity-60 transition-opacity">
                Oluştur →
              </Link>
            </div>
          )}
          {errors.category && (
            <p className="font-terminal text-xs text-cyber-red mt-1">{errors.category.message}</p>
          )}
          {watch('category') && categories.find((c) => c.name === watch('category')) && (() => {
            const cat = categories.find((c) => c.name === watch('category'))!
            const col = getCategoryColor(cat.color)
            return (
              <span
                className="inline-flex font-terminal mt-1.5 text-xs px-2 py-0.5"
                style={{ color: col.hex, border: `1px solid ${col.hex}40`, background: `${col.hex}10` }}
              >
                {watch('category')}
              </span>
            )
          })()}
        </div>

        <div>
          <label className={LABEL}>Zorluk</label>
          <div className="flex gap-1.5">
            {DIFFICULTY_OPTS.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setValue('difficulty', d.value, { shouldValidate: true })}
                className={`font-terminal px-2.5 py-1 text-xs transition-all ${
                  difficulty === d.value
                    ? d.color
                    : 'border border-cyber-border text-cyber-cyan opacity-30 hover:opacity-60'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={LABEL}>Puan</label>
          <input
            type="number"
            min={1}
            max={100}
            className="w-16 bg-transparent font-terminal text-sm text-cyber-cyan border-b border-cyber-border pb-1.5 focus:outline-none focus:border-cyber-cyan transition-colors"
            {...register('points', { valueAsNumber: true })}
          />
          {errors.points && (
            <p className="font-terminal text-xs text-cyber-red mt-1">{errors.points.message}</p>
          )}
        </div>
      </div>

      <div className={DIVIDER} />

      {/* Options */}
      <div>
        <label className={LABEL}>Şıklar — doğru cevabı işaretleyin</label>
        <div className="flex flex-col gap-1">
          {OPTION_KEYS.map((key) => {
            const isCorrect = correctOption === key
            return (
              <div
                key={key}
                className="flex items-center gap-3 px-3 py-2.5 transition-all"
                style={isCorrect ? { background: '#00ff8808', border: '1px solid #00ff8820' } : {}}
              >
                {/* Radio */}
                <button
                  type="button"
                  onClick={() => setValue('correctOption', key, { shouldValidate: true })}
                  className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                  style={
                    isCorrect
                      ? { borderColor: '#00ff88', background: '#00ff88' }
                      : { borderColor: '#1e1e42' }
                  }
                >
                  {isCorrect && <span className="w-1.5 h-1.5 rounded-full bg-cyber-bg block" />}
                </button>

                {/* Letter */}
                <span
                  className="w-5 h-5 text-xs font-bold font-terminal flex items-center justify-center shrink-0 transition-colors"
                  style={
                    isCorrect
                      ? { background: '#00ff88', color: '#050510', boxShadow: '0 0 6px #00ff88' }
                      : { background: '#0a0a1a', color: '#00f5ff', border: '1px solid #1e1e42' }
                  }
                >
                  {key}
                </span>

                {/* Input */}
                <input
                  className="flex-1 bg-transparent font-terminal text-sm focus:outline-none placeholder:opacity-20 transition-colors"
                  style={{ color: isCorrect ? '#00ff88' : '#00f5ff' }}
                  placeholder={`${key} şıkkı...`}
                  {...register(`options.${key}`)}
                />
              </div>
            )
          })}
        </div>
        {(errors.options || errors.correctOption) && (
          <p className="font-terminal text-xs text-cyber-red mt-2">
            {errors.correctOption?.message ?? 'Tüm şıkları doldurun ve doğru cevabı seçin'}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={() => navigate('/questions')}>İptal</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Kaydediliyor...' : existing ? 'Güncelle' : 'Kaydet'}
        </Button>
      </div>
    </form>
  )
}

/* ─── Açık Uçlu ───────────────────────────────────────────────────────── */
export function OpenEndedEditor({ existing }: { existing?: Question }) {
  const navigate = useNavigate()
  const { addQuestion, updateQuestion } = useQuestionStore()
  const categories = useCategoryStore((s) => s.categories)
  const mode = useModeStore((s) => s.mode!)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OpenEndedFormData>({
    resolver: zodResolver(openEndedSchema),
    defaultValues: existing
      ? {
          type: 'open_ended',
          text: existing.text,
          category: existing.category,
          difficulty: existing.difficulty,
          points: existing.points,
          sampleAnswer: existing.sampleAnswer,
        }
      : { type: 'open_ended', difficulty: 'medium', points: 1, category: localStorage.getItem('last-question-category') ?? '' },
  })

  const difficulty = watch('difficulty')

  const onSubmit = async (data: OpenEndedFormData) => {
    if (existing) await updateQuestion(existing.id, data)
    else {
      await addQuestion({ ...data, mode })
      if (data.category) localStorage.setItem('last-question-category', data.category)
    }
    navigate('/questions')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <input type="hidden" {...register('type')} />

      <div>
        <textarea
          rows={4}
          placeholder="Soruyu buraya yazın..."
          className={`w-full font-terminal text-sm text-cyber-cyan bg-transparent resize-none focus:outline-none leading-relaxed placeholder:opacity-30 ${
            errors.text ? 'placeholder:text-cyber-red' : ''
          }`}
          {...register('text')}
        />
        {errors.text && (
          <p className="font-terminal text-xs text-cyber-red mt-1">{errors.text.message}</p>
        )}
      </div>

      <div className={DIVIDER} />

      <div className="grid grid-cols-3 gap-6">
        <div>
          <label className={LABEL}>Kategori</label>
          {categories.length > 0 ? (
            <div className="relative">
              <select
                className="w-full bg-transparent font-terminal text-sm text-cyber-cyan border-b border-cyber-border pb-1.5 focus:outline-none focus:border-cyber-cyan pr-6 appearance-none cursor-pointer transition-colors"
                {...register('category')}
              >
                <option value="" className="bg-cyber-surface">Seçiniz...</option>
                {existing?.category && !categories.find((c) => c.name === existing.category) && (
                  <option value={existing.category} className="bg-cyber-surface">{existing.category}</option>
                )}
                {categories.map((c) => (
                  <option key={c.id} value={c.name} className="bg-cyber-surface">{c.name}</option>
                ))}
              </select>
              <span className="absolute right-0 bottom-2 text-cyber-cyan opacity-40 text-xs pointer-events-none">▾</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 pb-1.5 border-b border-cyber-border">
              <span className="font-terminal text-xs opacity-40 text-cyber-cyan">Henüz kategori yok</span>
              <Link to="/categories" className="font-terminal text-xs text-cyber-cyan hover:opacity-100 opacity-60 transition-opacity">
                Oluştur →
              </Link>
            </div>
          )}
          {errors.category && (
            <p className="font-terminal text-xs text-cyber-red mt-1">{errors.category.message}</p>
          )}
          {watch('category') && categories.find((c) => c.name === watch('category')) && (() => {
            const cat = categories.find((c) => c.name === watch('category'))!
            const col = getCategoryColor(cat.color)
            return (
              <span
                className="inline-flex font-terminal mt-1.5 text-xs px-2 py-0.5"
                style={{ color: col.hex, border: `1px solid ${col.hex}40`, background: `${col.hex}10` }}
              >
                {watch('category')}
              </span>
            )
          })()}
        </div>

        <div>
          <label className={LABEL}>Zorluk</label>
          <div className="flex gap-1.5">
            {DIFFICULTY_OPTS.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setValue('difficulty', d.value, { shouldValidate: true })}
                className={`font-terminal px-2.5 py-1 text-xs transition-all ${
                  difficulty === d.value
                    ? d.color
                    : 'border border-cyber-border text-cyber-cyan opacity-30 hover:opacity-60'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={LABEL}>Puan</label>
          <input
            type="number"
            min={1}
            max={100}
            className="w-16 bg-transparent font-terminal text-sm text-cyber-cyan border-b border-cyber-border pb-1.5 focus:outline-none focus:border-cyber-cyan transition-colors"
            {...register('points', { valueAsNumber: true })}
          />
          {errors.points && (
            <p className="font-terminal text-xs text-cyber-red mt-1">{errors.points.message}</p>
          )}
        </div>
      </div>

      <div className={DIVIDER} />

      <div className="flex flex-col gap-5">
        <div>
          <label className={LABEL}>
            Örnek cevap <span className="normal-case opacity-40 font-normal">(opsiyonel)</span>
          </label>
          <SampleAnswerEditor
            value={watch('sampleAnswer') ?? ''}
            onChange={(v) => setValue('sampleAnswer', v, { shouldDirty: true })}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={() => navigate('/questions')}>İptal</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Kaydediliyor...' : existing ? 'Güncelle' : 'Kaydet'}
        </Button>
      </div>
    </form>
  )
}

/* ─── Router ──────────────────────────────────────────────────────────── */
export function QuestionEditor({ type, existing }: Props) {
  if (type === 'multiple_choice') return <MultipleChoiceEditor existing={existing} />
  return <OpenEndedEditor existing={existing} />
}
