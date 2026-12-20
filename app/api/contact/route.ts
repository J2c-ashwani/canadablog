import { type NextRequest, NextResponse } from "next/server";
import { appendLeadToSheet, appendQuarantinedLeadForReview } from "@/lib/google-sheets";
import { calculatorConsent } from "@/lib/leads/calculator-consent";
import { sendContactConfirmation } from "@/lib/emails/contact-confirmation";
import { sendEnterpriseSalesAlert } from "@/lib/emails/enterprise-alerts";
import { sendMCAAbandonmentEmail } from "@/lib/emails/mca-abandonment";
import { validateEmail } from "@/lib/email-validator";
import { validatePhone } from "@/lib/phone-validator";
import { calculateLeadIntelligence } from "@/lib/leads/scoring";
import { applyRateLimit } from "@/lib/rate-limit";
import { triggerVoiceCallingAgent } from "@/lib/voice-agent/outbound-caller";
import { evaluateLeadForBotSignatures } from "@/lib/leads/bot-detector";
import { detectAutomatedUserAgent, recordLeadCaptureAudit } from "@/lib/leads/lead-capture-audit";

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // Rate Limiting (10 requests/hour per IP to accommodate B2B funnel submissions)
  if (process.env.NODE_ENV !== 'development') {
    const limitRes = await applyRateLimit(request, 10, 60 * 60 * 1000);
    if (limitRes.isLimited) return limitRes.response;
  }

  try {
    const requestUa = String(request.headers.get("user-agent") || "").toLowerCase();
    const matchedBotUa = detectAutomatedUserAgent(requestUa);
    if (matchedBotUa) {
      console.warn(`🤖 [Headless Bot Trapped] Filtered automated /api/contact UA: ${requestUa.slice(0, 80)}`);
      await recordLeadCaptureAudit({
        endpoint: "/api/contact",
        outcome: "bot_blocked",
        classification: "high_confidence_ua",
        ruleId: `ua_${matchedBotUa}`,
        pagePath: "/api/contact",
        reason: `Automated UA (${matchedBotUa})`,
      });
      return NextResponse.json({
        success: true,
        message: "Thank you for contacting us! We'll respond within 24 hours."
      });
    }

    const body = await request.json();
    
    // Bot signature & honeypot check
    const botCheck = evaluateLeadForBotSignatures({
      email: body.email,
      name: body.name || body.fullName,
      companyName: body.companyName || body.company,
      state: body.state || body.province,
      province: body.province || body.state,
      industry: body.industry,
      businessDescription: body.businessDescription || body.message || body.additionalNotes,
      confirmEmail: body.confirmEmail,
      website_url: body.website_url,
      utmSource: body.utmSource,
      utmMedium: body.utmMedium,
    });

    if (botCheck.isBot) {
      const targetPage = String(body.pagePath || request.headers.get("referer") || "/api/contact");
      if (botCheck.classification === "uncertain_heuristic") {
        console.warn(`🛡️ [Uncertain Lead Quarantined] Held submission for review (${botCheck.ruleId || botCheck.reason})`);
        const qRes = await appendQuarantinedLeadForReview({
          timestamp: new Date().toISOString(),
          source: String(body.source || body.category || "Contact Form - Uncertain Review"),
          email: String(body.email || ""),
          name: String(body.name || body.fullName || "Founder"),
          country: String(body.country || "N/A"),
          state: String(body.state || body.province || "N/A"),
          industry: String(body.industry || "N/A"),
          reason: botCheck.reason || "Uncertain heuristic pattern",
          ruleId: botCheck.ruleId,
          pagePath: targetPage,
        });
        if (!qRes.success) {
          await recordLeadCaptureAudit({
            endpoint: "/api/contact",
            outcome: "persist_failed",
            classification: "uncertain_heuristic",
            ruleId: botCheck.ruleId,
            pagePath: targetPage,
            reason: "Failed to persist quarantined review record",
          });
          return NextResponse.json(
            { error: "We encountered an issue processing your submission. Please try again." },
            { status: 500 }
          );
        }
        await recordLeadCaptureAudit({
          endpoint: "/api/contact",
          outcome: "quarantined_review",
          classification: "uncertain_heuristic",
          ruleId: botCheck.ruleId,
          pagePath: targetPage,
          reason: botCheck.reason,
        });
        return NextResponse.json({
          success: true,
          quarantinedForReview: true,
          message: "Thank you! Your inquiry has been received for review."
        });
      }

      console.warn(`🤖 [Spam Bot Trapped] Filtered incoming bot submission (${botCheck.ruleId || botCheck.reason})`);
      await recordLeadCaptureAudit({
        endpoint: "/api/contact",
        outcome: "bot_blocked",
        classification: "high_confidence_bot",
        ruleId: botCheck.ruleId,
        pagePath: targetPage,
        reason: botCheck.reason,
      });
      return NextResponse.json({
        success: true,
        message: "Thank you for contacting us! We'll respond within 24 hours."
      });
    }

    const {
      name,
      email,
      phone: rawPhone,
      companyName,
      country,
      state,
      city,
      industry,
      businessStage,
      employees,
      annualRevenue,
      companySize,
      fundingAmount,
      fundingPurpose,
      timeline,
      businessDescription,
      requestType,
      category,
      consentToPartnerContact,
      pagePath,
      utmSource,
      utmMedium,
      utmCampaign,
      gaClientId,
      referralSource,
      readinessScore,
      readinessBand,
      source,
      wantsAdvisorContact,
      consentToAiCall,
      consentTextVersion,
      consentTimestamp,
      consentSource,
      doNotCall,
    } = body;


    const isCalculator = category === "Grant Calculator" || requestType === "Grant Calculator" || requestType === "Calculator" || body.category === "Grant Calculator";
    const isConsultation = category === "Consultation Request" || requestType === "Consultation Request" || body.category === "Consultation Request";
    const isFinder = category === "AI Grant Finder" || body.category === "AI Grant Finder";
    const isWidget = source === "TRL Selector" || 
                     source === "Stacking Checker" || 
                     source === "Checklist Screener" || 
                     source === "Funding Stacking Decision Engine" ||
                     category === "Funding Estimator Tool" || 
                     body.category === "Funding Estimator Tool" ||
                     Boolean(body.diagnosticType) ||
                     Boolean(body.toolUsed) ||
                     Boolean(body.productRecommended) ||
                     Boolean(source) ||
                     Boolean(category);
    
    const isShortFormLead = true; // Any interactive tool or contact capture form with an email should safely capture
    const isPhoneOptional = true;
    const finalName = (name && name.trim()) || (body.fullName && body.fullName.trim()) || "Founder";
    const finalCompanyName = (companyName && companyName.trim()) || (body.company && body.company.trim()) || "Not provided";
    const finalIndustry = (industry && industry.trim()) || "General Business";
    const finalBusinessStage = (businessStage && businessStage.trim()) || (body.companyRevenue && String(body.companyRevenue).trim()) || "N/A";
    const finalFundingAmount = (fundingAmount && fundingAmount.trim()) || (body.fundingEstimate && String(body.fundingEstimate).trim()) || "N/A";
    const finalFundingPurpose = (Array.isArray(fundingPurpose) ? fundingPurpose.join(", ") : fundingPurpose) || (body.diagnosticType ? `Diagnostic: ${body.diagnosticType}` : "Funding Eligibility Assessment");
    const finalBusinessDescription = businessDescription || body.additionalNotes || (body.diagnosticType ? `Diagnostic Tool: ${body.diagnosticType}. Estimated: ${body.fundingEstimate || "Assessed"}. Recommended: ${body.productRecommended || "Report"}` : `Lead submission from ${source || category || pagePath || "Interactive Tool"}`);
    const finalState = state || body.province || "ON";

    // Validate required email
    if (!email || !email.trim()) {
      await recordLeadCaptureAudit({
        endpoint: "/api/contact",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: "missing_email",
        pagePath: String(pagePath || "/api/contact"),
      });
      return NextResponse.json({ error: "Email address is required" }, { status: 400 });
    }

    // Validate email pattern
    const emailCheck = validateEmail(email.trim());
    if (!emailCheck.isValid) {
      await recordLeadCaptureAudit({
        endpoint: "/api/contact",
        outcome: "validation_failed",
        classification: "human_candidate",
        ruleId: emailCheck.isTypo ? "email_typo" : "invalid_email",
        pagePath: String(pagePath || "/api/contact"),
        reason: emailCheck.error,
      });
      return NextResponse.json({ error: emailCheck.error }, { status: 400 });
    }

    let phone = "Not provided";
    let phoneValidationNotes = "Phone not provided";

    const cleanRawPhone = (rawPhone || "").trim();
    const isPlaceholderPhone = !cleanRawPhone || 
      ["not provided", "n/a", "none", "null", "undefined"].includes(cleanRawPhone.toLowerCase());

    if (!isPlaceholderPhone) {
      // Perform phone validation
      const phoneValResult = validatePhone(cleanRawPhone, country);

      if (!phoneValResult.isValid) {
        // Phone is optional — never reject the entire lead for an invalid phone.
        // Log the issue and save the lead without a phone number.
        console.warn(`⚠️ [Phone Validation Soft-Fail] Email: ${email}, Raw Phone: "${cleanRawPhone}", Reason: ${phoneValResult.carrier}. Lead will be saved without phone.`);
        phone = "Not provided";
        phoneValidationNotes = `Phone provided but invalid (${phoneValResult.carrier}). Saved lead without phone.`;
      } else {
        phone = phoneValResult.formatted;
        const phoneTypeFlag = phoneValResult.isVoipOrTollFree
          ? ` ⚠️ ${phoneValResult.type === 'toll-free' ? 'Toll-Free' : 'VoIP'} number detected — verify business legitimacy.`
          : '';
        phoneValidationNotes = `Phone Format: Valid, Type: ${phoneValResult.type}, Carrier: ${phoneValResult.carrier}${phoneTypeFlag}`;
      }
    }

    const isCalculatorLead = isCalculator
      || String(body.category || "").includes("Calculator")
      || String(body.toolUsed || "").includes("Calculator")
      || String(body.source || "").includes("Calculator")
      || Boolean(body.diagnosticType);

    const nowIso = new Date().toISOString();
    const initialActivity: Record<string, any> = { contactFormSubmitted: true };
    const emailChoice = isCalculatorLead ? calculatorConsent(body, nowIso) : null;
    if (emailChoice?.evidence) initialActivity.marketingEmailConsent = emailChoice.evidence;
    if (wantsAdvisorContact) {
      initialActivity.wantsAdvisorContact = true;
    }
    if (consentToAiCall) {
      initialActivity.consentToAiCall = true;
      initialActivity.consentTextVersion = consentTextVersion || 'v1.0-2026-10-06';
      initialActivity.consentTimestamp = consentTimestamp || nowIso;
      initialActivity.consentSource = consentSource || 'grant_calculator_step5';
      initialActivity.doNotCall = Boolean(doNotCall);
    }
    if (isCalculatorLead) {
      initialActivity.calculatorCompletedAt = nowIso;
      initialActivity.source = String(source || "Grant Calculator Intake");
      if (body.calculator_cta_variant) {
        initialActivity.calculator_cta_variant = body.calculator_cta_variant;
      }
    }

    // Compile lead details for scoring
    const leadData = {
      source: String(source || (isCalculatorLead && !requestType ? "Grant Calculator Intake" : `Contact Form - ${requestType || "General"}`)),
      timestamp: nowIso,
      email,
      name: finalName,
      companyName: finalCompanyName,
      country: country || request.headers.get("x-vercel-ip-country") || "N/A",
      region: finalState || request.headers.get("x-vercel-ip-country-region") || "N/A",
      state: finalState || "N/A",
      city: city || "N/A",
      industry: finalIndustry,
      businessStage: finalBusinessStage,
      employees: employees || "N/A",
      annualRevenue: annualRevenue || "N/A",
      fundingAmount: finalFundingAmount,
      fundingPurpose: finalFundingPurpose,
      timeline: timeline || "N/A",
      businessDescription: finalBusinessDescription,
      requestType: requestType || "General",
      phone,
      emailVerified: "No", // Marked unverified initially until OTP validation succeeds
      consentToPartnerContact: emailChoice?.consentToPartnerContact ?? (consentToPartnerContact === true),
      isSubscribed: emailChoice?.isSubscribed ?? (consentToPartnerContact === true),
      consentVersion: emailChoice?.consentVersion ?? (consentToPartnerContact === true ? 'fsi-automated-funding-updates-v3-2026-08-28' : ''),
      consentText: emailChoice?.consentText ?? (consentToPartnerContact === true
        ? 'I agree to receive automated funding alerts and self-serve product updates from FSI Digital.'
        : ''),
      pagePath: pagePath || request.headers.get("referer") || "N/A",
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "N/A",
      userAgent: request.headers.get("user-agent") || "N/A",
      utmSource,
      utmMedium,
      utmCampaign,
      gaClientId,
      offlineStatus: "Lead",
      companySize: companySize || "N/A",
      referralSource: referralSource || "N/A",
      readinessScore: readinessScore !== undefined ? Number(readinessScore) : undefined,
      readinessBand: readinessBand || "N/A",
      leadActivity: JSON.stringify(initialActivity),
    };


    const getEstimatedOpportunityRange = (amount: string) => {
      if (amount === "Under $25K") return "$5,000 – $25,000";
      if (amount === "$25K–$100K") return "$25,000 – $100,000";
      if (amount === "$100K–$250K") return "$100,000 – $250,000";
      if (amount === "$250K–$500K") return "$250,000 – $500,000";
      if (amount === "$500K–$1M") return "$500,000 – $1,000,000";
      if (amount === "Over $1M") return "$1,000,000 – $5,000,000+";
      return "TBD (Profile review pending)";
    };
    const potentialFundingRange = getEstimatedOpportunityRange(fundingAmount);

    // Calculate lead score & intelligence parameters
    const intelligence = calculateLeadIntelligence(leadData);
    const score = intelligence.score;
    const tier = intelligence.tier;
    const isAuditCandidate = tier === "A";

    const isEnterprise = tier === "A" || annualRevenue === "500k-1m" || annualRevenue === "over-1m" || companySize === "50-200" || companySize === "over-200";
    const enterpriseTag = isEnterprise ? "🚨 PRIORITY ENTERPRISE LEAD\n" : "";
    const opportunityReason = `Opportunity Reason: $${intelligence.estimatedOpportunityValueNum.toLocaleString()} (${intelligence.estimatedOpportunityValueReason})`;
    const additionalNotes = `${enterpriseTag}Request Type: ${requestType || "General"}\nMessage: ${businessDescription}\n${phoneValidationNotes}\n💡 ${opportunityReason}`;

    // Save lead to Google Sheets database immediately
    const sheetResult = await appendLeadToSheet({
      ...leadData,
      potentialFundingRange,
      additionalNotes,
      leadTier: tier,
      auditCandidate: isAuditCandidate ? "Yes" : "No",
    });

    if (isEnterprise) {
      sendEnterpriseSalesAlert({
        email,
        name: finalName,
        phone: leadData.phone,
        companyName: finalCompanyName,
        revenue: annualRevenue || "N/A",
        goal: Array.isArray(fundingPurpose) ? fundingPurpose.join(", ") : (fundingPurpose || "N/A"),
        state: state || "N/A",
        industry: finalIndustry,
        score,
        tier,
        businessDescription: additionalNotes,
        fundingNeed: fundingAmount || "N/A",
        leadSource: leadData.source,
        pagePath: pagePath || "N/A",
        referralSource: referralSource || "Direct",
        utmSource: utmSource || "N/A",
        utmMedium: utmMedium || "N/A",
        utmCampaign: utmCampaign || "N/A",
        craRiskRating: (fundingPurpose === "hiring" || fundingPurpose === "research") ? "Moderate" : "High",
        estimatedOpportunityValue: intelligence.estimatedOpportunityValue
      }).catch((err) => {
        console.error("❌ Failed to send immediate enterprise sales alert:", err);
      });
    }

    // Trigger MCA Application Abandonment Recovery Email for Step 1 partial leads
    if (leadData.source === 'MCA Application Step 1' || body.toolUsed === 'MCA 3-Step Intake') {
      sendMCAAbandonmentEmail({
        to: leadData.email,
        name: leadData.name,
        companyName: leadData.companyName,
        province: leadData.state
      }).catch((err) => {
        console.error("❌ Failed to send MCA abandonment recovery email:", err);
      });
    }

    if (!sheetResult.success && !sheetResult.queuedDurable) {
      console.error("❌ CRITICAL: Google Sheets save failed. Metadata:", JSON.stringify({
        timestamp: leadData.timestamp,
        source: leadData.source,
        country: leadData.country,
        state: leadData.state,
        city: leadData.city,
        industry: leadData.industry,
        businessStage: leadData.businessStage,
        companySize: leadData.companySize,
        annualRevenue: leadData.annualRevenue,
        fundingAmount: leadData.fundingAmount,
        fundingPurpose: leadData.fundingPurpose,
        consentToPartnerContact: leadData.consentToPartnerContact,
        pagePath: leadData.pagePath,
        utmSource: leadData.utmSource,
        utmMedium: leadData.utmMedium,
        utmCampaign: leadData.utmCampaign,
        leadTier: tier,
        auditCandidate: isAuditCandidate ? "Yes" : "No",
        // PII fields redacted
        email: "[REDACTED]",
        name: "[REDACTED]",
        phone: "[REDACTED]",
        businessDescription: "[REDACTED]",
        ipAddress: "[REDACTED]",
        userAgent: "[REDACTED]",
        additionalNotes: "[REDACTED]",
      }));
      await recordLeadCaptureAudit({
        endpoint: "/api/contact",
        outcome: "persist_failed",
        classification: "system_error",
        ruleId: "sheets_persist_failed",
        pagePath: String(leadData.pagePath || "/api/contact"),
      });
      return NextResponse.json(
        { error: "We encountered an issue saving your qualification details. Please try again." },
        { status: 500 }
      );
    }

    await recordLeadCaptureAudit({
      endpoint: "/api/contact",
      outcome: sheetResult.success ? "persisted" : "queued_durable",
      classification: "human_candidate",
      ruleId: String(leadData.source || "contact"),
      pagePath: String(leadData.pagePath || "/api/contact"),
    });

    console.log(`📧 B2B Lead Captured successfully - Score: ${score}/100 - Tier: ${tier}`);

    // Send confirmation receipt email to the user (fire-and-forget)
    sendContactConfirmation({
      to: email,
      name: finalName || name || '',
      category: category || requestType || (body.diagnosticType ? 'Grant Calculator' : 'General'),
      messageSnippet: finalBusinessDescription || businessDescription || '',
    }).catch((error) => {
      console.error('❌ Failed to send contact confirmation email:', error);
    });

    // Trigger AI Voice Calling Agent ONLY if explicit consent was given and not marked do-not-call (fire-and-forget)
    if (phone && phone !== "Not provided" && phone !== "N/A" && consentToAiCall && !doNotCall) {
      triggerVoiceCallingAgent({
        name: finalName,
        phone,
        email,
        companyName: finalCompanyName,
        state: state || leadData.state,
        country: country || leadData.country,
        industry: finalIndustry,
        fundingAmount: finalFundingAmount,
        fundingPurpose: finalFundingPurpose,
        score,
        tier,
        source: leadData.source,
        pagePath: leadData.pagePath,
        wantsAdvisorContact: Boolean(wantsAdvisorContact),
        consentToAiCall: Boolean(consentToAiCall),
        consentTextVersion: consentTextVersion || (consentToAiCall ? 'v1.0-2026-10-06' : undefined),
        consentTimestamp: consentTimestamp || (consentToAiCall ? nowIso : undefined),
        consentSource: consentSource || (consentToAiCall ? 'grant_calculator_step5' : undefined),
        doNotCall: Boolean(doNotCall),
      }).catch((err) => {
        console.error("❌ Failed to trigger voice calling agent:", err);
      });
    }

    return NextResponse.json({
      success: true,
      score,
      tier,
      isAuditCandidate,
      message: "Lead successfully captured. Awaiting OTP email verification."
    }, { status: 200 });

  } catch (error) {
    console.error("[B2B Contact Route] Error:", error);
    return NextResponse.json({ error: "Failed to process B2B contact inquiry" }, { status: 500 });
  }
}
