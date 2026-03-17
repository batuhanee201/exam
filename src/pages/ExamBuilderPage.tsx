import { useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useExamStore } from '../store/examStore'
import { useQuestionStore } from '../store/questionStore'
import { useCategoryStore } from '../store/categoryStore'
import { useModeStore } from '../store/modeStore'
import { examSchema, type ExamFormData } from '../lib/validators/examSchema'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { QuestionPreviewPopup } from '../components/question/QuestionPreviewPopup'
import { DIFFICULTY_COLORS, DIFFICULTY_LABELS } from '../lib/utils'
import { Breadcrumb } from '../components/ui/Breadcrumb'
import { getCategoryColor } from '../lib/categoryColors'
import type { Question } from '../types/question.types'

interface PoolGroup {
  key: string
  label: string
  color: string
  questions: Question[]
}

export function ExamBuilderPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addExam, updateExam, getById } = useExamStore()
  const allQuestions = useQuestionStore((s) => s.questions)
  const storeCategories = useCategoryStore((s) => s.categories)
  const mode = useModeStore((s) => s.mode!)

  const existing = id ? getById(id) : undefined
  const [selectedIds, setSelectedIds] = useState<string[]>(existing?.questionIds ?? [])
  const [search, setSearch] = useState('')
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set())

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExamFormData>({
    resolver: zodResolver(examSchema),
    defaultValues: existing
      ? { title: existing.title, description: existing.description, timeLimitMin: existing.timeLimitMin }
      : { timeLimitMin: null },
  })

  const filtered = allQuestions.filter((q) =>
    q.text.toLowerCase().includes(search.toLowerCase())
  )

  const groups = useMemo<PoolGroup[]>(() => {
    const map = new Map<string, Question[]>()
    filtered.forEach((q) => {
      const key = q.category || '__none__'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(q)
    })

    const result: PoolGroup[] = []
    storeCategories.forEach((cat) => {
      const qs = map.get(cat.name)
      if (qs && qs.length > 0) {
        result.push({ key: cat.name, label: cat.name, color: cat.color, questions: qs })
        map.delete(cat.name)
      }
    })
    map.forEach((qs, key) => {
      if (key !== '__none__') {
        result.push({ key, label: key, color: 'slate', questions: qs })
      }
    })
    const uncategorized = map.get('__none__')
    if (uncategorized && uncategorized.length > 0) {
      result.push({ key: '__none__', label: 'Kategorisiz', color: 'slate', questions: uncategorized })
    }
    return result
  }, [filtered, storeCategories])

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  const isGroupOpen = (key: string) => !!search || openGroups.has(key)

  const toggleAllInGroup = (ids: string[], allSelected: boolean) => {
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)))
    } else {
      setSelectedIds((prev) => [...prev, ...ids.filter((id) => !prev.includes(id))])
    }
  }

  const toggle = (qId: string) => {
    setSelectedIds((prev) =>
      prev.includes(qId) ? prev.filter((x) => x !== qId) : [...prev, qId]
    )
  }

  const getCatStyle = (catName?: string) => {
    const cat = storeCategories.find((c) => c.name === catName)
    return getCategoryColor(cat?.color ?? 'slate')
  }

  const saveExam = async (data: ExamFormData, status: 'draft' | 'published') => {
    if (existing) {
      await updateExam(existing.id, { ...data, questionIds: selectedIds, status })
    } else {
      await addExam({ ...data, mode, questionIds: selectedIds, status, description: data.description ?? '' })
    }
    navigate('/exams')
  }

  const onSubmit = (data: ExamFormData) => saveExam(data, 'published')

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Breadcrumb crumbs={[
          { label: 'Ana Sayfa', to: '/' },
          { label: 'Testler', to: '/exams' },
          { label: existing ? 'Testi Düzenle' : 'Yeni Test Oluştur' },
        ]} />
        <h1 className="font-display text-xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 15px #00f5ff' }}>
          &gt;_ {existing ? 'TESTİ DÜZENLE' : 'YENİ TEST OLUŞTUR'}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: test details + selected questions */}
        <div className="flex flex-col gap-5">
          <div className="p-5 flex flex-col gap-4" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
            <h2 className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-60">&gt; Test Bilgileri</h2>
            <Input
              label="Test Başlığı"
              id="title"
              placeholder="ör. Matematik Sınavı 1"
              error={errors.title?.message}
              {...register('title')}
            />
            <Textarea
              label="Açıklama (opsiyonel)"
              id="description"
              rows={2}
              placeholder="Test hakkında kısa bir açıklama..."
              {...register('description')}
            />
            <Input
              label="Süre Sınırı (dakika, opsiyonel)"
              id="timeLimitMin"
              type="number"
              min={1}
              max={300}
              placeholder="Boş bırakırsanız süresiz"
              {...register('timeLimitMin', {
                setValueAs: (v) => {
                  if (v === '' || v === null || v === undefined) return null
                  const n = Number(v)
                  return isNaN(n) ? null : n
                },
              })}
            />
          </div>

          {/* Selected questions */}
          <div className="p-5" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
            <h2 className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-60 mb-3">
              &gt; Seçilen Sorular ({selectedIds.length})
            </h2>
            {selectedIds.length === 0 ? (
              <p className="font-terminal text-xs opacity-30 text-cyber-cyan">Sağdan soru seçin</p>
            ) : (
              <div className="flex flex-col gap-2">
                {selectedIds.map((qId, idx) => {
                  const q = allQuestions.find((x) => x.id === qId)
                  if (!q) return null
                  const c = getCatStyle(q.category)
                  return (
                    <div key={qId} className="flex items-start gap-2 font-terminal text-sm">
                      <span
                        className="w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                        style={{ background: '#00f5ff20', color: '#00f5ff', border: '1px solid #00f5ff40' }}
                      >
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-cyber-cyan opacity-70 truncate">{q.text}</p>
                        {q.category && (
                          <span
                            className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 mt-0.5"
                            style={{ color: c.hex, border: `1px solid ${c.hex}40`, background: `${c.hex}10` }}
                          >
                            <span className="w-1 h-1 rounded-full" style={{ background: c.hex }} />
                            {q.category}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="font-terminal text-xs shrink-0 mt-1 opacity-40 hover:opacity-100 transition-opacity"
                        style={{ color: '#ff003c' }}
                        onClick={() => toggle(qId)}
                      >
                        ✕
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={selectedIds.length === 0}>Yayınla</Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleSubmit((data) => saveExam(data, 'draft'))}
            >
              Taslak Kaydet
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/exams')}>
              İptal
            </Button>
          </div>
        </div>

        {/* Right: question pool */}
        <div className="p-5 flex flex-col gap-3" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-60">&gt; Soru Havuzu</h2>
            <span className="font-terminal text-xs opacity-30 text-cyber-cyan">{filtered.length} soru</span>
          </div>
          <Input
            placeholder="Soru ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[520px] -mx-1 px-1">
            {groups.length === 0 && (
              <p className="font-terminal text-xs opacity-30 text-cyber-cyan text-center py-6">Soru bulunamadı</p>
            )}
            {groups.map((group) => {
              const c = getCategoryColor(group.color)
              const open = isGroupOpen(group.key)

              return (
                <div
                  key={group.key}
                  className="overflow-hidden" style={{ border: '1px solid #1e1e42', borderLeft: `4px solid ${c.hex}` }}
                >
                  {(() => {
                    const groupIds = group.questions.map((q) => q.id)
                    const allSelected = groupIds.every((id) => selectedIds.includes(id))
                    return (
                      <div
                        className="flex items-center gap-2 px-3 py-2 transition-colors"
                        style={{ background: open ? `${c.hex}05` : undefined }}
                      >
                        {/* Accordion toggle */}
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.key)}
                          className="flex items-center gap-2 flex-1 min-w-0 text-left"
                        >
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: c.hex }} />
                          <span className="font-terminal text-xs truncate" style={{ color: c.hex }}>
                            {group.label}
                          </span>
                          <span
                            className="font-terminal text-xs px-1.5 py-0.5 shrink-0"
                            style={{ color: c.hex, border: `1px solid ${c.hex}40`, background: `${c.hex}10` }}
                          >
                            {group.questions.length}
                          </span>
                        </button>

                        {/* Bulk add/remove */}
                        <button
                          type="button"
                          onClick={() => toggleAllInGroup(groupIds, allSelected)}
                          className="shrink-0 font-terminal text-xs px-2 py-1 transition-all"
                          style={
                            allSelected
                              ? { color: '#ff003c', border: '1px solid #ff003c40', background: '#ff003c10' }
                              : { color: '#00f5ff', border: '1px solid #00f5ff40', background: '#00f5ff10' }
                          }
                        >
                          {allSelected ? '− Tümünü çıkar' : '+ Tümünü ekle'}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleGroup(group.key)}
                          className="shrink-0 font-terminal text-xs pl-1 transition-transform duration-200"
                          style={{ color: c.hex, transform: open ? 'rotate(180deg)' : undefined }}
                        >
                          ▾
                        </button>
                      </div>
                    )
                  })()}

                  {open && (
                    <div className="flex flex-col gap-1.5 p-2" style={{ borderTop: '1px solid #1e1e42' }}>
                      {group.questions.map((q) => {
                        const selected = selectedIds.includes(q.id)
                        return (
                          <QuestionPreviewPopup key={q.id} question={q}>
                            <button
                              type="button"
                              onClick={() => toggle(q.id)}
                              className="w-full text-left p-3 font-terminal text-xs transition-all"
                              style={
                                selected
                                  ? { border: `1px solid ${c.hex}60`, background: `${c.hex}10` }
                                  : { border: '1px solid #1e1e42', background: '#050510', opacity: 0.7 }
                              }
                            >
                              <div className="flex items-start gap-2">
                                <div
                                  className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center text-xs font-bold transition-all"
                                  style={
                                    selected
                                      ? { background: c.hex, color: '#050510', boxShadow: `0 0 6px ${c.hex}` }
                                      : { border: '1px solid #1e1e42' }
                                  }
                                >
                                  {selected ? '✓' : ''}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-cyber-cyan line-clamp-2 whitespace-pre-wrap">{q.text}</p>
                                  <div className="flex gap-1 mt-1.5 flex-wrap">
                                    <Badge className={`font-terminal text-xs ${DIFFICULTY_COLORS[q.difficulty]}`}>
                                      {DIFFICULTY_LABELS[q.difficulty]}
                                    </Badge>
                                    <Badge className="font-terminal text-xs text-cyber-cyan/40 border border-cyber-border">
                                      {q.type === 'multiple_choice' ? '5 Şıklı' : 'Paragraf'}
                                    </Badge>
                                    <Badge className="font-terminal text-xs text-cyber-cyan/40 border border-cyber-border">
                                      {q.points} puan
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            </button>
                          </QuestionPreviewPopup>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </form>
    </div>
  )
}
