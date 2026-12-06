import { redirect } from 'next/navigation'

export default async function LegacyUnsubscribeRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; success?: string }>
}) {
  const params = await searchParams
  const nextParams = new URLSearchParams()
  if (params.token) nextParams.set('token', params.token)
  if (params.success) nextParams.set('success', params.success)
  const qs = nextParams.toString()
  redirect(qs ? `/subscribe/unsubscribe?${qs}` : '/subscribe/unsubscribe')
}
