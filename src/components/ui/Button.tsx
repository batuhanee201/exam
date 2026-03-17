import { cn } from '../../lib/utils'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variantClasses: Record<Variant, string> = {
  primary:   'bg-cyber-cyan text-cyber-bg font-bold hover:opacity-90 disabled:opacity-30 neon-cyan',
  secondary: 'border border-cyber-border text-cyber-cyan bg-cyber-surface hover:border-cyber-cyan hover:bg-cyber-surface-2 disabled:opacity-30',
  danger:    'bg-cyber-red text-cyber-bg font-bold hover:opacity-90 neon-red disabled:opacity-30',
  ghost:     'text-cyber-cyan opacity-60 hover:opacity-100 hover:bg-cyber-surface',
  outline:   'border border-cyber-cyan text-cyber-cyan bg-transparent hover:bg-cyber-cyan hover:text-cyber-bg disabled:opacity-30',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-2.5 text-base',
}

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-terminal tracking-wider transition-all cursor-pointer disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      style={{ clipPath: 'polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)' }}
      {...props}
    >
      {children}
    </button>
  )
}
