import { NextRequest, NextResponse } from 'next/server';
import { buildServerCheckout } from '@/lib/products/checkout';
import { DELIVERY_EMAIL_ERROR, normalizeDeliveryEmail } from '@/lib/payments/delivery-email';
import { PromoCheckoutError } from '@/lib/products/sunday-promo';
import {
  attachPayPalOrderToIntent,
  newProductPaymentIntent,
  saveProductPaymentIntent,
} from '@/lib/payments/product-payment-intents';
import { createProductPayPalOrder } from '@/lib/payments/paypal';
import { actionContextFromAttribution, parseTrackedGrowthToken, recordGrowthActionEvent } from '@/lib/growth-os/action-attribution';
import { resolvePublicOrigin } from '@/lib/http/public-origin';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const input = await request.json();
    const email = normalizeDeliveryEmail(input?.email);
    if (!email) return NextResponse.json({ error: DELIVERY_EMAIL_ERROR }, { status: 400 });
    input.email = email;
    input.guestCheckout = false;
    const trustedAction = parseTrackedGrowthToken(request.cookies.get('fsi_growth_action_token')?.value || '');
    const attribution = input.attribution && typeof input.attribution === 'object' ? { ...input.attribution } : {};
    delete attribution.actionId;
    delete attribution.actionChannel;
    delete attribution.actionCampaign;
    delete attribution.actionRecipientId;
    delete attribution.actionIssuedAt;
    delete attribution.goActionId;
    delete attribution.goChannel;
    delete attribution.goCampaign;
    delete attribution.goRecipientId;
    delete attribution.goIssuedAt;
    delete attribution.affiliatePartnerId;
    delete attribution.affiliateCode;
    delete attribution.affiliateAttributedAt;
    delete attribution.partnerId;
    delete attribution.referralCode;
    delete attribution.commissionRate;
    input.attribution = attribution;
    if (trustedAction) input.attribution = {
      ...attribution,
      actionId: trustedAction.actionId,
      actionChannel: trustedAction.channel,
      actionCampaign: trustedAction.campaign,
      actionRecipientId: trustedAction.recipientId,
      actionIssuedAt: trustedAction.issuedAt,
    };
    const details = await buildServerCheckout(input);
    const intent = newProductPaymentIntent({
      email: details.email,
      name: details.name,
      productId: details.productId,
      addons: details.addons,
      expectedAmount: details.expectedAmount.toFixed(2),
      currency: details.currency,
      profileData: details.profileData,
      attribution: details.attribution,
      sessionId: details.sessionId,
    });

    // Persist the immutable commercial terms before exposing any PayPal order to the browser.
    await saveProductPaymentIntent(intent);

    // Build return/cancel URLs for the full-page redirect flow (iOS Safari, in-app browsers).
    // Follows the proven pattern in app/api/mca/priority-order/route.ts.
    const origin = resolvePublicOrigin(request);
    const returnUrl = `${origin}/products/checkout-return?intent=${encodeURIComponent(intent.intentId)}`;
    const defaultCancelPath = `/products/${details.productId === 'funding-match-report' ? 'funding-match-report' : details.productId === 'funding-roadmap' ? 'action-plan' : details.productId === 'funding-bundle' ? 'bundle' : details.productId === 'funding-toolkit' ? 'toolkit' : details.productId === 'funding-approval-library' ? 'approval-library' : 'funding-match-report'}`;
    const candidateReturnPath = typeof input.returnPath === 'string' && input.returnPath.startsWith('/') && !input.returnPath.startsWith('//')
      ? input.returnPath
      : typeof details.attribution?.lastTouchPage === 'string' && details.attribution.lastTouchPage.startsWith('/') && !details.attribution.lastTouchPage.startsWith('//')
        ? details.attribution.lastTouchPage
        : defaultCancelPath;
    const cancelTargetUrl = new URL(candidateReturnPath, origin);
    cancelTargetUrl.searchParams.set('cancelled', 'true');
    const cancelUrl = cancelTargetUrl.toString();

    const order = await createProductPayPalOrder({
      intentId: intent.intentId,
      productId: details.productId,
      productName: details.productName,
      amount: intent.expectedAmount,
      currency: details.currency,
      returnUrl,
      cancelUrl,
    });
    await attachPayPalOrderToIntent(intent.intentId, order.id!);

    // Extract the full-page approval URL from PayPal's HATEOAS links.
    const approveUrl = order.links?.find((link) => link.rel === 'approve')?.href || '';

    const action = actionContextFromAttribution(details.attribution);
    if (action) {
      await recordGrowthActionEvent({
        eventId: `checkout:paypal:${order.id}`,
        ...action,
        eventType: 'checkout_started',
        provider: 'paypal',
        providerMessageId: '',
        productId: details.productId,
        revenueUSD: 0,
        revenueCAD: 0,
        mrrUSD: 0,
        referenceId: order.id!,
        metadata: { expectedAmount: intent.expectedAmount, currency: details.currency },
      }).catch((error) => console.error('PayPal checkout attribution write failed:', error));
    }

    return NextResponse.json({ intentId: intent.intentId, orderId: order.id, approveUrl });
  } catch (error: any) {
    if (error instanceof PromoCheckoutError) {
      return NextResponse.json(
        {
          error: error.message,
          promoExpired: error.promoExpired,
          regularPriceUsd: error.regularPriceUsd,
        },
        { status: error.status }
      );
    }
    console.error('Product PayPal order creation failed:', error);
    return NextResponse.json({ error: error.message || 'Unable to start secure checkout.' }, { status: 400 });
  }
}
