import { Link } from 'react-router-dom'

interface Crumb {
  label: string
  to?: string
}

export function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav className="flex items-center gap-1 font-terminal text-xs text-cyber-cyan opacity-40 mb-2">
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span>/</span>}
          {crumb.to ? (
            <Link to={crumb.to} className="hover:opacity-100 transition-opacity">
              {crumb.label}
            </Link>
          ) : (
            <span className="opacity-100 text-cyber-cyan">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
