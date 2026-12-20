'use client';

import { useState, type FormEvent } from 'react';
import { ALERT_TEXT, ALERT_VERSION, type AlertSurface } from '@/lib/leads/grant-alert-choice';

export function GrantAlertsSignup({surface, projectSource, onSaved}: {
  surface: AlertSurface; projectSource?: string; onSaved?: () => void;
}) {
  const [status,setStatus] = useState<'ready'|'pending'|'received'|'error'>('ready');
  const [error,setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (status === 'pending' || data.get('alerts') !== 'on') return;
    setStatus('pending');
    try {
      const response = await fetch('/api/subscribe', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ email:data.get('email'), confirmEmail:data.get('confirmEmail'),
          alertSurface:surface, marketingConsentVersion:ALERT_VERSION, marketingEmailOptIn:true,
          pagePath:location.pathname, projectSource }),
      });
      const result = await response.json();
      if (!response.ok || !result.requestReceived) {
        setError(response.status === 400 ? 'Check your email address and try again.' : 'We couldn’t confirm your request. Please try again later.');
        setStatus('error');
        return;
      }
      setStatus('received');
      onSaved?.();
    } catch {
      setError('We couldn’t confirm your request. Please try again later.');
      setStatus('error');
    }
  }
  return <div className="space-y-3 text-left text-sm" data-alerts-surface={surface}>
    {surface !== 'project' && <a className="inline-block font-semibold underline underline-offset-4" href="/lead-magnets/ultimate-grant-guide-2026.pdf" download>Download the free grant guide (PDF) · No email needed</a>}
    {status === 'received' ? <div role="status">
      <p>Request received. Existing email preferences are unchanged.</p>
      {surface !== 'project' && <a className="font-semibold underline" href={'/calculator?utm_source=grant_alerts_'+surface+'&utm_medium=onsite&utm_campaign=grant_alerts_v1'}>Check my funding options →</a>}
    </div> : <details open={surface === 'popup' || surface === 'blog'}>
      <summary className="cursor-pointer py-2 font-semibold">Get funding alerts by email (optional)</summary>
      <form className="mt-2 space-y-3" onSubmit={submit}>
        <input name="confirmEmail" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <input className="min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-base text-slate-900" aria-label="Email for funding alerts" type="email" name="email" autoComplete="email" placeholder="Business email" required />
        <label className="flex items-start gap-2 text-xs leading-relaxed">
          <input className="mt-1 h-4 w-4 shrink-0" type="checkbox" name="alerts" required />
          <span>{ALERT_TEXT}</span>
        </label>
        <button className="min-h-11 rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800" disabled={status==='pending'} type="submit">{status==='pending'?'Saving…':'Subscribe to funding alerts'}</button>
        {status === 'error' && <p role="alert">{error}</p>}
      </form>
    </details>}
  </div>;
}
