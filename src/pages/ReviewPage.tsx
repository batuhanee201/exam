import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuestionStore } from '../store/questionStore'
import { useCategoryStore } from '../store/categoryStore'
import { useActivityStore } from '../store/activityStore'
import { getCategoryColor } from '../lib/categoryColors'
import { Button } from '../components/ui/Button'
import type { Question } from '../types/question.types'

const GOAL_KEY = 'review-daily-goal'
const RESET_KEY = 'review-progress-reset'

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

type Phase = 'setup' | 'session' | 'done'

export function ReviewPage() {
  const navigate = useNavigate()
  const allQuestions = useQuestionStore((s) => s.questions)
  const storeCategories = useCategoryStore((s) => s.categories)
  const logEvent = useActivityStore((s) => s.logEvent)

  const [selectedCats, setSelectedCats] = useState<Set<string>>(new Set())
  const [phase, setPhase] = useState<Phase>('setup')
  const [goal, setGoal] = useState<number>(() => Number(localStorage.getItem(GOAL_KEY) ?? 20))
  const [resetAt, setResetAt] = useState<string>(() => localStorage.getItem(RESET_KEY) ?? '')
  const events = useActivityStore((s) => s.events)
  const todayReviews = useMemo(
    () => events.filter((e) => {
      if (e.type !== 'flashcard_reviewed') return false
      if (resetAt && e.timestamp <= resetAt) return false
      return true
    }).length,
    [events, resetAt]
  )

  useEffect(() => { localStorage.setItem(GOAL_KEY, String(goal)) }, [goal])

  const resetProgress = () => {
    const now = new Date().toISOString()
    localStorage.setItem(RESET_KEY, now)
    setResetAt(now)
  }

  const [cards, setCards] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [known, setKnown] = useState<string[]>([])
  const [repeatCounts, setRepeatCounts] = useState<Record<string, number>>({})
  const [unknown, setUnknown] = useState<string[]>([])

  // Tekrar modunda sadece paragraf soruları (open_ended)
  const openEndedQuestions = useMemo(
    () => allQuestions.filter((q) => q.type === 'open_ended'),
    [allQuestions]
  )

  const categoryNames = useMemo(
    () => [...new Set(openEndedQuestions.map((q) => q.category).filter(Boolean))],
    [openEndedQuestions]
  )

  const toggleCat = (name: string) =>
    setSelectedCats((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })

  const previewCount = openEndedQuestions.filter((q) => selectedCats.has(q.category)).length

  const startSession = () => {
    const filtered = openEndedQuestions.filter((q) => selectedCats.has(q.category))
    setCards(shuffleArray(filtered))
    setIndex(0)
    setRevealed(false)
    setKnown([])
    setRepeatCounts({})
    setUnknown([])
    setPhase('session')
  }

  const advance = () => {
    if (index + 1 >= cards.length) {
      setPhase('done')
    } else {
      setIndex((i) => i + 1)
      setRevealed(false)
    }
  }

  const skip = () => advance()

  const mark = (result: 'known' | 'repeat' | 'unknown') => {
    const card = cards[index]
    logEvent({ type: 'flashcard_reviewed', mode: card.mode, category: card.category, result })

    if (result === 'repeat') {
      setRepeatCounts((p) => ({ ...p, [card.id]: (p[card.id] ?? 0) + 1 }))
      return // kartı geçme, yerinde kal
    }

    if (result === 'known') setKnown((p) => [...p, card.id])
    else setUnknown((p) => [...p, card.id])
    advance()
  }

  const restart = () => {
    setPhase('setup')
    setSelectedCats(new Set())
  }

  /* ─── Setup ──────────────────────────────────────────────── */
  if (phase === 'setup') {
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-6">
        <div>
          <h1 className="font-display text-xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 15px #00f5ff' }}>
            &gt;_ TEKRAR MODU
          </h1>
          <p className="font-terminal text-xs opacity-40 text-cyber-cyan mt-1 tracking-wider">
            Kategorileri seç, kartları çevirerek cevapları kontrol et.
          </p>
        </div>

        <div className="flex flex-col gap-4 p-5" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-60">&gt; Kategori Seç</h2>
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedCats(new Set(categoryNames))}
                className="font-terminal text-xs opacity-50 hover:opacity-100 transition-opacity text-cyber-cyan"
              >
                Tümünü Seç
              </button>
              <button
                onClick={() => setSelectedCats(new Set())}
                className="font-terminal text-xs opacity-30 hover:opacity-60 transition-opacity text-cyber-cyan"
              >
                Temizle
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {storeCategories.map((cat) => {
              const count = openEndedQuestions.filter((q) => q.category === cat.name).length
              if (count === 0) return null
              const c = getCategoryColor(cat.color)
              const selected = selectedCats.has(cat.name)
              return (
                <button
                  key={cat.id}
                  onClick={() => toggleCat(cat.name)}
                  className="flex items-center gap-3 p-3 text-left transition-all"
                  style={
                    selected
                      ? { border: `1px solid ${c.hex}60`, background: `${c.hex}10`, boxShadow: `0 0 10px ${c.hex}10` }
                      : { border: '1px solid #1e1e42', background: '#050510', opacity: 0.6 }
                  }
                >
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.hex }} />
                  <span className="flex-1 font-terminal text-sm" style={{ color: c.hex }}>
                    {cat.name}
                  </span>
                  <span
                    className="font-terminal text-xs px-2 py-0.5"
                    style={{ color: c.hex, border: `1px solid ${c.hex}40`, background: `${c.hex}10` }}
                  >
                    {count} soru
                  </span>
                  <div
                    className="w-4 h-4 flex items-center justify-center shrink-0 font-terminal text-xs font-bold transition-all"
                    style={
                      selected
                        ? { background: c.hex, color: '#050510', boxShadow: `0 0 6px ${c.hex}` }
                        : { border: `1px solid #1e1e42`, color: 'transparent' }
                    }
                  >
                    ✓
                  </div>
                </button>
              )
            })}
          </div>

          {/* Günlük Hedef */}
          <div className="flex flex-col gap-3 pt-4" style={{ borderTop: '1px solid #1e1e42' }}>
            <div className="flex items-center justify-between">
              <span className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-60">&gt; Günlük Hedef</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setGoal((g) => Math.max(5, g - 5))}
                  className="w-7 h-7 font-terminal text-base font-bold transition-all"
                  style={{ border: '1px solid #1e1e42', color: '#00f5ff', background: '#050510' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#00f5ff' }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#1e1e42' }}
                >−</button>
                <span className="font-display text-xl font-black text-cyber-cyan tabular-nums w-14 text-center" style={{ textShadow: '0 0 8px #00f5ff' }}>
                  {goal}
                </span>
                <button
                  onClick={() => setGoal((g) => g + 5)}
                  className="w-7 h-7 font-terminal text-base font-bold transition-all"
                  style={{ border: '1px solid #1e1e42', color: '#00f5ff', background: '#050510' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#00f5ff' }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#1e1e42' }}
                >+</button>
              </div>
            </div>

            {/* Today's progress toward goal */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="font-terminal text-xs opacity-40 text-cyber-cyan">Yapılan tekrar</span>
                <div className="flex items-center gap-3">
                  <span
                    className="font-terminal text-xs tabular-nums font-bold"
                    style={{ color: todayReviews >= goal ? '#00ff88' : '#00f5ff' }}
                  >
                    {todayReviews} / {goal}
                  </span>
                  {todayReviews > 0 && (
                    <button
                      onClick={resetProgress}
                      className="font-terminal text-xs opacity-30 hover:opacity-80 transition-opacity"
                      style={{ color: '#ff003c' }}
                      title="Sayacı sıfırla"
                    >
                      ↺ Sıfırla
                    </button>
                  )}
                </div>
              </div>
              <div className="h-2 relative" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (todayReviews / goal) * 100)}%`,
                    background: todayReviews >= goal ? '#00ff88' : '#00f5ff',
                    boxShadow: `0 0 8px ${todayReviews >= goal ? '#00ff88' : '#00f5ff'}`,
                  }}
                />
              </div>
              {todayReviews >= goal && (
                <p className="font-terminal text-xs mt-1.5 text-center" style={{ color: '#00ff88' }}>
                  ✓ Hedef tamamlandı
                </p>
              )}
            </div>
          </div>

          <Button onClick={startSession} disabled={previewCount === 0}>
            Başlat — {previewCount} kart
          </Button>
        </div>
      </div>
    )
  }

  /* ─── Done ───────────────────────────────────────────────── */
  if (phase === 'done') {
    const pct = Math.round((known.length / cards.length) * 100)
    const scoreColor = pct >= 70 ? '#00ff88' : pct >= 50 ? '#ffee00' : '#ff003c'
    return (
      <div className="max-w-md mx-auto">
        <div
          className="p-8 text-center flex flex-col gap-6 relative"
          style={{ background: '#0a0a1a', border: `1px solid ${scoreColor}40`, boxShadow: `0 0 30px ${scoreColor}10` }}
        >
          <div className="absolute top-3 left-3 w-4 h-4 border-t border-l" style={{ borderColor: scoreColor }} />
          <div className="absolute top-3 right-3 w-4 h-4 border-t border-r" style={{ borderColor: scoreColor }} />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l" style={{ borderColor: scoreColor }} />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r" style={{ borderColor: scoreColor }} />

          <div>
            <p className="font-display text-4xl font-black" style={{ color: scoreColor, textShadow: `0 0 20px ${scoreColor}` }}>
              {pct}%
            </p>
            <p className="font-terminal text-xs opacity-50 text-cyber-cyan mt-2">
              {cards.length} kartın <span className="opacity-100 text-cyber-cyan">{known.length}</span> tanesini bildin
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="py-4" style={{ border: '1px solid #00ff8830', background: '#00ff8808' }}>
              <p className="font-display text-3xl font-black" style={{ color: '#00ff88', textShadow: '0 0 8px #00ff88' }}>{known.length}</p>
              <p className="font-terminal text-xs opacity-60 mt-1" style={{ color: '#00ff88' }}>Bildim</p>
            </div>
            <div className="py-4" style={{ border: '1px solid #ffee0030', background: '#ffee0008' }}>
              <p className="font-display text-3xl font-black" style={{ color: '#ffee00', textShadow: '0 0 8px #ffee00' }}>{Object.values(repeatCounts).reduce((a, b) => a + b, 0)}</p>
              <p className="font-terminal text-xs opacity-60 mt-1" style={{ color: '#ffee00' }}>Tekrar</p>
            </div>
            <div className="py-4" style={{ border: '1px solid #ff003c30', background: '#ff003c08' }}>
              <p className="font-display text-3xl font-black" style={{ color: '#ff003c', textShadow: '0 0 8px #ff003c' }}>{unknown.length}</p>
              <p className="font-terminal text-xs opacity-60 mt-1" style={{ color: '#ff003c' }}>Bilmedim</p>
            </div>
          </div>

          {/* Goal status */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <span className="font-terminal text-xs opacity-40 text-cyber-cyan">Günlük Hedef</span>
              <span className="font-terminal text-xs tabular-nums font-bold" style={{ color: todayReviews >= goal ? '#00ff88' : '#00f5ff' }}>
                {todayReviews} / {goal}
              </span>
            </div>
            <div className="h-2 relative" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
              <div
                className="h-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (todayReviews / goal) * 100)}%`,
                  background: todayReviews >= goal ? '#00ff88' : '#bf00ff',
                  boxShadow: `0 0 8px ${todayReviews >= goal ? '#00ff88' : '#bf00ff'}`,
                }}
              />
            </div>
            {todayReviews >= goal && (
              <p className="font-terminal text-xs text-center" style={{ color: '#00ff88' }}>✓ Günlük hedef tamamlandı!</p>
            )}
          </div>

          <div className="flex gap-3">
            <Button onClick={restart} variant="outline" className="flex-1">Yeni Tur</Button>
            <Button onClick={() => navigate('/')} variant="ghost" className="flex-1">Ana Sayfa</Button>
          </div>
        </div>
      </div>
    )
  }

  /* ─── Session ────────────────────────────────────────────── */
  const currentCard = cards[index]
  const cardProgress = (index / cards.length) * 100
  const goalProgress = Math.min(100, (todayReviews / goal) * 100)
  const goalDone = todayReviews >= goal

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-4">
      {/* Progress */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-3">
          <span className="font-terminal text-xs opacity-40 text-cyber-cyan tabular-nums shrink-0">
            {index + 1} / {cards.length}
          </span>
          <div className="flex-1 h-1" style={{ background: '#1e1e42' }}>
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${cardProgress}%`, background: '#00f5ff', boxShadow: '0 0 8px #00f5ff' }}
            />
          </div>
          <button
            onClick={restart}
            className="font-terminal text-xs opacity-30 hover:opacity-70 transition-opacity text-cyber-cyan shrink-0"
          >
            Çıkış
          </button>
        </div>
        {/* Goal bar */}
        <div className="flex items-center gap-3">
          <span className="font-terminal text-xs tabular-nums shrink-0" style={{ color: goalDone ? '#00ff88' : '#00f5ff', opacity: 0.7 }}>
            {goalDone ? '✓' : ''} Hedef {todayReviews}/{goal}
          </span>
          <div className="flex-1 h-1" style={{ background: '#1e1e42' }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${goalProgress}%`,
                background: goalDone ? '#00ff88' : '#bf00ff',
                boxShadow: `0 0 6px ${goalDone ? '#00ff88' : '#bf00ff'}`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Card */}
      <div style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
        {/* Question */}
        <div className="p-6">
          {currentCard.category && (() => {
            const cat = storeCategories.find((c) => c.name === currentCard.category)
            const col = getCategoryColor(cat?.color ?? 'slate')
            return (
              <span
                className="inline-flex items-center gap-1 font-terminal text-xs px-2 py-0.5 mb-3"
                style={{ color: col.hex, border: `1px solid ${col.hex}40`, background: `${col.hex}10` }}
              >
                <span className="w-1 h-1 rounded-full" style={{ background: col.hex }} />
                {currentCard.category}
              </span>
            )
          })()}
          {(repeatCounts[currentCard.id] ?? 0) > 0 && (
            <div className="inline-flex items-center gap-1 font-terminal text-xs px-2 py-0.5 mb-3 ml-1" style={{ color: '#ffee00', border: '1px solid #ffee0040', background: '#ffee0010' }}>
              <span>↺</span>
              <span>{repeatCounts[currentCard.id]}× tekrar</span>
            </div>
          )}
          <p className="font-terminal text-sm text-cyber-cyan whitespace-pre-wrap leading-relaxed">
            {currentCard.text}
          </p>
        </div>

        {!revealed ? (
          <div className="px-6 pb-6">
            {(() => {
              const count = currentCard.sampleAnswer
                ? currentCard.sampleAnswer.split('\n').filter((l) => l.trim()).length
                : 0
              return count > 1 ? (
                <p className="font-terminal text-xs mb-3 opacity-50" style={{ color: '#ffee00' }}>
                  💡 {count} madde
                </p>
              ) : null
            })()}
            <button
              onClick={() => setRevealed(true)}
              className="w-full py-3 font-terminal text-sm transition-all"
              style={{ border: '2px dashed #1e1e42', color: '#00f5ff', opacity: 0.4 }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; (e.currentTarget as HTMLElement).style.borderColor = '#00f5ff' }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0.4'; (e.currentTarget as HTMLElement).style.borderColor = '#1e1e42' }}
            >
              Cevabı Gör
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-4" style={{ borderTop: '1px solid #1e1e42', background: '#00ff8808' }}>
              {currentCard.type === 'multiple_choice' ? (
                <div className="flex items-start gap-3">
                  <div
                    className="w-6 h-6 flex items-center justify-center text-xs font-bold font-terminal shrink-0 mt-0.5"
                    style={{ background: '#00ff88', color: '#050510', boxShadow: '0 0 8px #00ff88' }}
                  >
                    ✓
                  </div>
                  <div>
                    <p className="font-terminal text-xs tracking-wider mb-1" style={{ color: '#00ff88', opacity: 0.7 }}>
                      DOĞRU CEVAP
                    </p>
                    <p className="font-terminal text-sm" style={{ color: '#00ff88' }}>
                      {currentCard.correctOption}{')'} {currentCard.options?.[currentCard.correctOption!]}
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-terminal text-xs tracking-wider mb-1" style={{ color: '#00ff88', opacity: 0.7 }}>
                    ÖRNEK CEVAP
                  </p>
                  <p className="font-terminal text-sm text-cyber-cyan opacity-70 whitespace-pre-wrap leading-relaxed">
                    {currentCard.sampleAnswer || '—'}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-0" style={{ borderTop: '1px solid #1e1e42' }}>
              <button
                onClick={() => mark('unknown')}
                className="py-4 font-terminal text-sm font-bold transition-all"
                style={{ color: '#ff003c', background: '#ff003c08', borderRight: '1px solid #1e1e42' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#ff003c15' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '#ff003c08' }}
              >
                ✗ Bilmedim
              </button>
              <button
                onClick={() => mark('repeat')}
                className="py-4 font-terminal text-sm font-bold transition-all relative"
                style={{ color: '#ffee00', background: '#ffee0008', borderRight: '1px solid #1e1e42' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#ffee0015' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '#ffee0008' }}
              >
                ↺ Tekrar
                {(repeatCounts[currentCard.id] ?? 0) > 0 && (
                  <span className="absolute top-1.5 right-1.5 font-terminal text-xs w-4 h-4 flex items-center justify-center rounded-full" style={{ background: '#ffee00', color: '#050510', fontSize: '9px', fontWeight: 'bold' }}>
                    {repeatCounts[currentCard.id]}
                  </span>
                )}
              </button>
              <button
                onClick={() => mark('known')}
                className="py-4 font-terminal text-sm font-bold transition-all"
                style={{ color: '#00ff88', background: '#00ff8808' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#00ff8815' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '#00ff8808' }}
              >
                ✓ Bildim
              </button>
            </div>
            <div style={{ borderTop: '1px solid #1e1e4250' }}>
              <button
                onClick={skip}
                className="w-full py-2 font-terminal text-xs transition-all opacity-30 hover:opacity-70"
                style={{ color: '#00f5ff' }}
              >
                → Geç
              </button>
            </div>
          </>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Bildim',  value: known.length,         color: '#00ff88' },
          { label: 'Tekrar',  value: Object.values(repeatCounts).reduce((a, b) => a + b, 0), color: '#ffee00' },
          { label: 'Bilmedim',value: unknown.length,        color: '#ff003c' },
          { label: 'Kaldı',   value: cards.length - index - 1, color: '#00f5ff' },
        ].map((s) => (
          <div key={s.label} className="px-4 py-3 text-center" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
            <p className="font-display text-lg font-black" style={{ color: s.color }}>{s.value}</p>
            <p className="font-terminal text-xs opacity-40 mt-0.5" style={{ color: s.color }}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
