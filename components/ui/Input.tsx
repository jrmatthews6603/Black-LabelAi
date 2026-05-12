// components/ui/Input.tsx
import clsx from 'clsx'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export default function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm text-brand-gray-text font-medium">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={clsx(
          'w-full bg-brand-gray-dark border rounded px-3 py-2 text-sm text-white placeholder-brand-gray-text/50',
          'transition-colors duration-150',
          error
            ? 'border-red-600'
            : 'border-brand-gray-border hover:border-brand-gold/40',
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-brand-gray-text">{hint}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

// Textarea variant
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm text-brand-gray-text font-medium">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={3}
        className={clsx(
          'w-full bg-brand-gray-dark border rounded px-3 py-2 text-sm text-white placeholder-brand-gray-text/50 resize-none',
          error ? 'border-red-600' : 'border-brand-gray-border hover:border-brand-gold/40',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
