'use client';

import React, { useState, useEffect, useRef } from 'react';
import { DELIVERY_EMAIL_ERROR, normalizeDeliveryEmail } from '@/lib/payments/delivery-email';
import { worksheetReferral } from '@/lib/telemetry/worksheet-referral';
import { projectTags } from '@/lib/telemetry/project-check';
import { Loader2, ShieldCheck, CheckCircle, AlertCircle, Clock, Tag } from 'lucide-react';
import {
  createServerPayPalProductCheckout,
  finalizeServerPayPalProductOrder,
  ProductCheckoutApiError,
} from '@/lib/payments/product-checkout-client';
import { trackPurchaseConversion } from '@/lib/analytics/conversion-tracker';
import { calculateTrafficQuality } from '@/lib/telemetry/traffic-quality';
import { PROVINCE_MAP, INDUSTRY_NAMES, REVENUE_NAMES, GOAL_NAMES } from '@/lib/engine/intelligence-engine';

const regions = Object.fromEntries(Object.entries(PROVINCE_MAP)
  .filter(([code]) => !code.startsWith('national'))
  .sort(([, a], [, b]) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name))
  .map(([code, region]) => [code, region.name + ' · ' + region.country]));

function selectedCode(value: string | null, choices: Record<string, string>) {
  const key = value?.toLowerCase().trim();
  return Object.keys(choices).find(code => code === key || choices[code].split(' · ')[0].toLowerCase() === key) || '';
}

const PAYPAL_PRODUCT_NAMESPACE = 'paypalProductCheckout';

let pageSessionId = '';
function checkoutSessionId() {
  try {
    const previous = sessionStorage.getItem('fsi_session_id');
    if (previous && previous !== 'sess_anonymous') return previous;
    pageSessionId ||= 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);
    sessionStorage.setItem('fsi_session_id', pageSessionId);
  } catch { /* An analytics storage write must not prevent order creation. */ }
  return pageSessionId || 'sess_anonymous';
}

function trackCheckoutStage(input: {
  eventName: string;
  productId: string;
  revenue: number;
  metadata?: Record<string, unknown>;
}) {
  if (typeof window === 'undefined') return;
  const quality = calculateTrafficQuality();
  fetch('/api/telemetry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      eventName: input.eventName,
      ...worksheetReferral(),
      sessionId: checkoutSessionId(),
      pagePath: window.location.pathname,
      referrer: document.referrer || 'direct',
      productId: input.productId,
      revenue: input.revenue.toFixed(2),
      trafficQualityScore: quality.score,
      trafficQualityClassification: quality.classification,
      timezone: quality.timezone,
      language: quality.language,
      heuristicMetadata: JSON.stringify(input.metadata || {}),
    }),
  }).catch(() => {});
}

interface StandaloneCheckoutProps {
  productId: 'funding-roadmap' | 'funding-toolkit' | 'funding-approval-library' | 'funding-match-report' | 'funding-bundle';
  price: number;
  productName: string;
}

