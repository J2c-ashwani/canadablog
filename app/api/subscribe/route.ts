import { type NextRequest, NextResponse } from "next/server"
import { captureEmailLead, appendQuarantinedLeadForReview, appendLeadToSheet, getCachedSheetValues } from "@/lib/google-sheets"
import { alertChoice } from "@/lib/leads/grant-alert-choice"
import { createUnsubscribeToken } from "@/lib/auth/subscriber-tokens"
import { applyRateLimit } from "@/lib/rate-limit"
import { validateEmail } from "@/lib/email-validator"
import { evaluateLeadForBotSignatures } from "@/lib/leads/bot-detector"
import { detectAutomatedUserAgent, recordLeadCaptureAudit } from "@/lib/leads/lead-capture-audit"

export async function POST(request: NextRequest) {
  // Rate Limit: 5 requests / minute
  if (process.env.NODE_ENV !== 'development') {
    const limitRes = await applyRateLimit(request, 5, 60 * 1000);
    if (limitRes.isLimited) return limitRes.response;
  }

  try {
    const matchedBotUa = detectAutomatedUserAgent(request.headers.get("user-agent"));
    if (matchedBotUa) {
      await recordLeadCaptureAudit({
        endpoint: "/api/subscribe",
        outcome: "bot_blocked",
        classification: "high_confidence_ua",
        ruleId: `ua_${matchedBotUa}`,
        pagePath: "/api/subscribe",
      });
      return NextResponse.json({ success: true, message: "Successfully subscribed!" });
    }

    const body = await request.json()
    const {
      email,
      name,
      utmSource,
      utmMedium,
      utmCampaign,
      gaClientId,
      location,
      industry,
      country,
      source,
      pagePath,
      confirmEmail,
      website_url,
    } = body

    const botCheck = evaluateLeadForBotSignatures({
      email,
      name,
      state: location,
      industry,
      confirmEmail,
      website_url: website_url || body.website_hp,
      utmSource,
      utmMedium,
    });
    if (botCheck.isBot) {
      if (botCheck.classification === "uncertain_heuristic") {
        const qRes = await appendQuarantinedLeadForReview({
          timestamp: new Date().toISOString(),
          source: source || "Newsletter Subscription - Review",
          email: String(email || ""),
          name: String(name || "Subscriber"),
          country: country || "N/A",
          state: location || "N/A",
          industry: industry || "N/A",
          reason: botCheck.reason || "Uncertain heuristic pattern",
          ruleId: botCheck.ruleId,
          pagePath: pagePath || "/api/subscribe",
        });
        if (!qRes.success) {
          await recordLeadCaptureAudit({
            endpoint: "/api/subscribe",
            outcome: "persist_failed",
            classification: "uncertain_heuristic",
            ruleId: botCheck.ruleId,
            pagePath: pagePath || "/api/subscribe",
          });
          return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
        }
        await recordLeadCaptureAudit({
          endpoint: "/api/subscribe",
          outcome: "quarantined_review",
          classification: "uncertain_heuristic",
          ruleId: botCheck.ruleId,
          pagePath: pagePath || "/api/subscribe",
        });
        return NextResponse.json({ success: true, quarantinedForReview: true, message: "Successfully subscribed!" });
      }

      await recordLeadCaptureAudit({
        endpoint: "/api/subscribe",
        outcome: "bot_blocked",
        classification: "high_confidence_bot",
        ruleId: botCheck.ruleId,
        pagePath: pagePath || "/api/subscribe",
        reason: botCheck.reason,
      });
      return NextResponse.json({ success: true, message: "Successfully subscribed!" });
    }

    if (!email || !String(email).trim()) {
      await recordLeadCaptureAudit({
        endpoint: "/api/subscribe",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: "missing_email",
        pagePath: pagePath || "/api/subscribe",
      });
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    const emailCheck = validateEmail(String(email).trim())
    if (!emailCheck.isValid) {
      await recordLeadCaptureAudit({
        endpoint: "/api/subscribe",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: emailCheck.isTypo ? "email_typo" : "invalid_email",
        pagePath: pagePath || "/api/subscribe",
      });
      return NextResponse.json({ error: emailCheck.error || "Invalid email address" }, { status: 400 })
    }

    // Only the current, explicit email-only forms can add a marketing opt-in.
    // Older lead magnets, waitlists and quiz submissions retain their original behavior.
    if ("alertSurface" in body) {
      const choice = alertChoice(body, new Date().toISOString())
      if (!choice) return NextResponse.json({ error: "Confirm your email choice." }, { status: 400 })
      const address = String(email).trim().toLowerCase()
      const received = () => NextResponse.json({ requestReceived: true })
      // Never re-enable opt-outs or create a second subscriber. Do not reveal list membership.
      const addresses = await getCachedSheetValues("Leads!C2:C", 0)
      if (addresses.some(row => row[0]?.trim().toLowerCase() === address)) return received()
      const saved = await appendLeadToSheet({ ...choice, email:address, unsubscribeToken:createUnsubscribeToken() })
      await recordLeadCaptureAudit({
        endpoint: "/api/subscribe",
        outcome: saved.success ? "persisted" : saved.queuedDurable ? "queued_durable" : "persist_failed",
        classification: saved.success || saved.queuedDurable ? "human_candidate" : "system_error",
        ruleId: "alerts_" + body.alertSurface, pagePath: choice.pagePath,
      })
      if (!saved.success && !saved.queuedDurable) {
        return NextResponse.json({ error: "Could not save request" }, { status: 503 })
      }
      return received()
    }

    // Save subscriber with source and segmentation, never returning 200 on silent persistence failure
    const sheetResult = await captureEmailLead(
      String(email).trim(),
      source || "Newsletter Subscription",
      name,
      utmSource,
      utmMedium,
      utmCampaign,
      gaClientId,
      location,
      industry,
      country
    )

    if (!sheetResult.success && !sheetResult.queuedDurable) {
      await recordLeadCaptureAudit({
        endpoint: "/api/subscribe",
        outcome: "persist_failed",
        classification: "system_error",
        ruleId: "sheets_persist_failed",
        pagePath: pagePath || "/api/subscribe",
      });
      return NextResponse.json(
        { error: "Unable to save your subscription right now. Please try again." },
        { status: 500 }
      )
    }

    await recordLeadCaptureAudit({
      endpoint: "/api/subscribe",
      outcome: sheetResult.success ? "persisted" : "queued_durable",
      classification: "human_candidate",
      ruleId: String(source || "Newsletter Subscription"),
      pagePath: pagePath || "/api/subscribe",
    });

    return NextResponse.json({
      success: true,
      queued: Boolean(!sheetResult.success && sheetResult.queuedDurable),
      message: "Successfully subscribed!",
    })
  } catch (error) {
    console.error("Subscription error:", error)
    await recordLeadCaptureAudit({
      endpoint: "/api/subscribe",
      outcome: "persist_failed",
      classification: "system_error",
      ruleId: "unhandled_exception",
      pagePath: "/api/subscribe",
    });
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 })
  }
}
