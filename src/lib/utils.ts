import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { TierType } from './config'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function ellipsify(str = '', len = 4, delimiter = '..') {
  const strLen = str.length
  const limit = len * 2 + delimiter.length

  return strLen >= limit ? str.substring(0, len) + delimiter + str.substring(strLen - len, strLen) : str
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatDateShort(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getDaysUntilExpiration(expiresAt: number): number {
  return Math.floor((expiresAt - Date.now()) / (24 * 60 * 60 * 1000))
}

export function getDaysRemaining(expiresAt: number): string {
  const days = getDaysUntilExpiration(expiresAt)

  if (days < 0) return 'Expired'
  if (days === 0) return 'Expires today'
  if (days === 1) return '1 day remaining'
  return `${days} days remaining`
}

export function isExpiringSoon(expiresAt: number, daysThreshold: number = 7): boolean {
  const days = getDaysUntilExpiration(expiresAt)
  return days > 0 && days <= daysThreshold
}

export function truncateAddress(address: string, chars: number = 4): string {
  if (!address || address.length <= chars * 2) return address
  return `${address.slice(0, chars)}...${address.slice(-chars)}`
}

export function getTierColor(tier: TierType): string {
  const colors = {
    bronze: '#CD7F32',
    silver: '#C0C0C0',
    gold: '#FFD700',
  }
  return colors[tier]
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
