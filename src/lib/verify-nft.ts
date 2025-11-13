import { unstable_cache } from 'next/cache'
import { TIER_COLLECTIONS, GRACE_PERIOD, type NFTWithExpiration, type TierType } from './config'
import { isExpiringSoon } from './utils'

type HeliusAsset = {
  id: string
  grouping?: Array<{ group_value?: string | null }>
  content?: {
    metadata?: {
      attributes?: Array<{ trait_type?: string | null; value?: string | number | null }>
    }
  }
  // Metaplex Core plugin attributes
  plugins?: {
    attributes?: {
      data?: {
        attribute_list?: Array<{ key?: string | null; value?: string | number | null }>
      }
    }
  }
}

type HeliusResponse = {
  result?: { items?: HeliusAsset[] }
}

const isValidSolanaAddress = (address: string): boolean => {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)
}

const toMs = (value: string | number | null | undefined): number | undefined => {
  if (value == null) return undefined
  const n = typeof value === 'number' ? value : parseInt(value, 10)
  if (!Number.isFinite(n)) return undefined
  // Heuristic: if less than 1 trillion, assume seconds
  return n < 1_000_000_000_000 ? n * 1000 : n
}

const pickAttr = (
  attributes: Array<{ trait_type?: string | null; key?: string | null; value?: string | number | null }> | undefined,
  key: string,
): string | number | null | undefined => {
  return attributes?.find((a) => a?.trait_type === key || a?.key === key)?.value
}

const TIER_ADDRESSES = new Set(Object.values(TIER_COLLECTIONS))

export async function verifyNFTAccess(walletAddress: string): Promise<{
  hasAccess: boolean
  nfts: NFTWithExpiration[]
}> {
  try {
    const heliusApiKey = process.env.HELIUS_API_KEY
    if (!heliusApiKey) {
      throw new Error('HELIUS_API_KEY not configured')
    }

    if (!isValidSolanaAddress(walletAddress)) {
      throw new Error('Invalid wallet address')
    }

    const network = process.env.HELIUS_NETWORK ?? 'devnet'
    const base = network === 'mainnet' ? 'https://mainnet.helius-rpc.com' : 'https://devnet.helius-rpc.com'
    const url = `${base}/?api-key=${heliusApiKey}`

    const requestBody = {
      jsonrpc: '2.0' as const,
      id: 'verify-nft',
      method: 'getAssetsByOwner' as const,
      params: {
        ownerAddress: walletAddress,
        page: 1,
      },
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30s timeout

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
        cache: 'no-store',
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        if (response.status >= 500) {
          throw new Error(`Helius API server error: ${response.status}`)
        }
        throw new Error(`Helius API error: ${response.status}`)
      }

      const data = (await response.json()) as HeliusResponse

      console.log('✅ Helius API call successful', {
        walletAddress,
        status: response.status,
        itemsFound: data?.result?.items?.length ?? 0,
      })

      const items = Array.isArray(data?.result?.items) ? data.result!.items! : []

      const now = Date.now()

      const nfts: NFTWithExpiration[] = items
        .filter((asset) => {
          const grouping = asset.grouping ?? []
          return grouping.some((g) => g?.group_value && TIER_ADDRESSES.has(g.group_value))
        })
        .map((asset) => {
          const grouping = asset.grouping ?? []
          const groupValue = grouping.find((g) => g?.group_value && TIER_ADDRESSES.has(g.group_value))?.group_value

          const tier = (Object.entries(TIER_COLLECTIONS).find(([, address]) => address === groupValue)?.[0] ??
            'unknown') as TierType

          // Try Metaplex Core plugin attributes first, fallback to metadata attributes
          const attributes = asset.plugins?.attributes?.data?.attribute_list ?? asset.content?.metadata?.attributes

          const expiresAt = toMs(pickAttr(attributes, 'expires_at')) ?? 0
          const issuedAt = toMs(pickAttr(attributes, 'issued_at'))
          const renewedAt = toMs(pickAttr(attributes, 'renewed_at'))

          const isExpired = now > expiresAt
          const gracePeriodActive = isExpired && expiresAt > 0 && now - expiresAt <= GRACE_PERIOD

          return {
            tier,
            assetId: asset.id,
            expiresAt,
            isExpired,
            isExpiringSoon: isExpiringSoon(expiresAt),
            gracePeriodActive,
            issuedAt,
            renewedAt,
          }
        })

      const hasAccess = nfts.some((n) => !n.isExpired)

      return { hasAccess, nfts }
    } finally {
      clearTimeout(timeoutId)
    }
  } catch (error) {
    console.error('NFT verification error:', error)
    throw error
  }
}

export async function verifyNFTAccessCached(walletAddress: string) {
  return unstable_cache(async () => verifyNFTAccess(walletAddress), ['nft-verification', walletAddress], {
    revalidate: 300,
    tags: ['nft-verification'],
  })()
}

export async function verifySpecificNFT(walletAddress: string, assetId: string): Promise<NFTWithExpiration | null> {
  const { nfts } = await verifyNFTAccess(walletAddress)
  return nfts.find((nft) => nft.assetId === assetId) || null
}
