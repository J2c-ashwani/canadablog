import { type NextRequest, NextResponse } from "next/server"
import { processGrantFinderRequest, type GrantFinderRequest } from "@/lib/ai-grant-matcher"
import { appendLeadToSheet } from "@/lib/google-sheets"
import { SubscriberRepository } from "@/lib/leads/SubscriberRepository"
import { getAllPrograms } from "@/lib/data/programs"
import { MatchScoreEngine } from "@/lib/leads/MatchScoreEngine"
import { PortfolioScoreEngine } from "@/lib/leads/PortfolioScoreEngine"
import { validateEmail } from "@/lib/email-validator"
import { applyRateLimit } from "@/lib/rate-limit"
import { sendEmail, getFirstName, formatRegionPlain, escapeHtml } from "@/lib/emails/mailer"
import {
  createLoginToken,
  createUnsubscribeToken,
  isLoginToken,
  isUnsubscribeToken,
} from "@/lib/auth/subscriber-tokens"
import { recordLeadCaptureAudit } from "@/lib/leads/lead-capture-audit"

function getLeadTier(body: any): "Tier A" | "Tier B" | "Tier C" {
  const country = body.country || "Canada"
  const region = body.state || "ON"
  const companySize = body.companySize || "1-9"
  const industry = body.industry || "technology"

  const allPrograms = getAllPrograms()
  const eligibleSlugs: string[] = []

  allPrograms.forEach(prog => {
    const matchRes = MatchScoreEngine.calculateMatch(prog, {
      country: country as any,
      region: region,
      companySize: companySize as any,
      industry: industry,
      fundingInterests: []
    })
    if (matchRes.status === "Eligible") {
      eligibleSlugs.push(prog.slug)
    }
  })

  const defaultCheckedSlugs = eligibleSlugs.slice(0, 5)
  const range = PortfolioScoreEngine.calculateStackingRange(defaultCheckedSlugs, allPrograms)
  
  if (range.max >= 250000) {
    return "Tier A"
  } else if (range.max >= 100000) {
    return "Tier B"
  } else {
    return "Tier C"
  }
}

