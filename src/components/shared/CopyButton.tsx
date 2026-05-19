'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface CopyButtonProps {
  text: string
  className?: string
  label?: string
}

export function CopyButton({ text, className, label = 'Copy' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 min-touch',
        copied
          ? 'bg-green-100 text-green-700'
          : 'bg-cream-100 text-sky-blue-200 hover:bg-cream-200',
        className
      )}
    >
      <span>{copied ? '✓' : '⎘'}</span>
      <span>{copied ? 'Copied!' : label}</span>
    </button>
  )
}
