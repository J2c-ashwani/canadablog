import { type NextRequest, NextResponse } from "next/server"
import { SubscriberRepository } from "@/lib/leads/SubscriberRepository"
import { resolvePublicOrigin } from "@/lib/http/public-origin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * HTTP GET never mutates subscription state so email security scanners
 * (e.g. Microsoft SafeLinks) cannot silently unsubscribe recipients.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")
  const origin = resolvePublicOrigin(request)
  if (!token) {
    return NextResponse.redirect(new URL("/subscribe/unsubscribe", origin))
  }
  return NextResponse.redirect(
    new URL(`/subscribe/unsubscribe?token=${encodeURIComponent(token)}`, origin)
  )
}

/**
 * Supports both UI confirmation POST ({ token } JSON) and RFC 8058 One-Click
 * mail client unsubscribe POST (?token=... query or form payload).
 */
export async function POST(request: NextRequest) {
  try {
    let token = request.nextUrl.searchParams.get("token") || ""
    const contentType = request.headers.get("content-type") || ""
    if (!token && contentType.includes("application/json")) {
      const body = await request.json().catch(() => ({}))
      token = String(body?.token || "")
    } else if (!token && contentType.includes("application/x-www-form-urlencoded")) {
      const text = await request.text().catch(() => "")
      const params = new URLSearchParams(text)
      token = params.get("token") || ""
    }

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 })
    }

    const res = await SubscriberRepository.unsubscribe(token)
    if (!res.success) {
      return NextResponse.json({ error: res.error || "Failed to unsubscribe" }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Unsubscribe API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
