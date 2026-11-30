"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { ShieldCheck, Check, Mail, Lock, CheckCircle, Loader2, Sparkles, Download } from "lucide-react"
import Link from "next/link"

import { getOrCreateJourneyId, getOrCreateFunnelId, decorateTelemetryPayload } from "@/lib/analytics/journey"
import { createServerPayPalProductCheckout, finalizeServerPayPalProductOrder } from "@/lib/payments/product-checkout-client"
import {
  getPayPalProductSdk,
  isValidCheckoutEmail,
  loadPayPalProductSdkScript,
  resolveProductPayPalClientId,
  startRedirectPayPalCheckout,
} from "@/lib/payments/paypal-sdk-client"
import { trackPurchaseConversion } from "@/lib/analytics/conversion-tracker"

interface PDFPaywallWidgetProps {
  guideName: string
  guideSlug: string
}

export function PDFPaywallWidget({ guideName, guideSlug }: PDFPaywallWidgetProps) {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const isEmailValid = isValidCheckoutEmail(email)
  
  const [leadSaved, setLeadSaved] = useState(false)
  const [sdkReady, setSdkReady] = useState(false)
  const [isPurchased, setIsPurchased] = useState(false)
  const [deliveryUrl, setDeliveryUrl] = useState<string | null>(null)
  const [redirectingCheckout, setRedirectingCheckout] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  
  const buttonsRenderedRef = useRef(false)
  const popupOpenedAtRef = useRef<number | null>(null)
  const emailRef = useRef(email)
  useEffect(() => { emailRef.current = email }, [email])
  const paypalClientId = resolveProductPayPalClientId()

  // Track paywall viewed state
  useEffect(() => {
    if (leadSaved && !isPurchased && isEmailValid) {
      const jId = getOrCreateJourneyId();
      const fnId = getOrCreateFunnelId("pdf_paywall");
      
      // Funnel telemetry
      fetch("/api/subscriber/track-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          event: "checkout_viewed",
          priceShown: "9.00",
          journeyId: jId,
          funnelId: fnId
        })
      }).catch(() => {});

      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(decorateTelemetryPayload({
          eventName: "checkout_viewed",
          sessionId: email || "sess_anonymous",
          pagePath: window.location.pathname,
          referrer: document.referrer || "direct",
          productId: "guide-companion-kit",
          revenue: "9.00"
        }, "pdf_paywall"))
      }).catch(() => {});
    }
  }, [leadSaved, isPurchased, isEmailValid, email]);

  // Track browser exited during checkout lifecycle
  useEffect(() => {
    const handleUnload = () => {
      if (leadSaved && !isPurchased && isEmailValid) {
        const payload = JSON.stringify({
          email,
          event: "browser_exited",
          journeyId: sessionStorage.getItem('fsi_journey_id') || '',
          funnelId: sessionStorage.getItem('fsi_funnel_id') || ''
        });
        if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
          navigator.sendBeacon("/api/subscriber/track-activity", payload);
        }
      }
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [leadSaved, isPurchased, isEmailValid, email]);

  const validateEmailFormat = (val: string) => {
    return val.includes("@") && val.trim().length > 5
  }

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setPaymentError(null)

    if (!validateEmailFormat(email)) {
      setError("Please enter a valid email address.")
      return
    }

    setIsSubmitting(true)

    try {
      const jId = getOrCreateJourneyId();
      const fnId = getOrCreateFunnelId("pdf_paywall");

      // Track diagnostic started / lead saved
      fetch("/api/subscriber/track-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          event: "lead_saved",
          journeyId: jId,
          funnelId: fnId
        })
      }).catch(() => {});

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(decorateTelemetryPayload({
          email,
          category: "PDF Download",
          fundingPurpose: `Companion Kit - ${guideName}`,
          businessDescription: `User requested companion kit on guide ${guideSlug}`,
          pagePath: window.location.pathname
        }, "pdf_paywall")),
      })

      if (!res.ok) {
        const errBody = await res.json()
        setError(errBody.error || "Failed to submit request.")
        return
      }

      setLeadSaved(true)
    } catch (err) {
      console.error(err)
      setError("Failed to register email. Please check your connection and try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Load PayPal SDK immediately (no email blocker)
  useEffect(() => {
    if (isPurchased) return
    return loadPayPalProductSdkScript({
      clientId: paypalClientId,
      onReady: () => setSdkReady(true),
      onError: () => {
        console.error("PayPal SDK failed to load.")
        setPaymentError("Could not load embedded checkout. Use the direct PayPal & Card button below.")
      },
    })
  }, [isPurchased, paypalClientId])

  const handleDirectRedirect = async () => {
    const cleanEmail = emailRef.current.trim()
    if (cleanEmail && !isValidCheckoutEmail(cleanEmail)) {
      setPaymentError("Enter a valid email above, or clear it to use your PayPal email.")
      return
    }
    setPaymentError(null)
    setRedirectingCheckout(true)
    try {
      const approveUrl = await startRedirectPayPalCheckout({
        productId: 'guide-companion-kit',
        email: cleanEmail,
        name: 'Guide Reader',
        profileData: { province: 'ON', industry: 'other', revenue: '10-49', goal: 'execute' },
        attribution: { landingPage: window.location.pathname, referrer: document.referrer || 'direct' },
      })
      window.location.href = approveUrl
    } catch (err: any) {
      setPaymentError(err?.message || "Could not start secure checkout. Please try again.")
      setRedirectingCheckout(false)
    }
  }

  // Render PayPal buttons immediately once SDK is ready
  useEffect(() => {
    const paypalSdk = getPayPalProductSdk()
    if (isPurchased || !sdkReady || !paypalSdk) {
      buttonsRenderedRef.current = false
      return
    }

    const container = document.getElementById("guide-paypal-button")
    if (!container) {
      buttonsRenderedRef.current = false
      return
    }

    if (buttonsRenderedRef.current && container.children.length > 0) return
    buttonsRenderedRef.current = true
    container.innerHTML = ""

    try {
      const initialEmail = emailRef.current.trim()
      if (initialEmail && isValidCheckoutEmail(initialEmail)) {
        fetch("/api/subscriber/track-activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(decorateTelemetryPayload({
            email: initialEmail,
            event: "paypal_buttons_rendered"
          }, "pdf_paywall"))
        }).catch(() => {});
      }

      paypalSdk.Buttons({
        style: { layout: 'vertical', color: 'gold', shape: 'rect', label: 'pay', height: 45 },
        onClick: () => {
          popupOpenedAtRef.current = Date.now();
          const currentEmail = emailRef.current.trim()
          if (currentEmail && isValidCheckoutEmail(currentEmail)) {
            fetch("/api/subscriber/track-activity", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(decorateTelemetryPayload({
                email: currentEmail,
                event: "paypal_button_clicked"
              }, "pdf_paywall"))
            }).catch(() => {});

            fetch("/api/subscriber/track-activity", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(decorateTelemetryPayload({
                email: currentEmail,
                event: "paypal_popup_opened"
              }, "pdf_paywall"))
            }).catch(() => {});
          }
        },
        onCancel: () => {
          const duration = popupOpenedAtRef.current ? (Date.now() - popupOpenedAtRef.current) / 1000 : 0;
          let heuristic = "Trust Issue or Undecided (Closed after 5-20s)";
          if (duration > 0 && duration < 5) {
            heuristic = "Price Shock (Immediate close < 5s)";
          } else if (duration >= 20) {
            heuristic = "Login/Auth Friction (Closed after > 20s)";
          }
          const currentEmail = emailRef.current.trim()
          if (currentEmail && isValidCheckoutEmail(currentEmail)) {
            fetch("/api/subscriber/track-activity", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(decorateTelemetryPayload({
                email: currentEmail,
                event: "payment_cancelled",
                heuristicMetadata: heuristic
              }, "pdf_paywall"))
            }).catch(() => {});
          }

          fetch("/api/telemetry", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(decorateTelemetryPayload({
              eventName: "payment_cancelled",
              sessionId: currentEmail || "sess_anonymous",
              pagePath: window.location.pathname,
              referrer: document.referrer || "direct",
              productId: "guide-companion-kit",
              revenue: "9.00",
              heuristicMetadata: heuristic
            }, "pdf_paywall"))
          }).catch(() => {});

          setPaymentError(`Checkout closed: ${heuristic.split(" (")[0]}. You can try again when ready.`);
        },
        createOrder: async () => {
          setPaymentError(null);
          const currentEmail = emailRef.current.trim();
          if (currentEmail && !isValidCheckoutEmail(currentEmail)) {
            throw new Error("Enter a valid email above, or clear it to use your PayPal email.");
          }

          if (currentEmail) {
            fetch("/api/subscriber/track-activity", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(decorateTelemetryPayload({
                email: currentEmail,
                event: "guide_companion_checkout_started",
                guideSlug
              }, "pdf_paywall"))
            }).catch(() => {});
          }

          const checkout = await createServerPayPalProductCheckout({
            productId: 'guide-companion-kit',
            email: currentEmail,
            guestCheckout: currentEmail.length === 0,
            returnPath: window.location.pathname,
            name: 'Guide Reader',
            profileData: { province: 'ON', industry: 'other', revenue: '10-49', goal: 'execute' },
            attribution: { landingPage: window.location.pathname, referrer: document.referrer || 'direct' },
          });
          return checkout.orderId;
        },
        onApprove: async (_data: any) => {
          try {
            const orderId = _data?.orderID || ''
            if (!orderId) throw new Error('PayPal did not return an order ID.')
            const res = await finalizeServerPayPalProductOrder(orderId)
            const buyerEmail = res.email || emailRef.current.trim()
            if (buyerEmail) setEmail(buyerEmail)
            if (res.deliveryUrl) setDeliveryUrl(res.deliveryUrl)
            trackPurchaseConversion({
              transactionId: orderId,
              value: typeof res.amountPaid === 'number' ? res.amountPaid : 9,
              productId: res.productId || 'guide-companion-kit',
              productName: res.productName || `${guideName} Guide & Toolkit`,
              email: buyerEmail,
            })
            setIsPurchased(true)

            if (buyerEmail) {
              fetch("/api/subscriber/track-activity", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: buyerEmail, event: "guide_companion_purchase_success", guideSlug })
              }).catch(() => {})
            }
          } catch (e) {
            console.error("Companion Kit Payment capture error:", e)
            setPaymentError("An error occurred during payment capture. Use direct checkout or contact hello@fsidigital.ca.")
          }
        },
        onError: (err: any) => {
          console.error("PayPal Companion Kit Error:", err)
          setPaymentError("Popup was blocked or interrupted. Use the direct PayPal & Card button below.")
          buttonsRenderedRef.current = false
        }
      }).render("#guide-paypal-button")
    } catch (e) {
      console.error("PayPal Companion Kit render exception:", e)
      buttonsRenderedRef.current = false
    }
  }, [isPurchased, sdkReady, guideName, guideSlug])

  return (
    <Card className="border-2 border-emerald-600 bg-white rounded-2xl shadow-md overflow-hidden text-left my-8">
      <div className="bg-gradient-to-r from-emerald-900 to-teal-950 text-white p-6 relative">
        <div className="absolute top-3 right-4 bg-emerald-500 text-white text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full">
          Implementation Pack
        </div>
        <h3 className="text-lg font-black flex flex-col gap-1 items-start">
          <span className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400 shrink-0" />
            Submit Your Application with Confidence
          </span>
          <span className="text-emerald-200 text-xs font-semibold uppercase tracking-wider block">
            Application Companion Kit &amp; Implementation Pack
          </span>
        </h3>
        <p className="text-emerald-100 text-xs mt-1.5 leading-relaxed">
          Start with ready-to-use worksheets, templates, and checklists instead of building everything yourself. Skip the trial-and-error with structured materials built using current program guidance to help reduce preparation time.
        </p>
      </div>

      <CardContent className="p-6">
        {isPurchased ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Companion Kit Ready!</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              The {guideName} Implementation Pack is ready{email ? <> and sent to <strong className="text-slate-800">{email}</strong></> : null}.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {deliveryUrl && (
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold" asChild>
                  <a href={deliveryUrl}>Open Download Pack &rarr;</a>
                </Button>
              )}
              <Button className="bg-slate-850 hover:bg-slate-900 text-white font-bold" asChild>
                <a href="/grants">Back to Database</a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            
            {/* Left Column: What's included */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-850 uppercase tracking-wide">
                What is included in the pack:
              </h4>
              <ul className="space-y-2 text-xs text-slate-650 font-medium">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Application Checklists</strong>: Structured checklists built using current program guidance.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Excel Budget Worksheets</strong>: Worksheets to map qualifying staff salaries and expense costs.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Submission Playbook</strong>: Step-by-step guidance designed to help reduce preparation time.</span>
                </li>
              </ul>
            </div>

            {/* Right Column: Checkout Gate */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline gap-1 mb-3 justify-center">
                  <span className="text-xl font-black text-slate-900">$9</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">One-Time Download</span>
                </div>

                <form onSubmit={handleLeadSubmit} className="space-y-2.5 mb-3">
                  {error && (
                    <p className="text-[10px] text-red-500 font-bold text-center">{error}</p>
                  )}
                  <div className="space-y-1">
                    <Label htmlFor="guide-email" className="text-[9px] font-bold text-slate-450 uppercase tracking-wider">
                      Delivery Email &middot; Optional
                    </Label>
                    <Input
                      id="guide-email"
                      type="email"
                      placeholder="Optional (or use PayPal email)"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-white text-xs h-9"
                    />
                  </div>
                  {isEmailValid && !leadSaved && (
                    <Button
                      type="submit"
                      variant="outline"
                      disabled={isSubmitting}
                      className="w-full text-slate-700 font-bold text-[11px] h-8"
                    >
                      {isSubmitting ? "Saving Email..." : "Save Email Copy"}
                    </Button>
                  )}
                </form>

                <div className="space-y-2.5">
                  <div className="min-h-[50px]">
                    {!sdkReady ? (
                      <div className="flex items-center justify-center py-3 gap-2 text-xs text-slate-400 font-medium">
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" /> Loading card &amp; PayPal...
                      </div>
                    ) : (
                      <div id="guide-paypal-button" className="w-full"></div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={redirectingCheckout}
                    onClick={handleDirectRedirect}
                    className="w-full rounded-lg bg-[#0070ba] hover:bg-[#003087] text-white font-bold text-xs py-2.5 px-3 transition-colors disabled:opacity-50"
                  >
                    {redirectingCheckout ? "Opening PayPal & Card checkout..." : "Pay $9 Directly (Card / PayPal Redirect) →"}
                  </button>
                  {paymentError && (
                    <p className="text-[10px] text-red-500 font-bold">{paymentError}</p>
                  )}
                </div>
              </div>

              <div className="text-center mt-3 pt-2 border-t border-slate-100">
                <p className="text-[10px] text-slate-400">
                  Prefer free expert advice? <a href="/contact?service=grant-expert-help" className="text-emerald-700 font-bold hover:underline">Schedule free call.</a>
                </p>
              </div>

            </div>

          </div>
        )}
      </CardContent>
    </Card>
  )
}
