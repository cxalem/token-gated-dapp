import { NextResponse, NextRequest } from 'next/server'
import { paymentMiddleware } from 'x402-next'
import { TIER_INFO } from './lib/config'
import type { TierType } from './lib/types'

export const middleware = (request: NextRequest) => {
  const tier = request.nextUrl.pathname.split('/').pop() as TierType

  if (!['bronze', 'silver', 'gold'].includes(tier) || !tier) {
    return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
  }

  const paymentHandler = paymentMiddleware(
    (process.env.NEXT_PUBLIC_PAYMENT_ADDRESS || '0x0000000000000000000000000000000000000000') as `0x${string}`,
    {
      // [`/buy/${tier}`]: {
      //   price: TIER_INFO[tier].price,
      //   network: 'solana-devnet',
      //   config: {
      //     description: `Access to ${TIER_INFO[tier].name} Membership Content - ${TIER_INFO[tier].duration} days`,
      //   },
      // },
      [`/renew/${tier}`]: {
        price: TIER_INFO[tier].price,
        network: 'solana-devnet',
        config: {
          description: `Renew ${TIER_INFO[tier].name} Membership - ${TIER_INFO[tier].duration} days`,
        },
      },
    },
    {
      url: 'https://x402.org/facilitator',
    },
  )

  return paymentHandler(request)
}

export const config = {
  matcher: ['/buy/:path*', '/renew/:path*'],
}