export function StandaloneCheckout({ productId, price, productName }: StandaloneCheckoutProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const isEmailValid = Boolean(normalizeDeliveryEmail(email));
  const [sdkReady, setSdkReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [checkoutStarted, setCheckoutStarted] = useState(false);
  const emailReadyTrackedRef = useRef(false);
  const editedKeys = useRef(new Set<string>());
  const steps = useRef(new Set<string>());
  const recordStep = React.useCallback((eventName: string) => {
    const key = productId + ':' + eventName;
    if (steps.current.has(key)) return;
    steps.current.add(key);
    try {
      trackCheckoutStage({ eventName, productId, revenue: 0 });
    } catch { /* A measurement failure must never block checkout. */ }
  }, [productId]);
  const startedProducts = useRef(new Set<string>());
  const recordStart = React.useCallback((id: string, amount: number, flow: string) => {
    if (startedProducts.current.has(id)) return;
    try {
      trackCheckoutStage({ eventName: 'checkout_started', productId: id, revenue: amount, metadata: { flow } });
      startedProducts.current.add(id);
    } catch { /* Analytics must never prevent a payment. */ }
  }, []);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedButtonKeyRef = useRef('');
  
  // Order bump state
  const [bumpChecked, setBumpChecked] = useState(false);

  // Mobile redirect flow state (iOS Safari, in-app browsers)
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileRedirecting, setIsMobileRedirecting] = useState(false);
  const approveUrlRef = useRef('');

  // Server-validated promotional offer state (scoped strictly to funding-match-report)
  const [promoState, setPromoState] = useState<'none' | 'checking' | 'active' | 'expired' | 'invalid'>('none');
  const [activePromoCode, setActivePromoCode] = useState('');
  const [promoPriceUsd, setPromoPriceUsd] = useState<number | null>(null);
  const [promoExpiresLabel, setPromoExpiresLabel] = useState('');
  const [promoNotice, setPromoNotice] = useState<string | null>(null);

  // Detect mobile on mount
  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    const ua = navigator.userAgent;
    const mobile = /Mobi|Android|iPhone|iPad/i.test(ua);
    // Also detect in-app browsers (LinkedIn, Twitter, Instagram, Facebook, etc.)
    const inApp = /FBAN|FBAV|Instagram|LinkedInApp|Twitter|Line\//i.test(ua);
    setIsMobile(mobile || inApp);
  }, []);

  // Client-side browser & device metadata parser
  const getDeviceMetadata = () => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return {};
    const ua = navigator.userAgent;
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    let browser = "Other";
    if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("Chrome") && !ua.includes("Chromium")) browser = "Chrome";
    else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
    else if (ua.includes("Edge")) browser = "Edge";
    
    let os = "Other";
    if (ua.includes("Windows")) os = "Windows";
    else if (ua.includes("Macintosh")) os = "macOS";
    else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
    else if (ua.includes("Android")) os = "Android";
    
    const device = /Mobi|Android|iPhone|iPad/i.test(ua) ? "Mobile" : "Desktop";
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    
    // Guess country based on timezone
    let country = "Unknown";
    if (timezone.startsWith("America/")) {
      if (timezone.includes("Toronto") || timezone.includes("Vancouver") || timezone.includes("Edmonton") || timezone.includes("Winnipeg") || timezone.includes("Halifax")) {
        country = "CA";
      } else {
        country = "US";
      }
    } else if (timezone === "Asia/Singapore") {
      country = "SG";
    }
    
    return {
      browser,
      os,
      device,
      viewport: `${width}x${height}`,
      country
    };
  };

  // Multi-Touch channel attribution state
  const [attributionData, setAttributionData] = useState({
    landingPage: '',
    referrer: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    lastTouchPage: '',
    lastTouchReferrer: '',
    device: '',
    browser: '',
    country: '',
    actionId: '',
    actionChannel: '',
    actionCampaign: '',
    actionRecipientId: '',
  });

  // Extract multi-touch parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const firstTouchUrl = localStorage.getItem('fsi_first_touch_url') || window.location.pathname;
    const firstTouchReferrer = localStorage.getItem('fsi_first_touch_referrer') || document.referrer || 'direct';
    const params = new URLSearchParams(window.location.search);
    // Checkout can mount before the site-wide first-touch recorder. Keep the
    // three tags from one visit together; never mix old and new campaigns.
    const savedSource = localStorage.getItem('fsi_first_touch_utm_source');
    const savedMedium = localStorage.getItem('fsi_first_touch_utm_medium');
    const savedCampaign = localStorage.getItem('fsi_first_touch_utm_campaign');
    const savedTouch = savedSource || savedMedium || savedCampaign || localStorage.getItem('fsi_first_touch_url');
    const firstTouchUtmSource = (savedTouch ? savedSource : params.get('utm_source')) || '';
    const firstTouchUtmMedium = (savedTouch ? savedMedium : params.get('utm_medium')) || '';
    const firstTouchUtmCampaign = (savedTouch ? savedCampaign : params.get('utm_campaign')) || '';

    const deviceMeta = getDeviceMetadata();

    setAttributionData({
      landingPage: firstTouchUrl,
      referrer: firstTouchReferrer,
      utmSource: firstTouchUtmSource,
      utmMedium: firstTouchUtmMedium,
      utmCampaign: firstTouchUtmCampaign,
      ...projectTags(params),
      ...worksheetReferral(),
      lastTouchPage: window.location.pathname,
      lastTouchReferrer: document.referrer || 'direct',
      device: deviceMeta.device || 'Desktop',
      browser: deviceMeta.browser || 'Other',
      country: deviceMeta.country || 'Unknown',
      actionId: localStorage.getItem('fsi_growth_action_id') || params.get('go_action') || '',
      actionChannel: localStorage.getItem('fsi_growth_action_channel') || params.get('go_channel') || '',
      actionCampaign: localStorage.getItem('fsi_growth_action_campaign') || params.get('go_campaign') || '',
      actionRecipientId: localStorage.getItem('fsi_growth_action_recipient') || params.get('go_recipient') || '',
    });
  }, []);

  // Compute final checkout values dynamically based on validated promo & order bump selections
  let finalProductId: string = productId;
  let finalPrice: number =
    productId === 'funding-match-report' && promoState === 'active' && promoPriceUsd !== null
      ? promoPriceUsd
      : price;
  let finalProductName: string = productName;
  let addons: { toolkit?: boolean; approvalLibrary?: boolean } | undefined = undefined;

  if (productId === 'funding-toolkit' && bumpChecked) {
    finalPrice = price + 9;
    finalProductName = `${productName} + Approval Library`;
    addons = { approvalLibrary: true };
  } else if (productId === 'funding-approval-library' && bumpChecked) {
    finalPrice = price + 29;
    finalProductName = `${productName} + Application Toolkit`;
    addons = { toolkit: true };
  } else if (productId === 'funding-roadmap' && bumpChecked) {
    finalProductId = 'funding-bundle';
    finalPrice = 79;
    finalProductName = 'Complete Funding Bundle';
  }

  // Load personalized outcomes & prefill
  const [personalizedMatches, setPersonalizedMatches] = useState<string | null>(null);
  const [personalizedEstimate, setPersonalizedEstimate] = useState<string | null>(null);
  const [personalizedIndustry, setPersonalizedIndustry] = useState<string | null>(null);
  const [personalizedRegion, setPersonalizedRegion] = useState<string | null>(null);
  const [personalizedRevenue, setPersonalizedRevenue] = useState<string | null>(null);
  const [personalizedGoal, setPersonalizedGoal] = useState<string | null>(null);
  const [personalizedCompany, setPersonalizedCompany] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const profileRef = useRef<HTMLFieldSetElement>(null);
  const needsProfile = ['funding-match-report', 'funding-roadmap', 'funding-bundle'].includes(productId);
  const fields = [
    { key: 'province', label: 'Province or state', options: regions, initial: personalizedRegion },
    { key: 'industry', label: 'Industry', options: INDUSTRY_NAMES, initial: personalizedIndustry },
    { key: 'revenue', label: 'Annual revenue', options: REVENUE_NAMES, initial: personalizedRevenue },
    { key: 'goal', label: 'Funding goal', options: GOAL_NAMES, initial: personalizedGoal },
  ];
  const profile = Object.fromEntries(fields.map(f => [
    f.key, needsProfile ? edits[f.key] ?? selectedCode(f.initial, f.options) : f.initial || '',
  ]));
  const checkProfile = React.useCallback(() => {
    const missing = profileRef.current?.querySelector<HTMLSelectElement>('select:invalid');
    if (!missing) return true;
    recordStep('checkout_blocked_profile');
    missing.focus();
    missing.reportValidity();
    return false;
  }, [recordStep]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    
    let emailVal = sp.get('email') || '';
    let nameVal = sp.get('name') || '';
    
    // Fallback to localStorage if active within 24h
    const savedAt = localStorage.getItem('fsi:lead_saved_at');
    const isExpired = savedAt ? (Date.now() - Number(savedAt) > 24 * 60 * 60 * 1000) : false;
    
    if (!isExpired) {
      if (!emailVal) emailVal = localStorage.getItem('fsi:lead_email') || '';
      if (!nameVal) nameVal = localStorage.getItem('fsi:lead_name') || '';
    }
    
    if (emailVal) setEmail(emailVal);
    if (nameVal) setName(nameVal);

    // Parse outcomes & profile context from URL params before falling back to localStorage
    const m = sp.get('matches') || (!isExpired ? localStorage.getItem('fsi:lead_matches') : null);
    const est = sp.get('estimate') || (!isExpired ? localStorage.getItem('fsi:lead_estimate') : null);
    const ind = sp.get('industry') || (!isExpired ? localStorage.getItem('fsi:lead_industry') : null);
    const reg = sp.get('region') || sp.get('province') || (!isExpired ? localStorage.getItem('fsi:lead_region') : null);
    const rev = sp.get('revenue') || (!isExpired ? localStorage.getItem('fsi:lead_revenue') : null);
    const goal = sp.get('goal') || (!isExpired ? localStorage.getItem('fsi:lead_goal') : null);
    const company = sp.get('company') || (!isExpired ? localStorage.getItem('fsi:lead_company') : null);

    if (m) setPersonalizedMatches(m);
    if (est) setPersonalizedEstimate(est);
    if (ind) setPersonalizedIndustry(ind);
    if (reg) setPersonalizedRegion(reg);
    if (rev) setPersonalizedRevenue(rev);
    if (goal) setPersonalizedGoal(goal);
    if (company) setPersonalizedCompany(company);

    const token = sp.get('token') || '';
    if (token) {
      fetch(`/api/products/checkout-profile?token=${encodeURIComponent(token)}`, { cache: 'no-store' })
        .then(async (response) => {
          const result = await response.json();
          if (!response.ok || !result.profile) return;
          const profile = result.profile as Record<string, string>;
          if (profile.email) setEmail(profile.email);
          if (profile.name) setName(profile.name);
          if (profile.province) setPersonalizedRegion(profile.province);
          if (profile.industry) setPersonalizedIndustry(profile.industry);
          if (profile.revenue) setPersonalizedRevenue(profile.revenue);
          if (profile.goal) setPersonalizedGoal(profile.goal);
          if (profile.company) setPersonalizedCompany(profile.company);
        })
        .catch(() => {});
    }

    const promoParam = (sp.get('promo') || '').trim();
    if (promoParam && productId === 'funding-match-report') {
      setPromoState('checking');
      fetch(
        `/api/products/promo-status?promo=${encodeURIComponent(promoParam)}&productId=${encodeURIComponent(productId)}`,
        { cache: 'no-store' }
      )
        .then(async (response) => {
          const data = await response.json();
          if (!response.ok || !data) {
            setPromoState('invalid');
            setActivePromoCode('');
            setPromoPriceUsd(null);
            return;
          }
          if (data.applied && data.valid && typeof data.unitPriceUsd === 'number') {
            setPromoState('active');
            setActivePromoCode(String(data.promoCode || promoParam).toUpperCase());
            setPromoPriceUsd(Number(data.unitPriceUsd));
            setPromoExpiresLabel(String(data.expiresLabel || 'December 13, 2026 at 11:59 PM Eastern Time'));
            setPromoNotice(null);
          } else if (data.expired) {
            setPromoState('expired');
            setActivePromoCode('');
            setPromoPriceUsd(null);
            setPromoExpiresLabel(String(data.expiresLabel || 'December 13, 2026 at 11:59 PM Eastern Time'));
            setPromoNotice(String(data.reason || 'This $9 Sunday Funding Special has expired. Regular price ($19 USD) applies.'));
          } else {
            setPromoState('invalid');
            setActivePromoCode('');
            setPromoPriceUsd(null);
            setPromoNotice(String(data.reason || 'Promotional code unavailable. Regular price applies.'));
          }
        })
        .catch(() => {
          setPromoState('invalid');
          setActivePromoCode('');
          setPromoPriceUsd(null);
        });
    }
  }, [productId]);


  // A card impression is not a checkout view. Require a real control to
  // remain at least half visible in the foreground for a full second.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const cleanups: Array<() => void> = [];
    function watch(el: Element | null, event: string) {
      if (!el) return;
      let timer: number | undefined;
      let visible = false;
      const cancel = () => { window.clearTimeout(timer); timer = undefined; };
      const update = () => {
        cancel();
        if (!visible || document.visibilityState !== 'visible') return;
        timer = window.setTimeout(() => {
          if (!visible || document.visibilityState !== 'visible' || !el.isConnected) return;
          const rect = el.getBoundingClientRect();
          if (!rect.height || !rect.width || Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0) < rect.height / 2) return;
          recordStep(event);
          if (event === 'checkout_field_visible') recordStep('product_checkout_viewed');
          observer.disconnect();
          document.removeEventListener('visibilitychange', update);
        }, 1000);
      };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        update();
      }, { threshold: [0, 0.5] });
      observer.observe(el);
      document.addEventListener('visibilitychange', update);
      cleanups.push(() => { cancel(); observer.disconnect(); document.removeEventListener('visibilitychange', update); });
    }
    const control = profileRef.current?.querySelector('select') || emailInputRef.current;
    watch(control, 'checkout_field_visible');
    if (control !== emailInputRef.current) watch(emailInputRef.current, 'checkout_email_visible');
    const card = containerRef.current;
    const impression = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        recordStep('checkout_card_impression');
        impression.disconnect();
      }
    });
    if (card) impression.observe(card);
    return () => { impression.disconnect(); cleanups.forEach(dispose => dispose()); };
  }, [recordStep]);

  useEffect(() => {
    if (!isEmailValid || emailReadyTrackedRef.current) return;
    emailReadyTrackedRef.current = true;
    trackCheckoutStage({
      eventName: 'checkout_delivery_email_ready',
      productId,
      revenue: price,
      metadata: { checkoutVersion: 'focused-v2' },
    });
  }, [isEmailValid, productId, price]);

  const paypalClientId = process.env.NEXT_PUBLIC_CONSULTATION_PAYPAL_CLIENT_ID
    || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID
    || "ATiNArUnyarxHv-FRUJ7pVi14uHjafO8fEGrRVGBSUBRIrS-Rpx-w8LNEcHyGsF5sExfJjT03aYo_0xq";

  const nameRef = useRef(name);
  const emailRef = useRef(email);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const emailFieldId = React.useId();
  const [sdkTimedOut, setSdkTimedOut] = useState(false);
  const [emailPromptHighlight, setEmailPromptHighlight] = useState(false);

  const checkoutContextRef = useRef({
    finalProductId,
    finalPrice,
    finalProductName,
    promoState,
    activePromoCode,
    addons,
    attributionData,
    profile,
    personalizedCompany,
  });
  checkoutContextRef.current = {
    finalProductId,
    finalPrice,
    finalProductName,
    promoState,
    activePromoCode,
    addons,
    attributionData,
    profile,
    personalizedCompany,
  };
  const isCheckingPromo = promoState === 'checking';

  useEffect(() => {
    nameRef.current = name;
    emailRef.current = email;
    if (isEmailValid) setEmailPromptHighlight(false);
  }, [name, email, isEmailValid]);

  const handleDirectPayPalCheckout = async (flow: 'mobile_redirect' | 'desktop_redirect_fallback') => {
    setPaymentError(null);
    const targetEmail = normalizeDeliveryEmail(emailInputRef.current?.value);
    const targetName = nameRef.current.trim() || (targetEmail ? 'Premium Member' : 'Member');
    if (!targetEmail) {
      recordStep('checkout_blocked_email');
      setEmailPromptHighlight(true);
      emailInputRef.current?.focus();
      return;
    }
    if (!checkProfile()) return;
    setCheckoutStarted(true);
    setIsMobileRedirecting(true);
    recordStart(finalProductId, finalPrice, flow);
    trackCheckoutStage({
      eventName: flow === 'mobile_redirect' ? 'paypal_mobile_redirect_clicked' : 'paypal_redirect_fallback_clicked',
      productId: finalProductId,
      revenue: finalPrice,
      metadata: {
        checkoutVersion: 'focused-v2',
        flow,
        device: getDeviceMetadata().device || 'Desktop',
        browser: getDeviceMetadata().browser || 'Unknown',
        os: getDeviceMetadata().os || 'Unknown',
      },
    });
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'begin_checkout', {
        value: finalPrice,
        currency: 'USD',
        items: [{ item_name: finalProductName, price: finalPrice }],
      });
    }
    if (targetEmail) {
      fetch("/api/subscriber/track-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          email: targetEmail,
          event: "standalone_checkout_started",
          productId: finalProductId,
          priceShown: finalPrice.toString(),
          token: new URLSearchParams(window.location.search).get('token') || '',
        }),
      }).catch(() => {});
    }
    try {
      const safeReturnPath = (window.location.pathname + window.location.search).slice(0, 400);
      const result = await createServerPayPalProductCheckout({
        productId: finalProductId,
        email: targetEmail,
        guestCheckout: false,
        promoCode: promoState === 'active' && activePromoCode ? activePromoCode : undefined,
        returnPath: safeReturnPath,
        name: targetName,
        addons,
        profileData: {
          ...profile,
          company: personalizedCompany || '',
        },
        sessionId: checkoutSessionId(),
        attribution: attributionData,
      });
      if (result.approveUrl) {
        window.location.href = result.approveUrl;
      } else {
        setPaymentError('Could not generate a secure PayPal checkout link. Please try again.');
        setIsMobileRedirecting(false);
        setCheckoutStarted(false);
      }
    } catch (err: any) {
      if (err instanceof ProductCheckoutApiError && err.promoExpired) {
        setPromoState('expired');
        setActivePromoCode('');
        setPromoPriceUsd(null);
        setPromoNotice(err.message);
      }
      trackCheckoutStage({
        eventName: flow === 'mobile_redirect' ? 'paypal_mobile_order_create_failed' : 'paypal_order_create_failed',
        productId: finalProductId,
        revenue: finalPrice,
        metadata: { checkoutVersion: 'focused-v2', flow },
      });
      setPaymentError(err.message || 'Could not start secure checkout. Please try again.');
      setIsMobileRedirecting(false);
      setCheckoutStarted(false);
    }
  };

  // Load PayPal SDK on mount (skip injecting third-party SDK for high-certainty bots)
  useEffect(() => {
    if (calculateTrafficQuality().classification === 'Likely Bot') {
      return;
    }
    if ((window as any)[PAYPAL_PRODUCT_NAMESPACE]?.Buttons) {
      setSdkReady(true);
      return;
    }

    // Fallback to server-side PayPal redirect if third-party SDK JS is blocked/slow
    const sdkTimer = window.setTimeout(() => {
      if (!(window as any)[PAYPAL_PRODUCT_NAMESPACE]?.Buttons) {
        setSdkTimedOut(true);
      }
    }, 3000);

    const markReady = () => {
      if ((window as any)[PAYPAL_PRODUCT_NAMESPACE]?.Buttons) {
        window.clearTimeout(sdkTimer);
        setSdkTimedOut(false);
        setSdkReady(true);
        trackCheckoutStage({
          eventName: 'paypal_sdk_ready',
          productId,
          revenue: price,
          metadata: { checkoutVersion: 'focused-v2', namespace: PAYPAL_PRODUCT_NAMESPACE },
        });
      } else {
        setSdkTimedOut(true);
      }
    };

    const markFailed = () => {
      window.clearTimeout(sdkTimer);
      setSdkTimedOut(true);
      const deviceMeta = getDeviceMetadata();
      trackCheckoutStage({
        eventName: 'paypal_sdk_load_failed',
        productId,
        revenue: price,
        metadata: {
          checkoutVersion: 'focused-v2',
          errorMessage: 'PayPal SDK script failed to load or Buttons unavailable',
          device: deviceMeta.device,
          browser: deviceMeta.browser,
          os: deviceMeta.os,
          online: typeof navigator !== 'undefined' ? navigator.onLine : true,
          host: typeof window !== 'undefined' ? window.location.host : '',
        },
      });
    };

    const existing = document.querySelector<HTMLScriptElement>('script[data-fsi-product-paypal="true"]');
    if (existing) {
      existing.addEventListener('load', markReady, { once: true });
      existing.addEventListener('error', markFailed, { once: true });
      return () => {
        window.clearTimeout(sdkTimer);
        existing.removeEventListener('load', markReady);
        existing.removeEventListener('error', markFailed);
      };
    }

    const script = document.createElement("script");
    script.dataset.fsiProductPaypal = 'true';
    script.setAttribute('data-namespace', PAYPAL_PRODUCT_NAMESPACE);
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(paypalClientId)}&currency=USD&intent=capture&components=buttons&enable-funding=card`;
    script.type = "text/javascript";
    script.async = true;
    script.onload = markReady;
    script.onerror = markFailed;
    document.head.appendChild(script);
    return () => {
      window.clearTimeout(sdkTimer);
      script.onload = null;
      script.onerror = null;
    };
  }, [paypalClientId, productId, price]);

  // Render PayPal Smart Buttons immediately once SDK is ready (do not gate behind email entry)
  useEffect(() => {
    const paypal = (window as any)[PAYPAL_PRODUCT_NAMESPACE];
    if (!sdkReady || isMobile || !paypal || isCheckingPromo) return;

    const container = document.getElementById("standalone-paypal-button");
    if (!container) return;

    if (typeof paypal.Buttons !== 'function') {
      setPaymentError("Could not load secure checkout. Please refresh.");
      return;
    }

    let cancelled = false;
    let buttonsInstance: any = null;
    container.innerHTML = "";
    renderedButtonKeyRef.current = '';

    try {
      buttonsInstance = paypal.Buttons({
        onClick: (_data: unknown, actions: { resolve(): unknown; reject(): unknown }) => {
          if (normalizeDeliveryEmail(emailInputRef.current?.value)) return checkProfile() ? actions.resolve() : actions.reject();
          recordStep('checkout_blocked_email');
          setEmailPromptHighlight(true);
          emailInputRef.current?.focus();
          return actions.reject();
        },
        style: {
          layout: 'vertical',
          color: 'gold',
          shape: 'rect',
          label: 'pay',
          height: 48
        },
        createOrder: async () => {
          const ctx = checkoutContextRef.current;
          setPaymentError(null);
          const targetEmail = normalizeDeliveryEmail(emailInputRef.current?.value);
          const targetName = nameRef.current.trim() || (targetEmail ? 'Premium Member' : 'Member');
          if (!targetEmail) {
            recordStep('checkout_blocked_email');
            setEmailPromptHighlight(true);
            emailInputRef.current?.focus();
            throw new Error(DELIVERY_EMAIL_ERROR);
          }
          if (!checkProfile()) throw new Error('Please complete your business profile.');
          setCheckoutStarted(true);
          recordStart(ctx.finalProductId, ctx.finalPrice, 'desktop_sdk');
          trackCheckoutStage({
            eventName: 'paypal_button_clicked',
            productId: ctx.finalProductId,
            revenue: ctx.finalPrice,
            metadata: { checkoutVersion: 'focused-v2', guestCheckout: false },
          });
          
          // Track event
          if (typeof window !== 'undefined' && (window as any).gtag) {
            (window as any).gtag('event', 'begin_checkout', {
              value: ctx.finalPrice,
              currency: 'USD',
              items: [{ item_name: ctx.finalProductName, price: ctx.finalPrice }]
            });
          }

          // Telemetry
          if (targetEmail) {
            fetch("/api/subscriber/track-activity", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: targetEmail,
                event: "standalone_checkout_started",
                productId: ctx.finalProductId,
                priceShown: ctx.finalPrice.toString(),
                token: new URLSearchParams(window.location.search).get('token') || '',
              })
            }).catch(e => console.error(e));
          }

          try {
            const safeReturnPath = (window.location.pathname + window.location.search).slice(0, 400);
            const result = await createServerPayPalProductCheckout({
              productId: ctx.finalProductId,
              email: targetEmail,
              guestCheckout: false,
              promoCode: ctx.promoState === 'active' && ctx.activePromoCode ? ctx.activePromoCode : undefined,
              returnPath: safeReturnPath,
              name: targetName,
              addons: ctx.addons,
              profileData: {
                ...ctx.profile,
                company: ctx.personalizedCompany || '',
              },
              sessionId: checkoutSessionId(),
              attribution: ctx.attributionData,
            });
            // Store approveUrl for popup-failure fallback recovery
            if (result.approveUrl) approveUrlRef.current = result.approveUrl;
            return result.orderId;
          } catch (orderError: any) {
            if (orderError instanceof ProductCheckoutApiError && orderError.promoExpired) {
              setPromoState('expired');
              setActivePromoCode('');
              setPromoPriceUsd(null);
              setPromoNotice(orderError.message);
              setPaymentError(orderError.message);
              setCheckoutStarted(false);
            }
            trackCheckoutStage({
              eventName: 'paypal_order_create_failed',
              productId: ctx.finalProductId,
              revenue: ctx.finalPrice,
              metadata: { checkoutVersion: 'focused-v2' },
            });
            throw orderError;
          }
        },
        onApprove: async (data: any) => {
          const ctx = checkoutContextRef.current;
          try {
            setIsProcessing(true);
            trackCheckoutStage({
              eventName: 'paypal_payment_approved',
              productId: ctx.finalProductId,
              revenue: ctx.finalPrice,
              metadata: { checkoutVersion: 'focused-v2' },
            });
            const json = await finalizeServerPayPalProductOrder(data.orderID || '');
            if (json.deliveryUrl) {
              trackPurchaseConversion({
                transactionId: data.orderID || json.paypalOrderId || '',
                value: json.amountPaid ?? ctx.finalPrice,
                productId: json.productId ?? ctx.finalProductId,
                productName: json.productName ?? ctx.finalProductName,
                email: json.email || emailRef.current.trim(),
              });
              // Redirect to delivery page
              window.location.href = json.deliveryUrl;
            } else {
              throw new Error('Payment verification did not return a delivery link.');
            }
          } catch (err: any) {
            console.error("Capture error:", err);
            trackCheckoutStage({
              eventName: 'paypal_capture_failed',
              productId: ctx.finalProductId,
              revenue: ctx.finalPrice,
              metadata: { checkoutVersion: 'focused-v2' },
            });
            setPaymentError(err.message || "Payment was captured but product activation failed. Contact hello@fsidigital.ca.");
            setIsProcessing(false);
          }
        },
        onCancel: () => {
          const ctx = checkoutContextRef.current;
          trackCheckoutStage({
            eventName: 'paypal_checkout_cancelled',
            productId: ctx.finalProductId,
            revenue: ctx.finalPrice,
            metadata: { checkoutVersion: 'focused-v2' },
          });
          setCheckoutStarted(false);
        },
        onError: (err: any) => {
          const ctx = checkoutContextRef.current;
          console.error("PayPal error:", err);
          trackCheckoutStage({
            eventName: 'paypal_checkout_error',
            productId: ctx.finalProductId,
            revenue: ctx.finalPrice,
            metadata: {
              checkoutVersion: 'focused-v2',
              hasApproveUrl: !!approveUrlRef.current,
              errorMessage: String(err?.message || err || 'unknown'),
            },
          });
          // If we have an approveUrl, the popup was likely blocked — auto-redirect smoothly to PayPal hosted checkout
          if (approveUrlRef.current) {
            setIsMobileRedirecting(true);
            trackCheckoutStage({
              eventName: 'paypal_redirect_fallback_clicked',
              productId: ctx.finalProductId,
              revenue: ctx.finalPrice,
              metadata: { checkoutVersion: 'focused-v2', flow: 'popup_auto_redirect' },
            });
            window.location.href = approveUrlRef.current;
            return;
          } else {
            setPaymentError("Payment failed. Please try again.");
          }
          setCheckoutStarted(false);
        }
      });
      if (!buttonsInstance.isEligible()) {
        if (!cancelled) setPaymentError('PayPal checkout is not available for this browser or account.');
        return;
      }
      const buttonKey = `${finalProductId}:${finalPrice}:${activePromoCode}`;
      void buttonsInstance.render('#standalone-paypal-button').then(() => {
        if (cancelled) return;
        setPaymentError(null);
        if (renderedButtonKeyRef.current === buttonKey) return;
        renderedButtonKeyRef.current = buttonKey;
        trackCheckoutStage({
          eventName: 'paypal_buttons_rendered',
          productId: finalProductId,
          revenue: finalPrice,
          metadata: { checkoutVersion: 'focused-v2' },
        });
      }).catch((renderError: unknown) => {
        if (cancelled) return;
        console.error('PayPal render error:', renderError);
        setPaymentError('Could not display secure checkout. Please refresh the page.');
        const deviceMeta = getDeviceMetadata();
        trackCheckoutStage({
          eventName: 'paypal_buttons_render_failed',
          productId: finalProductId,
          revenue: finalPrice,
          metadata: {
            checkoutVersion: 'focused-v2',
            errorMessage: renderError instanceof Error ? renderError.message : String(renderError || 'render_rejected'),
            hasButtonsFn: typeof paypal.Buttons === 'function',
            device: deviceMeta.device,
            browser: deviceMeta.browser,
            os: deviceMeta.os,
          },
        });
      });
    } catch (err) {
      if (!cancelled) {
        console.error("PayPal render error:", err);
        setPaymentError('Could not display secure checkout. Please refresh the page.');
      }
    }

    return () => {
      cancelled = true;
      try {
        if (buttonsInstance && typeof buttonsInstance.close === 'function') {
          void buttonsInstance.close().catch(() => {});
        }
      } catch {
        // Ignore zoid teardown errors when unmounting or swapping pricing.
      }
    };
  }, [sdkReady, isMobile, isCheckingPromo, finalProductId, finalPrice, recordStart, checkProfile, recordStep]);

  return (
    <div ref={containerRef} data-checkout-version="field-v3" className="bg-slate-800/80 border border-slate-700/60 rounded-2xl px-4 py-6 sm:p-6 max-w-md mx-auto text-left relative overflow-hidden backdrop-blur-md shadow-xl shadow-slate-950/20 font-sans">
      <div className="absolute top-0 right-0 bg-indigo-650 text-white text-[9px] font-bold px-3.5 py-1 uppercase tracking-wider rounded-bl-lg">
        Secure Checkout
      </div>

      <div className="space-y-4">
        <div className="lg:hidden text-sm font-semibold text-white pt-1">
          {productName.replace(/\s*\(\$\d+\)$/, '')} · US ${finalPrice} once
        </div>
        <div className="hidden lg:block">
        {/* Step 1: Personalized Outcome Block (Highly dynamic based on assessment results) */}
        {personalizedMatches || personalizedEstimate ? (
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-4 space-y-2.5">
            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Personalized Match Outcome</span>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Estimated Limit</span>
                <span className="text-sm font-black text-emerald-400">{personalizedEstimate || '$100,000+'}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Matched Programs</span>
                <span className="text-sm font-black text-indigo-300">{personalizedMatches || '11'} Active Programs</span>
              </div>
            </div>
            {personalizedIndustry && (
              <div className="text-[10.5px] text-slate-350 border-t border-slate-750 pt-2 flex items-center justify-between">
                <span>Segment: <span className="font-semibold text-slate-200">{personalizedIndustry}</span></span>
                <span>Region: <span className="font-semibold text-slate-200">{personalizedRegion ? personalizedRegion.toUpperCase() : 'CA'}</span></span>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-4 space-y-2">
            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Product Outcome Summary</span>
            <div className="space-y-1.5 pt-1 text-[10.5px] text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-450 shrink-0" />
                <span>
                  {productId === 'funding-toolkit' && 'Six downloadable application templates and financial models'}
                  {productId === 'funding-approval-library' && 'Proposal framing examples and reference material'}
                  {productId === 'funding-roadmap' && 'Prioritized four-month application sequence'}
                  {productId === 'funding-match-report' && 'Personalized program matches and eligibility requirements'}
                  {productId === 'funding-bundle' && 'Match report, action plan, and stacking simulation'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-450 shrink-0" />
                <span>Instant on-screen access with an email recovery link</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Product Name & Description */}
        <div className="border-b border-slate-700/40 pb-4">
          <h3 className="font-bold text-sm text-slate-100 mt-1">{finalProductName}</h3>
          <p className="text-[11px] text-slate-450 mt-1 leading-relaxed">
            {productId === 'funding-match-report' && 'Personalized list of government grants, tax credits, and loans matched to your industry, stage, and region with priority rankings and estimated ranges.'}
            {productId === 'funding-bundle' && 'Complete Funding Blueprint combining your personalized Funding Match Report, 4-Month Action Plan Roadmap, and Multi-Year Stacking Simulation.'}
            {productId === 'funding-toolkit' && 'Full digital package of 6 pre-formatted Excel grant budgets, cash flow models, hiring wage subsidy planners, and pre-submission audit checklists.'}
            {productId === 'funding-approval-library' && 'Curated directory of successfully funded project proposal narratives, CRA SR&ED technical descriptions, and regional ITA checklist criteria.'}
            {productId === 'funding-roadmap' && 'Step-by-step strategic funding timeline matching your business profile to active Canadian/US grants and tax credits.'}
          </p>
        </div>

        </div>
        {needsProfile && (
          <fieldset ref={profileRef} className="space-y-2">
            <legend className="text-sm font-semibold text-white">Your business profile</legend>
            <p className="text-xs text-slate-300">Check these four details so your report matches your business.</p>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-1 gap-3">
            {fields.map(({ key, label, options }) => (
              <label key={key} className="block min-w-0 text-xs font-medium text-slate-200">
                {label}
                <select required name={key} value={profile[key]} disabled={isProcessing || checkoutStarted}
                  onChange={e => {
                    setEdits({ ...edits, [key]: e.currentTarget.value });
                    recordStep('checkout_profile_edited');
                    if (e.nativeEvent.isTrusted && e.currentTarget.value) {
                      editedKeys.current.add(key);
                      if (editedKeys.current.size >= 2) recordStep('checkout_profile_engaged');
                      if (fields.every(f => f.key === key || profile[f.key])) recordStep('checkout_profile_completed');
                    }
                  }}
                  className="mt-1 block w-full min-w-0 rounded-lg border border-slate-600 bg-slate-900 p-2.5 text-base text-white">
                  <option value="">Select…</option>
                  {Object.entries(options).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select>
              </label>
            ))}
            </div>
          </fieldset>
        )}

        {/* Persist the delivery address before PayPal approval. */}
        <div className="space-y-3 pt-1">
          <div>
            <label htmlFor={emailFieldId} className="font-bold text-xs uppercase tracking-wider text-indigo-400">Delivery email · Required</label>
            <p className="text-[10.5px] text-slate-400 mt-1 leading-normal">
              We use this address for your purchase and to help you resume an unfinished checkout. This does not subscribe you to a newsletter.
            </p>
          </div>

          <div className="space-y-2.5">
            <div>
              <input
                ref={emailInputRef}
                id={emailFieldId}
                required
                aria-invalid={!isEmailValid && (emailPromptHighlight || Boolean(email.trim()))}
                aria-describedby={!isEmailValid && (emailPromptHighlight || email.trim()) ? emailFieldId + '-error' : undefined}
                type="email"
                inputMode="email"
                autoComplete="email"
                disabled={isProcessing || checkoutStarted}
                placeholder="you@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  recordStep('checkout_email_edited');
                  if (e.nativeEvent.isTrusted && normalizeDeliveryEmail(e.currentTarget.value)) recordStep('checkout_valid_email_entered');
                }}
                className={`w-full h-11 bg-slate-900 border rounded-lg px-3.5 text-slate-100 text-base font-semibold focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50 ${
                  emailPromptHighlight && !isEmailValid
                    ? 'border-amber-400 ring-2 ring-amber-400/25'
                    : 'border-slate-700'
                }`}
              />
              {(emailPromptHighlight || email.trim().length > 0) && !isEmailValid && (
                <span id={emailFieldId + '-error'} role="alert" className="text-[10px] text-red-400 mt-1.5 block">
                  {DELIVERY_EMAIL_ERROR}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ═══════ STANDALONE ONE-CLICK ORDER BUMPS ═══════ */}
        {!checkoutStarted && !isProcessing && (
          <>
            {productId === 'funding-toolkit' && (
              <div 
                className={`border rounded-xl p-4 flex items-start gap-3 hover:border-indigo-500/50 transition-colors cursor-pointer select-none ${
                  bumpChecked ? 'bg-indigo-950/20 border-indigo-500/40' : 'bg-slate-900 border-slate-750'
                }`}
                onClick={() => setBumpChecked(!bumpChecked)}
              >
                <input
                  type="checkbox"
                  checked={bumpChecked}
                  readOnly
                  className="w-4.5 h-4.5 rounded border-slate-700 text-indigo-650 focus:ring-indigo-500 mt-1 cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <span className="bg-indigo-500/20 text-indigo-300 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded border border-indigo-500/10">Special Offer Add-on</span>
                  <h4 className="text-xs font-bold text-slate-200 mt-2">Add Funding Approval Library (+$9)</h4>
                  <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                    Add proposal framing examples and reference budgets. (Normally $9 separately).
                  </p>
                </div>
              </div>
            )}

            {productId === 'funding-approval-library' && (
              <div 
                className={`border rounded-xl p-4 flex items-start gap-3 hover:border-indigo-500/50 transition-colors cursor-pointer select-none ${
                  bumpChecked ? 'bg-indigo-950/20 border-indigo-500/40' : 'bg-slate-900 border-slate-750'
                }`}
                onClick={() => setBumpChecked(!bumpChecked)}
              >
                <input
                  type="checkbox"
                  checked={bumpChecked}
                  readOnly
                  className="w-4.5 h-4.5 rounded border-slate-700 text-indigo-650 focus:ring-indigo-500 mt-1 cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <span className="bg-indigo-500/20 text-indigo-300 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded border border-indigo-500/10">Special Offer Add-on</span>
                  <h4 className="text-xs font-bold text-slate-200 mt-2">Add Application Toolkit (+$29)</h4>
                  <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                    Get all 6 premium Excel budgets and wage planners to save 40+ hours. (Normally $29 separately).
                  </p>
                </div>
              </div>
            )}

            {productId === 'funding-roadmap' && (
              <div 
                className={`border rounded-xl p-4 flex items-start gap-3 hover:border-emerald-500/50 transition-colors cursor-pointer select-none ${
                  bumpChecked ? 'bg-emerald-950/10 border-emerald-500/40' : 'bg-slate-900 border-slate-750'
                }`}
                onClick={() => setBumpChecked(!bumpChecked)}
              >
                <input
                  type="checkbox"
                  checked={bumpChecked}
                  readOnly
                  className="w-4.5 h-4.5 rounded border-slate-700 text-emerald-650 focus:ring-emerald-500 mt-1 cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <span className="bg-emerald-500/20 text-emerald-300 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded border border-emerald-500/10">Upgrade Deal</span>
                  <h4 className="text-xs font-bold text-slate-200 mt-2">Upgrade to Complete Funding Bundle (+$30)</h4>
                  <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                    Unlocks both: custom report + action plan roadmap. Save $10 on the total stack.
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Errors */}
        {paymentError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-xs p-3 rounded-lg space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              <span>{paymentError}</span>
            </div>
            {/* Popup-blocked fallback: direct redirect link */}
            {approveUrlRef.current && (
              <a
                href={approveUrlRef.current}
                className="block w-full text-center rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 transition-colors"
                onClick={() => trackCheckoutStage({
                  eventName: 'paypal_redirect_fallback_clicked',
                  productId: finalProductId,
                  revenue: finalPrice,
                  metadata: { checkoutVersion: 'focused-v2', flow: 'popup_fallback_redirect' },
                })}
              >
                Continue to PayPal checkout →
              </a>
            )}
          </div>
        )}

        {/* Checkout Buttons Container */}
        <div className="border-t border-slate-700/60 pt-5 space-y-4">
          {productId === 'funding-match-report' && promoState === 'active' && (
            <div className="bg-emerald-950/45 border border-emerald-500/35 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  <Tag className="w-3 h-3" /> Sunday Funding Special Applied
                </span>
                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-200 px-2 py-0.5 rounded-full">
                  52.6% OFF
                </span>
              </div>
              <p className="text-[10.5px] text-emerald-100/80 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-emerald-300 shrink-0" />
                One-time payment &middot; Expires {promoExpiresLabel || 'Dec 13, 11:59 PM ET'}
              </p>
            </div>
          )}

          {productId === 'funding-match-report' && (promoState === 'expired' || promoState === 'invalid') && promoNotice && (
            <div className="bg-amber-950/45 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2 text-[11px] text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{promoNotice}</span>
            </div>
          )}

          <div className="flex justify-between items-baseline">
            <span className="text-xs font-bold text-slate-455">Total Price:</span>
            {promoState === 'checking' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Verifying offer...
              </span>
            ) : (
              <div className="flex items-baseline gap-2">
                {productId === 'funding-match-report' && promoState === 'active' && (
                  <span className="text-sm font-semibold text-slate-400 line-through">${price}</span>
                )}
                <span className="text-2xl font-black text-slate-100">${finalPrice}</span>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">USD</span>
              </div>
            )}
          </div>

          {promoState === 'checking' ? (
            <div className="flex flex-col items-center justify-center py-6 gap-2 text-xs font-semibold text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
              <span>Validating promotional pricing...</span>
            </div>
          ) : isProcessing || isMobileRedirecting ? (
            <div className="flex flex-col items-center justify-center py-6 gap-2 text-xs font-semibold text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              <span>{isMobileRedirecting ? 'Redirecting to secure PayPal checkout...' : 'Verifying and capturing payment...'}</span>
            </div>
          ) : isMobile || (!sdkReady && sdkTimedOut) ? (
            /* ═══════ DIRECT SERVER PAYPAL REDIRECT FLOW (MOBILE OR DESKTOP SDK BLOCKED) ═══════ */
            <div className="space-y-3 animate-in fade-in duration-200">
              <button
                type="button"
                disabled={checkoutStarted}
                className="w-full rounded-xl bg-[#0070ba] hover:bg-[#003087] text-white font-black text-sm py-4 px-6 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                onClick={() => handleDirectPayPalCheckout(isMobile ? 'mobile_redirect' : 'desktop_redirect_fallback')}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797H9.603c-.564 0-1.04.41-1.128.964L7.076 21.337z"/></svg>
                Pay ${finalPrice} Now (PayPal / Debit / Credit Card)
              </button>
              <p className="text-[10px] text-slate-400 text-center">
                PayPal, Visa, Mastercard &amp; Amex accepted &middot; Instant download after approval
              </p>
            </div>
          ) : !sdkReady ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled={checkoutStarted}
                className="w-full rounded-xl bg-[#0070ba] hover:bg-[#003087] text-white font-black text-sm py-4 px-6 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                onClick={() => handleDirectPayPalCheckout('desktop_redirect_fallback')}
              >
                Pay ${finalPrice} with PayPal / Card &rarr;
              </button>
              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" /> Loading inline card buttons...
              </div>
            </div>
          ) : (
            /* ═══════ DESKTOP: PayPal SDK Smart Buttons + Direct Fallback ═══════ */
            <div className="space-y-3 animate-in fade-in duration-200">
              <div id="standalone-paypal-button" className="w-full"></div>
              <button
                type="button"
                disabled={checkoutStarted}
                onClick={() => handleDirectPayPalCheckout('desktop_redirect_fallback')}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-slate-200 font-semibold text-xs py-2.5 px-4 transition-colors cursor-pointer"
              >
                Popup blocked or prefer full-page PayPal / Card checkout? Pay directly &rarr;
              </button>
            </div>
          )}

          {!isProcessing && !isMobileRedirecting && (
            <div className="pt-1 text-center">
              <a
                href={`/calculator?utm_source=product_fallback&utm_medium=checkout_card&utm_campaign=${encodeURIComponent(finalProductId)}`}
                className="text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 underline underline-offset-4 transition-colors"
              >
                Not sure which programs apply? Run the free 60-sec Grant Calculator first &rarr;
              </a>
            </div>
          )}
        </div>

        {/* Trust Badges moved below the fold */}
        <div className="border-t border-slate-700/40 pt-4 space-y-4">
          {/* Trust 1: Expert Reviewed & Accredited */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-450" />
            </div>
            <div>
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Prepared and Quality-Checked</h4>
              <p className="text-[10.5px] text-slate-450 mt-0.5 leading-relaxed">
                Compiled by FSI Digital Specialists. Reviewed by <span className="font-bold text-slate-200">Ashwani K</span>.
              </p>
            </div>
          </div>

          {/* Trust 2: Satisfaction Guarantee */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-450" />
            </div>
            <div>
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">30-Day Satisfaction Guarantee</h4>
              <p className="text-[10.5px] text-slate-455 mt-0.5 leading-relaxed">
                If this templates/reports pack does not fit your business scenario, email hello@fsidigital.ca within 30 days for adjustment.
              </p>
            </div>
          </div>

          {/* Trust 3: Upgrade Credit Guarantee */}
          <div className="flex items-start gap-3 bg-emerald-900/10 border border-emerald-700/20 rounded-xl p-3.5">
            <div className="w-7 h-7 rounded-full bg-emerald-900/30 border border-emerald-700/30 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-emerald-400 text-xs">↑</span>
            </div>
            <div>
              <h4 className="text-[9px] font-bold text-emerald-300 uppercase tracking-wider">Upgrade Credit Guarantee</h4>
              <p className="text-[10px] text-emerald-200/70 mt-0.5 leading-relaxed">
                Eligible report upgrades receive the stated checkout credit toward higher-tier self-serve products.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-850 pt-3 flex flex-col items-center gap-2">
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>100% Secure &amp; Protected Payments</span>
          </div>
          {/* Payment Method Badges */}
          <div className="flex items-center justify-center gap-2 opacity-65 hover:opacity-85 transition-opacity mt-0.5">
            {/* Visa SVG */}
            <svg className="h-3 w-auto fill-current text-slate-500" viewBox="0 0 24 8" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0h24v8H0z" fill="none"/>
              <path d="M3.2 8h1.6L5.8 2H4.2L3.2 8zm5.2-5.7c-.3-.1-.8-.2-1.4-.2-1.5 0-2.6.8-2.6 2 0 .9.8 1.3 1.4 1.6.6.3.8.5.8.7 0 .4-.5.6-.9.6-.6 0-1-.1-1.5-.3l-.2-.1-.2 1.4c.4.2.9.3 1.5.3 1.6 0 2.7-.8 2.7-2 0-.8-.5-1.3-1.5-1.8-.6-.3-1-.5-1-.8 0-.3.3-.6 1-.6.6 0 1 .1 1.3.2l.1.1.2-1.4zm3.5-.3H10.7c-.4 0-.7.1-.8.5L7.5 8h1.7s.3-.8.3-1h1.9c0 .2.2 1 .2 1h1.5L11.9 2zm-1.8 3.6c.1-.3.6-1.5.6-1.5s.1.3.2.6l.4 1h-1.2zM2.8 2H0l2.4 5.6c.1.3.4.4.7.4h1.7L2.8 2z" fill="#94a3b8"/>
            </svg>
            {/* MasterCard Text/Logo representation */}
            <span className="text-[7.5px] font-black border border-slate-700/60 text-slate-500 rounded px-1 tracking-tighter leading-none shrink-0">MC</span>
            {/* Amex */}
            <span className="text-[7.5px] font-black border border-slate-700/60 text-slate-500 rounded px-1 tracking-tighter leading-none shrink-0">AMEX</span>
            {/* Apple Pay */}
            <span className="text-[7.5px] font-black border border-slate-700/60 text-slate-500 rounded px-1 tracking-tighter leading-none shrink-0"> PAY</span>
            {/* PayPal */}
            <span className="text-[7.5px] font-black border border-slate-700/60 text-slate-500 rounded px-1 tracking-tighter leading-none shrink-0">PAYPAL</span>
          </div>
        </div>
      </div>
    </div>
  );
}
