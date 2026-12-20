/** Buyer intent only: SDK renders, automatic redirects and captures are different stages. */
export function isCheckoutStart(event: { eventName: string; heuristicMetadata?: string }) {
  switch (event.eventName) {
    case 'checkout_started':
    case 'standalone_checkout_started':
    case 'begin_checkout':
    case 'paypal_button_clicked':
    case 'paypal_mobile_redirect_clicked':
      return true;
    case 'paypal_redirect_fallback_clicked':
      try {
        return JSON.parse(event.heuristicMetadata || '{}')?.flow === 'desktop_redirect_fallback';
      } catch { return false; }
    default: return false;
  }
}

export function countCheckoutSessions(events: Array<{ eventName: string; sessionId?: string; heuristicMetadata?: string }>) {
  return new Set(events.filter(isCheckoutStart).map(e => e.sessionId).filter(id => id && id !== 'sess_anonymous')).size;
}