export async function POST(request: NextRequest) {
  // 1. Rate Limiting (10 requests/hour)
  if (process.env.NODE_ENV !== 'development') {
    const limitRes = await applyRateLimit(request, 10, 60 * 60 * 1000)
    if (limitRes.isLimited) return limitRes.response
  }

  try {
    const body = await request.json() as GrantFinderRequest & {
      consentToPartnerContact?: boolean
      pagePath?: string
      firstTouchAt?: string
      utmSource?: string
      utmMedium?: string
      utmCampaign?: string
      gaClientId?: string
      readinessScore?: number
      readinessBand?: string
      companySize?: string
      fundingInterests?: string[]
      name?: string
      companyName?: string
      website?: string
      source?: string
      confirmEmail?: string // Honeypot field
      website_hp?: string // Alternate honeypot field
    }

    // 2. Honeypot check for bots
    if (body.confirmEmail || body.website_hp) {
      console.warn("🤖 [Spam Bot Trapped] Grant Finder submission honeypot triggered from IP rate limit context.");
      await recordLeadCaptureAudit({
        endpoint: "/api/grant-finder",
        outcome: "bot_blocked",
        classification: "high_confidence_bot",
        ruleId: body.website_hp ? "honeypot_website_hp" : "honeypot_confirm_email",
        pagePath: body.pagePath,
      })
      // Return fake success to fool the bot
      return NextResponse.json({
        success: true,
        message: "Your request was processed successfully.",
        recommendations: ["Next Steps: Review matching grant programs below."],
        nextSteps: ["Ensure business registration details match program requirements."]
      })
    }

    // Validate required fields
    if (!body.country || !body.industry || !body.businessStage || !body.email) {
      await recordLeadCaptureAudit({
        endpoint: "/api/grant-finder",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: "missing_required_fields",
        pagePath: body.pagePath,
      })
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // 3. Email domain and syntax validation
    const emailCheck = validateEmail(body.email)
    if (!emailCheck.isValid) {
      await recordLeadCaptureAudit({
        endpoint: "/api/grant-finder",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: "invalid_email",
        pagePath: body.pagePath,
      })
      return NextResponse.json({ error: emailCheck.error }, { status: 400 })
    }

    const leadSource = body.source || "AI Grant Finder"
    const timestamp = new Date().toISOString()

    const unsubscribeToken = createUnsubscribeToken()
    const loginToken = createLoginToken()

    const existing = await SubscriberRepository.getSubscriberByEmail(body.email)
    let finalLoginToken = loginToken
    let finalUnsubscribeToken = unsubscribeToken
    if (existing) {
      if (isLoginToken(existing.loginToken, existing.loginToken)) {
        finalLoginToken = existing.loginToken!
      }
      if (isUnsubscribeToken(existing.unsubscribeToken, existing.unsubscribeToken)) {
        finalUnsubscribeToken = existing.unsubscribeToken!
      }
    }

    const tier = getLeadTier(body)

    const saveLead = async () => {
      const leadData: any = {
        source: leadSource,
        name: body.name || "",
        companyName: body.companyName || "",
        website: body.website || "",
        country: body.country,
        phone: body.phone || "N/A",
        state: body.state || "",
        industry: body.industry,
        businessStage: body.businessStage,
        fundingAmount: body.fundingAmount || "",
        fundingPurpose: body.fundingPurpose || "",
        businessDescription: body.businessDescription || "",
        consentToPartnerContact: !!body.consentToPartnerContact,
        pagePath: body.pagePath || request.headers.get("referer") || "N/A",
        ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "N/A",
        userAgent: request.headers.get("user-agent") || "N/A",
        utmSource: body.utmSource || "N/A",
        utmMedium: body.utmMedium || "N/A",
        utmCampaign: body.utmCampaign || "N/A",
        gaClientId: body.gaClientId || "N/A",
        offlineStatus: "Lead",
        companySize: body.companySize,
        fundingInterests: body.fundingInterests,
        readinessScore: body.readinessScore,
        readinessBand: body.readinessBand,
        leadTier: tier
      }

      // Load, parse, and update leadActivity JSON with firstTouch details
      let activity: any = {}
      if (existing) {
        try {
          if (existing.leadActivity && existing.leadActivity !== "N/A" && existing.leadActivity !== "{}") {
            activity = JSON.parse(existing.leadActivity)
          }
        } catch (e) {
          console.error("Failed to parse leadActivity JSON:", e)
        }
      }
      if (!activity.firstTouchPage) {
        activity.firstTouchPage = body.pagePath || "/portfolio"
      }
      if (!activity.firstTouchAt) {
        activity.firstTouchAt = body.firstTouchAt || timestamp
      }
      activity.aiFinderSubmitted = true
      leadData.leadActivity = JSON.stringify(activity)

      if (existing) {
        return await SubscriberRepository.updateSubscriberPreferences(body.email, {
          ...leadData,
          loginToken: finalLoginToken,
          unsubscribeToken: finalUnsubscribeToken,
          companySize: leadData.companySize as any,
          fundingInterests: leadData.fundingInterests as any,
          region: leadData.state
        })
      } else {
        return await appendLeadToSheet({
          ...leadData,
          email: body.email,
          timestamp,
          unsubscribeToken: finalUnsubscribeToken,
          loginToken: finalLoginToken,
          subscriptionStatus: "inactive",
          subscriptionId: "N/A",
          trialStartedAt: "N/A",
        })
      }
    }

    const saveResult = await saveLead();
    const isQueuedDurable = Boolean(
      saveResult && "queuedDurable" in saveResult && saveResult.queuedDurable
    );
    const isPersisted = Boolean(saveResult?.success || isQueuedDurable);

    if (!isPersisted) {
      await recordLeadCaptureAudit({
        endpoint: "/api/grant-finder",
        outcome: "persist_failed",
        classification: "system_error",
        ruleId: "sheets_save_failed",
        pagePath: body.pagePath,
      })
      console.error("❌ CRITICAL: Google Sheets save failed in Grant Finder route. Metadata:", JSON.stringify({
        timestamp: new Date().toISOString(),
        source: body.source || "Grant Finder Survey",
        state: body.state,
        industry: body.industry,
        companySize: body.companySize,
        annualRevenue: body.annualRevenue,
        readinessScore: body.readinessScore,
        readinessBand: body.readinessBand,
        utmSource: body.utmSource,
        utmMedium: body.utmMedium,
        utmCampaign: body.utmCampaign,
        // PII fields redacted
        email: "[REDACTED]",
        name: "[REDACTED]",
        phone: "[REDACTED]",
        website: "[REDACTED]",
        companyName: "[REDACTED]",
      }));
      return NextResponse.json(
        { error: "We encountered an issue saving your details. Please try again." },
        { status: 500 }
      );
    }

    await recordLeadCaptureAudit({
      endpoint: "/api/grant-finder",
      outcome: isQueuedDurable ? "queued_durable" : "persisted",
      classification: "human_candidate",
      ruleId: existing ? "existing_subscriber_update" : "new_lead_append",
      pagePath: body.pagePath,
    })

    // Dispatch through the active Resend → Brevo provider chain.
    if (body.email) {
      const firstName = getFirstName(body.name)
      const safeFirstName = escapeHtml(firstName)
      const regionPlain = formatRegionPlain(body.state || body.country)
      
      let emailBody = ""
      let subject = ""

      if (body.readinessScore !== undefined) {
        subject = `[Funding Assessment] Your Readiness Score: ${body.readinessScore}/100`
        emailBody = `
          <div style="font-family: sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #1e40af; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">FSI Funding Intelligence</h2>
            <p>Hi ${safeFirstName},</p>
            <p>Thank you for completing our Funding Readiness assessment. We have successfully compiled your initial matches.</p>
            <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin: 20px 0; text-align: center;">
              <span style="font-size: 13px; font-weight: 700; color: #1e40af; text-transform: uppercase;">Assessment Complete</span>
              <h3 style="font-size: 28px; margin: 10px 0 5px 0; color: #1e3a8a;">${body.readinessScore}/100</h3>
              <p style="margin: 0; font-weight: 700; color: #2563eb;">${escapeHtml(String(body.readinessBand || ''))}</p>
            </div>
            <p>Based on your profile, your business is aligned with several active funding streams in <strong>${escapeHtml(regionPlain)}</strong>.</p>
            <p><strong>Next Steps:</strong></p>
            <p>You can access your personalized funding shortlist and review detail checklists on our portal. To discuss program stacking options and coordinate application timing, access your dashboard:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://www.fsidigital.ca/portfolio?token=${encodeURIComponent(finalLoginToken)}&ref=welcome_email" 
                 style="background-color: #059669; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                 Access Your Funding Dashboard &rarr;
              </a>
            </div>
            <p style="font-size: 12px; color: #64748b; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px;">
              <strong>Disclosure:</strong> FSI Digital is an independent private consultancy. We are not associated with, endorsed by, or affiliated with the CRA, NRC, SBA, or any government body.
            </p>
          </div>
        `
      } else {
        subject = "Your Custom Business Grant Search Results"
        emailBody = `
          <div style="font-family: sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #1e40af; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">FSI Funding Intelligence</h2>
            <p>Hi ${safeFirstName},</p>
            <p>Thank you for using the FSI Digital Grant Finder. Your custom search matches have been generated.</p>
            <p>You can access your personalized funding shortlist and review detail checklists on our portal. To discuss program stacking options and coordinate application timing, access your dashboard:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://www.fsidigital.ca/portfolio?token=${encodeURIComponent(finalLoginToken)}&ref=welcome_grant_finder" 
                 style="background-color: #1e40af; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                 Access Your Funding Dashboard &rarr;
              </a>
            </div>
            <p style="font-size: 12px; color: #64748b; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px;">
              <strong>Disclosure:</strong> FSI Digital is an independent private consultancy. We are not associated with, endorsed by, or affiliated with the CRA, NRC, SBA, or any government body.
            </p>
          </div>
        `
      }

      try {
        const emailResult = await sendEmail({
          to: body.email,
          subject,
          html: emailBody,
          text: `Your Funding Intelligence results are ready: https://www.fsidigital.ca/portfolio?token=${finalLoginToken}`,
          tagType: 'grant_finder_welcome',
          companyName: body.companyName,
        })
        if (emailResult.success) {
          console.log(`✉️ Grant Finder welcome email accepted by ${emailResult.provider || 'active provider'}`)
        } else {
          console.error("❌ Grant Finder welcome email was not accepted:", emailResult.error)
        }
      } catch (emailErr) {
        console.error("❌ Failed to dispatch Grant Finder welcome email:", emailErr)
      }
    }

    // Process the grant finder request
    const results = await processGrantFinderRequest(body)

    return NextResponse.json({
      ...results,
      unsubscribeToken: finalUnsubscribeToken,
      loginToken: finalLoginToken,
    })
  } catch (error) {
    console.error("Grant finder error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
