import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Header } from './Header'
import { ActivityPlugin } from '../plugin/ActivityPlugin'
import { useModeStore } from '../../store/modeStore'

export function AppShell() {
  const location = useLocation()
  const mode = useModeStore((s) => s.mode)
  const modeColor = mode === 'GENEL' ? '#bf00ff' : '#00f5ff'

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#050510', color: '#00f5ff' }}>
      {/* Animated background grid */}
      <div
        className="fixed inset-0 pointer-events-none animate-grid-scroll"
        style={{
          opacity: 0.04,
          backgroundImage: `
            linear-gradient(${modeColor}60 1px, transparent 1px),
            linear-gradient(90deg, ${modeColor}60 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          zIndex: 0,
        }}
      />

      <Header />

      <ActivityPlugin />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-24">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
