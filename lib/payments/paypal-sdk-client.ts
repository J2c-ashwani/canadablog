'use client';
import { normalizeDeliveryEmail } from './delivery-email';

import { createServerPayPalProductCheckout } from '@/lib/payments/product-checkout-client';

export const PAYPAL_PRODUCT_NAMESPACE = 'paypalProductCheckout';
const FALLBACK_LIVE_PAYPAL_CLIENT_ID =
  'ATiNArUnyarxHv-FRUJ7pVi14uHjafO8fEGrRVGBSUBRIrS-Rpx-w8LNEcHyGsF5sExfJjT03aYo_0xq';

export function resolveProductPayPalClientId(): string {
  return (
    process.env.NEXT_PUBLIC_CONSULTATION_PAYPAL_CLIENT_ID ||
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ||
    FALLBACK_LIVE_PAYPAL_CLIENT_ID
  );
}

export function getPayPalProductSdk(): any {
  if (typeof window === 'undefined') return undefined;
  return (window as any)[PAYPAL_PRODUCT_NAMESPACE];
}

export function isMobileOrInAppBrowser(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /Mobi|Android|iPhone|iPad|FBAN|FBAV|Instagram|LinkedInApp|Twitter|Line\//i.test(ua);
}

export function isValidCheckoutEmail(email: string): boolean {
  return Boolean(normalizeDeliveryEmail(email));
}

export function isSyntheticGuestEmail(email?: string | null): boolean {
  const normalized = String(email || '').trim().toLowerCase();
  return !normalized || normalized.endsWith('@checkout.fsidigital.ca');
}

export function loadPayPalProductSdkScript(options: {
  clientId?: string;
  onReady: () => void;
  onError?: () => void;
}): () => void {
  const clientId = options.clientId || resolveProductPayPalClientId();
  if (getPayPalProductSdk()?.Buttons) {
    options.onReady();
    return () => {};
  }

  const handleLoad = () => {
    if (getPayPalProductSdk()?.Buttons) {
      options.onReady();
    } else {
      options.onError?.();
    }
  };
  const handleError = () => {
    options.onError?.();
  };

  const existingScript = document.querySelector<HTMLScriptElement>(
    `script[data-namespace="${PAYPAL_PRODUCT_NAMESPACE}"][src*="paypal.com/sdk/js"]`
  );
  if (existingScript) {
    existingScript.addEventListener('load', handleLoad, { once: true });
    existingScript.addEventListener('error', handleError, { once: true });
    return () => {
      existingScript.removeEventListener('load', handleLoad);
      existingScript.removeEventListener('error', handleError);
    };
  }

  const script = document.createElement('script');
  script.dataset.fsiProductPaypal = 'true';
  script.setAttribute('data-namespace', PAYPAL_PRODUCT_NAMESPACE);
  script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&intent=capture&components=buttons&enable-funding=card`;
  script.type = 'text/javascript';
  script.async = true;
  script.addEventListener('load', handleLoad, { once: true });
  script.addEventListener('error', handleError, { once: true });
  document.head.appendChild(script);

  return () => {
    script.removeEventListener('load', handleLoad);
    script.removeEventListener('error', handleError);
  };
}

export async function startRedirectPayPalCheckout(input: {
  productId: string;
  email: string;
  name?: string;
  profileData: Record<string, unknown>;
  addons?: Record<string, boolean>;
  attribution?: Record<string, unknown>;
  sessionId?: string;
  returnPath?: string;
}): Promise<string> {
  const cleanEmail = input.email.trim();
  const cleanName = String(input.name || '').trim() || (cleanEmail ? cleanEmail.split('@')[0] : 'Member');
  const checkout = await createServerPayPalProductCheckout({
    productId: input.productId,
    email: cleanEmail,
    guestCheckout: false,
    name: cleanName,
    addons: input.addons,
    profileData: input.profileData,
    attribution: input.attribution,
    sessionId:
      input.sessionId ||
      (typeof window !== 'undefined' ? sessionStorage.getItem('fsi_session_id') || 'sess_anonymous' : 'sess_anonymous'),
    returnPath: input.returnPath || (typeof window !== 'undefined' ? window.location.pathname : undefined),
  });
  if (!checkout.approveUrl) {
    throw new Error('Could not generate a secure PayPal checkout link.');
  }
  return checkout.approveUrl;
}
