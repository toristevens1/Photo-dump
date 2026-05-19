import { BottomNav } from './BottomNav'
import { TopBar } from './TopBar'
import { cn } from '@/lib/utils'

interface PageShellProps {
  title: string
  showBack?: boolean
  rightAction?: React.ReactNode
  children: React.ReactNode
  className?: string
  hideNav?: boolean
}

export function PageShell({
  title,
  showBack,
  rightAction,
  children,
  className,
  hideNav = false,
}: PageShellProps) {
  return (
    <div className="min-h-dvh bg-cream-50 flex flex-col">
      <TopBar title={title} showBack={showBack} rightAction={rightAction} />
      <main className={cn('flex-1 overflow-y-auto pb-safe px-4', className)}>
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  )
}
