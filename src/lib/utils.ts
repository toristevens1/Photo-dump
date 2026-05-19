import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric'
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function vibeLabel(vibe: string): string {
  return vibe.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

export function archetypeEmoji(archetype: string): string {
  const map: Record<string, string> = {
    soft_girl_lifestyle: '🌸',
    fitness_wellness: '💪',
    fashion_ootd: '👗',
    foodie_brunch: '☕',
    adventure_travel: '✈️',
    night_out_baddie: '✨',
    art_creative: '🎨',
    cozy_homebody: '🕯️',
  }
  return map[archetype] ?? '⭐'
}
