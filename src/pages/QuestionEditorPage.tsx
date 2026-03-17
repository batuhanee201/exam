import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuestionStore } from '../store/questionStore'
import { QuestionEditor } from '../components/question/QuestionEditor'
import { Breadcrumb } from '../components/ui/Breadcrumb'
import type { QuestionType } from '../types/question.types'

const SESSION_KEY = 'question-editor-type'

const SABERS: {
  value: QuestionType
  label: string
  sub: string
  color: string
  handleColor: string
}[] = [
  { value: 'open_ended',      label: 'PARAGRAF', sub: 'Serbest metin cevabı', color: '#bf00ff', handleColor: '#7700aa' },
  { value: 'multiple_choice', label: 'TEST',     sub: 'A–E şıklı, tek doğru', color: '#00f5ff', handleColor: '#007799' },
]

/* ─── Lightsaber card ────────────────────────────────────────── */
function SaberCard({
  saber,
  onSelect,
}: {
  saber: (typeof SABERS)[number]
  onSelect: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const [igniting, setIgniting] = useState(false)

  const handleClick = () => {
    setIgniting(true)
    setTimeout(onSelect, 420)
  }

  return (
    <motion.button
      onClick={handleClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.97 }}
      className="relative flex flex-col items-center justify-center gap-6 w-44 h-64 sm:w-52 sm:h-72 cursor-pointer focus:outline-none overflow-hidden"
      style={{
        background: igniting ? `${saber.color}18` : hovered ? `${saber.color}0d` : '#0a0a1a',
        border: `1px solid ${hovered || igniting ? saber.color + '70' : '#1e1e42'}`,
        boxShadow: hovered || igniting
          ? `0 0 40px ${saber.color}25, 0 0 80px ${saber.color}10, inset 0 0 30px ${saber.color}08`
          : 'none',
        transition: 'background 0.2s, border-color 0.2s, box-shadow 0.2s',
      }}
    >
      {/* Corner brackets */}
      <div className="absolute top-2 left-2 w-3 h-3 border-t border-l transition-colors duration-200" style={{ borderColor: hovered ? saber.color : '#2a2a4a' }} />
      <div className="absolute top-2 right-2 w-3 h-3 border-t border-r transition-colors duration-200" style={{ borderColor: hovered ? saber.color : '#2a2a4a' }} />
      <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l transition-colors duration-200" style={{ borderColor: hovered ? saber.color : '#2a2a4a' }} />
      <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r transition-colors duration-200" style={{ borderColor: hovered ? saber.color : '#2a2a4a' }} />

      {/* Lightsaber */}
      <div className="flex items-center w-full px-5">
        {/* Handle */}
        <div
          className="relative shrink-0 w-9 h-5 rounded-sm flex items-center"
          style={{
            background: `linear-gradient(180deg, #444 0%, #1a1a1a 50%, #333 100%)`,
            border: '1px solid #555',
            boxShadow: hovered || igniting ? `0 0 6px ${saber.color}80` : 'none',
            transition: 'box-shadow 0.2s',
          }}
        >
          {/* Grip lines */}
          {[20, 40, 60, 80].map((p) => (
            <div key={p} className="absolute top-1 bottom-1 w-px" style={{ left: `${p}%`, background: '#666' }} />
          ))}
          {/* Emitter glow */}
          <div
            className="absolute right-0 top-1 bottom-1 w-1.5 rounded-sm transition-all duration-200"
            style={{ background: saber.color, opacity: hovered || igniting ? 1 : 0.3, boxShadow: `0 0 6px ${saber.color}` }}
          />
        </div>

        {/* Blade */}
        <div className="relative h-[10px] flex-1" style={{ borderRadius: '0 6px 6px 0', overflow: 'hidden' }}>
          {/* Core */}
          <motion.div
            className="absolute inset-0"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: igniting ? 1 : hovered ? 1 : 0 }}
            transition={{
              duration: igniting ? 0.25 : hovered ? 0.4 : 0.15,
              ease: igniting ? [0.2, 1, 0.4, 1] : [0.16, 1, 0.3, 1],
            }}
            style={{
              originX: 0,
              background: `linear-gradient(90deg, white 0%, ${saber.color} 15%, ${saber.color}cc 100%)`,
              boxShadow: `0 0 12px ${saber.color}, 0 0 28px ${saber.color}80`,
            }}
          />
          {/* Shimmer tip */}
          <motion.div
            className="absolute right-0 top-0 bottom-0 w-6"
            animate={{ opacity: hovered || igniting ? [0.4, 1, 0.4] : 0 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `linear-gradient(90deg, transparent, white)`, mixBlendMode: 'overlay' }}
          />
        </div>
      </div>

      {/* Label */}
      <div className="flex flex-col items-center gap-1.5">
        <p
          className="font-display text-2xl sm:text-3xl font-black tracking-widest transition-all duration-200"
          style={{
            color: saber.color,
            textShadow: hovered || igniting ? `0 0 20px ${saber.color}, 0 0 40px ${saber.color}60` : 'none',
          }}
        >
          {saber.label}
        </p>
        <p className="font-terminal text-xs opacity-50" style={{ color: saber.color }}>
          {saber.sub}
        </p>
      </div>

      {/* Ignition flash overlay */}
      <AnimatePresence>
        {igniting && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.25, 0] }}
            transition={{ duration: 0.4 }}
            style={{ background: saber.color }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  )
}

