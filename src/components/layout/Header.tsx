import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useModeStore } from '../../store/modeStore'

const links = [
  { to: '/', label: 'Ana_Sayfa' },
  { to: '/questions', label: 'Sorular' },
  { to: '/categories', label: 'Kategoriler' },
  { to: '/exams', label: 'Testler' },
  { to: '/history', label: 'Geçmiş' },
  { to: '/review', label: 'Tekrar' },
]

export function Header() {
  const { mode, clearMode } = useModeStore()
  const modeColor = mode === 'GENEL' ? '#bf00ff' : '#00f5ff'
  const [menuOpen, setMenuOpen] = useState(false)

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `block px-4 py-3 text-xs tracking-wider transition-all font-terminal ${
      isActive ? 'font-bold' : 'opacity-50 hover:opacity-100'
    }`

  const navLinkStyle = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? {
          color: '#050510',
          background: modeColor,
          boxShadow: `0 0 10px ${modeColor}`,
          clipPath: 'polygon(4px 0%, 100% 0%, calc(100% - 4px) 100%, 0% 100%)',
        }
      : { color: modeColor }

  return (
    <header
      className="relative font-terminal z-30"
      style={{
        background: '#050510',
        borderBottom: `1px solid ${modeColor}40`,
        boxShadow: `0 0 20px ${modeColor}20`,
      }}
    >
      {/* Animated bottom scan line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px pointer-events-none overflow-hidden"
        style={{ background: `${modeColor}20` }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            height: '1px',
            width: '30%',
            background: `linear-gradient(90deg, transparent, ${modeColor}, transparent)`,
            animation: 'border-scan 3s linear infinite',
          }}
        />
      </div>

      {/* Main bar */}
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <button
          type="button"
          onClick={clearMode}
          className="font-display font-black tracking-widest text-sm transition-opacity hover:opacity-70 shrink-0"
          style={{ color: modeColor, textShadow: `0 0 10px ${modeColor}` }}
          title="Moda dön"
        >
          SINAV_APP
        </button>

        {/* Desktop nav + mode badge */}
        <div className="hidden sm:flex items-center gap-4">
          <nav className="flex gap-0.5 overflow-x-auto">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 text-xs tracking-wider transition-all font-terminal ${
                    isActive ? 'font-bold' : 'opacity-50 hover:opacity-100'
                  }`
                }
                style={navLinkStyle}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={clearMode}
            title="Mod değiştir"
            className="group flex items-center gap-2 font-terminal text-xs px-3 py-1 border tracking-widest transition-all shrink-0"
            style={{
              color: modeColor,
              borderColor: `${modeColor}60`,
              background: `${modeColor}10`,
              boxShadow: `0 0 8px ${modeColor}30`,
            }}
          >
            [{mode}]
            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-xs" style={{ color: modeColor }}>↩</span>
          </button>
        </div>

        {/* Mobile right: mode badge + hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={clearMode}
            title="Mod değiştir"
            className="font-terminal text-xs px-2 py-1 border tracking-widest"
            style={{
              color: modeColor,
              borderColor: `${modeColor}60`,
              background: `${modeColor}10`,
            }}
          >
            [{mode}]
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="w-10 h-10 flex flex-col items-center justify-center gap-[5px] shrink-0"
            aria-label="Menü"
          >
            <span
              className="block w-5 h-px transition-all duration-200"
              style={{
                background: modeColor,
                transform: menuOpen ? 'translateY(6px) rotate(45deg)' : 'none',
              }}
            />
            <span
              className="block w-5 h-px transition-all duration-200"
              style={{
                background: modeColor,
                opacity: menuOpen ? 0 : 1,
              }}
            />
            <span
              className="block w-5 h-px transition-all duration-200"
              style={{
                background: modeColor,
                transform: menuOpen ? 'translateY(-6px) rotate(-45deg)' : 'none',
              }}
            />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav
          className="sm:hidden flex flex-col"
          style={{ background: '#0a0a1a', borderBottom: `1px solid ${modeColor}20` }}
        >
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setMenuOpen(false)}
              className={navLinkClass}
              style={navLinkStyle}
            >
              &gt; {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
