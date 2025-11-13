export const TIER_COLLECTIONS = {
  bronze: process.env.NEXT_PUBLIC_BRONZE_COLLECTION!,
  silver: process.env.NEXT_PUBLIC_SILVER_COLLECTION!,
  gold: process.env.NEXT_PUBLIC_GOLD_COLLECTION!,
} as const

export const TIER_INFO = {
  bronze: {
    name: 'Bronze Membership',
    price: '$0.01',
    duration: 30,
    color: '#CD7F32',
    features: [
      'Basic market insights',
      'Weekly newsletters',
      'Community access',
    ],
  },
  silver: {
    name: 'Silver Membership',
    price: '$0.02',
    duration: 60,
    color: '#C0C0C0',
    features: [
      'Advanced market analytics',
      'Daily insights',
      'Priority community access',
      'Monthly webinars',
    ],
  },
  gold: {
    name: 'Gold Membership',
    price: '$0.03',
    duration: 90,
    color: '#FFD700',
    features: [
      'Premium trading signals',
      'Real-time alerts',
      '24/7 priority support',
      'Exclusive content',
      'Private Discord channel',
    ],
  },
} as const

export const EXPIRATION_PERIODS = {
  bronze: 30 * 24 * 60 * 60 * 1000,
  silver: 60 * 24 * 60 * 60 * 1000,
  gold: 90 * 24 * 60 * 60 * 1000,
} as const

export const GRACE_PERIOD = 7 * 24 * 60 * 60 * 1000

export type TierType = keyof typeof TIER_COLLECTIONS

export interface NFTWithExpiration {
  tier: TierType
  assetId: string
  expiresAt: number
  isExpired: boolean
  isExpiringSoon: boolean
  gracePeriodActive: boolean
  issuedAt?: number
  renewedAt?: number
}

