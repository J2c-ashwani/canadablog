"use client"

import { GrantAlertsSignup } from '@/components/GrantAlertsSignup'

import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Free grant guide</DialogTitle>
          <DialogDescription>Download the guide now. Email alerts are optional.</DialogDescription>
        </DialogHeader>
        <GrantAlertsSignup surface="popup" onSaved={() => {
          try {
            localStorage.setItem(SUBSCRIBED_KEY, "1")
          } catch { /* The guide is usable without storage. */ }
          recordPilotTelemetry("lead_magnet_request_received", "form_submit")
        }} />
      </DialogContent>
    </Dialog>
  )
}
