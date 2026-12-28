import { useState, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronDown, Flame, Leaf, MapPin, Thermometer, Zap } from 'lucide-react'
import SeasonalLoss from './SeasonalLoss'
import { productName } from './content'

const section = 'scroll-mt-24 border-b border-line bg-[#F8FAFC] py-16 text-[#0F2942] lg:py-[88px] max-md:py-12'
const wrap = 'mx-auto w-full max-w-[1376px] px-5 sm:px-8 lg:px-[52px] max-sm:px-4 sm:max-md:px-6'
const card = 'rounded-md border border-line bg-white'
const label = 'font-mono text-xs font-semibold uppercase tracking-[.11em] text-[#815007]'
const cta = 'inline-flex min-h-11 items-center justify-center gap-2 rounded border border-[#d98b05] bg-[#F59E0B] px-4 text-sm font-bold text-[#0F2942] hover:bg-[#ffb737]'

function Heading({ tag, children, detail }: { tag: string; children: ReactNode; detail?: string }) {
  return <header className="max-w-[790px]"><div className={`${label} flex items-center gap-2`}><span className="h-0.5 w-5 bg-[#F59E0B]" />{tag}</div><h2 className="mt-3 text-[clamp(2rem,4.1vw,3.45rem)] leading-[1.08] font-extrabold tracking-[-.06em]">{children}</h2>{detail && <p className="mt-4 max-w-[685px] text-base leading-relaxed text-muted">{detail}</p>}</header>
}

const stages = [
  [Leaf, 'Trigger', 'Weed shade, dirt, cracked cell'],
  [Thermometer, 'Hot spot', 'Weak cell heats up'],
  [Zap, 'Lost output', 'Bypass diodes switch off / string drops'],
  [Flame, 'Damage', 'Burnt back-sheet, failed panel, fire'],
] as const

function Seasonal() {
  const [stage, setStage] = useState(0)
  return <section id="inspection-interval" className={section}>
    <div className={wrap}>
      <Heading tag="01 / Inspection intervals">Why solar panels need regular inspection</Heading>
      <h3 className="mt-5 text-xl font-extrabold">How a small fault becomes an expensive one</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="Fault escalation stage">
        {stages.map(([Icon, title, detail], i) => <button type="button" key={title} aria-pressed={stage === i} onClick={() => setStage(i)} className={`${card} p-4 text-left ${stage === i ? 'border-[#d48b13] bg-[#fff6e4]' : 'hover:border-[#a77835]'}`}><span className="flex items-center justify-between text-[#815007]"><Icon size={21} /><span className={label}>0{i + 1}</span></span><span className="mt-3 block font-bold">{title}</span><span className="mt-1 block text-sm text-muted">{detail}</span></button>)}
      </div>
      <p className="mt-4 border-l-2 border-[#F59E0B] pl-3 text-sm leading-relaxed" aria-live="polite"><strong>{stages[stage][1]}:</strong> {stages[stage][2]}. An inspection breaks the chain early.</p>
      <SeasonalLoss />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className={`${card} p-4`}><strong className="block text-xl">180.5 GW</strong><p className="mt-1 text-sm text-muted">Installed solar capacity in India (Nov 2026, MNRE).</p></div>
        <div className={`${card} p-4`}><strong className="block text-xl">60% hand / 30% drone / 10% robot</strong><p className="mt-1 text-sm text-muted">Share of inspections by method (NexGen 2025 survey).</p></div>
      </div>
    </div>
  </section>
}

const projects = [
  ['FY2024', 'Near Delhi', '150 kW', 'Test flight shaping local service', 'The method travels'],
  ['FY2025', 'Bail Parao', '4.5 MW', 'Pilot setting up full workflow', 'The workflow holds together'],
  ['April 2026', 'Dhakrani', '12 MW', 'Repeat order from same operator', 'The customer came back'],
  ['June 2026', 'Dhampur, Sarovar Nagar & Kuan Khera', '36 MW', '3 sites × 12 MW each', 'The customer came back'],
] as const

