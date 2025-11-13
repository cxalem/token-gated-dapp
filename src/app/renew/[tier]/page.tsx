function RenewContent({ tier }: { tier: string }) {
  return <div>Renew {tier}</div>
}

export default async function RenewPage({ params }: { params: Promise<{ tier: string }> }) {
  const { tier } = await params
  return <RenewContent tier={tier} />
}

