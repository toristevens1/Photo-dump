'use client'

import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

interface TopBarProps {
  title: string
  showBack?: boolean
  rightAction?: React.ReactNode
  className?: string
}

export function TopBar({ title, showBack = false, rightAction, className }: TopBarProps) {
  const router = useRouter()

  return (
    <div className={cn('flex items-center gap-3 px-4 py-3 safe-top', className)}>
      {showBack && (
        <button
          onClick={() => router.back()}
          className="w-9 h-9 flex items-center justify-center rounded-2xl bg-cream-100 text-sky-blue-300 hover:bg-cream-200 transition-colors"
        >
          ←
        </button>
      )}
      <h1 className="font-serif text-xl font-semibold text-sky-blue-300 flex-1">{title}</h1>
      {rightAction && <div>{rightAction}</div>}
    </div>
  )
}
