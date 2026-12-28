import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, ChevronRight, Crosshair, Database, FileText, Grid2X2, Menu, Rotate3D, Sun, Thermometer, X, Zap } from 'lucide-react'
import SolarScene from './SolarScene'
import InspectionWorkflow from './InspectionWorkflow'
import { defaultReportSite, PdfDownloadButton } from './SamplePdf'
import { productName, proof } from './content'
import { Architecture, Comparison, Count, FaultVisualizer, LeadForm, Panorama, Simulator, ThermalSheet } from './InspectionVisuals'
import InbeSections from './InbeSections'

gsap.registerPlugin(ScrollTrigger)

const wrap = 'mx-auto w-full max-w-[1376px] px-5 sm:px-8 lg:px-[52px] max-sm:px-4 sm:max-md:px-6'
const mono = 'font-mono text-[12px] font-medium uppercase tracking-[0.11em]'
const primary = 'inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[5px] border border-[#dc920d] bg-amber px-[17px] text-sm font-bold text-ink shadow-[inset_0_1px_0_#ffd37b,0_2px_0_#c88209] transition-colors hover:bg-[#ffb737]'
const secondary = 'inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[5px] border border-line bg-white px-[17px] text-sm font-bold text-ink transition-colors hover:border-[#a8b8c6] hover:bg-[#f1f5f9]'
const nav = [['Platform', '#platform'], ['How It Works', '#workflow'], ['Benefits', '#impact'], ['Technology', '#technology'], ['India Projects', '#india-projects'], ['FAQ', '#faq']]
const brandTitle = `YANAI | ${productName}`
const partner = 'Indian Partner: NexGen, New Delhi'

