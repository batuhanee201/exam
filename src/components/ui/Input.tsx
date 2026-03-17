import { cn } from '../../lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-70">
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(
          'w-full bg-cyber-surface border border-cyber-border px-3 py-2 text-sm text-cyber-cyan font-terminal placeholder:opacity-30 focus:outline-none focus:border-cyber-cyan transition-colors',
          error && 'border-cyber-red focus:border-cyber-red',
          className
        )}
        style={{ boxShadow: error ? '0 0 0 1px #ff003c20' : undefined }}
        {...props}
      />
      {error && <p className="font-terminal text-xs text-cyber-red">{error}</p>}
    </div>
  )
}
