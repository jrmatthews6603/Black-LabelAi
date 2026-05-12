// components/ui/Card.tsx
import clsx from 'clsx'

interface CardProps {
  children: React.ReactNode
  className?: string
  title?: string
  subtitle?: string
}

export default function Card({ children, className, title, subtitle }: CardProps) {
  return (
    <div className={clsx(
      'bg-brand-gray-mid border border-brand-gray-border rounded-lg p-6',
      className
    )}>
      {(title || subtitle) && (
        <div className="mb-5">
          {title && <h2 className="font-display text-lg text-white">{title}</h2>}
          {subtitle && <p className="text-brand-gray-text text-sm mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  )
}