function Brand({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  const [missing, setMissing] = useState(false)
  return <a href="#top" onClick={onClick} aria-label={`YANAI and ${productName} home`} className={`flex min-h-11 min-w-0 max-w-full flex-col justify-center ${light ? 'w-60 items-start py-1.5 text-white' : 'w-48 items-start text-ink md:w-60'}`}>
    {missing ? <span className="text-sm leading-tight font-bold">{brandTitle}</span> : <picture className="block w-full">
      <source media="(min-width: 1024px) and (hover: hover)" srcSet={`${import.meta.env.BASE_URL}yanai-inbe-desktop.webp`} />
      <img
        src={`${import.meta.env.BASE_URL}yanai-inbe-lockup.webp`}
        alt=""
        width={1080}
        height={169}
        onError={() => setMissing(true)}
        className={`block h-auto w-full ${light ? 'rounded bg-white p-1' : ''}`}
      />
    </picture>}
    {!light && <span className="mt-0.5 hidden text-sm leading-tight text-muted xl:block">{partner}</span>}
  </a>
}

function Header() {
  const [menu, setMenu] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const still = useReducedMotion()

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1280px)')
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setMenu(false)
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  function follow(href: string) {
    if (!menu) return
    setMenu(false)
    const target = document.getElementById(href.slice(1))
    if (target) {
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }

  return <header className="sticky top-0 z-50" onKeyDown={event => {
    if (event.key !== 'Escape' || !menu) return
    event.preventDefault()
    setMenu(false)
    toggle.current?.focus()
  }}>
    <div className="flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:h-20 md:px-8 max-[399px]:gap-1 max-[399px]:px-2">
      <Brand onClick={() => setMenu(false)} />
      <nav className="hidden items-center gap-6 xl:flex" aria-label="Main navigation">
        {nav.map(([text, href]) => <a className="flex min-h-11 items-center text-sm font-semibold whitespace-nowrap text-muted hover:text-ink" key={href} href={href}>{text}</a>)}
      </nav>
      <div className="flex shrink-0 items-center gap-2 max-[399px]:gap-1">
        <a className={`${primary} shrink-0 !min-h-11 !px-3.5 py-2 !text-xs whitespace-nowrap md:!px-5 md:py-2.5 md:!text-sm max-[399px]:!px-2`} href="#plan" onClick={() => follow('#plan')}>Request Inspection</a>
        <button ref={toggle} className="grid size-11 shrink-0 place-items-center rounded-lg border border-slate-300 p-2 text-ink hover:bg-slate-100 xl:hidden" type="button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls={menu ? 'mobile-navigation' : undefined} onClick={() => setMenu(previous => !previous)}>{menu ? <X size={21} /> : <Menu size={21} />}</button>
      </div>
    </div>
    {menu && <motion.nav id="mobile-navigation" aria-label="Mobile navigation" initial={still ? false : { y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .18, ease: 'easeOut' }} className="absolute inset-x-0 top-full flex max-h-[calc(100dvh-4rem)] flex-col gap-4 overflow-y-auto overscroll-contain border-b border-slate-200 bg-white px-6 py-5 shadow-xl md:max-h-[calc(100dvh-5rem)] xl:hidden">
      <div className="shrink-0 border-b border-slate-200 pb-4"><p className="text-sm font-extrabold whitespace-nowrap text-ink">{brandTitle}</p><p className="mt-1 text-sm font-medium whitespace-nowrap text-muted">{partner}</p></div>
      <div className="flex shrink-0 flex-col">
        {nav.map(([text, href]) => <a href={href} key={href} onClick={() => follow(href)} className="flex min-h-11 items-center justify-between gap-2 border-b border-slate-200 px-1 text-sm font-semibold whitespace-nowrap text-ink hover:bg-slate-100">{text}<ChevronRight size={16} aria-hidden="true" /></a>)}
      </div>
      <a className={`${primary} w-full shrink-0 whitespace-nowrap`} href="#plan" onClick={() => follow('#plan')}>Request an Inspection <ArrowUpRight size={16} aria-hidden="true" /></a>
    </motion.nav>}
  </header>
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className={`${mono} inline-flex items-center gap-2.5 text-[#815007]`}><span className="h-[2px] w-5 bg-amber" />{children}</div>
}

function Heading({ label, title, children, center = false }: { label?: string; title: string; children?: ReactNode; center?: boolean }) {
  return <div className={`max-w-[790px] ${center ? 'mx-auto text-center' : ''}`}>
    {label && <Eyebrow>{label}</Eyebrow>}
    <h2 className="mt-3 text-[clamp(2rem,4.1vw,3.45rem)] leading-[1.08] font-extrabold tracking-[-.062em] text-ink">{title}</h2>
    {children && <p className={`mt-4 max-w-[685px] text-base leading-[1.75] text-muted ${center ? 'mx-auto' : ''}`}>{children}</p>}
  </div>
}

function AnimateUp({ children, className, index = 0, immediate = false }: { children: ReactNode; className?: string; index?: number; immediate?: boolean }) {
  const target = { y: 0, opacity: 1 }
  return <motion.div className={className} initial={{ y: 12, opacity: .86 }} animate={immediate ? target : undefined} whileInView={immediate ? undefined : target} viewport={{ once: true, amount: .2 }} transition={{ duration: .48, delay: index * .065 }}>{children}</motion.div>
}

function ViewButtons({ thermal, onChange }: { thermal: boolean; onChange: (value: boolean) => void }) {
  return <div className="grid min-w-0 grid-cols-2 rounded-[5px] border border-[#416079] bg-[#17364f] p-[3px] sm:inline-grid max-md:w-full" role="group" aria-label="Imaging mode">
    {[false, true].map(mode => {
      const active = thermal === mode
      const Icon = mode ? Thermometer : Sun
      return <button key={String(mode)} type="button" aria-pressed={active} onClick={() => onChange(mode)} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-[3px] border px-2 text-center text-sm leading-tight font-bold focus-visible:outline-white sm:px-3 max-md:px-2.5 max-md:py-1.5 max-md:text-xs ${active ? 'border-[#de9213] bg-amber text-ink shadow-[inset_0_1px_0_#ffdb8c,0_2px_0_#0a1d2d]' : 'border-transparent text-[#e6edf3] hover:bg-[#25475f]'}`}><Icon size={16} className="shrink-0" />{mode ? 'Thermal IR View' : 'RGB Daylight View'}</button>
    })}
  </div>
}

function Viewport({ thermal, onChange, progress, still }: { thermal: boolean; onChange: (value: boolean) => void; progress: { current: number }; still: boolean }) {
  const surface = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLButtonElement>(null)
  const [diagnostic, setDiagnostic] = useState(false)
  const diagnosticClose = useRef<HTMLButtonElement>(null)
  const targetButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (diagnostic) diagnosticClose.current?.focus({ preventScroll: true }) }, [diagnostic])
  function closeDiagnostic() {
    setDiagnostic(false)
    targetButton.current?.focus({ preventScroll: true })
  }
  return <div id="inspection-demo" className={`relative scroll-mt-24 overflow-hidden rounded-lg border text-white shadow-[0_16px_28px_-17px_#263e5377] ${thermal ? 'border-[#76588c] bg-[#281a3b]' : 'border-[#4e6a80] bg-ink'}`}>
    <div className="flex min-h-[42px] flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-[#48657b] px-3 py-1.5 sm:px-[15px] max-md:touch-pan-y max-md:px-2.5">
      <div className={`${mono} flex items-center gap-2 text-[#edf4f9]`}><Crosshair size={14} className="text-[#ffc365]" />Interactive Inspection View</div>
      <div className={`${mono} flex items-center gap-1.5 text-[#d2eddd]`}><span className="size-[6px] rounded-full bg-[#82d59f]" />Live Simulation</div>
    </div>
    <div className={`relative isolate h-[323px] sm:h-[405px] xl:h-[425px] max-sm:h-[340px] sm:max-md:h-[420px] ${thermal ? 'bg-[#120B24]' : 'bg-[#6B7548]'}`}>
      <div ref={surface} className="absolute inset-0 cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white" tabIndex={0} role="region" aria-label="Interactive solar farm. Drag or use the arrow keys to orbit. Press Home to reset rotation."><SolarScene thermal={thermal} progress={progress} still={still} surface={surface} pin={pin} onHotspot={() => setDiagnostic(true)} /></div>
      <div className={`pointer-events-none absolute inset-0 ${thermal ? 'bg-[linear-gradient(180deg,#1a10331a,transparent_30%,transparent_75%,#120b2426)]' : 'bg-[linear-gradient(180deg,#f1d5a61a,transparent_30%,transparent_75%,#403c2726)]'}`} />
      {[['top-3 left-3', 'border-t border-l'], ['top-3 right-3', 'border-t border-r'], ['bottom-3 left-3', 'border-b border-l'], ['bottom-3 right-3', 'border-b border-r']].map(([location, border]) => <span key={location} className={`pointer-events-none absolute size-4 border-white/90 ${location} ${border}`} />)}
      <div className="pointer-events-none absolute top-[22px] left-[21px] flex flex-col items-start gap-1 font-mono text-[12px] font-semibold tracking-wide text-white max-md:top-3 max-md:left-3">
        <span className="rounded-sm bg-ink px-2 py-1">{thermal ? 'IR · 8–14 μm' : 'RGB · VISIBLE'}</span>
        <span className="rounded-sm bg-ink px-2 py-1">SITE / PV-01</span>
      </div>
      <div className="pointer-events-none absolute top-[22px] right-[21px] flex max-w-[52%] flex-wrap items-center gap-1.5 rounded-sm bg-ink px-2 py-1 font-mono text-xs font-semibold text-white max-md:top-3 max-md:right-3 max-md:max-w-[49%] max-md:px-2.5 max-md:py-1.5"><Rotate3D size={15} className="shrink-0 text-[#ffca6a]" />360° Interactive View — Drag to Rotate</div>
      {thermal && <div className="pointer-events-none absolute bottom-[21px] left-[21px] w-[122px] rounded-sm bg-[#261735] px-2 py-1.5 font-mono text-xs text-white"><div className="mb-1 h-1.5 rounded-sm bg-[linear-gradient(90deg,#432b77,#a62567,#e34c29,#f8a32c,#ffeb96)]" /><div className="flex justify-between"><span>34.2°C</span><span>78.6°C</span></div></div>}
      {thermal && <button ref={pin} type="button" aria-label="Open diagnostic telemetry for the hotspot at 78.6 degrees Celsius" onClick={() => setDiagnostic(true)} className="invisible absolute z-[2] grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-white"><span className="absolute size-7 animate-ping rounded-full border border-[#ffd97b] motion-reduce:animate-none" /><Crosshair size={26} className="relative text-[#ffdf85] drop-shadow-[0_1px_2px_#321937]" /><span className="pointer-events-none absolute top-1/2 left-[38px] hidden -translate-y-1/2 rounded-sm border border-[#f6b94e] bg-[#291735] px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap text-[#ffdc8b] sm:block">ΔT +44.4°C</span></button>}
      <button ref={targetButton} type="button" aria-expanded={diagnostic} onClick={() => diagnostic ? closeDiagnostic() : setDiagnostic(true)} className="absolute right-[19px] bottom-[18px] inline-flex min-h-11 items-center gap-1.5 rounded border border-[#ffcc70] bg-ink px-2.5 font-mono text-xs font-semibold text-[#ffca6a] hover:bg-[#214966]"><Crosshair size={14} />{thermal ? 'ΔT +44.4°C' : 'ΔT TARGET 01'}</button>
      {diagnostic && <div className="absolute right-4 bottom-[68px] z-10 w-[min(255px,calc(100%-2rem))] rounded-md border border-[#d8a249] bg-white p-3 text-ink shadow-xl" role="region" aria-label="Hotspot diagnostics" onKeyDown={e => { if (e.key === 'Escape') closeDiagnostic() }}>
        <div className="flex items-center justify-between gap-2"><div><div className={`${mono} text-[#815007]`}>Target 01 / Simulated</div><div className="font-bold">Hotspot diagnostics</div></div><button ref={diagnosticClose} type="button" onClick={closeDiagnostic} aria-label="Close hotspot diagnostics" className="grid size-11 shrink-0 place-items-center rounded border border-line hover:bg-[#edf2f6]"><X size={17} /></button></div>
        <dl className="mt-2 divide-y divide-line border-t border-line text-sm">{[['Cell ID', 'R04–M05 / C16'], ['Bypass Diode', 'Suspected fault'], ['Estimated loss', '0.18 kW'], ['Temperature', '78.6°C']].map(([key, value]) => <div key={key} className="flex flex-wrap justify-between gap-x-2 py-1.5"><dt className="text-muted">{key}</dt><dd className="font-mono text-[12px] font-semibold">{value}</dd></div>)}</dl>
      </div>}
    </div>
    <div className="flex min-h-[56px] flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-t border-[#49687d] px-3 py-1.5 sm:px-[15px] max-md:touch-pan-y max-md:px-2.5">
      <span className={`${mono} flex items-center gap-2 text-[#dae7f0]`}><span className="grid size-6 place-items-center rounded-sm border border-[#5a758a]"><Grid2X2 size={13} /></span>PV Array / Sector 04</span>
      <ViewButtons thermal={thermal} onChange={onChange} />
    </div>
  </div>
}

function Card({ item, index }: { item: (typeof proof)[number]; index: number }) {
  const [Icon, title, description] = item
  return <AnimateUp index={index} className="relative h-full rounded-md border border-line bg-white p-5 sm:p-6">
    <span className="absolute top-0 right-0 size-2.5 border-t border-r border-[#9eafbd]" />
    <div className="mb-4 grid size-10 place-items-center rounded-[4px] border border-[#e7d4ad] bg-[#fff5e1] text-[#8a5408]"><Icon size={20} strokeWidth={1.75} /></div>
    <h3 className="text-lg font-bold tracking-[-.025em] text-ink">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
  </AnimateUp>
}

const sampleFinding = 'Module R04–M05 · Cell C16'

export default function App() {
  const [thermal, setThermal] = useState(false)
  const [reportSite, setReportSite] = useState(defaultReportSite)
  const [reportSession, setReportSession] = useState(0)
  const [enquiry, setEnquiry] = useState('')
  const scope = useRef<HTMLElement>(null)
  const hero = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const cameraProgress = useRef(0)
  const still = !!useReducedMotion()

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (!still && hero.current) {
        gsap.fromTo(cameraProgress, { current: 0 }, { current: 1, ease: 'none', scrollTrigger: { trigger: hero.current, start: 'bottom 72%', end: 'bottom 10%', scrub: .6 } })
        gsap.utils.toArray<HTMLElement>('[data-technical]').forEach(section => {
          gsap.fromTo(section, { scale: .92 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 49%', scrub: .35 } })
        })
      }
    }, scope)
    return () => { ctx.revert(); cameraProgress.current = 0 }
  }, [still])

  useEffect(() => {
    const node = dialog.current
    if (!node) return
    function onClose() { document.body.style.overflow = '' }
    node.addEventListener('close', onClose)
    return () => { node.removeEventListener('close', onClose); onClose() }
  }, [])

  function openReport(site = defaultReportSite) {
    setReportSite(site)
    if (!dialog.current?.open) {
      setReportSession(session => session + 1)
      dialog.current?.showModal()
      document.body.style.overflow = 'hidden'
    }
  }

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    openReport(String(data.get('site') ?? '').trim() || defaultReportSite)
  }

  return <MotionConfig reducedMotion="user">
    <div id="top" className="overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-white focus:p-4">Skip to content</a>
      <Header />
      <main id="main" ref={scope}>
        <section ref={hero} className="border-b border-line bg-[#f8fafc] bg-[radial-gradient(#b9c8d2_0.65px,transparent_0.65px)] [background-size:19px_19px]">
          <div className={`${wrap} grid items-center gap-9 pt-10 pb-10 lg:grid-cols-[.81fr_1.19fr] lg:gap-[43px] lg:pt-[55px] lg:pb-[44px] max-md:grid-cols-1 max-md:gap-6 max-md:pt-12 max-md:pb-6`}>
            <div className="max-md:min-w-0">
              <div className={`${mono} inline-flex items-center gap-2 rounded-[4px] border border-[#e6cc97] bg-[#fff5e1] px-2.5 py-[7px] text-[#784b09]`}><span className="size-[6px] shrink-0 bg-amber" />{productName} • Patented Japanese Software</div>
              <h1 className="mt-[19px] text-[clamp(2.7rem,5.05vw,4.65rem)] leading-[.99] font-extrabold tracking-[-.069em] text-ink">Find the solar panels that are losing power, <span className="text-[#a56307]">from the air</span></h1>
              <p className="mt-[21px] max-w-[440px] text-base leading-[1.72] text-muted sm:text-[17px]">{productName} is patented Japanese inspection software from Yanai Electric. It turns drone thermal images into a map of suspected faults, down to the individual panel. We recommend that every plant in India is inspected every 6 months.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <AnimateUp immediate><a className={primary} href="#plan">Calculate your savings <ArrowRight size={17} /></a></AnimateUp>
                <AnimateUp immediate index={1}><a className={secondary} href="#plan">Request an inspection</a></AnimateUp>
              </div>
              <div className={`${mono} mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted`}><span className="size-1.5 bg-[#6d7f8d]" /> DRONE IMAGING <span className="text-[#8798a4]">/</span> ΔT ANALYSIS <span className="text-[#8798a4]">/</span> PV DIAGNOSTICS</div>
            </div>
            <Viewport thermal={thermal} onChange={setThermal} progress={cameraProgress} still={still} />
          </div>
          <div className={`${wrap} pb-8 lg:pb-[33px] max-md:pb-12`}>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-line bg-line shadow-[0_5px_15px_-13px_#1d3c55] sm:grid-cols-2 lg:grid-cols-4 max-md:grid-cols-2 max-md:gap-3">
              {[[Crosshair, '25+ years', 'Solar plant experience'], [FileText, 'Patented in Japan', 'Patent no. 6745084'], [Activity, 'About 3 days', 'Analysis for ~1 MW'], [Zap, '6 sites in India', '52.65 MW since FY2024']].map(([Icon, value, text], i) => {
                const StatIcon = Icon as typeof Crosshair
                return <AnimateUp key={String(value)} immediate index={i} className="flex items-center gap-3 bg-white px-5 py-3.5 sm:justify-center sm:py-[15px] lg:gap-4 max-md:min-w-0 max-md:flex-col max-md:items-start max-md:justify-start max-md:gap-2 max-md:px-3"><span className="grid size-10 shrink-0 place-items-center rounded-[4px] border border-[#ead8b0] bg-[#fff5e1] text-[#8a5408]"><StatIcon size={19} strokeWidth={1.75} /></span><div className="max-md:min-w-0 max-md:[overflow-wrap:anywhere]"><span className="block font-mono text-xl leading-tight font-bold tracking-[-.06em] text-ink">{String(value)}</span><span className="mt-1 block text-sm font-medium text-muted">{String(text)}</span></div></AnimateUp>
              })}
            </div>
          </div>
        </section>

        <section id="platform" className="scroll-mt-[69px] border-b border-line bg-white py-16 lg:py-[83px] max-md:py-12">
          <div className={wrap} data-technical>
            <Heading label="Why Inspection Matters" title="What a drone sees that a walk-round misses">A plant keeps exporting power while one string or panel quietly under-performs. The simulated thermal view below illustrates the types of faults {productName} can flag.</Heading>
            <Comparison />
          </div>
        </section>

        <section id="workflow" className="scroll-mt-[69px] border-b border-line bg-[#edf2f6] py-16 lg:py-[88px] max-md:py-12">
          <div className={wrap}>
            <div data-technical><Heading label="From Data to Decisions" title="From flight to repair in four steps">Follow an {productName} inspection from image capture to a maintenance record, then explore the sample report.</Heading></div>
            <InspectionWorkflow still={still} onReport={() => openReport()} />
          </div>
        </section>

        <section id="impact" className="scroll-mt-[69px] border-b border-line bg-white py-16 lg:py-[88px] max-md:py-12">
          <div className={wrap} data-technical><Heading label="Business Impact" title="Turn Solar Data into Profit">Our AI-powered inspection software transforms solar maintenance into a profit driver by identifying energy losses, preventing failures, and improving operational efficiency.</Heading>
            <Simulator heading={<><Eyebrow>Platform Datasheet</Eyebrow><h2 className="mt-1 text-[25px] leading-tight font-extrabold tracking-tight">Technical Capabilities</h2><p className="mt-1 text-sm text-muted">Designed for scalable, AI-driven solar inspection and analysis</p></>} />
          </div>
        </section>

        <section className="border-b border-line bg-white py-16 lg:py-[88px] max-md:py-12">
          <div className={wrap} data-technical>
            <Heading label="Hidden Risks in Solar Plants" title="Four common faults">Explore four examples and see what a technician can check on site.</Heading>
            <FaultVisualizer />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#e6cc97] bg-[#fff5e1] p-5 sm:p-6"><div><h3 className="text-xl font-bold">Act before losses increase</h3><p className="mt-1 text-sm leading-relaxed text-muted">Identify suspected faults early so your team knows where to check.</p></div><AnimateUp><a className={primary} href="#plan">Request an inspection <ArrowRight size={16} /></a></AnimateUp></div>
          </div>
        </section>

        <section className="border-b border-line bg-[#f1f5f9] py-16 lg:py-[88px] max-md:py-12">
          <div className={wrap} data-technical>
            <Heading label="Why AI Inspection" title="Built for Accurate & Scalable Solar Analysis">Our platform replaces manual inspection with AI-driven, repeatable, and data-backed analysis to ensure reliable detection of solar issues at scale.</Heading>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{proof.map((item, i) => <Card key={item[1]} item={item} index={i} />)}</div>
            <Panorama>
              <div className="flex flex-wrap items-center justify-between gap-4"><div><div className={`${mono} text-[#ffd07b]`}>Track Record</div><h3 className="mt-2 text-[27px] font-extrabold tracking-tight">See what an {productName} report shows</h3><p className="mt-1 text-sm leading-relaxed text-[#d4e0e9]">A panel-level example for plant owners and maintenance teams.</p></div><AnimateUp><button className={primary} type="button" onClick={() => openReport()}>View Sample Report <ArrowUpRight size={16} /></button></AnimateUp></div>
              <div className="mt-6 grid grid-cols-2 gap-y-5 border-t border-[#7890a1] pt-5 lg:grid-cols-4">{([[540, '', 'Drone images stitched (example)'], [97, '', 'Hot spots marked (example)'], [6, '', 'Sites in India'], [25, '+', 'Years in solar']] as const).map(([n, suffix, l], i) => <AnimateUp key={l} index={i} className="pr-3"><div className="font-mono text-[clamp(1.55rem,3vw,2.2rem)] font-bold text-[#ffd07b]"><Count end={n} suffix={suffix} /></div><div className="text-sm text-[#e1ebf3]">{l}</div></AnimateUp>)}</div>
            </Panorama>
          </div>
        </section>

        <section id="technology" className="scroll-mt-[69px] border-b border-line bg-white py-16 lg:py-[88px] max-md:py-12">
          <div className={`${wrap} grid items-center gap-8`} data-technical>
            <Heading label="Core Technology" title="Japanese technology, built by people who maintain solar plants">Yanai Electric has designed, built and maintained solar plants for more than 25 years. It wrote {productName} for its own trade: find the fault, show where it is, prove it to the owner.</Heading>
            <Architecture items={[
              { icon: Thermometer, title: 'Radiometric thermal data', detail: 'Survey hardware: DJI M300 RTK with H20T camera. Capture thermal and visible-light images.' },
              { icon: Database, title: 'Image ingestion & preparation', detail: `Example ${productName} survey: 540 drone images stitched into a site overview.` },
              { icon: Crosshair, title: 'Panel-level ΔT analysis', detail: `Example ${productName} survey: 97 hot spots marked; 48.6 °C peak vs 23.68 °C avg. The values above are simulated.` },
              { icon: FileText, title: 'Panel-level inspection findings', detail: 'Show the position and likely cause so the crew can check on site. Japanese patent no. 6745084.' },
            ]} />
          </div>
        </section>

        <InbeSections onTrial={() => setEnquiry('Trial site comparison')} />
        <section id="plan" className="scroll-mt-[69px] bg-[#edf2f6] py-16 lg:py-[88px] max-md:py-12">
          <div className={`${wrap} grid gap-8`} data-technical>
            <Heading label="Inspection enquiries" title="Plan your next inspection" />
            <LeadForm enquiry={enquiry} onEnquiry={setEnquiry} />
          </div>
        </section>
        <section id="report" className="scroll-mt-[69px] border-t border-line bg-[#f8fafc] py-12">
          <div className={`${wrap} grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-14`} data-technical>
            <Heading label="Inspection Report" title="Get Inspection Report">Preview a panel-level finding, including the temperature difference, module location, and recommended next step.</Heading>
            <form onSubmit={submitReport} className="rounded-md border border-line bg-white p-5 sm:p-6">
              <label className="block text-sm font-bold" htmlFor="site">Solar plant or site name</label>
              <input id="site" name="site" required maxLength={120} placeholder="e.g. Northfield Solar" className="mt-2 min-h-11 w-full rounded border border-[#a9bac7] bg-[#f8fafc] px-3 text-sm placeholder:text-muted max-md:text-base" />
              <p className="mt-3 text-sm leading-relaxed text-muted">This creates a sample report in your browser. No data is sent or stored.</p>
              <button className={`${primary} mt-4 max-md:w-full`} type="submit">Generate Sample Report <ArrowRight size={16} /></button>
            </form>
          </div>
        </section>
      </main>
      <footer className="bg-ink text-[#d6e2eb]">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-5 py-8 sm:py-11`}>
          <div><span className={`${mono} text-[#ffcf7d]`}>{productName} / Next steps</span><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">Talk to the {productName} team</h2></div>
          <div className="flex flex-wrap gap-3"><a className={primary} href="#plan">Request an inspection <ArrowRight size={16} /></a><a className={secondary} href="mailto:mail@iotninja.com">Contact Team <ArrowUpRight size={16} /></a></div>
        </div>
        <div className="border-t border-[#4a6277]">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5`}>
          <Brand light /><p className="text-sm">© 2026 Yanai Electric &amp; Machinery Co., Ltd.</p><a className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-white" href="#top">Back to top <ArrowDown className="rotate-180" size={15} /></a>
        </div>
        </div>
      </footer>
    </div>
    <dialog ref={dialog} aria-labelledby="sample-report-title" className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[630px] overflow-auto rounded-lg border border-line bg-white p-5 text-ink shadow-2xl backdrop:bg-[#0f2942aa] sm:p-7 max-md:max-h-[88dvh] max-md:w-[95vw] max-md:max-w-none max-md:overflow-x-clip max-md:overflow-y-auto max-md:p-4" onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close() } }}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="self-center"><Eyebrow>Demonstration data</Eyebrow></div>
        <button type="button" aria-label="Close sample report" className="col-start-2 row-start-1 grid size-11 place-items-center rounded border border-line hover:bg-[#edf2f6] sm:col-start-3" onClick={() => dialog.current?.close()} autoFocus><X size={19} /></button>
        <PdfDownloadButton key={reportSession} site={reportSite} className="col-span-2 justify-self-start border-[#adbecb] bg-white text-ink hover:bg-[#edf2f6] sm:col-span-1 sm:col-start-2 sm:row-start-1 max-md:w-full" statusClassName="col-span-full empty:hidden text-[#285945]" />
      </div>
      <h2 id="sample-report-title" className="mt-3 text-3xl font-extrabold tracking-tight">Sample inspection report</h2>
      <p className="mt-2 break-words text-sm text-muted">{reportSite} · No inspection has been performed.</p>
      <div className="mt-5"><ThermalSheet key={reportSession} /></div>
      <div className="mt-3 rounded border border-line bg-[#f8fafc] p-4"><div className={`${mono} text-muted`}>Position: {sampleFinding}</div><div className="mt-2 font-mono text-xl font-bold text-[#815007]">Heat data: ΔT +44.4°C</div><p className="mt-2 text-sm leading-relaxed text-muted"><strong>Likely cause:</strong> Suspected bypass diode fault. Have a qualified PV technician verify the finding on site before scheduling maintenance.</p></div>
    </dialog>
  </MotionConfig>
}
