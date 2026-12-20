'use client';

import { GrantAlertsSignup } from '@/components/GrantAlertsSignup';
import { useState } from 'react';
import { calculateTrafficQuality } from '@/lib/telemetry/traffic-quality';
import { projectTags, type ProjectKey } from '@/lib/telemetry/project-check';

const checks = {
  sf: { title: 'What does your San Francisco business need to fund?', region: 'ca',
    options: [
      ['A first storefront', 'expansion', 'Separate lease deposits from improvements. Ask whether signing the lease first would disqualify either cost.'],
      ['Hiring a first employee', 'hiring', 'List the role, weekly hours and proposed start date. Check whether the employer must apply before making the offer.'],
      ['Equipment or inventory', 'expansion', 'Get separate quotes for equipment and stock. Check ownership, operating address and accepted expenses before ordering.'],
    ] },
  kc: { title: 'What is your Kansas City restaurant planning?', region: 'mo',
    options: [
      ['Kitchen equipment', 'expansion', 'Separate the equipment quote from installation, tax and maintenance. Check Missouri location rules and whether used equipment qualifies.'],
      ['Renovating a leased space', 'expansion', 'Confirm landlord permission and ask whether the tenant or property owner must apply. Price permanent improvements separately from furniture.'],
      ['Staff training', 'hiring', 'Separate trainer fees from paid shifts. Ask whether existing employees qualify before booking the course.'],
    ] },
  columbus: { title: 'What will your Columbus education business deliver?', region: 'oh',
    options: [
      ['Tutoring or training', 'expansion', 'Check whether a private provider can apply directly. If the applicant must be a school, look for a vendor opportunity instead.'],
      ['An education technology prototype', 'research', 'Separate development from classroom deployment. Describe the technical question, test method and measurable learning outcome.'],
      ['Hiring instructors', 'hiring', 'Document the number of Ohio positions, pay and planned start dates. Check whether contractors count before signing.'],
    ] },
  aerospace: { title: 'Which aerospace project are you planning?', region: '',
    options: [
      ['Prototype or flight testing', 'research', 'Write down the technical uncertainty and test milestone. Split engineering wages, test facilities and certification costs into separate lines.'],
      ['Production equipment', 'expansion', 'Separate tooling and machinery from experimental work. Ask whether the supplier deposit counts as starting the project.'],
      ['Entering an export market', 'export', 'Identify the target country and buyer. Separate market development expenses from production and check export restrictions first.'],
    ] },
  irap: { title: 'Is your project a potential fit for NRC IRAP?', region: '',
    options: [
      ['Developing or testing new technology', 'research', 'Document the technical obstacle, your experiment, who will run it and how a successful result could reach customers.'],
      ['Buying off-the-shelf equipment', 'expansion', 'A purchase alone does not explain an R&D project. Separate routine equipment costs from any experimental work and compare equipment financing.'],
      ['Hiring technical staff', 'hiring', 'Describe what each hire will test or build. Distinguish project-specific development hours from routine operations.'],
    ] },
} as const;

export function ProjectCheck({page}: {page: ProjectKey}) {
  const check = checks[page];
  const [choice, setChoice] = useState('');
  const [timing, setTiming] = useState('');
  const [show, setShow] = useState(false);
  const option = check.options[Number(choice)];
  const [source, setSource] = useState('project_check');
  const tags = {utm_source:source, utm_medium:source === 'project_check' ? 'onsite' : 'organic_social', utm_campaign:'project_check_'+page};
  const params = new URLSearchParams(tags);
  if (check.region) params.set('province', check.region);
  if (choice && option) params.set('goal', option[1]);
  function measure(eventName: string, origin: string) {
    try {
      const sessionId = sessionStorage.getItem('fsi_session_id');
      if (!sessionId) return;
      const quality = calculateTrafficQuality();
      void fetch('/api/telemetry',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({sessionId,eventName,pagePath:location.pathname,utmSource:origin,
          utmMedium:origin === 'project_check' ? 'onsite' : 'organic_social',utmCampaign:tags.utm_campaign,
          trafficQualityClassification:quality.classification, trafficQualityScore:quality.score,
          heuristicMetadata:JSON.stringify({page,timing,goal:option?.[1]})})}).catch(()=>{});
    } catch { /* The free result works without tracking. */ }
  }
  return <section id="project-check" data-project-check={page} className="not-prose my-5 scroll-mt-24 rounded-2xl border border-teal-200 bg-white p-5 text-left text-slate-900 shadow-sm">
    <p className="text-xs font-bold uppercase tracking-wider text-teal-800">Free project check · No email needed</p>
    <h2 className="mt-2 text-xl font-bold">{check.title}</h2>
    {page === 'irap' && <p className="mt-2 text-sm">Start with an incorporated, for-profit business operating in Canada. <a className="underline text-teal-800" href="https://nrc.canada.ca/en/support-technology-innovation/financial-support-technology-innovation">Check all NRC requirements</a>.</p>}
    <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={e=>{
      e.preventDefault();
      if (!choice || !timing) return;
      const origin = projectTags(new URLSearchParams(location.search))?.utmSource || 'project_check';
      setSource(origin); setShow(true);
      if (e.nativeEvent.isTrusted) measure('project_check_completed',origin);
    }}>
      <label className="min-w-0 text-sm font-semibold">Project
        <select required className="mt-1 block min-h-12 w-full rounded-lg border border-slate-400 bg-white px-2 text-base text-slate-900" value={choice} onChange={e=>{setChoice(e.target.value);setShow(false)}}>
          <option value="">Choose a project</option>
          {check.options.map(([name],i)=><option key={name} value={i}>{name}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm font-semibold">When do you need funding?
        <select required className="mt-1 block min-h-12 w-full rounded-lg border border-slate-400 bg-white px-2 text-base text-slate-900" value={timing} onChange={e=>{setTiming(e.target.value);setShow(false)}}>
          <option value="">Choose timing</option><option value="soon">Within 90 days</option><option value="later">After 90 days</option><option value="spent">Already committed funds</option>
        </select>
      </label>
      <button type="submit" className="rounded-lg bg-teal-800 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-900">Show my next step</button>
    </form>
    <div aria-live="polite">{show && option && <div className="mt-4 space-y-3 rounded-xl bg-teal-50 p-4 text-sm leading-6">
      <p><strong>{timing === 'spent' ? 'Check past expenses first.' : timing === 'soon' ? 'Before you commit funds:' : 'Prepare your evidence:'}</strong> {option[2]}</p>
      <p>{timing === 'spent' ? 'Do not assume reimbursement. Ask the program administrator which dates count before budgeting for any support.' : timing === 'soon' ? 'Check intake dates and the approval timeline against your first payment date.' : 'Collect a dated estimate and compare your project milestones with the next intake.'} This is guidance, not an eligibility decision.</p>
      <a href={'/calculator?'+params} onClick={()=>measure('project_check_calculator',source)} className="block font-bold text-teal-900 underline">Compare funding options with the free calculator →</a>
      <a href={'/products/funding-match-report?'+params+'#report-checkout'} onClick={()=>measure('project_check_report',source)} className="block font-medium text-slate-800 underline">Optional personalized report · US $19 once →</a>
      <GrantAlertsSignup surface="project" projectSource={source} />
    </div>}</div>
  </section>;
}
