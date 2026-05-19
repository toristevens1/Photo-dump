import { GradientButton } from './GradientButton'

interface EmptyStateProps {
  emoji?: string
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  emoji = '📸',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 px-6 text-center">
      <div className="w-20 h-20 rounded-full bg-cream-100 flex items-center justify-center text-4xl shadow-card">
        {emoji}
      </div>
      <div className="space-y-1">
        <h3 className="font-serif text-xl text-sky-blue-300 font-semibold">{title}</h3>
        <p className="text-sky-blue-200 text-sm leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <GradientButton onClick={onAction} size="md">
          {actionLabel}
        </GradientButton>
      )}
    </div>
  )
}
