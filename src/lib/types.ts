// Core domain types for the token-gated membership system

export type TierType = 'bronze' | 'silver' | 'gold'

export type TierConfig = {
  name: string
  price: string
  duration: number
  color: string
  features: readonly string[]
}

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

