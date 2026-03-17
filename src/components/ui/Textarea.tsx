import { cn } from '../../lib/utils'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

function handleTab(e: React.KeyboardEvent<HTMLTextAreaElement>) {
  if (e.key !== 'Tab') return
  e.preventDefault()
  const el = e.currentTarget
  const start = el.selectionStart
  const newVal = el.value.substring(0, start) + '  ' + el.value.substring(el.selectionEnd)
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
  setter?.call(el, newVal)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2 })
}

export function Textarea({ label, error, className, id, onKeyDown, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="font-terminal text-xs tracking-wider text-cyber-cyan opacity-70">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={cn(
          'w-full bg-cyber-surface border border-cyber-border px-3 py-2 text-sm text-cyber-cyan font-terminal placeholder:opacity-30 focus:outline-none focus:border-cyber-cyan transition-colors resize-vertical',
          error && 'border-cyber-red focus:border-cyber-red',
          className
        )}
        onKeyDown={(e) => { handleTab(e); onKeyDown?.(e) }}
        {...props}
      />
      {error && <p className="font-terminal text-xs text-cyber-red">{error}</p>}
    </div>
  )
}
