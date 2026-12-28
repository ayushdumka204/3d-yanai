import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import { Activity, ArrowDown, ArrowLeftRight, ArrowRight, Check, ChevronRight, Crosshair, FileText, Mail, Phone, Radio, Zap } from 'lucide-react'
import { features, impact, productName, risks, specs } from './content'
import PipelineVisualizer from './PipelineVisualizer'

const photo = `${import.meta.env.BASE_URL}solar-aerial.webp`
const surveyPhoto = `${import.meta.env.BASE_URL}solar-survey.webp`
const photoCredit = 'https://commons.wikimedia.org/wiki/File:SAS_Institute_solar_farm.jpg'
const tag = 'font-mono text-xs font-semibold tracking-[.09em] uppercase'
const frame = 'overflow-hidden rounded-md border border-line bg-white'
const amberButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded border border-[#dc920d] bg-amber px-4 py-2 text-sm font-bold text-ink shadow-[inset_0_1px_0_#ffd37b,0_2px_0_#c88209] hover:bg-[#ffb737]'
const heatScale = 'bg-[linear-gradient(90deg,#28183d,#654088,#bd2764,#df4b25,#f99d23,#ffeb96)]'

function Aerial({ className = '', thermal = false, survey = false }: { className?: string; thermal?: boolean; survey?: boolean }) {
  const [failed, setFailed] = useState(false)
  const filter = useId()
  return <div className={`absolute inset-0 overflow-hidden bg-[#132a41] ${className}`} aria-hidden="true">
    {thermal && <svg width="0" height="0" className="absolute"><defs><filter id={filter} colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="table" tableValues=".07 .19 .35 .66 .90" /><feFuncG type="table" tableValues=".035 .09 .15 .24 .55" /><feFuncB type="table" tableValues=".18 .33 .50 .50 .32" /></feComponentTransfer></filter></defs></svg>}
    {failed ? <div className={`absolute inset-0 [background-size:25px_25px] ${thermal ? 'bg-[repeating-linear-gradient(157deg,#361c53_0px,#211735_11px,#664364_17px,#664364_21px)]' : 'bg-[repeating-linear-gradient(157deg,#18364d_0px,#234b67_11px,#777f53_17px,#9b9166_21px)]'}`} /> : <img src={survey ? surveyPhoto : photo} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" style={thermal ? { filter: `url("#${filter}")` } : undefined} />}
    {thermal && <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_38%,#fff6acee_0%,#ffad33b5_1.5%,#fa35257a_4%,transparent_8%),radial-gradient(ellipse_at_77%_66%,#ffce5d_0%,#ee552c94_2%,transparent_7%),radial-gradient(ellipse_at_30%_56%,#fdb13ce6_0%,#d42d2c80_3%,transparent_8%)]" />}
  </div>
}

const pins = [[65, 38], [77, 66], [30, 56]]
export function Comparison() {
  const [split, setSplit] = useState(48)
  const [callout, setCallout] = useState(0)
  const [Icon, title, desc] = features[callout]
  function dragSplit(event: PointerEvent<HTMLInputElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    setSplit(Math.round(Math.min(100, Math.max(0, (event.clientX - left) / width * 100))))
  }
  return <div className={`${frame} mt-8`}>
    <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
      <span className={`${tag} flex items-center gap-2`}><Crosshair size={15} /> Module Imaging / Preview</span>
      <details className="group">
        <summary className={`${tag} -my-3 flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded text-muted [&::-webkit-details-marker]:hidden`}>
          Aerial photograph / simulated IR<span className="sr-only"> — photo credits</span><ChevronRight size={14} className="shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
        </summary>
        <div className="absolute top-full right-2 z-10 w-[min(22rem,calc(100%-1rem))] rounded-md border border-line bg-white px-3 py-2.5 text-sm text-muted shadow-lg">
          <a href={photoCredit} className="flex min-h-11 items-center underline underline-offset-2">Aerial photo: SAS Institute</a>
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="flex min-h-11 items-center underline underline-offset-2">CC BY-SA 4.0</a>
          <p>Cropped, with a simulated thermal overlay</p>
        </div>
      </details>
    </div>
    <div className="relative isolate h-[280px] bg-ink sm:h-[365px] lg:h-[430px]">
      <Aerial survey />
      <div className="pointer-events-none absolute inset-0 z-[2]" style={{ clipPath: `inset(0 0 0 ${split}%)` }}><Aerial survey thermal /></div>
      <div className="pointer-events-none absolute top-3 left-3 z-[3] rounded-sm bg-ink px-2.5 py-1.5 font-mono text-xs font-semibold text-white">RGB / DAYLIGHT</div>
      <div className="pointer-events-none absolute top-3 right-3 z-[3] rounded-sm bg-[#28183d] px-2.5 py-1.5 font-mono text-xs font-semibold text-[#ffda86]">THERMAL / IR</div>
      <input type="range" min={0} max={100} value={split} onChange={e => setSplit(+e.target.value)}
        onPointerDown={e => { if (e.pointerType !== 'touch' || !e.isPrimary || !window.matchMedia('(width < 768px)').matches) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={e => { if (e.pointerType === 'touch' && e.currentTarget.hasPointerCapture(e.pointerId) && window.matchMedia('(width < 768px)').matches) dragSplit(e) }}
        onPointerUp={e => { if (e.pointerType === 'touch' && e.currentTarget.hasPointerCapture(e.pointerId) && window.matchMedia('(width < 768px)').matches) dragSplit(e) }}
        aria-label="Compare RGB daylight and simulated thermal infrared" aria-valuetext={`${split}% RGB daylight, ${100 - split}% thermal`} className="peer absolute inset-0 z-[4] h-full w-full cursor-ew-resize appearance-none opacity-0 max-md:touch-pan-y [&::-webkit-slider-thumb]:h-11 [&::-webkit-slider-thumb]:w-11 [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:h-11 [&::-moz-range-thumb]:w-11" />
      <div className="pointer-events-none absolute top-0 bottom-0 z-[5] w-[2px] -translate-x-1/2 bg-white peer-focus-visible:bg-amber" style={{ left: `${split}%` }}><span className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-ink text-white shadow peer-focus-visible:ring-amber"><ArrowLeftRight size={17} /></span></div>
      {pins.map(([x, y], i) => <button type="button" key={x} aria-label={features[i][1]} aria-pressed={i === callout} onClick={() => { setCallout(i); if (split > x - 5) setSplit(x - 9) }} className="absolute z-[6] grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-white" style={{ left: `${x}%`, top: `${y}%` }}><span className={`grid size-7 place-items-center rounded-full border-2 border-white font-mono text-xs font-bold shadow-md ${i === callout ? 'bg-amber text-ink' : 'bg-ink text-white'}`}>0{i + 1}</span></button>)}
    </div>
    <div className="grid bg-[#f8fafc] lg:grid-cols-[1.25fr_1fr]">
      <div className="flex items-start gap-3 border-b border-line px-4 py-4 sm:px-5 lg:border-r lg:border-b-0" aria-live="polite"><Icon size={19} className="mt-0.5 shrink-0 text-[#815007]" /><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{desc}</p></div></div>
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 sm:px-5 lg:justify-end">{features.map(([, label], i) => <button type="button" key={label} aria-label={label} aria-pressed={i === callout} onClick={() => { setCallout(i); setSplit(pins[i][0] - 9) }} className={`grid min-h-11 min-w-11 place-items-center rounded border font-mono text-sm font-bold ${i === callout ? 'border-[#d7a24d] bg-[#fff0cc] text-ink' : 'border-line bg-white text-muted hover:border-ink'}`}>0{i + 1}</button>)}<span className={`${tag} ml-1 text-muted`}>Visual callouts</span></div>
    </div>
  </div>
}

export function HeatGrid({ className = '' }: { className?: string }) {
  return <div className={`grid grid-cols-8 gap-[3px] rounded-sm bg-[#1c1532] p-2 ${className}`} aria-hidden="true">
    {Array.from({ length: 40 }, (_, i) => {
      const x = i % 8, y = Math.floor(i / 8), heat = Math.hypot(x - 5, y - 2)
      return <div key={i} className="min-h-3 rounded-[1px] border border-white/15" style={{ backgroundColor: heat < .1 ? '#fff192' : heat < 1.1 ? '#e96823' : heat < 1.6 ? '#b33155' : ['#372354', '#432760', '#502c70'][i % 3] }} />
    })}
  </div>
}

export function Pipeline({ step, onSelect, onReport }: { step: number; onSelect: (step: number) => void; onReport: () => void }) {
  const still = useReducedMotion()
  const labels = ['Flight', 'Upload', 'ΔT analysis', 'Report']
  return <div className={`${frame} mt-3`}>
    <div className="relative bg-[#102b43] px-3 pt-2.5 text-[#dce7f0]">
      <svg className="absolute left-[12.5%] top-[29px] h-2 w-3/4" viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4H300" stroke="#648099" strokeWidth="2" /><motion.path d="M0 4H300" stroke="#ffc265" strokeWidth="2" strokeDasharray={step === 1 ? '4 9' : '0'} animate={still ? { pathLength: step / 3 } : { pathLength: Math.max(.03, step / 3), strokeDashoffset: step === 1 ? [0, -26] : 0 }} transition={{ pathLength: { duration: .35 }, strokeDashoffset: { duration: 1.15, repeat: step === 1 ? Infinity : 0, ease: 'linear' } }} /></svg>
      <div className="relative grid grid-cols-4 gap-1">{labels.map((label, i) => <button key={label} type="button" onClick={() => onSelect(i)} aria-pressed={step === i} className="flex min-h-11 flex-col items-center justify-start gap-1.5 rounded-sm pb-3 text-center font-mono text-xs font-semibold"><span className={`grid size-10 place-items-center rounded-full border ${step === i ? 'border-[#ffca70] bg-amber text-ink' : 'border-[#6a879d] bg-[#173b57] text-white'}`}>0{i + 1}</span>{label}</button>)}</div>
    </div>
    <div className="min-h-[89px] p-3">
      {step === 0 && <svg viewBox="0 0 380 58" className="h-[64px] w-full" aria-label="Animated drone following the survey path" role="img"><path d="M14 42 Q102 2 185 32 T365 14" stroke="#618396" strokeWidth="2" strokeDasharray="5 5" fill="none" /><motion.circle cy={0} cx={0} r={5} fill="#f59e0b" style={{ offsetPath: 'path("M14 42 Q102 2 185 32 T365 14")' }} animate={{ offsetDistance: still ? '45%' : ['0%', '100%'] }} transition={{ duration: 3.3, repeat: still ? 0 : Infinity, ease: 'linear' }} /><path d="M145 13h50m-50 10h50m-40-13 12 9m18-9-12 9m-18 6 12-8m18 8-12-8" stroke="#193a51" strokeWidth="2" /><rect x="165" y="13" width="10" height="9" fill="#193a51" /></svg>}
      {step === 1 && <div className="flex min-h-[62px] items-center gap-3 text-sm font-semibold"><Radio size={17} /><span>Capture bundle</span><div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[#dbe6ee]"><motion.div className="h-full w-1/4 rounded-full bg-amber" animate={{ x: still ? '110%' : ['-100%', '400%'] }} transition={{ duration: 1.35, repeat: still ? 0 : Infinity, ease: 'linear' }} /></div><span>Cloud ingest</span></div>}
      {step === 2 && <div className="grid grid-cols-[1fr_auto] items-center gap-3"><HeatGrid className="[&>div]:min-h-[6px]" /><span className="font-mono text-sm font-bold text-[#815007]">ΔT +44.4°C</span></div>}
      {step === 3 && <button type="button" onClick={onReport} className="flex min-h-[62px] w-full items-center gap-2 rounded border border-line bg-[#f8fafc] px-3 text-left text-sm font-bold hover:border-[#a6711f]"><FileText size={18} /><span className="flex-1">Preview sample thermal report</span><HeatGrid className="hidden min-w-16 sm:grid [&>div]:min-h-[4px]" /><ChevronRight size={17} /></button>}
    </div>
  </div>
}

export function Count({ end, prefix = '', suffix = '', initialText }: { end: number; prefix?: string; suffix?: string; initialText?: string }) {
  const root = useRef<HTMLSpanElement>(null)
  const inView = useInView(root, { once: true, amount: .4 })
  const reduced = useReducedMotion()
  const [display, setDisplay] = useState<number | null>(null)
  useEffect(() => {
    if (!inView || reduced) return
    const animation = animate(0, end, { duration: 1.05, ease: 'easeOut', onUpdate: n => setDisplay(Math.round(n)) })
    return () => animation.stop()
  }, [inView, end, reduced])
  const text = initialText ?? `${prefix}${end}${suffix}`
  return <span ref={root}><span className="sr-only">{text}</span><span aria-hidden="true">{display === null ? text : `${prefix}${display}${suffix}`}</span></span>
}

function StringSchematic({ mode }: { mode: number }) {
  const pattern = useId()
  const still = useReducedMotion()
  const selected = [1, 2, 4, 3, 4, 5][mode]
  return <svg viewBox="0 0 560 228" className="w-full" role="img" aria-label="Power flow from six solar strings to inverter and grid">
    <defs><pattern id={pattern} width="13" height="11" patternUnits="userSpaceOnUse"><rect x=".6" y=".6" width="11.8" height="9.8" fill="#285173" stroke="#6f94ab" strokeWidth=".75" /><path d="M6.5 1v9m-5-4.5h10" stroke="#6f94ab" strokeWidth=".4" /></pattern></defs>
    <path d="M38 105H348v73h168M38 178h310" fill="none" stroke="#7090a6" strokeWidth="2" />
    {Array.from({ length: 6 }, (_, i) => {
      const x = 27 + (i % 3) * 104, y = i < 3 ? 40 : 120
      return <g key={i}><path d={`M${x + 40} ${y + 41}v18`} stroke={i === selected ? '#ffc461' : '#7090a6'} strokeWidth="2" /><rect x={x} y={y} width="81" height="42" rx="2" fill={`url(#${pattern})`} stroke={i === selected ? '#ffc461' : '#7090a6'} strokeWidth={i === selected ? 2.5 : 1.5} /><text x={x + 7} y={y - 7} fill="#d7e6ef" fontSize="12" fontFamily="monospace">STR 0{i + 1}</text>{i === selected && <circle cx={x + 56} cy={y + 19} r={7} fill={mode === 2 ? '#ff705c' : '#ffc461'} />}</g>
    })}
    <motion.path d="M38 178h310m0-73v73h168" fill="none" stroke="#ffc461" strokeWidth="2.7" strokeDasharray="7 9" animate={{ strokeDashoffset: still ? 0 : [0, -32] }} transition={{ duration: 1.3, ease: 'linear', repeat: still ? 0 : Infinity }} />
    <rect x="366" y="152" width="80" height="50" rx="4" fill="#193c56" stroke="#9db4c4" /><text x="406" y="182" fill="white" textAnchor="middle" fontSize="12" fontFamily="monospace">INVERTER</text><circle cx="514" cy="178" r="24" fill="#193c56" stroke="#ffc461" /><path d="m517 163-11 17h9l-3 12 11-17h-9z" fill="#ffc461" />
  </svg>
}

function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number, total: number, set: (i: number) => void) {
  const next = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? (index + 1) % total : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? (index - 1 + total) % total : event.key === 'Home' ? 0 : event.key === 'End' ? total - 1 : null
  if (next === null) return
  event.preventDefault()
  set(next)
  event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus()
}

export function Simulator({ heading }: { heading: ReactNode }) {
  const [mode, setMode] = useState(0)
  const [spec, setSpec] = useState(0)
  const [output, setOutput] = useState(182)
  const still = useReducedMotion()
  const current = specs[spec]
  const FeatureIcon = impact[mode][0]
  const bases = [182, 191, 174, 186, 188, 198]
  useEffect(() => {
    const base = bases[mode]
    setOutput(base)
    if (still) return
    const timer = window.setInterval(() => setOutput(base + Math.round(Math.sin(Date.now() / 1800) * 3)), 1050)
    return () => clearInterval(timer)
  }, [mode, still])
  return <div className="mt-8">
    <h3 className="mb-4 text-xl font-extrabold tracking-tight sm:text-2xl">Plant Inspection Simulator &amp; Capabilities Matrix</h3>
    <div className="grid items-stretch gap-4 lg:grid-cols-[.98fr_1.02fr]">
      <div className={frame}>
        <div className="bg-[#102b43] text-white">
          <div className={`${tag} flex flex-wrap justify-between gap-2 border-b border-[#49687d] px-4 py-3`}><span><Activity size={14} className="mr-2 inline" /> Live power flow</span><span className="text-[#ffd080]">Simulated / {output} kW</span></div>
          <StringSchematic mode={mode} />
        </div>
        <div className="grid grid-cols-2 gap-px border-b border-line bg-line" role="group" aria-label="Simulator scenario">{impact.map(([Icon, name], i) => <button key={name} type="button" aria-pressed={mode === i} onClick={() => setMode(i)} className={`flex min-h-11 items-center gap-2 px-3 py-2 text-left text-sm font-semibold ${mode === i ? 'bg-[#fff0cd] text-ink' : 'bg-[#f8fafc] text-muted hover:bg-white'}`}><Icon size={16} className="shrink-0" />{name}</button>)}</div>
        <div className="flex gap-3 p-4" aria-live="polite"><FeatureIcon size={19} className="shrink-0 text-[#815007]" /><div><h4 className="font-bold">{impact[mode][1]}</h4><p className="mt-1 text-sm leading-relaxed text-muted">{impact[mode][2]}</p></div></div>
      </div>
      <div className={frame} id="capabilities">
        <div className="border-b border-line px-4 pt-4 pb-3">{heading}</div>
        <div className="grid grid-cols-2 gap-px border-b border-line bg-line" role="tablist" aria-label="Technical capabilities">{specs.map(({ icon: Icon, name }, i) => <button key={name} id={`spec-tab-${i}`} role="tab" aria-controls={`spec-panel-${i}`} aria-selected={spec === i} tabIndex={spec === i ? 0 : -1} onKeyDown={event => onTabKey(event, i, specs.length, setSpec)} onClick={() => setSpec(i)} className={`flex min-h-11 items-center gap-2 px-3 py-2 text-left text-sm font-semibold ${spec === i ? 'bg-ink text-white' : 'bg-[#f1f5f9] text-muted hover:bg-white'}`}><Icon size={16} className="shrink-0" />{name}</button>)}</div>
        {specs.map(({ name, rows, points }, i) => <div key={name} id={`spec-panel-${i}`} role="tabpanel" aria-labelledby={`spec-tab-${i}`} tabIndex={spec === i ? 0 : -1} hidden={spec !== i} className="p-4">
          {rows ? <dl className="grid gap-2.5 text-sm">{rows.map(([term, detail]) => <div key={term}><dt className="font-bold">{term}:</dt><dd className="text-muted">{detail}</dd></div>)}</dl> : <ul className="grid gap-2 text-sm leading-relaxed text-muted">{points?.map(p => <li key={p} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-[#815007]" />{p}</li>)}</ul>}
          {i === 0 && <div className="mt-3 flex flex-wrap gap-2">{['R-JPEG / IR', 'TIFF / IR', 'JPEG / RGB', 'PNG / RGB'].map(f => <span key={f} className={`${tag} rounded border border-line bg-[#f1f5f9] px-2 py-1 text-muted`}>{f}</span>)}</div>}
        </div>)}
        <div className="mx-4 mb-4 rounded border border-line bg-[#f8fafc] px-3 py-2.5">
          <div className="mb-2 flex items-center justify-between gap-2 text-sm font-bold"><span>ΔT / {current.name}</span><span className="font-mono text-[#815007]">+44.4°C</span></div>
          {[['Reference', 34.2, 'bg-[#536492]'], ['Hotspot', 78.6, 'bg-[#de8a19]']].map(([name, val, fill]) => <div key={name} className="mt-1.5 grid grid-cols-[76px_1fr_58px] items-center gap-2 font-mono text-xs text-muted"><span>{name}</span><div className="h-2 rounded-full bg-[#e1e8ed]"><div className={`h-full rounded-full ${fill}`} style={{ width: `${val}%` }} /></div><span className="text-right">{val}°C</span></div>)}
        </div>
      </div>
    </div>
  </div>
}

function CrossSection({ fault }: { fault: number }) {
  const id = useId()
  return <svg viewBox="0 0 590 302" className="w-full" role="img" aria-label={`Photovoltaic cross-section highlighting ${risks[fault][1]}`}>
    <defs><linearGradient id={`${id}-glass`} x2="1" y2="1"><stop stopColor="#5b88aa" /><stop offset="1" stopColor="#122e4a" /></linearGradient><radialGradient id={`${id}-hot`}><stop stopColor="#fff4a1" /><stop offset=".28" stopColor="#ff9626" /><stop offset=".62" stopColor="#dc2626" stopOpacity=".9" /><stop offset="1" stopColor="#dc2626" stopOpacity="0" /></radialGradient></defs>
    <path d="M73 85h365l83 91H155Z" fill={`url(#${id}-glass)`} stroke="#b7ccda" strokeWidth="2" /><path d="M155 176h366v23H155L73 108V85Z" fill="#7891a5" stroke="#bacbd7" /><path d="M155 181h366m-366 7h366m-366 7h366" stroke="#d6e5ef" strokeWidth="3" /><path d="M163 188h350" stroke="#eead43" strokeWidth="1.5" />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${81 + i * 38} 88l76 84m-5-56h348`} stroke="#85a8bf" strokeWidth=".8" opacity=".8" />)}
    <path d="M102 116h361m-335 28h359" stroke="#a6c1d3" strokeWidth="1.3" />
    {fault === 0 && <g><ellipse cx="319" cy="128" rx="78" ry="43" fill={`url(#${id}-hot)`} /><path d="M294 71v35m25-44v30m25-24v35" stroke="#ff8957" strokeWidth="2" strokeDasharray="4 5" /><path d="M310 127h18m-9-9v18" stroke="#fff" strokeWidth="1.4" /></g>}
    {fault === 1 && <g><path d="M83 90h200l77 83H156Z" fill="#ab8b54" opacity=".67" /><path d="M84 90l72 83h203" stroke="#ffcc74" strokeWidth="2" strokeDasharray="4 4" />{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={105 + (i * 31 % 182) + i * 1.8} cy={96 + i * 3.1} r={1 + (i % 3)} fill="#f9d195" opacity=".65" />)}</g>}
    {fault === 2 && <g stroke="#ffc160" fill="none" strokeWidth="2"><path d="m269 92 15 17-10 13 24 13-9 16 18 25m-23-67 24-4 15 15 24 4m-49 11 27 11 20-5 20 11m-76-1-19 8-17-3-18 12m63-33-3-22 20-14" /></g>}
    {fault === 3 && <g fill="none" strokeWidth="2" strokeDasharray="5 4"><path d="M191 103h103l38 43H229Z" stroke="#f9cb74" /><path d="M249 92h105l36 40H287Z" stroke="#e3eef5" /><path d="M207 72l25 28m110-28-10 20" stroke="#bcceda" /></g>}
    <path d="M185 199v41h-61m234-41v66h-29m117-86v48h59" stroke="#bacbd7" strokeWidth="1" fill="none" strokeDasharray="3 4" />
    <g fontSize="13" fontFamily="monospace" fill="#e8eff6"><text x="30" y="245">01 / BACKSHEET</text><text x="200" y="271">02 / CELL STRING</text><text x="411" y="248">03 / FRONT GLASS</text></g>
  </svg>
}

export function FaultVisualizer() {
  const [fault, setFault] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const active = hovered ?? fault
  return <div className="mt-8 grid gap-4 lg:grid-cols-[1.12fr_.88fr]">
    <div className="overflow-hidden rounded-md border border-[#284a65] bg-[#102b43] text-white">
      <div className={`${tag} flex flex-wrap justify-between gap-2 border-b border-[#49687d] px-4 py-3`}><span><Crosshair size={14} className="mr-2 inline" /> PV Module / Section A–A</span><span className="text-[#ffca77]">Fault 0{active + 1} / 04</span></div>
      <CrossSection fault={active} />
      <div className="min-h-[86px] border-t border-[#49687d] px-4 py-3 text-sm" aria-live="polite"><div className="font-semibold text-[#ffca77]">{risks[active][1]}</div><p className="mt-1 leading-relaxed text-[#dce7f0]">{risks[active][3]}</p>{risks[active][4] && <p className="mt-1 leading-relaxed text-[#dce7f0]"><strong>Fix:</strong> {risks[active][4]}</p>}</div>
    </div>
    <div className="grid content-start gap-2" role="group" aria-label="Fault mode">{risks.map(([Icon, title, level], i) => <div key={title} className={`${frame} ${i === active ? 'border-[#d69b42]' : ''}`} onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(i) }} onPointerLeave={() => setHovered(null)}>
      <button type="button" aria-pressed={fault === i} onClick={() => { setFault(i); setHovered(null) }} className={`flex min-h-16 w-full items-center gap-2 px-3 py-2 text-left text-sm font-bold ${i === active ? 'bg-[#fff7e6]' : ''}`}><Icon size={17} className="shrink-0" /><span className="flex-1">{title}</span><span aria-hidden="true" className={`${tag} shrink-0 rounded-sm border px-2 py-1 ${i === 2 ? 'border-[#f1b6b6] bg-[#fdefef] text-[#b91c1c]' : i < 2 ? 'border-[#ebcf96] bg-[#fff3da] text-[#815007]' : 'border-line bg-[#edf2f5] text-muted'}`}>{level}</span></button>
    </div>)}</div>
  </div>
}

export function Panorama({ children }: { children: ReactNode }) {
  return <div className="relative isolate mt-8 overflow-hidden rounded-md border border-ink bg-ink p-6 text-white sm:p-9">
    <Aerial />
    <div className="absolute inset-0 bg-[linear-gradient(90deg,#0d2439f2,#0d2439cf_70%,#0d2439c9)]" />
    <div className="relative">{children}</div>
  </div>
}

export function ThermalSheet() {
  const [thermal, setThermal] = useState(true)
  return <div className="overflow-hidden rounded border border-line bg-[#f8fafc] text-ink">
    <div className={`${tag} flex flex-wrap items-center justify-between gap-2 border-b border-line px-2.5`}><span>Site map / Image pair</span><div role="group" aria-label="Report image pair" className="flex gap-2">{[true, false].map(mode => <button key={String(mode)} type="button" onClick={() => setThermal(mode)} aria-pressed={thermal === mode} className={`min-h-11 px-2 text-sm ${thermal === mode ? 'border-b-2 border-[#a56307] font-bold' : 'text-muted'}`}>{mode ? 'Thermal' : 'Visible'}</button>)}</div></div>
    <div className="relative h-44 sm:h-52" role="img" aria-label={thermal ? 'Simulated thermal image with a marked hotspot' : 'Visible aerial image with the same location marked'}><Aerial thermal={thermal} /><div className="absolute top-[38%] left-[65%] size-9 -translate-x-1/2 -translate-y-1/2 border border-dashed border-white" />{thermal && <div className="absolute top-[56%] left-[44%] rounded-sm bg-[#28183d] px-2 py-1 font-mono text-xs text-[#ffdb92]">78.6°C / ΔT +44.4°C</div>}</div>
    <div className="p-2.5"><div className={`h-2 rounded-sm ${heatScale}`} /><div className="mt-1 flex justify-between font-mono text-xs text-muted"><span>34.2°C / REF</span><span>78.6°C / MAX</span></div></div>
  </div>
}

export function LeadForm({ enquiry, onEnquiry }: { enquiry: string; onEnquiry: (value: string) => void }) {
  const [prepared, setDraft] = useState({ link: '', enquiry: '' })
  const draft = prepared.enquiry === enquiry ? prepared.link : ''
  const confirmation = useRef<HTMLDivElement>(null)
  useEffect(() => { if (draft) confirmation.current?.focus({ preventScroll: true }) }, [draft])
  const fields = [
    ['name', 'Your name', 'text', 'name'], ['company', 'Company or plant', 'text', 'organization'],
    ['contact', 'Phone or email', 'text', 'off'], ['capacity', 'Plant size in MW', 'number', 'off'],
  ] as const
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const details = [...fields.map(([key, label]) => `${label}: ${data.get(key)}`), `What do you need? ${data.get('enquiry')}`, `Location, drone model or anything else: ${data.get('details') || '—'}`].join('\n')
    setDraft({ enquiry, link: `mailto:mail@iotninja.com?subject=${encodeURIComponent(`${productName} inspection enquiry`)}&body=${encodeURIComponent(details)}` })
  }
  const input = 'mt-1 block min-h-11 w-full rounded border border-[#a9bac7] bg-[#f8fafc] px-3 py-2 text-sm font-normal max-md:min-w-0 max-md:text-base'
  return <div className="grid items-start gap-5 lg:grid-cols-[.85fr_1.15fr]">
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {[[Phone, 'Phone', '+91 844 844 3001', 'tel:+918448443001'], [Mail, 'Email', 'mail@iotninja.com', 'mailto:mail@iotninja.com']].map(([I, label, value, link]) => {
          const Icon = I as typeof Mail
          return <a key={String(label)} href={String(link)} className={`${frame} flex min-h-11 items-center gap-3 p-4 hover:border-[#b7822c]`}><Icon size={19} className="shrink-0 text-[#815007]" /><span><span className="block text-sm font-bold">{String(label)}</span><span className="break-all text-sm text-muted">{String(value)}</span></span><ArrowRight size={15} className="ml-auto shrink-0" /></a>
        })}
      </div>
      <div className={`${frame} p-4`}><h3 className="text-lg font-bold">{productName} contacts</h3><dl className="mt-3 grid gap-2 text-sm text-muted"><div><dt className="font-bold text-ink">In India</dt><dd>NexGen, New Delhi, Indian partner for {productName}</dd></div><div><dt className="font-bold text-ink">In Japan</dt><dd>Yanai Electric &amp; Machinery Co., Ltd., 2-7-1 Benten, Oita 870-0017</dd></div></dl></div>
    </div>
    <form className={`${frame} p-5 sm:p-6`} onSubmit={send} onChange={() => { if (prepared.link) setDraft({ link: '', enquiry: '' }) }}>
      <h3 className="text-xl font-extrabold tracking-tight">Inspection enquiry</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{fields.map(([name, label, type, auto]) => <label key={name} className="block text-sm font-semibold">{label}<input name={name} type={type} autoComplete={auto} required className={input} min={type === 'number' ? '0.001' : undefined} step={type === 'number' ? 'any' : undefined} maxLength={type !== 'number' ? 140 : undefined} /></label>)}
        <label className="block text-sm font-semibold">What do you need?<select name="enquiry" required value={enquiry} onChange={event => onEnquiry(event.target.value)} className={input}><option value="" disabled>Choose an option</option>{['6-monthly inspection plan', 'Trial site comparison', 'Single site inspection'].map(option => <option key={option}>{option}</option>)}</select></label>
        <label className="block text-sm font-semibold sm:col-span-2">Location, drone model or anything else<textarea name="details" className={input} rows={3} maxLength={600} /></label>
      </div>
      <p className="mt-3 text-sm text-muted">Prepare an email to the inspection team. Nothing is sent until you send it from your email app.</p>
      <button className={`${amberButton} mt-4 max-md:w-full`} type="submit">Prepare enquiry <ArrowRight size={16} /></button>
      {draft && <div ref={confirmation} tabIndex={-1} role="status" className="mt-4 rounded border border-[#e6ca90] bg-[#fff5e1] p-3 text-sm"><div className="flex items-center gap-2 font-bold"><Check size={17} /> Your request draft is ready.</div><a className="inline-flex min-h-11 items-center gap-1 font-bold underline underline-offset-2" href={draft}>Open email draft <ArrowRight size={15} /></a></div>}
    </form>
  </div>
}

export function Architecture({ items }: { items: readonly { icon: typeof Zap; title: string; detail: string }[] }) {
  const [active, setActive] = useState(0)
  const id = useId()
  return <div className={frame}>
    <div className={`${tag} flex items-center justify-between gap-2 border-b border-line px-4 py-3 text-muted`}><span>Signal Processing Pipeline</span><Activity size={15} /></div>
    <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4 max-md:grid-cols-2" role="tablist" aria-label="Signal processing stages">{items.map(({ icon: Icon, title }, i) => <button type="button" key={title} role="tab" id={`${id}-tab-${i}`} aria-selected={i === active} aria-controls={`${id}-stage-${i}`} tabIndex={i === active ? 0 : -1} onKeyDown={event => onTabKey(event, i, items.length, setActive)} onClick={() => setActive(i)} className={`relative flex min-h-24 flex-col gap-2 p-3 text-left text-sm font-bold focus-visible:-outline-offset-4 max-md:min-w-0 max-md:[overflow-wrap:anywhere] ${i === active ? 'border-b-2 border-amber bg-ink text-white' : 'border-b-2 border-transparent bg-[#f1f5f9] text-ink hover:bg-white'}`}><Icon size={19} /><span>{title}</span><span className="absolute top-3 right-3 font-mono text-xs">0{i + 1}</span></button>)}</div>
    {items.map(({ title, detail }, i) => <div key={title} role="tabpanel" id={`${id}-stage-${i}`} aria-labelledby={`${id}-tab-${i}`} tabIndex={i === active ? 0 : -1} hidden={i !== active}>
      {i === active && <><PipelineVisualizer stage={i} /><div className="flex min-h-[64px] items-center gap-3 p-4 text-sm text-muted"><ArrowDown size={16} className="shrink-0 text-[#815007]" />{detail}</div></>}
    </div>)}
  </div>
}
