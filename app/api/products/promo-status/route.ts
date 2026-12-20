import { NextRequest, NextResponse } from 'next/server';
import { getProduct } from '@/lib/products/catalog';
import { evaluateProductPromo } from '@/lib/products/sunday-promo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const promoCode = request.nextUrl.searchParams.get('promo') || '';
  const productId = request.nextUrl.searchParams.get('productId') || 'funding-match-report';
  const product = getProduct(productId);
  const regularPriceUsd = product?.priceUsd ?? 19;

  const evaluation = evaluateProductPromo({
    productId,
    promoCode,
    regularPriceUsd,
  });

  return NextResponse.json(
    {
      ...evaluation,
      serverNowIso: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    }
  );
}
