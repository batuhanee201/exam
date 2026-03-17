import { useEffect } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div
        className="relative w-full max-w-md mx-4 p-6"
        style={{
          background: '#0a0a1a',
          border: '1px solid #00f5ff40',
          boxShadow: '0 0 40px #00f5ff20, inset 0 0 20px #00f5ff05',
        }}
      >
        {/* Corner brackets */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-cyber-cyan opacity-60" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-cyber-cyan opacity-60" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-cyber-cyan opacity-60" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-cyber-cyan opacity-60" />

        <h3 className="font-display text-base font-black tracking-widest text-cyber-cyan mb-4" style={{ textShadow: '0 0 10px #00f5ff' }}>
          {title}
        </h3>
        {children}
      </div>
    </div>
  )
}
