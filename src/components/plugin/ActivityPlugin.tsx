import { useState, useEffect, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useActivityStore, type ActivityEventType } from '../../store/activityStore'
import { useModeStore } from '../../store/modeStore'
import { useQuestionStore } from '../../store/questionStore'
import { useCategoryStore } from '../../store/categoryStore'
import { getCategoryColor } from '../../lib/categoryColors'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isToday(iso: string): boolean {
  const d = new Date(iso)
  const t = new Date()
  return (
    d.getFullYear() === t.getFullYear() &&
    d.getMonth() === t.getMonth() &&
    d.getDate() === t.getDate()
  )
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'az önce'
  if (mins < 60) return `${mins}dk`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}sa`
  return `${Math.floor(hrs / 24)}g`
}

function formatDuration(secs: number): string {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  const mm = m.toString().padStart(2, '0')
  const ss = s.toString().padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

function useStopwatch() {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setElapsed((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [running])

  const start = () => setRunning(true)
  const stop  = () => setRunning(false)
  const reset = () => { setRunning(false); setElapsed(0) }

  return { elapsed, running, start, stop, reset }
}

// ─── Event meta ───────────────────────────────────────────────────────────────

const EVENT_META: Record<ActivityEventType, { label: string; icon: string; color: string }> = {
  question_added:    { label: 'Soru eklendi',       icon: '+',  color: '#00f5ff' },
  exam_created:      { label: 'Test oluşturuldu',   icon: '⊕',  color: '#bf00ff' },
  exam_completed:    { label: 'Sınav tamamlandı',   icon: '✓',  color: '#00ff88' },
  flashcard_reviewed:{ label: 'Tekrar yapıldı',     icon: '↺',  color: '#ffee00' },
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ActivityPlugin() {
  const [open, setOpen] = useState(false)

  const mode = useModeStore((s) => s.mode!)
  const modeColor = mode === 'GENEL' ? '#bf00ff' : '#00f5ff'

  const { events, clear } = useActivityStore()
  const questions = useQuestionStore((s) => s.questions)
  const categories = useCategoryStore((s) => s.categories)

  const { elapsed, running, start, stop, reset } = useStopwatch()

  // Filter to current mode
  const modeEvents = useMemo(() => events.filter((e) => e.mode === mode), [events, mode])

  // Today's counts
  const todayEvents = useMemo(() => modeEvents.filter((e) => isToday(e.timestamp)), [modeEvents])
  const todayQuestions  = todayEvents.filter((e) => e.type === 'question_added').length
  const todayReviews    = todayEvents.filter((e) => e.type === 'flashcard_reviewed').length
  const todayExams      = todayEvents.filter((e) => e.type === 'exam_completed').length

  // All-time counts
  const reviewEvents = modeEvents.filter((e) => e.type === 'flashcard_reviewed')
  const allReviews = reviewEvents.length
  const allExams   = modeEvents.filter((e) => e.type === 'exam_completed').length

  // Tekrar breakdown (all-time)
  const reviewKnown   = reviewEvents.filter((e) => e.result === 'known').length
  const reviewRepeat  = reviewEvents.filter((e) => e.result === 'repeat').length
  const reviewUnknown = reviewEvents.filter((e) => e.result === 'unknown').length

  // Category breakdown
  const catBreakdown = useMemo(() => {
    return categories
      .map((cat) => ({
        name: cat.name,
        color: cat.color,
        count: questions.filter((q) => q.category === cat.name).length,
      }))
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count)
  }, [categories, questions])

  const maxCount = catBreakdown[0]?.count ?? 1

  // Recent events (last 8)
  const recentEvents = modeEvents.slice(0, 8)

  // Pulse indicator: any event in last 5 min
  const hasRecent = modeEvents.some(
    (e) => Date.now() - new Date(e.timestamp).getTime() < 5 * 60 * 1000
  )

  return (
    <>
      {/* ── Panel ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="fixed bottom-[4.5rem] right-3 sm:right-6 z-40 w-[calc(100vw-1.5rem)] sm:w-[310px] overflow-hidden"
            style={{
              background: '#0a0a1a',
              border: `1px solid ${modeColor}50`,
              boxShadow: `0 0 40px ${modeColor}18, 0 12px 40px rgba(0,0,0,0.85)`,
            }}
          >
            {/* Corner brackets */}
            {(['tl','tr','bl','br'] as const).map((c) => (
              <span
                key={c}
                className="absolute w-3 h-3"
                style={{
                  top: c.startsWith('t') ? 6 : undefined,
                  bottom: c.startsWith('b') ? 6 : undefined,
                  left: c.endsWith('l') ? 6 : undefined,
                  right: c.endsWith('r') ? 6 : undefined,
                  borderTop: c.startsWith('t') ? `1px solid ${modeColor}` : undefined,
                  borderBottom: c.startsWith('b') ? `1px solid ${modeColor}` : undefined,
                  borderLeft: c.endsWith('l') ? `1px solid ${modeColor}` : undefined,
                  borderRight: c.endsWith('r') ? `1px solid ${modeColor}` : undefined,
                }}
              />
            ))}

            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-2.5"
              style={{ borderBottom: '1px solid #1e1e42' }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="font-terminal text-xs font-bold tracking-widest"
                  style={{ color: modeColor }}
                >
                  &gt;_ ACTIVITY
                </span>
                <span
                  className="font-terminal px-1.5 py-0.5 tracking-wider"
                  style={{
                    fontSize: 10,
                    color: modeColor,
                    border: `1px solid ${modeColor}40`,
                    background: `${modeColor}10`,
                  }}
                >
                  {mode}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={clear}
                  className="font-terminal text-xs opacity-25 hover:opacity-70 transition-opacity"
                  style={{ color: '#ff003c' }}
                  title="Geçmişi temizle"
                >
                  ✕
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="font-terminal text-xs opacity-40 hover:opacity-100 transition-opacity"
                  style={{ color: modeColor }}
                >
                  ╳
                </button>
              </div>
            </div>

            {/* Stopwatch */}
            <div
              className="px-4 py-4 flex flex-col items-center gap-3"
              style={{ borderBottom: '1px solid #1e1e42', background: `${modeColor}06` }}
            >
              <p
                className="font-display text-4xl font-black tabular-nums tracking-widest"
                style={{
                  color: running ? modeColor : `${modeColor}60`,
                  textShadow: running ? `0 0 20px ${modeColor}` : 'none',
                  transition: 'color 0.3s, text-shadow 0.3s',
                  letterSpacing: '0.12em',
                }}
              >
                {formatDuration(elapsed)}
              </p>
              <div className="flex items-center gap-2">
                {!running ? (
                  <button
                    onClick={start}
                    className="font-terminal text-xs px-4 py-1.5 tracking-widest transition-all"
                    style={{
                      color: '#050510',
                      background: modeColor,
                      boxShadow: `0 0 12px ${modeColor}60`,
                      clipPath: 'polygon(4px 0%, 100% 0%, calc(100% - 4px) 100%, 0% 100%)',
                    }}
                  >
                    ▶ BAŞLAT
                  </button>
                ) : (
                  <button
                    onClick={stop}
                    className="font-terminal text-xs px-4 py-1.5 tracking-widest transition-all"
                    style={{
                      color: '#ffee00',
                      border: '1px solid #ffee0060',
                      background: '#ffee0010',
                      clipPath: 'polygon(4px 0%, 100% 0%, calc(100% - 4px) 100%, 0% 100%)',
                    }}
                  >
                    ■ DURDUR
                  </button>
                )}
                <button
                  onClick={reset}
                  className="font-terminal text-xs px-3 py-1.5 tracking-widest transition-all opacity-50 hover:opacity-100"
                  style={{
                    color: modeColor,
                    border: `1px solid ${modeColor}30`,
                    clipPath: 'polygon(4px 0%, 100% 0%, calc(100% - 4px) 100%, 0% 100%)',
                  }}
                >
                  ↺ SIFIRLA
                </button>
              </div>
            </div>

            {/* Scrollable body */}
            <div
              className="overflow-y-auto"
              style={{
                maxHeight: '68vh',
                scrollbarWidth: 'thin',
                scrollbarColor: `${modeColor}30 transparent`,
              }}
            >
              {/* Today row */}
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #1e1e42' }}>
                <p
                  className="font-terminal text-xs tracking-widest mb-2.5"
                  style={{ color: modeColor, opacity: 0.4 }}
                >
                  &gt; BUGÜN
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Soru',  value: todayQuestions, color: '#00f5ff' },
                    { label: 'Tekrar',value: todayReviews,   color: '#ffee00' },
                    { label: 'Sınav', value: todayExams,     color: '#00ff88' },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="text-center py-2"
                      style={{ border: `1px solid ${s.color}20`, background: `${s.color}08` }}
                    >
                      <p
                        className="font-display text-2xl font-black"
                        style={{ color: s.color, textShadow: `0 0 10px ${s.color}60` }}
                      >
                        {s.value}
                      </p>
                      <p
                        className="font-terminal text-xs mt-0.5"
                        style={{ color: s.color, opacity: 0.5 }}
                      >
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* All-time mini stats */}
              <div
                className="px-4 py-2.5 flex items-center gap-4"
                style={{ borderBottom: '1px solid #1e1e42' }}
              >
                <p
                  className="font-terminal text-xs tracking-widest"
                  style={{ color: modeColor, opacity: 0.35 }}
                >
                  &gt; TOPLAM
                </p>
                {[
                  { label: 'soru',   value: questions.length, color: '#00f5ff' },
                  { label: 'tekrar', value: allReviews,        color: '#ffee00' },
                  { label: 'sınav',  value: allExams,          color: '#00ff88' },
                ].map((s) => (
                  <span key={s.label} className="font-terminal text-xs" style={{ color: s.color }}>
                    <span className="font-bold">{s.value}</span>
                    <span className="opacity-40 ml-0.5">{s.label}</span>
                  </span>
                ))}
              </div>

              {/* Tekrar breakdown */}
              {allReviews > 0 && (
                <div className="px-4 py-3" style={{ borderBottom: '1px solid #1e1e42' }}>
                  <p
                    className="font-terminal text-xs tracking-widest mb-2.5"
                    style={{ color: '#ffee00', opacity: 0.5 }}
                  >
                    &gt; TEKRAR DAĞILIMI
                  </p>
                  {/* Stacked bar */}
                  <div className="flex h-2 w-full overflow-hidden gap-px mb-2">
                    {reviewKnown > 0 && (
                      <div
                        style={{
                          flex: reviewKnown,
                          background: '#00ff88',
                          boxShadow: '0 0 6px #00ff8880',
                        }}
                      />
                    )}
                    {reviewRepeat > 0 && (
                      <div
                        style={{
                          flex: reviewRepeat,
                          background: '#ffee00',
                          boxShadow: '0 0 6px #ffee0080',
                        }}
                      />
                    )}
                    {reviewUnknown > 0 && (
                      <div
                        style={{
                          flex: reviewUnknown,
                          background: '#ff003c',
                          boxShadow: '0 0 6px #ff003c80',
                        }}
                      />
                    )}
                  </div>
                  <div className="flex justify-between">
                    {[
                      { label: 'Bildim',  value: reviewKnown,   color: '#00ff88' },
                      { label: 'Tekrar',  value: reviewRepeat,  color: '#ffee00' },
                      { label: 'Bilmedim',value: reviewUnknown, color: '#ff003c' },
                    ].map((s) => (
                      <div key={s.label} className="text-center">
                        <p className="font-display text-base font-black" style={{ color: s.color }}>
                          {s.value}
                        </p>
                        <p className="font-terminal" style={{ fontSize: 10, color: s.color, opacity: 0.5 }}>
                          {s.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category breakdown */}
              {catBreakdown.length > 0 && (
                <div className="px-4 py-3" style={{ borderBottom: '1px solid #1e1e42' }}>
                  <p
                    className="font-terminal text-xs tracking-widest mb-2.5"
                    style={{ color: modeColor, opacity: 0.4 }}
                  >
                    &gt; KATEGORİLER
                  </p>
                  <div className="flex flex-col gap-2">
                    {catBreakdown.map((cat) => {
                      const col = getCategoryColor(cat.color)
                      const pct = Math.round((cat.count / maxCount) * 100)
                      return (
                        <div key={cat.name} className="flex items-center gap-2">
                          <span
                            className="font-terminal text-xs shrink-0 w-[72px] truncate"
                            style={{ color: col.hex }}
                          >
                            {cat.name}
                          </span>
                          <div className="flex-1 h-1.5" style={{ background: '#1e1e42' }}>
                            <div
                              className="h-full transition-all duration-700"
                              style={{
                                width: `${pct}%`,
                                background: col.hex,
                                boxShadow: `0 0 6px ${col.hex}80`,
                              }}
                            />
                          </div>
                          <span
                            className="font-terminal text-xs w-5 text-right shrink-0"
                            style={{ color: col.hex, opacity: 0.55 }}
                          >
                            {cat.count}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Recent events log */}
              <div className="px-4 py-3">
                <p
                  className="font-terminal text-xs tracking-widest mb-2.5"
                  style={{ color: modeColor, opacity: 0.4 }}
                >
                  &gt; SON AKTİVİTELER
                </p>
                {recentEvents.length === 0 ? (
                  <p className="font-terminal text-xs opacity-25" style={{ color: modeColor }}>
                    Henüz aktivite kaydı yok
                  </p>
                ) : (
                  <div className="flex flex-col">
                    {recentEvents.map((ev, i) => {
                      const meta = EVENT_META[ev.type]
                      return (
                        <div
                          key={i}
                          className="flex items-start gap-2 py-1.5"
                          style={{
                            borderBottom:
                              i < recentEvents.length - 1 ? '1px solid #1e1e4250' : undefined,
                          }}
                        >
                          <span
                            className="font-terminal text-xs shrink-0 w-4 text-center mt-px"
                            style={{ color: meta.color }}
                          >
                            {meta.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="font-terminal text-xs" style={{ color: meta.color }}>
                              {meta.label}
                              {ev.score !== undefined && (
                                <span className="opacity-60 ml-1">— %{ev.score}</span>
                              )}
                            </p>
                            {ev.category && (
                              <p
                                className="font-terminal text-xs opacity-40 truncate"
                                style={{ color: meta.color }}
                              >
                                {ev.category}
                              </p>
                            )}
                          </div>
                          <span
                            className="font-terminal shrink-0 tabular-nums"
                            style={{ fontSize: 10, color: modeColor, opacity: 0.3 }}
                          >
                            {relativeTime(ev.timestamp)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Trigger button ────────────────────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 w-10 h-10 flex items-center justify-center font-terminal text-sm font-bold transition-all duration-200"
        style={{
          background: open ? modeColor : '#0a0a1a',
          color: open ? '#050510' : modeColor,
          border: `1px solid ${modeColor}`,
          boxShadow: open
            ? `0 0 24px ${modeColor}70, 0 0 6px ${modeColor}`
            : `0 0 10px ${modeColor}30`,
          clipPath: 'polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)',
          position: 'fixed', // ensure z-order
        }}
        title="Aktivite Takibi"
      >
        <span>{open ? '✕' : '>_'}</span>

        {/* Pulse dot — recent activity */}
        {!open && hasRecent && (
          <span
            className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full animate-pulse"
            style={{ background: modeColor, boxShadow: `0 0 6px ${modeColor}` }}
          />
        )}
      </button>
    </>
  )
}
