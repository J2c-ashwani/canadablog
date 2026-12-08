import { type NextRequest, NextResponse } from "next/server"
import { sendNewsletterWelcomeEmail } from "@/lib/emails/newsletter-marketing"
import { ensureScopedSubscriberTokens, SubscriberRepository } from "@/lib/leads/SubscriberRepository"
import { applyRateLimit } from "@/lib/rate-limit"
import { validateEmail } from "@/lib/email-validator"
import { recordLeadCaptureAudit } from "@/lib/leads/lead-capture-audit"

export async function POST(request: NextRequest) {
  // Rate Limit: 5 requests / minute
  if (process.env.NODE_ENV !== 'development') {
    const limitRes = await applyRateLimit(request, 5, 60 * 1000);
    if (limitRes.isLimited) return limitRes.response;
  }

  try {
    const body = await request.json()
    const { email, name, confirmEmail, website_url } = body

    if (confirmEmail || website_url || body.website_hp) {
      await recordLeadCaptureAudit({
        endpoint: "/api/newsletter",
        outcome: "bot_blocked",
        classification: "high_confidence_bot",
        ruleId: "honeypot",
        pagePath: "/api/newsletter",
      })
      return NextResponse.json({ message: "Successfully subscribed to newsletter", email: "" }, { status: 200 })
    }

    const emailCheck = validateEmail(String(email || "").trim())
    if (!email || !emailCheck.isValid) {
      await recordLeadCaptureAudit({
        endpoint: "/api/newsletter",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: emailCheck.isTypo ? "email_typo" : "invalid_email",
        pagePath: "/api/newsletter",
      })
      return NextResponse.json({ error: emailCheck.error || "Valid email is required" }, { status: 400 })
    }

    const saved = await SubscriberRepository.saveSubscriber({
      email: String(email).trim(),
      name: name || '',
      country: 'Canada',
      region: 'ON',
      industry: 'other',
      companySize: '1-9',
      fundingInterests: ['Grants'],
      leadActivity: JSON.stringify({ newsletterSubscribedAt: new Date().toISOString() }),
    })
    if (!saved.success) {
      await recordLeadCaptureAudit({
        endpoint: "/api/newsletter",
        outcome: "persist_failed",
        classification: "system_error",
        ruleId: "subscriber_save_failed",
        pagePath: "/api/newsletter",
      })
      return NextResponse.json({ error: "Unable to save your subscription" }, { status: 500 })
    }

    await recordLeadCaptureAudit({
      endpoint: "/api/newsletter",
      outcome: "persisted",
      classification: "human_candidate",
      ruleId: "newsletter_signup",
      pagePath: "/api/newsletter",
    })

    const credentials = await ensureScopedSubscriberTokens(email)
    if (!credentials) {
      return NextResponse.json({ error: "Unable to secure your subscription" }, { status: 500 })
    }

    // Here you would integrate with your email service provider
    // Examples: Mailchimp, ConvertKit, SendGrid, etc.

    console.log("📧 Newsletter signup processed successfully")

    // Send welcome email with PDF guide and OTO dashboard access
    await sendNewsletterWelcomeEmail(email, name, credentials.loginToken).catch((error) => {
      console.error("❌ Failed to send welcome email to newsletter subscriber:", error)
    })

    return NextResponse.json(
      {
        message: "Successfully subscribed to newsletter",
        email: email,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Newsletter signup error:", error)
    return NextResponse.json({ error: "Failed to subscribe to newsletter" }, { status: 500 })
  }
}