function Projects() {
  const [selected, setSelected] = useState(0)
  const [date, place, capacity, detail, pillar] = projects[selected]
  return <section id="india-projects" className={`${section} !bg-white`}>
    <div className={wrap}>
      <Heading tag="02 / India projects" detail="One test flight, one pilot, then repeat orders. Six sites and 52.65 MW in about two years.">Solar inspection projects in India</Heading>
      <ol className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Project milestones">{projects.map(([when, where, size], i) => <li key={where}><button type="button" onClick={() => setSelected(i)} aria-pressed={selected === i} className={`${card} h-full min-h-28 w-full border-t-[3px] p-4 text-left ${selected === i ? 'border-t-[#F59E0B] bg-[#fff6e4]' : 'border-t-[#7f96a8] hover:bg-[#F8FAFC]'}`}><span className={`block ${label}`}>{when}</span><span className="mt-2 block text-xl font-extrabold">{size}</span><span className="mt-1 block text-sm font-semibold">{where}</span></button></li>)}</ol>
      <div className="mt-4 flex flex-wrap items-start gap-3 rounded-md bg-[#0F2942] p-5 text-white" aria-live="polite"><MapPin size={21} className="shrink-0 text-[#ffcd7b]" /><div><div className="text-sm text-[#ffcd7b]">{date} · {capacity}</div><h3 className="mt-1 text-xl font-bold">{place}</h3><p className="mt-1 text-sm">{detail}</p></div></div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">{[...new Set(projects.map(project => project[4]))].map(item => <li key={item} className={`${card} flex items-center gap-2 p-4 text-sm font-bold ${item === pillar ? 'bg-[#fff6e4]' : ''}`}><Check size={17} className="shrink-0 text-[#815007]" />{item}</li>)}</ul>
    </div>
  </section>
}

const comparison = [
  ['Coverage', 'Rows reached on foot', 'Aerial view of the site'],
  ['Hidden faults', 'Visual checks and spot measurements', 'Thermal images flag abnormal heat patterns'],
  ['Location', 'Notes and row markings', 'Panel positions mapped for follow-up'],
  ['Staff safety', 'Crew walks the rows', 'Aerial survey reduces time in the field'],
  ['History', 'Depends on local records', 'Keep comparable images and a close-out record'],
  ['Turnaround', 'About a week in-house', 'About 3 days for ~1 MW'],
]

function Compare({ onTrial }: { onTrial: () => void }) {
  return <section id="manual-vs-drone" className={section}>
    <div className={wrap}>
      <Heading tag="03 / Compare inspection methods">Walking the rows or flying them</Heading>
      <div className="mt-7 max-md:overflow-x-auto max-md:overscroll-x-contain" role="region" aria-label={`Manual round versus drone with ${productName}`} tabIndex={0}>
      <table className={`${card} w-full table-fixed border-separate border-spacing-0 overflow-hidden text-left text-sm max-md:min-w-[34rem] max-md:[&_th]:p-3 max-md:[&_td]:p-3`}>
        <caption className="sr-only">Manual round versus drone with {productName}</caption>
        <thead className="bg-[#0F2942] text-white"><tr><th scope="col" className="w-[26%] p-2 sm:p-4">Measure</th><th scope="col" className="p-2 sm:p-4">Manual round</th><th scope="col" className="p-2 text-[#ffcd7b] sm:p-4">Drone with {productName}</th></tr></thead>
        <tbody>{comparison.map(([term, walk, fly]) => <tr key={term} className="even:bg-[#F8FAFC]"><th scope="row" className="border-t border-line p-2 [overflow-wrap:anywhere] sm:p-4">{term}</th><td className="border-t border-line p-2 sm:p-4">{walk}</td><td className="border-t border-line p-2 sm:p-4">{fly}</td></tr>)}</tbody>
      </table>
      </div>
      <p className="mt-2 text-sm text-muted">Illustrative comparison. Coverage and turnaround vary by site and scope.</p>
      <h3 className="mt-7 text-xl font-extrabold">Beyond energy</h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{['Lower fire risk', 'Safer work for your crew', 'Stronger warranty claims', 'Repairs on your schedule', 'A clear performance record', 'More clean power'].map(item => <li key={item} className={`${card} flex items-center gap-2 p-3 text-sm font-semibold`}><Check size={16} className="shrink-0 text-[#815007]" />{item}</li>)}</ul>
      <div className="mt-6 rounded-md bg-[#0F2942] p-5 text-white sm:p-6">
        <h3 className="text-2xl font-extrabold">Try {productName} on a site you already know</h3>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">{['Choose the site', 'Compare the same job', 'Decide on the next site'].map((item, i) => <li className="flex items-center gap-2 text-sm font-semibold" key={item}><span className="grid size-8 shrink-0 place-items-center rounded border border-[#758d9e] font-mono text-xs text-[#ffcd7b]">0{i + 1}</span>{item}</li>)}</ol>
        <a className={`${cta} mt-5`} href="#plan" onClick={onTrial}>Propose a trial site <ArrowRight size={16} /></a>
      </div>
    </div>
  </section>
}

const faq = [
  ['How often should a solar plant be inspected?', 'Yanai recommends a drone thermal inspection every six months. Your maintenance team may schedule additional checks after storms or unusual output drops.'],
  ['Does the plant need to shut down?', 'Drone image capture is generally done while the plant is operating. On-site checks or repairs may require isolation under your site’s safety procedures.'],
  ['Can we use our own drone crew?', 'Ask NexGen to confirm whether your drone, camera and capture plan are suitable before flying.'],
  ['How long does a report take?', 'Allow about three days for analysis of a plant around 1 MW. Confirm the schedule with NexGen for your site.'],
  ['Is every marked panel faulty?', 'No. A mark flags a suspected fault. The O&M team confirms the cause on site before deciding what to repair.'],
  ['Is a 6-month inspection required by law?', 'Six months is Yanai’s recommended interval, not a statement of legal obligation. Check the requirements that apply to your site, insurer and contracts.'],
] as const

function Questions() {
  const [open, setOpen] = useState<number | null>(null)
  return <section id="faq" className={`${section} !bg-white`}><div className={wrap}>
    <Heading tag="04 / FAQ">Common questions</Heading>
    <p className="mt-3 text-sm text-muted">Answers to practical questions from solar plant owners and O&amp;M teams.</p>
    <div className="mt-5 grid max-w-[900px] gap-2">{faq.map(([question, answer], i) => <div key={question} className={card}>
      <h3><button type="button" id={`faq-question-${i}`} aria-expanded={open === i} aria-controls={`faq-answer-${i}`} onClick={() => setOpen(open === i ? null : i)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left text-base font-bold"><span>{question}</span><ChevronDown size={18} className={`shrink-0 text-[#815007] ${open === i ? 'rotate-180' : ''}`} /></button></h3>
      <p id={`faq-answer-${i}`} hidden={open !== i} className="border-t border-line px-4 py-3 text-sm leading-relaxed text-muted">{answer}</p>
    </div>)}</div>
  </div></section>
}

export default function InbeSections({ onTrial }: { onTrial: () => void }) {
  return <><Seasonal /><Projects /><Compare onTrial={onTrial} /><Questions /></>
}
