import { GrantAlertsSignup } from '@/components/GrantAlertsSignup';

export default function NewsletterBox() {
  return (
    <aside className="not-prose w-full min-w-0 max-w-[calc(100vw-2rem)] [overflow-wrap:anywhere] space-y-3 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-slate-900">
      <h3 className="text-xl font-bold">Planning a funding application?</h3>
      <GrantAlertsSignup surface="blog" />
    </aside>
  );
}
