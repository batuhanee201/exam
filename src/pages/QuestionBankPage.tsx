import { useRef, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuestionStore } from '../store/questionStore'
import { useCategoryStore } from '../store/categoryStore'
import { useModeStore } from '../store/modeStore'
import { QuestionCard } from '../components/question/QuestionCard'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { PageLoader } from '../components/ui/Skeleton'
import { exportQuestionsAsJSON, importQuestionsFromJSON } from '../lib/importExport'
import { toast } from '../components/ui/Toast'
import { getCategoryColor } from '../lib/categoryColors'
import type { Question } from '../types/question.types'

const typeOptions = [
  { value: 'all', label: 'Tüm Tipler' },
  { value: 'multiple_choice', label: '5 Şıklı' },
  { value: 'open_ended', label: 'Paragraf' },
]

const difficultyOptions = [
  { value: 'all', label: 'Tüm Zorluklar' },
  { value: 'easy', label: 'Kolay' },
  { value: 'medium', label: 'Orta' },
  { value: 'hard', label: 'Zor' },
]

interface Group {
  key: string
  label: string
  color: string
  questions: Question[]
}

export function QuestionBankPage() {
  const navigate = useNavigate()
  const { filters, setFilter, getFiltered, loading, questions: allQuestions, addQuestion } = useQuestionStore()
  const storeCategories = useCategoryStore((s) => s.categories)
  const mode = useModeStore((s) => s.mode!)
  const questions = getFiltered()
  const importRef = useRef<HTMLInputElement>(null)

  const hasFilter = filters.search !== '' || filters.type !== 'all' || filters.difficulty !== 'all'
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set())
  const [activeCat, setActiveCat] = useState<string | null>(null)

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  const isOpen = (key: string) =>
    hasFilter || (activeCat !== null && activeCat === key) || openGroups.has(key)

  const groups = useMemo<Group[]>(() => {
    const map = new Map<string, Question[]>()
    questions.forEach((q) => {
      const key = q.category || '__none__'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(q)
    })
    const result: Group[] = []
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
  }, [questions, storeCategories])

  const visibleGroups = activeCat ? groups.filter((g) => g.key === activeCat) : groups

  const handleExport = () => {
    if (allQuestions.length === 0) { toast.warning('Dışa aktarılacak soru yok'); return }
    exportQuestionsAsJSON(allQuestions)
    toast.success(`${allQuestions.length} soru dışa aktarıldı`)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const imported = await importQuestionsFromJSON(file)
      let count = 0
      for (const q of imported) {
        const { id: _id, createdAt: _c, updatedAt: _u, ...data } = q
        await addQuestion({ ...data, mode })
        count++
      }
      toast.success(`${count} soru içe aktarıldı`)
    } catch {
      toast.error('Dosya geçersiz veya okunamadı')
    }
    e.target.value = ''
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 15px #00f5ff' }}>
            &gt;_ SORU HAVUZU
          </h1>
          <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-0.5">{questions.length} soru</p>
        </div>
        <div className="flex gap-2">
          <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          <Button variant="outline" size="sm" onClick={() => importRef.current?.click()}>İçe Aktar</Button>
          <Button variant="outline" size="sm" onClick={handleExport}>Dışa Aktar</Button>
          <Button onClick={() => navigate('/questions/new')}>+ Yeni Soru</Button>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
        <Input
          placeholder="Soru ara..."
          value={filters.search}
          onChange={(e) => setFilter({ search: e.target.value })}
        />
        <Select
          options={typeOptions}
          value={filters.type}
          onChange={(e) => setFilter({ type: e.target.value as typeof filters.type })}
        />
        <Select
          options={difficultyOptions}
          value={filters.difficulty}
          onChange={(e) => setFilter({ difficulty: e.target.value as typeof filters.difficulty })}
        />
      </div>

      {/* Category chip filters */}
      {!loading && groups.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveCat(null)}
            className="font-terminal px-3 py-1 text-xs tracking-wider transition-all"
            style={
              activeCat === null
                ? { background: '#00f5ff', color: '#050510', boxShadow: '0 0 10px #00f5ff' }
                : { border: '1px solid #1e1e42', color: '#00f5ff', opacity: 0.5 }
            }
          >
            Tümü
          </button>
          {groups.map((group) => {
            const c = getCategoryColor(group.color)
            const active = activeCat === group.key
            return (
              <button
                key={group.key}
                onClick={() => setActiveCat(active ? null : group.key)}
                className="font-terminal px-3 py-1 text-xs tracking-wider transition-all flex items-center gap-1.5"
                style={
                  active
                    ? { background: `${c.hex}20`, color: c.hex, border: `1px solid ${c.hex}60`, boxShadow: `0 0 8px ${c.hex}20` }
                    : { border: '1px solid #1e1e42', color: '#00f5ff', opacity: 0.5 }
                }
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.hex }} />
                {group.label}
                <span className="opacity-60">{group.questions.length}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Accordion groups */}
      {loading ? (
        <PageLoader />
      ) : questions.length === 0 ? (
        <div className="text-center py-16 font-terminal text-cyber-cyan opacity-40">
          <p className="text-4xl mb-3 opacity-60">◈</p>
          <p>{hasFilter ? 'Filtreyle eşleşen soru bulunamadı' : 'Henüz soru yok'}</p>
          {!hasFilter && <p className="text-xs mt-1">Yeni Soru butonuna tıklayarak başlayın</p>}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {visibleGroups.map((group) => {
            const c = getCategoryColor(group.color)
            const open = isOpen(group.key)
            return (
              <div
                key={group.key}
                className="overflow-hidden transition-all" style={{ background: '#0a0a1a', border: '1px solid #1e1e42', borderLeft: `4px solid ${c.hex}` }}
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors"
                  style={{ background: open ? `${c.hex}05` : undefined }}
                >
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.hex }} />
                  <span className="font-terminal text-sm flex-1" style={{ color: c.hex }}>
                    {group.label}
                  </span>
                  <span
                    className="font-terminal text-xs px-2 py-0.5"
                    style={{ color: c.hex, border: `1px solid ${c.hex}40`, background: `${c.hex}10` }}
                  >
                    {group.questions.length} soru
                  </span>
                  <span
                    className="font-terminal text-xs transition-transform duration-200"
                    style={{ color: c.hex, transform: open ? 'rotate(180deg)' : undefined }}
                  >
                    ▾
                  </span>
                </button>

                {open && (
                  <div className="px-4 py-3 flex flex-col gap-3" style={{ borderTop: '1px solid #1e1e42' }}>
                    {group.questions.map((q) => (
                      <QuestionCard key={q.id} question={q} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
