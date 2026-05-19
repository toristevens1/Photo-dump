import { cn } from '@/lib/utils'

interface AestheticLoaderProps {
  message?: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function AestheticLoader({
  message = 'Analyzing your vibe...',
  className,
  size = 'md',
}: AestheticLoaderProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4', className)}>
      <div
        className={cn(
          'relative rounded-full bg-brand-gradient animate-pulse-soft',
          size === 'sm' && 'w-8 h-8',
          size === 'md' && 'w-14 h-14',
          size === 'lg' && 'w-20 h-20'
        )}
      >
        <div className="absolute inset-1 rounded-full bg-cream-50 flex items-center justify-center">
          <span className={cn(size === 'sm' ? 'text-base' : 'text-2xl')}>✨</span>
        </div>
      </div>
      {message && (
        <p className="text-sky-blue-200 text-sm font-medium text-center animate-pulse-soft">
          {message}
        </p>
      )}
    </div>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-3xl overflow-hidden', className)}>
      <div className="shimmer h-48 w-full" />
      <div className="p-4 space-y-2 bg-cream-100">
        <div className="shimmer h-4 rounded-full w-3/4" />
        <div className="shimmer h-3 rounded-full w-1/2" />
      </div>
    </div>
  )
}
