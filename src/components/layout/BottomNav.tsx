'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Home', emoji: '🏠' },
  { href: '/gallery', label: 'Gallery', emoji: '🖼️' },
  { href: '/curator', label: 'Curate', emoji: '✨' },
  { href: '/reels', label: 'Reels', emoji: '🎬' },
  { href: '/chat', label: 'Coach', emoji: '💬' },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
      <div className="glass border-t border-white/40 bg-cream-50/90 backdrop-blur-xl">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-200 min-touch',
                  active
                    ? 'bg-brand-gradient text-white shadow-coral scale-105'
                    : 'text-sky-blue-200 hover:text-sky-blue-300'
                )}
              >
                <span className="text-xl leading-none">{item.emoji}</span>
                <span className={cn('text-xs font-medium', active ? 'text-white' : '')}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
