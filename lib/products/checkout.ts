import crypto from 'node:crypto';
import { getProduct } from '@/lib/products/catalog';
import { getPurchasesByEmail } from '@/lib/products/purchase-store';
import { SubscriberRepository } from '@/lib/leads/SubscriberRepository';
import { evaluateProductPromo, PromoCheckoutError } from '@/lib/products/sunday-promo';

export interface ProductCheckoutRequest {
  productId: string;
  email: string;
  name: string;
  guestCheckout?: boolean;
  promoCode?: string;
  profileData: Record<string, unknown>;
  addons?: Record<string, unknown>;
  attribution?: Record<string, unknown>;
  sessionId?: string;
}

export interface ServerCheckoutDetails {
  productId: string;
  productName: string;
  email: string;
  name: string;
  profileData: Record<string, unknown>;
  attribution: Record<string, unknown>;
  sessionId: string;
  addons: Record<string, boolean>;
  baseAmount: number;
  expectedAmount: number;
  currency: string;
  promo?: {
    applied: boolean;
    promoCode: string;
    campaignId: string;
    regularPriceUsd: number;
    promoPriceUsd: number;
    expiresAtIso: string;
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function buildServerCheckout(
  input: ProductCheckoutRequest,
  options?: { nowMs?: number }
): Promise<ServerCheckoutDetails> {
  const rawEmail = String(input.email || '').trim().toLowerCase();
  const isGuestCheckout = !rawEmail && input.guestCheckout !== false;
  const email = isGuestCheckout
    ? `guest-pending+${crypto.randomUUID().slice(0, 8)}@checkout.fsidigital.ca`
    : rawEmail;
  const name = String(input.name || '').trim().slice(0, 160) || 'Member';
  const product = getProduct(String(input.productId || ''));
  if (!product || (!isGuestCheckout && !EMAIL.test(email)) || !input.profileData || typeof input.profileData !== 'object') {
    throw new Error('Invalid checkout details');
  }
  // Funding Watch is a recurring PayPal subscription and must never be sold
  // through the one-time product-order endpoint.
  if (product.id === 'funding-membership') {
    throw new Error('Funding Watch must be purchased through the recurring membership checkout.');
  }

  const addons = {
    toolkit: input.addons?.toolkit === true,
    approvalLibrary: input.addons?.approvalLibrary === true,
  };

  // Calculate verified customer prior purchase credit toward upgrades (deferred for guest PayPal checkouts until capture)
  const [priorPurchases, subscriber] = isGuestCheckout
    ? [[], null]
    : await Promise.all([
        getPurchasesByEmail(email).catch(() => []),
        SubscriberRepository.getSubscriberByEmail(email).catch(() => null),
      ]);

  let priorCredit = 0;

  // Check direct purchases under this email
  const completedPurchases = priorPurchases.filter((p) =>
    ['completed', 'processing'].includes(String(p.status || '').toLowerCase())
  );
  const hasReportPurchase = completedPurchases.some((p) => p.productId === 'funding-match-report');
  const hasBundlePurchase = completedPurchases.some((p) => p.productId === 'funding-bundle');
  const hasToolkitPurchase = completedPurchases.some((p) => p.productId === 'funding-toolkit');
  const hasRoadmapPurchase = completedPurchases.some((p) =>
    ['funding-roadmap', 'funding-action-plan'].includes(p.productId)
  );

  // Cross-reference subscriber repository flags (handles linked PayPal emails)
  const hasReportSub = subscriber?.reportPurchased === true;
  const hasBundleSub = subscriber?.strategyReportPurchased === true;

  const ownsReport = hasReportPurchase || hasReportSub;
  const ownsBundle = hasBundlePurchase || hasBundleSub;
  const ownsToolkit = hasToolkitPurchase;
  const ownsRoadmap = hasRoadmapPurchase;

  if (['strategy-audit', 'strategy-session'].includes(product.id)) {
    // 100% Fee Credit policy for Strategy Audit ($199)
    if (ownsReport && ownsBundle) {
      priorCredit = 98; // $19 Report + $79 Bundle = $98 credited (Net: $101)
    } else if (ownsBundle) {
      priorCredit = 79; // $79 Bundle credited (Net: $120)
    } else if (ownsRoadmap) {
      priorCredit = 49; // $49 Action plan credited (Net: $150)
    } else if (ownsToolkit) {
      priorCredit = 29; // $29 Toolkit credited (Net: $170)
    } else if (ownsReport) {
      priorCredit = 19; // $19 Report credited (Net: $180)
    }

    // Allow explicitly requested credit from client if verified by prior investment
    const requestedCredit = Number(input.profileData?.credit || input.attribution?.credit) || 0;
    if (requestedCredit > 0 && requestedCredit <= 98 && (ownsReport || ownsBundle || ownsRoadmap || ownsToolkit)) {
      priorCredit = Math.max(priorCredit, requestedCredit);
    }
  } else if (product.id === 'funding-roadmap') {
    if (ownsReport) {
      priorCredit = 19; // $19 Report credited toward roadmap
    }
  } else if (product.id === 'funding-bundle') {
    if (ownsRoadmap) {
      priorCredit = 49; // $49 Action Plan credited toward bundle ($30 net upgrade)
    } else if (ownsToolkit) {
      priorCredit = 29; // $29 Toolkit credited toward bundle
    } else if (ownsReport) {
      priorCredit = 19; // $19 Report credited toward bundle ($60 net upgrade)
    }
  }

  const portfolioDiscount = product.id === 'portfolio-assessment' &&
    subscriber && ['active', 'trial'].includes(String(subscriber.subscriptionStatus).toLowerCase())
    ? 100
    : 0;

  const promo = evaluateProductPromo({
    productId: product.id,
    promoCode: input.promoCode,
    regularPriceUsd: product.priceUsd,
    nowMs: options?.nowMs,
  });
  if (promo.requested && !promo.applied) {
    throw new PromoCheckoutError(promo.reason, {
      status: promo.expired ? 410 : 400,
      promoExpired: promo.expired,
      regularPriceUsd: product.priceUsd,
    });
  }

  const effectiveUnitPrice = promo.applied ? promo.unitPriceUsd : product.priceUsd;
  const baseAmount = Math.max(0.5, effectiveUnitPrice - priorCredit - portfolioDiscount);

  let expectedAmount = baseAmount;
  if (addons.toolkit) expectedAmount += 29;
  if (addons.approvalLibrary) expectedAmount += 9;

  const baseAttribution =
    input.attribution && typeof input.attribution === 'object' ? { ...input.attribution } : {};
  const enrichedAttribution = promo.applied
    ? {
        ...baseAttribution,
        promoCode: promo.promoCode,
        promoCampaign: promo.campaignId,
        promoPriceUsd: promo.promoPriceUsd.toFixed(2),
        regularPriceUsd: promo.regularPriceUsd.toFixed(2),
      }
    : baseAttribution;

  return {
    productId: product.id,
    productName: product.name,
    email,
    name,
    profileData: input.profileData,
    attribution: enrichedAttribution,
    sessionId: String(input.sessionId || 'sess_anonymous').slice(0, 200),
    addons,
    baseAmount,
    expectedAmount,
    currency: process.env.PAYPAL_CURRENCY || process.env.NEXT_PUBLIC_PAYPAL_CURRENCY || 'USD',
    ...(promo.applied
      ? {
          promo: {
            applied: true,
            promoCode: promo.promoCode,
            campaignId: promo.campaignId,
            regularPriceUsd: promo.regularPriceUsd,
            promoPriceUsd: promo.promoPriceUsd,
            expiresAtIso: promo.expiresAtIso,
          },
        }
      : {}),
  };
}
