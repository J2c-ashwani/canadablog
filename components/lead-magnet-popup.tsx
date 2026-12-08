"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Download, Gift } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  LEAD_MAGNET_PILOT_ROLLOUT_ID,
  type LeadMagnetPilotCohort,
} from "@/lib/leads/lead-magnet-pilot"

const DISMISSED_AT_KEY = "fsi_lead_magnet_dismissed_at"
const SUBSCRIBED_KEY = "fsi_lead_magnet_subscribed"
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000

function getOrCreateSessionId(): string {
  try {
    let sessionId = sessionStorage.getItem("fsi_session_id")
    if (!sessionId) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
      sessionStorage.setItem("fsi_session_id", sessionId)
    }
    return sessionId
  } catch {
    return `sess_${Date.now()}`
  }
}

export function LeadMagnetPopup({
  pilotCohort = null,
}: {
  pilotCohort?: LeadMagnetPilotCohort
}) {
  const pathname = usePathname() || "/"
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [confirmEmail, setConfirmEmail] = useState("")
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const triggeredInViewRef = useRef(false)

  const recordPilotTelemetry = (eventName: string, triggerSource: string) => {
    try {
      fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          eventName,
          sessionId: getOrCreateSessionId(),
          pagePath: pathname,
          referrer: document.referrer || "direct",
          productId: pilotCohort ? LEAD_MAGNET_PILOT_ROLLOUT_ID : "lead_magnet_popup",
          utmSource: pilotCohort ? "lead_magnet_pilot" : "newsletter_popup",
          utmCampaign: pilotCohort ? LEAD_MAGNET_PILOT_ROLLOUT_ID : "lead_magnet_popup",
          heuristicMetadata: JSON.stringify({
            surface: "lead_magnet_popup",
            cohort: pilotCohort || "legacy",
            trigger: triggerSource,
          }),
        }),
      }).catch(() => {})
    } catch {
      // Non-blocking telemetry
    }
  }

  useEffect(() => {
    triggeredInViewRef.current = false

    const isSuppressed = () => {
      try {
        if (
          localStorage.getItem(SUBSCRIBED_KEY) === "1" ||
          Boolean(localStorage.getItem("fsi:lead_email")) ||
          Boolean(localStorage.getItem("fsi:subscriber_token"))
        ) {
          return true
        }
        const dismissedAt = Number(localStorage.getItem(DISMISSED_AT_KEY) || "0")
        if (Number.isFinite(dismissedAt) && dismissedAt > 0 && Date.now() - dismissedAt < FOURTEEN_DAYS_MS) {
          return true
        }
        return false
      } catch {
        return false
      }
    }

    if (isSuppressed()) return

    const delayMs = pilotCohort === "treatment" ? 35_000 : 60_000
    const scrollThreshold = pilotCohort === "treatment" ? 45 : 70

    const openPopup = (triggerSource: string) => {
      if (triggeredInViewRef.current || isSuppressed()) return
      triggeredInViewRef.current = true
      setIsOpen(true)

      const impressionKey = `fsi:lead-magnet:impression:${pathname}`
      try {
        if (sessionStorage.getItem(impressionKey) !== "1") {
          sessionStorage.setItem(impressionKey, "1")
          recordPilotTelemetry("lead_magnet_pilot_impression", triggerSource)
        }
      } catch {
        recordPilotTelemetry("lead_magnet_pilot_impression", triggerSource)
      }
    }

    const timer = setTimeout(() => {
      openPopup("timer")
    }, delayMs)

    const handleScroll = () => {
      const scrollable = document.body.scrollHeight - window.innerHeight
      if (scrollable <= 0) return
      const scrollPercent = (window.scrollY / scrollable) * 100
      if (scrollPercent >= scrollThreshold) {
        openPopup("scroll")
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })

    return () => {
      clearTimeout(timer)
      window.removeEventListener("scroll", handleScroll)
    }
  }, [pathname, pilotCohort])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    if (!marketingConsent) {
      setSubmitError("Please confirm email consent before requesting the guide.")
      return
    }

    setSubmitError(null)
    setIsLoading(true)

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          name: "",
          source: pilotCohort === "treatment" ? "Lead Magnet Pilot - Treatment" : "Newsletter Subscription",
          pagePath: pathname,
          utmSource: pilotCohort ? "lead_magnet_pilot" : "newsletter_popup",
          utmMedium: "popup",
          utmCampaign: pilotCohort ? LEAD_MAGNET_PILOT_ROLLOUT_ID : "lead_magnet_popup",
          consentToPartnerContact: true,
          isSubscribed: true,
          confirmEmail,
        }),
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        setSubmitError(data?.error || "Could not complete signup. Please check your email and try again.")
        return
      }

      setIsSubmitted(true)
      try {
        localStorage.setItem(SUBSCRIBED_KEY, "1")
        localStorage.setItem("fsi:lead_email", email.trim())
        localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()))
      } catch {
        // Ignore storage errors
      }
      recordPilotTelemetry("lead_magnet_pilot_submit", "form_submit")
    } catch (error) {
      console.error("Newsletter signup error:", error)
      setSubmitError("Network error while subscribing. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (!open) {
      try {
        localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()))
      } catch {
        // Ignore storage errors
      }
    }
  }

  if (isSubmitted) {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-6">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Download className="h-8 w-8 text-green-600" />
            </div>
            <DialogTitle className="text-xl font-semibold text-green-800 mb-2">Success! Check Your Email</DialogTitle>
            <DialogDescription className="text-green-700 mb-6">
              We've sent you the Ultimate Grant Guide and you'll receive weekly funding opportunities.
            </DialogDescription>
            <div className="flex flex-col gap-3 max-w-xs mx-auto">
              <Button
                onClick={() => {
                  window.open("/lead-magnets/ultimate-grant-guide-2026.pdf", "_blank")
                  setIsOpen(false)
                }}
                className="bg-green-600 hover:bg-green-700 w-full"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Guide Now
              </Button>
              <Button
                asChild
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold w-full"
              >
                <a
                  href={`/calculator?email=${encodeURIComponent(email)}&utm_source=${
                    pilotCohort ? "lead_magnet_pilot" : "lead_magnet_popup_success"
                  }&utm_campaign=${encodeURIComponent(
                    pilotCohort ? LEAD_MAGNET_PILOT_ROLLOUT_ID : "lead_magnet_popup"
                  )}`}
                >
                  Check Grant Eligibility (30s)
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">


        <DialogHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gift className="h-6 w-6 text-primary" />
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              Free 2026 Resource
            </Badge>
          </div>
          <DialogTitle className="text-xl">Get Your Free Grant Guide</DialogTitle>
          <DialogDescription>
            50-page guide with templates, strategies, and insider tips to win government grants
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 mt-4">
          <input
            type="text"
            name="confirmEmail"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            className="hidden"
          />
          <Input
            type="email"
            placeholder="Enter your business email address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (submitError) setSubmitError(null)
            }}
            required
          />
          <label className="flex items-start gap-2.5 text-left text-xs text-slate-600 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 p-2.5">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => {
                setMarketingConsent(e.target.checked)
                if (e.target.checked) setSubmitError(null)
              }}
              required
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0"
            />
            <span>
              Yes, email me the free 2026 Grant Guide PDF and weekly funding deadline updates. No consulting calls required.{" "}
              <a href="/subscribe/unsubscribe" className="underline text-slate-700 hover:text-slate-900">
                Unsubscribe anytime
              </a>
              .
            </span>
          </label>
          {submitError && (
            <p role="alert" className="text-xs font-medium text-red-600 text-left">
              {submitError}
            </p>
          )}
          <Button
            type="submit"
            disabled={isLoading || !email || !marketingConsent}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {isLoading ? "Sending Guide..." : "Get Free Guide + Weekly Updates"}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-2">
          Join 10,000+ founders.{" "}
          <a href="/subscribe/unsubscribe" className="underline hover:text-foreground">
            Manage preferences / unsubscribe
          </a>
        </p>
      </DialogContent>
    </Dialog>
  )
}
