import { NextResponse, type NextRequest } from 'next/server';
import { SubscriberRepository } from '@/lib/leads/SubscriberRepository';
import {
  isLoginToken,
  matchesCheckoutPrefillDigest,
  verifyCheckoutPrefillToken,
} from '@/lib/auth/subscriber-tokens';
import { applyRateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Resolves an existing consented lead into non-sensitive checkout-prefill fields. */
export async function GET(request: NextRequest) {
  const limit = await applyRateLimit(request, 30, 60 * 60 * 1000);
  if (limit.isLimited) return limit.response;

  const token = request.nextUrl.searchParams.get('token') || '';
  if (!token) return NextResponse.json({ error: 'Token is required.' }, { status: 400 });

  let subscriber = null;
  let expiresAt: string | undefined;
  const subscribers = await SubscriberRepository.getAllSubscribers(true);

  if (token.startsWith('prefill_v1_')) {
    const prefill = verifyCheckoutPrefillToken(token);
    if (!prefill) {
      return NextResponse.json({ error: 'Checkout link expired or invalid.' }, { status: 401 });
    }
    expiresAt = new Date(prefill.exp).toISOString();
    subscriber =
      subscribers.find((candidate) => matchesCheckoutPrefillDigest(prefill.rid, candidate.email)) || null;
  } else {
    subscriber = subscribers.find((candidate) => isLoginToken(token, candidate.loginToken)) || null;
  }

  if (!subscriber) return NextResponse.json({ error: 'Invalid or expired token.' }, { status: 404 });

  return NextResponse.json(
    {
      success: true,
      ...(expiresAt ? { expiresAt, tokenScope: 'checkout_prefill' } : {}),
      profile: {
        email: subscriber.email,
        name: subscriber.name || '',
        province: subscriber.region || '',
        industry: subscriber.industry || '',
        revenue: subscriber.businessStage || '',
        goal: subscriber.fundingPurpose || '',
        company: subscriber.companyName || '',
      },
    },
    {
      headers: { 'Cache-Control': 'private, no-store, max-age=0' },
    }
  );
}
