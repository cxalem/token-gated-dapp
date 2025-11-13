import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { TIER_INFO } from '@/lib/config'
import type { TierType } from '@/lib/types'
import Link from 'next/link'

function TierCard({ tier }: { tier: TierType }) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">{TIER_INFO[tier].name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 justify-between h-full">
        <div>
          {TIER_INFO[tier].features.map((feature, index) => (
            <p key={index} className="flex flex-col gap-2">
              <span>{feature}</span>
            </p>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{TIER_INFO[tier].price}</p>
        <Link
          href={`/buy/${tier}`}
          className="bg-primary text-center text-primary-foreground hover:bg-primary/90 rounded-md px-4 py-2 duration-300"
        >
          Buy Now
        </Link>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  return (
    <div className="flex flex-col items-center my-12 gap-4">
      <div className="flex mx-auto flex-col md:flex-row gap-4 w-full md:justify-center">
        <TierCard tier="bronze" />
        <TierCard tier="silver" />
        <TierCard tier="gold" />
      </div>
    </div>
  )
}
