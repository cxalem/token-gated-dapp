import bs58 from 'bs58'
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults'
import { updatePlugin, mplCore } from '@metaplex-foundation/mpl-core'
import {
  publicKey,
  createSignerFromKeypair,
  signerIdentity,
} from '@metaplex-foundation/umi'
import { EXPIRATION_PERIODS } from './config'
import type { TierType } from './types'

function parsePrivateKey(key: string): Uint8Array {
  try {
    return new Uint8Array(JSON.parse(key))
  } catch {
    return bs58.decode(key)
  }
}

export async function renewMembershipNFT(
  assetId: string,
  tier: TierType,
  originalIssuedAt?: number
): Promise<{
  success: boolean
  expiresAt?: number
  error?: string
}> {
  try {
    const rpcUrl = process.env.SOLANA_RPC_URL
    const authorityKey = process.env.AUTHORITY_PRIVATE_KEY

    if (!rpcUrl || !authorityKey) {
      throw new Error('Missing SOLANA_RPC_URL or AUTHORITY_PRIVATE_KEY')
    }

    const umi = createUmi(rpcUrl).use(mplCore())
    
    const secretKey = parsePrivateKey(authorityKey)
    const authorityKeypair = umi.eddsa.createKeypairFromSecretKey(secretKey)
    
    umi.use(signerIdentity(createSignerFromKeypair(umi, authorityKeypair)))

    const renewedAt = Date.now()
    const expiresAt = renewedAt + EXPIRATION_PERIODS[tier]

    await updatePlugin(umi, {
      asset: publicKey(assetId),
      plugin: {
        type: 'Attributes',
        attributeList: [
          { key: 'tier', value: tier },
          { 
            key: 'issued_at', 
            value: (originalIssuedAt || renewedAt).toString() 
          },
          { key: 'renewed_at', value: renewedAt.toString() },
          { key: 'expires_at', value: expiresAt.toString() },
          { key: 'renewable', value: 'true' },
        ],
      },
    }).sendAndConfirm(umi)

    return {
      success: true,
      expiresAt,
    }
  } catch (error) {
    console.error('NFT renewal error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Renewal failed',
    }
  }
}

export async function canRenewNFT(
  walletAddress: string,
  assetId: string
): Promise<{ canRenew: boolean; reason?: string }> {
  try {
    const { verifySpecificNFT } = await import('./verify-nft')
    const nft = await verifySpecificNFT(walletAddress, assetId)

    if (!nft) {
      return {
        canRenew: false,
        reason: 'NFT not found or not owned by wallet',
      }
    }

    return { canRenew: true }
  } catch (error) {
    console.error('Can renew check error:', error)
    return { canRenew: true }
  }
}

