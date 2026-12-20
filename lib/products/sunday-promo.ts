/**
 * Temporary server-validated promotional pricing rules for the
 * December 13, 2026 "FSI Digital — Sunday Funding Special" ($9 USD).
 *
 * Strictly scoped to `funding-match-report` only ($19 -> $9 USD).
 * Automatically expires on December 13, 2026 at 11:59:59 PM EST
 * (`2026-12-14T04:59:59.999Z`), rejecting stale promotional checkouts
 * rather than silently charging a different amount.
 */

export const SUNDAY_PROMO_CODE = 'SUNDAY9';
export const SUNDAY_PROMO_CAMPAIGN_ID = 'sunday_funding_special_2026_12_13';
export const SUNDAY_PROMO_PRODUCT_ID = 'funding-match-report';
export const SUNDAY_PROMO_PRICE_USD = 9;
export const SUNDAY_PROMO_REGULAR_PRICE_USD = 19;
// Dec 13, 2026 is Standard Time (EST = UTC-5) in Canada/US Eastern Time.
export const SUNDAY_PROMO_EXPIRES_AT_ISO = '2026-12-14T04:59:59.999Z';
export const SUNDAY_PROMO_EXPIRES_LABEL = 'December 13, 2026 at 11:59 PM Eastern Time';

export interface PromoEvaluation {
  requested: boolean;
  valid: boolean;
  applied: boolean;
  expired: boolean;
  invalidCode: boolean;
  promoCode: string;
  campaignId: string;
  productId: string;
  promoPriceUsd: number;
  regularPriceUsd: number;
  unitPriceUsd: number;
  savingsUsd: number;
  discountPercent: number;
  expiresAtIso: string;
  expiresLabel: string;
  reason: string;
}

export class PromoCheckoutError extends Error {
  status: number;
  promoExpired: boolean;
  regularPriceUsd: number;

  constructor(
    message: string,
    options?: { status?: number; promoExpired?: boolean; regularPriceUsd?: number }
  ) {
    super(message);
    this.name = 'PromoCheckoutError';
    this.status = options?.status ?? 400;
    this.promoExpired = Boolean(options?.promoExpired);
    this.regularPriceUsd = options?.regularPriceUsd ?? SUNDAY_PROMO_REGULAR_PRICE_USD;
  }
}

export function normalizePromoCode(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toUpperCase() : '';
}

export function evaluateProductPromo(input: {
  productId: string;
  promoCode?: unknown;
  regularPriceUsd: number;
  nowMs?: number;
}): PromoEvaluation {
  const promoCode = normalizePromoCode(input.promoCode);
  const nowMs = typeof input.nowMs === 'number' && Number.isFinite(input.nowMs) ? input.nowMs : Date.now();
  const expiresMs = Date.parse(SUNDAY_PROMO_EXPIRES_AT_ISO);
  const regularPriceUsd = input.regularPriceUsd;

  if (!promoCode) {
    return {
      requested: false,
      valid: false,
      applied: false,
      expired: false,
      invalidCode: false,
      promoCode: '',
      campaignId: '',
      productId: input.productId,
      promoPriceUsd: SUNDAY_PROMO_PRICE_USD,
      regularPriceUsd,
      unitPriceUsd: regularPriceUsd,
      savingsUsd: 0,
      discountPercent: 0,
      expiresAtIso: SUNDAY_PROMO_EXPIRES_AT_ISO,
      expiresLabel: SUNDAY_PROMO_EXPIRES_LABEL,
      reason: 'No promotional code applied.',
    };
  }

  if (input.productId !== SUNDAY_PROMO_PRODUCT_ID) {
    return {
      requested: true,
      valid: false,
      applied: false,
      expired: false,
      invalidCode: true,
      promoCode,
      campaignId: SUNDAY_PROMO_CAMPAIGN_ID,
      productId: input.productId,
      promoPriceUsd: regularPriceUsd,
      regularPriceUsd,
      unitPriceUsd: regularPriceUsd,
      savingsUsd: 0,
      discountPercent: 0,
      expiresAtIso: SUNDAY_PROMO_EXPIRES_AT_ISO,
      expiresLabel: SUNDAY_PROMO_EXPIRES_LABEL,
      reason: `Promotional code ${promoCode} applies only to the $${SUNDAY_PROMO_REGULAR_PRICE_USD} Funding Match Report.`,
    };
  }

  if (promoCode !== SUNDAY_PROMO_CODE) {
    return {
      requested: true,
      valid: false,
      applied: false,
      expired: false,
      invalidCode: true,
      promoCode,
      campaignId: SUNDAY_PROMO_CAMPAIGN_ID,
      productId: input.productId,
      promoPriceUsd: SUNDAY_PROMO_PRICE_USD,
      regularPriceUsd,
      unitPriceUsd: regularPriceUsd,
      savingsUsd: 0,
      discountPercent: 0,
      expiresAtIso: SUNDAY_PROMO_EXPIRES_AT_ISO,
      expiresLabel: SUNDAY_PROMO_EXPIRES_LABEL,
      reason: `Promotional code "${promoCode}" is not recognized. Regular price is $${regularPriceUsd} USD.`,
    };
  }

  if (nowMs > expiresMs) {
    return {
      requested: true,
      valid: false,
      applied: false,
      expired: true,
      invalidCode: false,
      promoCode,
      campaignId: SUNDAY_PROMO_CAMPAIGN_ID,
      productId: input.productId,
      promoPriceUsd: SUNDAY_PROMO_PRICE_USD,
      regularPriceUsd,
      unitPriceUsd: regularPriceUsd,
      savingsUsd: 0,
      discountPercent: 0,
      expiresAtIso: SUNDAY_PROMO_EXPIRES_AT_ISO,
      expiresLabel: SUNDAY_PROMO_EXPIRES_LABEL,
      reason: `This $${SUNDAY_PROMO_PRICE_USD} Sunday Funding Special expired on ${SUNDAY_PROMO_EXPIRES_LABEL}. Regular price is $${regularPriceUsd} USD.`,
    };
  }

  const savingsUsd = Number(Math.max(0, regularPriceUsd - SUNDAY_PROMO_PRICE_USD).toFixed(2));
  const discountPercent = regularPriceUsd > 0 ? Number(((savingsUsd / regularPriceUsd) * 100).toFixed(1)) : 0;

  return {
    requested: true,
    valid: true,
    applied: true,
    expired: false,
    invalidCode: false,
    promoCode: SUNDAY_PROMO_CODE,
    campaignId: SUNDAY_PROMO_CAMPAIGN_ID,
    productId: input.productId,
    promoPriceUsd: SUNDAY_PROMO_PRICE_USD,
    regularPriceUsd,
    unitPriceUsd: SUNDAY_PROMO_PRICE_USD,
    savingsUsd,
    discountPercent,
    expiresAtIso: SUNDAY_PROMO_EXPIRES_AT_ISO,
    expiresLabel: SUNDAY_PROMO_EXPIRES_LABEL,
    reason: `Sunday Funding Special applied ($${SUNDAY_PROMO_PRICE_USD} USD one-time instead of $${regularPriceUsd} USD until ${SUNDAY_PROMO_EXPIRES_LABEL}).`,
  };
}
