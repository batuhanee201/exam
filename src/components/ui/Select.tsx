import { cn } from '../../lib/utils'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
}

export function Select({ label, error, options, className, id, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-70">
          {label}
        </label>
      )}
      <select
        id={id}
        className={cn(
          'w-full bg-cyber-surface border border-cyber-border px-3 py-2 text-sm text-cyber-cyan font-terminal focus:outline-none focus:border-cyber-cyan transition-colors cursor-pointer',
          error && 'border-cyber-red',
          className
        )}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-cyber-surface">
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="font-terminal text-xs text-cyber-red">{error}</p>}
    </div>
  )
}
