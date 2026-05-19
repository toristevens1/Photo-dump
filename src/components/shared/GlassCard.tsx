import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'coral' | 'coastal' | 'tan'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function GlassCard({
  className,
  variant = 'default',
  padding = 'md',
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        'glass rounded-3xl shadow-glass',
        padding === 'none' && 'p-0',
        padding === 'sm' && 'p-3',
        padding === 'md' && 'p-5',
        padding === 'lg' && 'p-7',
        variant === 'default' && 'bg-white/40 border-white/50',
        variant === 'coral' && 'bg-blush-100/60 border-coral-400/20',
        variant === 'coastal' && 'bg-sky-blue-100/40 border-sky-blue-100/60',
        variant === 'tan' && 'bg-cream-100/80 border-cream-200/60',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