/* ─── Page ───────────────────────────────────────────────────── */
export function QuestionEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const getById = useQuestionStore((s) => s.getById)
  const existing = id ? getById(id) : undefined

  const [selectedType, setSelectedType] = useState<QuestionType | null>(() => {
    if (existing) return existing.type
    const saved = sessionStorage.getItem(SESSION_KEY) as QuestionType | null
    return saved ?? null
  })

  const selectType = (type: QuestionType) => {
    sessionStorage.setItem(SESSION_KEY, type)
    setSelectedType(type)
  }

  const changeType = () => setSelectedType(null)

  if (id && !existing) {
    return (
      <div className="text-center py-16 font-terminal text-cyber-cyan opacity-40">
        <p>Soru bulunamadı.</p>
        <button className="mt-2 hover:opacity-100 transition-opacity" style={{ color: '#00f5ff' }} onClick={() => navigate('/questions')}>
          Geri dön
        </button>
      </div>
    )
  }

  const activeSaber = SABERS.find((s) => s.value === selectedType)

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div>
        <Breadcrumb crumbs={[
          { label: 'Ana Sayfa', to: '/' },
          { label: 'Sorular', to: '/questions' },
          { label: existing ? 'Düzenle' : 'Yeni Soru' },
        ]} />
        <h1 className="font-display text-xl font-black tracking-widest text-cyber-cyan" style={{ textShadow: '0 0 15px #00f5ff' }}>
          &gt;_ {existing ? 'SORUYU DÜZENLE' : 'YENİ SORU EKLE'}
        </h1>
      </div>

      <AnimatePresence mode="wait">
        {/* ── Type selector ── */}
        {!existing && !selectedType && (
          <motion.div
            key="selector"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center gap-6 py-6"
          >
            <p className="font-terminal text-xs tracking-widest text-cyber-cyan opacity-40">
              &gt; SORU TÜRÜ SEÇ
              <span className="ml-1 animate-terminal-blink">_</span>
            </p>
            <div className="flex gap-6 sm:gap-10">
              {SABERS.map((s) => (
                <SaberCard key={s.value} saber={s} onSelect={() => selectType(s.value)} />
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Editor ── */}
        {selectedType && (
          <motion.div
            key="editor"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ background: '#0a0a1a', border: `1px solid ${activeSaber ? activeSaber.color + '30' : '#1e1e42'}` }}
          >
            {/* Type badge + change button */}
            {!existing && activeSaber && (
              <div
                className="flex items-center justify-between px-4 py-2.5"
                style={{ borderBottom: `1px solid ${activeSaber.color}20` }}
              >
                <div className="flex items-center gap-2">
                  {/* Mini saber */}
                  <div className="flex items-center gap-0.5">
                    <div className="w-4 h-2.5 rounded-sm shrink-0" style={{ background: '#333', border: '1px solid #555' }} />
                    <div className="w-16 h-1.5 rounded-r" style={{ background: activeSaber.color, boxShadow: `0 0 6px ${activeSaber.color}` }} />
                  </div>
                  <span className="font-display text-xs font-black tracking-widest" style={{ color: activeSaber.color }}>
                    {activeSaber.label}
                  </span>
                  <span className="font-terminal text-xs opacity-40" style={{ color: activeSaber.color }}>
                    {activeSaber.sub}
                  </span>
                </div>
                <button
                  onClick={changeType}
                  className="font-terminal text-xs opacity-30 hover:opacity-80 transition-opacity text-cyber-cyan"
                >
                  değiştir
                </button>
              </div>
            )}

            <div className="p-6">
              <QuestionEditor type={existing?.type ?? selectedType} existing={existing} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
