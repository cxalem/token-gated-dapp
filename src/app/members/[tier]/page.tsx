function MemberContent({ tier }: { tier: string }) {
  return <div>Members {tier}</div>
}

export default async function MembersPage({ params }: { params: Promise<{ tier: string }> }) {
  const { tier } = await params
  return <MemberContent tier={tier} />
}

