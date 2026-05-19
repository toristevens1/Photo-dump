'use client'

import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface GradientButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'coral' | 'coastal' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export const GradientButton = forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, variant = 'coral', size = 'md', loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-semibold rounded-2xl transition-all duration-200 min-touch active:scale-95 select-none',
          size === 'sm' && 'px-4 py-2 text-sm',
          size === 'md' && 'px-6 py-3 text-base',
          size === 'lg' && 'px-8 py-4 text-lg w-full',
          variant === 'coral' &&
            'bg-brand-gradient text-white shadow-coral hover:opacity-90 disabled:opacity-50',
          variant === 'coastal' &&
            'bg-coastal-gradient text-white shadow-glass hover:opacity-90 disabled:opacity-50',
          variant === 'outline' &&
            'border-2 border-coral-400 text-coral-400 hover:bg-coral-400 hover:text-white disabled:opacity-50',
          variant === 'ghost' &&
            'text-sky-blue-300 hover:bg-cream-100 disabled:opacity-50',
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            <span>Loading...</span>
          </span>
        ) : children}
      </button>
    )
  }
)

GradientButton.displayName = 'GradientButton'
