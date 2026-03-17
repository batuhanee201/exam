import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useModeStore, type AppMode } from '../store/modeStore'

function GlitchTitle({ text }: { text: string }) {
  return (
    <div className="relative inline-block select-none">
      <span className="relative font-display text-5xl sm:text-7xl font-black text-cyber-cyan animate-flicker tracking-widest">
        {text}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 font-display text-5xl sm:text-7xl font-black text-cyber-magenta tracking-widest"
        style={{ animation: 'glitch-1 3.2s infinite', clipPath: 'inset(0 0 100% 0)' }}
      >
        {text}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 font-display text-5xl sm:text-7xl font-black text-cyber-purple tracking-widest"
        style={{ animation: 'glitch-2 4s infinite 0.6s', clipPath: 'inset(0 0 100% 0)' }}
      >
        {text}
      </span>
    </div>
  )
}

interface PortalCardProps {
  mode: AppMode
  label: string
  description: string
  color: string
  glowColor: string
  icon: string
  selected: boolean
  onSelect: () => void
}

function PortalCard({ mode: _mode, label, description, color, glowColor, icon, selected, onSelect }: PortalCardProps) {
  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.04, y: -8 }}
      whileTap={{ scale: 0.97 }}
      animate={selected ? { scale: 1.08 } : { scale: 1 }}
      className="relative flex flex-col items-center justify-center gap-5 w-56 h-64 sm:w-64 sm:h-80 rounded-2xl overflow-hidden cursor-pointer focus:outline-none"
      style={{
        background: `linear-gradient(135deg, #0a0a1a 0%, #0f0f28 100%)`,
        border: `2px solid ${color}`,
        boxShadow: selected
          ? `0 0 40px ${glowColor}, 0 0 80px ${glowColor}40, inset 0 0 40px ${glowColor}10`
          : `0 0 15px ${glowColor}60, 0 0 40px ${glowColor}20`,
      }}
    >
      {/* Animated grid inside card */}
      <div
        className="absolute inset-0 opacity-10 animate-grid-scroll"
        style={{
          backgroundImage: `linear-gradient(${color}30 1px, transparent 1px), linear-gradient(90deg, ${color}30 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Corner brackets */}
      <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2" style={{ borderColor: color }} />
      <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2" style={{ borderColor: color }} />
      <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2" style={{ borderColor: color }} />
      <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2" style={{ borderColor: color }} />

      {/* Scan line sweep */}
      <motion.div
        className="absolute left-0 right-0 h-px opacity-60"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
        animate={{ top: ['0%', '100%'] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <span className="text-5xl" style={{ filter: `drop-shadow(0 0 12px ${color})` }}>{icon}</span>
        <div className="text-center">
          <p className="font-display text-3xl font-black tracking-widest" style={{ color, textShadow: `0 0 20px ${color}` }}>
            {label}
          </p>
          <p className="font-terminal text-xs mt-2 opacity-60" style={{ color }}>
            {description}
          </p>
        </div>
        <div
          className="font-terminal text-xs px-4 py-1.5 rounded border animate-neon-pulse mt-2"
          style={{ color, borderColor: `${color}60`, background: `${color}10` }}
        >
          ENTER &gt;_
        </div>
      </div>
    </motion.button>
  )
}

export function SplashPage() {
  const { setMode } = useModeStore()
  const [selected, setSelected] = useState<AppMode | null>(null)
  const [exiting, setExiting] = useState(false)

  const handleSelect = (mode: AppMode) => {
    if (exiting) return
    setSelected(mode)
    setExiting(true)
    setTimeout(() => setMode(mode), 700)
  }

  return (
    <motion.div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: '#050510' }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4 }}
    >
      {/* Animated background grid */}
      <div
        className="absolute inset-0 opacity-15 animate-grid-scroll"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,245,255,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,245,255,0.4) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 30%, #050510 100%)' }}
      />

      {/* Horizontal scan line */}
      <motion.div
        className="absolute left-0 right-0 h-px opacity-30"
        style={{ background: 'linear-gradient(90deg, transparent, #00f5ff, transparent)' }}
        animate={{ top: ['0%', '100%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />

      {/* Content */}
      <motion.div
        className="relative z-10 flex flex-col items-center gap-8 sm:gap-12 px-4"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Title */}
        <div className="text-center">
          <GlitchTitle text="SINAV_APP" />
          <motion.p
            className="font-terminal text-sm mt-3 text-cyber-cyan opacity-50 tracking-widest"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 0.6 }}
          >
            &gt; MOD SEÇİNİZ
            <span className="animate-terminal-blink ml-1">_</span>
          </motion.p>
        </div>

        {/* Portal cards */}
        <motion.div
          className="flex flex-col sm:flex-row gap-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <PortalCard
            mode="KPSS"
            label="KPSS"
            description="KAMU PERSONEL SINAVI"
            color="#00f5ff"
            glowColor="#00f5ff"
            icon="⬡"
            selected={selected === 'KPSS'}
            onSelect={() => handleSelect('KPSS')}
          />
          <PortalCard
            mode="GENEL"
            label="GENEL"
            description="GENEL ÇALIŞMA MODU"
            color="#bf00ff"
            glowColor="#bf00ff"
            icon="◈"
            selected={selected === 'GENEL'}
            onSelect={() => handleSelect('GENEL')}
          />
        </motion.div>

        {/* Bottom bar */}
        <motion.p
          className="font-terminal text-xs text-cyber-border tracking-widest"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          v2.0 // CYBER EDITION
        </motion.p>
      </motion.div>

      {/* Exit overlay */}
      <AnimatePresence>
        {exiting && (
          <motion.div
            className="absolute inset-0 z-50"
            style={{ background: selected === 'KPSS' ? '#00f5ff' : '#bf00ff' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 0] }}
            transition={{ duration: 0.7 }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
