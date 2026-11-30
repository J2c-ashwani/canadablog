"use client"

import React, { useState, useEffect, useRef } from "react"
import { Sparkles, ArrowRight, ShieldCheck, Mail, Lock, CheckCircle, Loader2, DollarSign } from "lucide-react"
import { MatchScoreEngine, type MatchResult } from "@/lib/leads/MatchScoreEngine"
import type { SubscriberProfile } from "@/lib/leads/SubscriberRepository"
import type { ProgramDetails } from "@/lib/data/programs"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { createServerPayPalProductCheckout, finalizeServerPayPalProductOrder } from '@/lib/payments/product-checkout-client'
import {
  getPayPalProductSdk,
  isValidCheckoutEmail,
  loadPayPalProductSdkScript,
  resolveProductPayPalClientId,
  startRedirectPayPalCheckout,
} from '@/lib/payments/paypal-sdk-client'
import { trackPurchaseConversion } from '@/lib/analytics/conversion-tracker'

interface InlineMatchEvaluatorProps {
  program: ProgramDetails
  onUnlock: (profile: Partial<SubscriberProfile>, result: MatchResult) => void
}

export function InlineMatchEvaluator({ program, onUnlock }: InlineMatchEvaluatorProps) {
  const [step, setStep] = useState(1)
  
  // Profile Questionnaire States
  const [country, setCountry] = useState<"Canada" | "USA">("Canada")
  const [region, setRegion] = useState("ON")
  const [industry, setIndustry] = useState("technology")
  const [companySize, setCompanySize] = useState<SubscriberProfile["companySize"]>("10-49")
  const [interests, setInterests] = useState<string[]>(["Grants", "Tax Credits"])
  
  // Lead Capture States
  const [companyName, setCompanyName] = useState("")
  const [email, setEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  
  // Teaser Result
  const [teaserResult, setTeaserResult] = useState<MatchResult | null>(null)

  // Monetization States
  const [leadSaved, setLeadSaved] = useState(false)
  const [sdkReady, setSdkReady] = useState(false)
  const [redirectingCheckout, setRedirectingCheckout] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)

  const buttonsRenderedRef = useRef(false)
  const emailRef = useRef(email)
  const companyNameRef = useRef(companyName)
  useEffect(() => { emailRef.current = email }, [email])
  useEffect(() => { companyNameRef.current = companyName }, [companyName])
  const paypalClientId = resolveProductPayPalClientId()

  const isEmailValid = isValidCheckoutEmail(email)

  const handleInterestToggle = (interest: string) => {
    setInterests(prev => 
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    )
  }

  const handleCalculateTeaser = () => {
    const tempProfile: Partial<SubscriberProfile> = {
      country,
      region,
      industry,
      companySize,
      fundingInterests: interests as any[]
    }
    const result = MatchScoreEngine.calculateMatch(program, tempProfile)
    setTeaserResult(result)
    setStep(5) // Move to unlock step
  }

  const handleSaveLeadDraft = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !companyName) {
      setError("Please fill in both company name and work email.")
      return
    }
    setError("")
    setSubmitting(true)

    try {
      // 1. Submit lead to database
      await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: `${companyName} Founder`,
          country,
          region,
          industry,
          companySize,
          fundingInterests: interests
        })
      })

      // 2. Log evaluation parameters to Match Logs Sheet
      await fetch("/api/match/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          region,
          industry,
          companySize,
          programSlug: program.slug,
          fitBand: teaserResult?.fitBand || "None",
          confidence: teaserResult?.confidence || "Medium",
          difficulty: teaserResult?.difficulty || "Moderate"
        })
      })

      setLeadSaved(true)

      // Telemetry: lead captured
      fetch("/api/subscriber/track-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          event: "program_page_lead_captured",
          programSlug: program.slug
        })
      }).catch(() => {})

    } catch (err) {
      console.error("Failed to unlock and save lead:", err)
      setError("Failed to register. Please check your connection and try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // Load PayPal SDK immediately upon reaching Step 5 (no email gate)
  useEffect(() => {
    if (step !== 5) return
    return loadPayPalProductSdkScript({
      clientId: paypalClientId,
      onReady: () => setSdkReady(true),
      onError: () => {
        console.error("PayPal SDK failed to load.")
        setPaymentError("Could not load embedded checkout. Use the direct PayPal & Card button below.")
      },
    })
  }, [step, paypalClientId])

  const handleDirectRedirect = async () => {
    const cleanEmail = emailRef.current.trim()
    if (cleanEmail && !isValidCheckoutEmail(cleanEmail)) {
      setPaymentError("Enter a valid email above, or clear it to use your PayPal email.")
      return
    }
    setPaymentError(null)
    setRedirectingCheckout(true)
    const comp = companyNameRef.current.trim()
    try {
      const approveUrl = await startRedirectPayPalCheckout({
        productId: 'funding-match-report',
        email: cleanEmail,
        name: comp ? `${comp} Founder` : 'Member',
        profileData: { province: region, industry, revenue: companySize, goal: (program as any).fundingPurpose || 'research' },
        attribution: { landingPage: window.location.pathname, referrer: document.referrer || 'direct' },
      })
      window.location.href = approveUrl
    } catch (err: any) {
      setPaymentError(err?.message || "Could not start secure checkout. Please try again.")
      setRedirectingCheckout(false)
    }
  }

  // Render PayPal button immediately on Step 5
  useEffect(() => {
    const paypalSdk = getPayPalProductSdk()
    if (step !== 5 || !sdkReady || !paypalSdk) {
      buttonsRenderedRef.current = false
      return
    }

    if (buttonsRenderedRef.current) return
    buttonsRenderedRef.current = true

    const container = document.getElementById("program-paypal-button")
    if (container) container.innerHTML = ""

    try {
      paypalSdk.Buttons({
        style: { layout: 'vertical', color: 'gold', shape: 'rect', label: 'pay', height: 45 },
        createOrder: async () => {
          setPaymentError(null)
          const cleanEmail = emailRef.current.trim()
          if (cleanEmail && !isValidCheckoutEmail(cleanEmail)) {
            throw new Error("Enter a valid email above, or clear it to use your PayPal email.")
          }
          const comp = companyNameRef.current.trim()

          if (cleanEmail) {
            fetch("/api/subscriber/track-activity", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: cleanEmail,
                event: "program_checkout_started",
                programSlug: program.slug
              })
            }).catch(() => {})
          }

          const checkout = await createServerPayPalProductCheckout({
            productId: 'funding-match-report',
            email: cleanEmail,
            guestCheckout: cleanEmail.length === 0,
            returnPath: window.location.pathname,
            name: comp ? `${comp} Founder` : 'Member',
            profileData: { province: region, industry, revenue: companySize, goal: (program as any).fundingPurpose || 'research' },
            attribution: { landingPage: window.location.pathname, referrer: document.referrer || 'direct' },
          })
          return checkout.orderId
        },
        onApprove: async (data: any) => {
          try {
            const res = await finalizeServerPayPalProductOrder(data.orderID || '')
            const resolvedEmail = res.email || emailRef.current.trim()
            const comp = companyNameRef.current.trim()
            trackPurchaseConversion({
              transactionId: data.orderID || '',
              value: typeof res.amountPaid === 'number' ? res.amountPaid : 19,
              productId: res.productId || 'funding-match-report',
              productName: res.productName || `${program.name} Intelligence Report`,
              email: resolvedEmail,
            })

            const finalProfile: Partial<SubscriberProfile> = {
              email: resolvedEmail,
              name: comp ? `${comp} Founder` : 'Founder',
              country,
              region,
              industry,
              companySize,
              fundingInterests: interests as any[],
              isSubscribed: true,
              reportPurchased: true
            }

            if (typeof window !== "undefined") {
              window.sessionStorage.setItem("fsi_cdp_profile", JSON.stringify(finalProfile))
              window.sessionStorage.setItem(`fsi_match_${program.slug}`, JSON.stringify(teaserResult))
            }

            if (resolvedEmail) {
              fetch("/api/subscriber/track-activity", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  email: resolvedEmail,
                  event: "program_purchase_success",
                  programSlug: program.slug
                })
              }).catch(() => {})
            }

            onUnlock(finalProfile, teaserResult!)
          } catch (e) {
            console.error("Payment capture error:", e)
            setPaymentError("An error occurred during payment capture.")
          }
        },
        onError: (err: any) => {
          console.error("PayPal Program Error:", err)
          setPaymentError("Popup was blocked or interrupted. Use the direct PayPal & Card button below.")
          buttonsRenderedRef.current = false
        }
      }).render("#program-paypal-button")
    } catch (e) {
      console.error("PayPal Program render exception:", e)
      buttonsRenderedRef.current = false
    }
  }, [step, sdkReady, teaserResult, program.slug, program.name, country, region, industry, companySize, interests, onUnlock])

  return (
    <Card className="border border-slate-200 bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="bg-slate-950 text-white p-5 flex items-center justify-between">
        <div>
          <span className="text-[9px] font-black uppercase text-emerald-400 tracking-wider">Evaluation Wizard</span>
          <h3 className="text-base font-bold tracking-tight">Evaluate Program Match</h3>
        </div>
        <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
          <Sparkles className="h-4.5 w-4.5 animate-pulse" />
        </div>
      </div>

      <CardContent className="p-6">
        {step === 1 && (
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Step 1 of 4: Incorporation Location</span>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Country</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setCountry("Canada"); setRegion("ON") }}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                      country === "Canada" ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    🍁 Canada
                  </button>
                  <button
                    type="button"
                    onClick={() => { setCountry("USA"); setRegion("TX") }}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                      country === "USA" ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    🇺🇸 United States
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  {country === "Canada" ? "Province" : "State"}
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-semibold"
                >
                  {country === "Canada" ? (
                    <>
                      <option value="ON">Ontario (ON)</option>
                      <option value="QC">Quebec (QC)</option>
                      <option value="BC">British Columbia (BC)</option>
                      <option value="AB">Alberta (AB)</option>
                    </>
                  ) : (
                    <>
                      <option value="CA">California (CA)</option>
                      <option value="TX">Texas (TX)</option>
                      <option value="NY">New York (NY)</option>
                      <option value="FL">Florida (FL)</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <Button onClick={() => setStep(2)} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-5 text-xs flex items-center justify-center gap-2 mt-4 shadow-sm">
              Next Step <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Step 2 of 4: Business Sector</span>
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-700 block mb-1">Primary Industry</label>
              <div className="space-y-2">
                {[
                  { id: "technology", label: "Technology / Software Development" },
                  { id: "manufacturing", label: "Advanced Manufacturing" },
                  { id: "cleantech", label: "Clean Tech & Energy Efficiency" },
                  { id: "services", label: "Professional & Business Services" },
                  { id: "agriculture", label: "Agriculture & Agri-Food" },
                  { id: "other", label: "Other General Sectors" }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndustry(item.id)}
                    className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold text-left border transition-colors ${
                      industry === item.id ? "bg-slate-900 border-slate-900 text-white" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={() => setStep(1)} variant="outline" className="flex-1 border-slate-200 text-slate-700 font-bold py-5 text-xs">
                Back
              </Button>
              <Button onClick={() => setStep(3)} className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-5 text-xs flex items-center justify-center gap-2">
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Step 3 of 4: Company Size</span>
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-700 block mb-1">Full-time Staff Size</label>
              <div className="space-y-2">
                {[
                  { id: "1-9", label: "1 to 9 employees" },
                  { id: "10-49", label: "10 to 49 employees" },
                  { id: "50-99", label: "50 to 99 employees" },
                  { id: "100-499", label: "100 to 499 employees" },
                  { id: "500+", label: "500+ employees" }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCompanySize(item.id as any)}
                    className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold text-left border transition-colors ${
                      companySize === item.id ? "bg-slate-900 border-slate-900 text-white" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={() => setStep(2)} variant="outline" className="flex-1 border-slate-200 text-slate-700 font-bold py-5 text-xs">
                Back
              </Button>
              <Button onClick={() => setStep(4)} className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-5 text-xs flex items-center justify-center gap-2">
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Step 4 of 4: Funding Preferences</span>
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-700 block mb-1">Select all preferred funding options</label>
              <div className="space-y-2">
                {["Grants", "Loans", "Tax Credits", "Hiring Subsidies"].map(item => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleInterestToggle(item)}
                    className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold text-left border transition-colors flex items-center justify-between ${
                      interests.includes(item) ? "bg-slate-950 border-slate-950 text-white" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span>{item}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                      interests.includes(item) ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                    }`}>
                      {interests.includes(item) ? "Selected" : "Add"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={() => setStep(3)} variant="outline" className="flex-1 border-slate-200 text-slate-700 font-bold py-5 text-xs">
                Back
              </Button>
              <Button onClick={handleCalculateTeaser} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-5 text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/10">
                Calculate Match <Sparkles className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 5 && teaserResult && (
          <div className="space-y-4 animate-fade-in text-left">
            <span className="text-[10px] font-bold text-emerald-650 uppercase tracking-wider block font-black">Pre-Screen Result Compiled!</span>
            
            {/* Fit Band Preview Teaser */}
            <div className="border border-emerald-100 bg-emerald-50/50 rounded-xl p-4 text-center space-y-1.5 shadow-xs">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Calculated Match Strength</div>
              
              {teaserResult.status === "Eligible" ? (
                <>
                  <div className="text-xl font-black text-slate-900 tracking-tight">
                    {teaserResult.fitBand} Match
                  </div>
                  <div className="text-xs font-bold text-slate-600">
                    {teaserResult.potentialOpportunity}
                  </div>
                  <div className="text-[9px] text-emerald-800 font-bold mt-1 bg-emerald-150 inline-block px-2.5 py-0.5 rounded-full border border-emerald-200">
                    ✓ 3 Additional Stacking Matches Found
                  </div>
                </>
              ) : (
                <div className="text-lg font-extrabold text-rose-700">
                  Not Eligible
                </div>
              )}
            </div>

            {/* Optional Email Save + Immediate Unlock Checkout */}
            <div className="space-y-4 pt-2">
              {!leadSaved && (
                <form onSubmit={handleSaveLeadDraft} className="space-y-2.5 border border-slate-100 rounded-xl p-3 bg-slate-50/70">
                  <div className="flex gap-2 items-start text-[10px] text-slate-500 font-semibold">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400 mt-0.5" />
                    <span>Optional: enter company &amp; email to save your search copy (or pay directly below using your PayPal email).</span>
                  </div>

                  {error && (
                    <div className="p-2 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-xs font-semibold text-center">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Company Name (Optional)"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-semibold"
                    />
                    <input
                      type="email"
                      placeholder="Email Copy (Optional)"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-semibold"
                    />
                  </div>
                  {isEmailValid && companyName.trim().length > 0 && (
                    <Button
                      type="submit"
                      variant="outline"
                      disabled={submitting}
                      className="w-full text-slate-700 font-bold h-8 text-[11px]"
                    >
                      {submitting ? "Saving Profile..." : "Email Free Pre-Screen Summary"}
                    </Button>
                  )}
                </form>
              )}

              {/* Product Description */}
              <div className="border border-purple-100 bg-purple-500/5 rounded-xl p-4">
                <div className="flex flex-col gap-1 items-start text-left mb-3">
                  <div className="flex gap-2 items-center text-xs font-black text-purple-950 uppercase tracking-wide">
                    <Lock className="w-4 h-4 text-purple-700 shrink-0" />
                    Find the Programs Worth Your Time
                  </div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-semibold">
                    Funding Match Report ($19.00)
                  </span>
                </div>
                <p className="text-xs text-slate-655 leading-relaxed mb-3">
                  Avoid spending weeks applying for programs that aren't a good fit. We identify which opportunities match your profile before you spend hours researching.
                </p>
                <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-purple-600" /> Know which programs to prioritize first</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-purple-600" /> Avoid applications unlikely to succeed</li>
                  <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-purple-600" /> Stacking map (which programs combine)</li>
                </ul>
              </div>

              {/* Secure Checkout Button */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2.5">
                <div className="flex items-baseline gap-1 mb-1 justify-center">
                  <span className="text-xl font-black text-slate-900">$19</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Unlock Report</span>
                </div>

                <div className="min-h-[50px]">
                  {!sdkReady ? (
                    <div className="flex items-center justify-center py-3 gap-2 text-xs text-slate-400 font-medium">
                      <Loader2 className="w-4 h-4 animate-spin text-slate-400" /> Loading card &amp; PayPal...
                    </div>
                  ) : (
                    <div id="program-paypal-button" className="w-full"></div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={redirectingCheckout}
                  onClick={handleDirectRedirect}
                  className="w-full rounded-lg bg-[#0070ba] hover:bg-[#003087] text-white font-bold text-xs py-2.5 px-4 transition-colors disabled:opacity-50"
                >
                  {redirectingCheckout ? "Opening PayPal & Card checkout..." : "Pay $19 Directly (Card / PayPal Redirect) →"}
                </button>
                {paymentError && (
                  <p className="text-xs text-red-500 font-bold">{paymentError}</p>
                )}
              </div>

              {/* Secondary self-serve action */}
              <div className="text-center mt-2">
                <p className="text-[10px] text-slate-400">
                  Prefer application documents? <a href={`/api/growth-os/onsite-click?surface=program-evaluator&context=${encodeURIComponent(program.slug)}&offer=toolkit`} className="text-purple-650 font-bold hover:underline">Get the $29 toolkit.</a>
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
