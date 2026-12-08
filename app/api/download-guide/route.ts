import { type NextRequest, NextResponse } from "next/server"
import { appendLeadToSheet } from "@/lib/google-sheets"
import { applyRateLimit } from "@/lib/rate-limit"
import { validateEmail } from "@/lib/email-validator"
import { recordLeadCaptureAudit } from "@/lib/leads/lead-capture-audit"

export async function POST(request: NextRequest) {
  // Rate Limit: 10 requests / minute
  if (process.env.NODE_ENV !== 'development') {
    const limitRes = await applyRateLimit(request, 10, 60 * 1000);
    if (limitRes.isLimited) return limitRes.response;
  }

  try {
    const body = await request.json()
    const { email, name, phone, guideName, country, utmSource, utmMedium, utmCampaign, gaClientId, confirmEmail, website_url } = body

    if (confirmEmail || website_url || body.website_hp) {
      await recordLeadCaptureAudit({
        endpoint: "/api/download-guide",
        outcome: "bot_blocked",
        classification: "high_confidence_bot",
        ruleId: "honeypot",
        pagePath: String(body.pagePath || "/api/download-guide"),
      })
      return NextResponse.json({
        success: true,
        message: "Guide ready for download",
        downloadUrl: "/lead-magnets/ultimate-grant-guide-2026.pdf",
      })
    }

    if (!email || !String(email).trim()) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }
    const emailCheck = validateEmail(String(email).trim())
    if (!emailCheck.isValid) {
      await recordLeadCaptureAudit({
        endpoint: "/api/download-guide",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: emailCheck.isTypo ? "email_typo" : "invalid_email",
        pagePath: String(body.pagePath || "/api/download-guide"),
      })
      return NextResponse.json({ error: emailCheck.error || "Please enter a valid email address" }, { status: 400 })
    }

    const ipAddress = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "N/A"
    const userAgent = request.headers.get("user-agent") || "N/A"

    // Save lead with specific guide name
    const sheetResult = await appendLeadToSheet({
      source: `PDF Download - ${guideName || "Grant Guide"}`, // 🎯 SOURCE with detail
      timestamp: new Date().toISOString(),
      email,
      name,
      phone,
      country,
      additionalNotes: `Downloaded guide: ${guideName || "Grant Guide"}`,
      pagePath: body.pagePath || request.headers.get("referer") || "N/A",
      ipAddress,
      userAgent,
      utmSource,
      utmMedium,
      utmCampaign,
      gaClientId,
      offlineStatus: "Lead",
    });

    if (!sheetResult.success && !sheetResult.queuedDurable) {
      console.error("❌ CRITICAL: Google Sheets save failed in Download Guide route. Metadata:", JSON.stringify({
        timestamp: new Date().toISOString(),
        source: `PDF Download - ${body.guideName || "Grant Guide"}`,
        country: body.country,
        utmSource: body.utmSource,
        utmMedium: body.utmMedium,
        utmCampaign: body.utmCampaign,
        // PII fields redacted
        email: "[REDACTED]",
        name: "[REDACTED]",
        phone: "[REDACTED]",
      }));
      await recordLeadCaptureAudit({
        endpoint: "/api/download-guide",
        outcome: "persist_failed",
        classification: "system_error",
        ruleId: "sheets_persist_failed",
        pagePath: String(body.pagePath || "/api/download-guide"),
      });
      return NextResponse.json(
        { error: "We encountered an issue saving your request. Please try again." },
        { status: 500 }
      );
    }

    await recordLeadCaptureAudit({
      endpoint: "/api/download-guide",
      outcome: sheetResult.success ? "persisted" : "queued_durable",
      classification: "human_candidate",
      ruleId: String(guideName || "Grant Guide"),
      pagePath: String(body.pagePath || "/api/download-guide"),
    });


    // Return PDF URL or trigger download
    return NextResponse.json({
      success: true,
      message: "Guide ready for download",
      downloadUrl: "/lead-magnets/ultimate-grant-guide-2026.pdf",
    })
  } catch (error) {
    console.error("Download guide error:", error)
    return NextResponse.json({ error: "Failed to process" }, { status: 500 })
  }
}
