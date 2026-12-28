import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { AnimatePresence, animate, motion, useIsPresent } from 'framer-motion'
import { ArrowRight, Camera, CloudUpload, Crosshair, LockKeyhole, ScanLine, Workflow } from 'lucide-react'
import { steps } from './content'
import { Count } from './InspectionVisuals'
import SolarScene from './SolarScene'
import { PdfDownloadButton } from './SamplePdf'

const mono = 'font-mono text-xs font-semibold tracking-wide'
const panel = 'rounded-md border border-[#45627a]'
const reportButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded border border-[#e6a237] bg-amber px-2.5 py-1.5 text-left text-sm leading-tight font-bold text-ink hover:bg-[#ffbb49]'
const stages = ['Flight', 'Upload', 'ΔT analysis', 'Report']
const findings = [
  { cell: 'C16', temperature: '78.6°C', delta: '+44.4°C', coordinate: 'R04 / M05' },
  { cell: 'A04', temperature: '69.1°C', delta: '+34.9°C', coordinate: 'R03 / M03' },
]

function CaptureThumb({ thermal, variant, inspector = false }: { thermal: boolean; variant: number; inspector?: boolean }) {
  return <svg viewBox="0 0 116 48" className="h-full w-full" aria-hidden="true" preserveAspectRatio={inspector ? 'none' : 'xMidYMid slice'}>
    <rect width="116" height="48" fill={inspector ? '#0B192C' : thermal ? '#120B24' : '#6B7548'} />
    {inspector ? <path d="M0 8h116M0 20h116M0 32h116M0 44h116M10 0L0 25M28 0L8 48M46 0L26 48M64 0L44 48M82 0L62 48M100 0L80 48M118 0L98 48" stroke="#284761" strokeWidth=".45" /> : <path d="M0 15Q32 10 64 17T116 20M0 35Q38 28 68 34T116 39" fill="none" stroke={thermal ? '#1A1033' : '#9a8a60'} strokeWidth="5" opacity=".63" />}
    {Array.from({ length: 4 }, (_, row) => Array.from({ length: 7 }, (_, col) => <g key={`${row}-${col}`} transform={`translate(${col * 18 - row * 4 + 5} ${row * 10 + 1 + col * 1.1})`}>
      <rect width="15" height="7" fill={thermal ? (row === 2 && col === variant + 3 && !inspector ? '#F59E0B' : ['#3B0764', '#5B21B6', '#6D28D9'][(row + col) % 3]) : '#234868'} stroke="#d8e3ef" strokeWidth=".6" /><path d="M5 0v7m5-7v7M0 3.5h15" stroke="#dce6f2" strokeOpacity=".75" strokeWidth=".42" />
    </g>))}
    {thermal && !inspector && <circle cx={63 + variant * 17} cy={28 + variant} r="3" fill="#ffdc87" />}
    {inspector && [[80, 29], [42, 19]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="6" fill="#db2777" /><circle cx={x} cy={y} r="4.5" fill="#F59E0B" /><circle cx={x} cy={y} r="2.6" fill="#FEF08A" /><circle cx={x} cy={y} r="1.25" fill="#fffdeb" /></g>)}
  </svg>
}

function Ingest({ still }: { still: boolean }) {
  const [frames, setFrames] = useState(still ? 420 : 0)
  useEffect(() => {
    if (still) { setFrames(420); return }
    const count = animate(0, 420, { duration: 2.3, ease: 'easeOut', onUpdate: n => setFrames(Math.floor(n)), onComplete: () => setFrames(420) })
    return () => count.stop()
  }, [still])
  const percent = Math.round(frames / 4.2)
  return <div className="grid h-full content-center gap-2 bg-[#e4e5d8] bg-[radial-gradient(ellipse_at_12%_0%,#f4eddc,transparent_64%),linear-gradient(170deg,#e0e6df,#d0d5b7)] px-2.5 py-2 text-ink sm:px-4 sm:py-3">
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1"><h3 className="text-sm font-extrabold sm:text-base">Cloud Data Ingest Visualization</h3><span className={`${mono} inline-flex items-center gap-1 rounded border border-[#bdd3cc] bg-[#e3f1e9] px-1.5 py-0.5 text-[#245240]`}><LockKeyhole size={12} /> ENCRYPTED</span></div>
    <div className="relative isolate grid grid-cols-[1fr_44px] items-stretch gap-2 sm:grid-cols-[1fr_104px] sm:gap-3">
      <div className="grid min-w-0 grid-cols-3 gap-1 sm:gap-2">
        {['IMG_0412.RJPG', 'IMG_0413.RJPG', 'IMG_0414.RJPG'].map((name, i) => <div key={name} className="min-w-0 overflow-hidden rounded border border-[#b6c7d4] bg-white">
          <div className="h-8 sm:h-[clamp(1.8rem,8vh,3.8rem)]"><CaptureThumb thermal={i !== 0} variant={i} /></div><div className="break-all px-1 py-1 font-mono text-xs leading-tight font-semibold">{name}</div>
        </div>)}
      </div>
      <div className="grid place-content-center place-items-center rounded border border-[#56718b] bg-ink p-1.5 text-center text-white"><CloudUpload size={22} className="text-[#ffc66e]" /><span className="sr-only sm:not-sr-only sm:mt-1 sm:text-xs sm:leading-tight sm:font-semibold">AI Cloud Processing Server</span></div>
    </div>
    <div className="relative flex h-4 items-center gap-1.5 text-[#30536b]" aria-hidden="true">
      <svg width="20" height="16" viewBox="0 0 22 16" fill="none"><path d="M3 3h7M12 3h7M3 13h7m2 0h7M6 4l4 4m6-4-4 4M6 12l4-4m6 4-4-4" stroke="currentColor" strokeWidth="1.6"/><rect x="8" y="6" width="6" height="4" rx="1" fill="currentColor"/></svg>
      <div className="relative h-3 flex-1 overflow-hidden">
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#7896aa]" />
        {Array.from({ length: 3 }, (_, i) => <motion.span key={i} className="absolute top-0.5 left-0 h-2.5 w-4 rounded-sm border border-[#bd7206] bg-[#ffd478] shadow-[0_0_8px_#f6aa2f]" initial={false} animate={{ left: still ? `${20 + i * 30}%` : ['0%', '95%'], opacity: still ? 1 : [.1, 1, 1, .25] }} transition={{ duration: 1.65, repeat: still ? 0 : Infinity, delay: still ? 0 : i * .32, ease: 'linear' }} />)}
      </div>
      <ArrowRight size={16} className="shrink-0" />
    </div>
    <div className="sm:sr-only text-center text-sm font-bold">AI Cloud Processing Server</div>
    <div className="rounded border border-[#bccdd8] bg-white px-2 py-1.5">
      <div className="font-mono text-xs font-semibold">Uploading {frames} / 420 Thermal Frames • {percent}% Verified</div>
      <progress className="mt-1 block h-1.5 w-full accent-[#a76a09]" aria-label="Simulated thermal frames uploaded and verified" value={frames} max={420} />
    </div>
  </div>
}

function Analysis({ still }: { still: boolean }) {
  const [finding, setFinding] = useState(0)
  const pins = useRef<(HTMLButtonElement | null)[]>([])
  const progress = useRef(0)
  return <div className="grid h-full grid-rows-[minmax(75px,1fr)_auto] bg-[#0B192C] text-white">
    <div className="relative isolate min-h-0 overflow-hidden bg-[#120B24]">
      <div className="absolute inset-0"><SolarScene thermal progress={progress} still={still} step={2} analysisPins={pins} /></div>
      <div className="pointer-events-none absolute top-2 left-2 rounded border border-[#567991] bg-[#0B192C] px-2 py-1 font-mono text-xs font-semibold text-[#e7f4ff]">FLIR / FULL INFRARED</div>
      {!still && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-4 border-b border-[#a4e8ff]/45 bg-gradient-to-t from-[#a4e8ff]/10 to-transparent" animate={{ top: ['8%', '88%', '8%'] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />}
      {findings.map(({ cell, temperature, delta }, i) => <button key={cell} ref={node => { pins.current[i] = node }} type="button" aria-pressed={i === finding} aria-label={`CELL ${cell}: ${temperature} | ΔT ${delta}`} style={{ left: i === 0 ? '60%' : '44%', top: i === 0 ? '62%' : '41%' }} onClick={() => setFinding(i)} className={`absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded focus-visible:outline-white ${i === finding ? 'text-[#FEF08A]' : 'text-[#f8fafc]'}`}>
        <svg viewBox="0 0 44 44" aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${i === 1 ? '-scale-x-100' : ''}`}>
          <path d="M22 15v14m-7-7h14m0 0 8-12h7" fill="none" stroke="#0B192C" strokeWidth="4" strokeLinejoin="round" />
          <path d="M22 15v14m-7-7h14m0 0 8-12h7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <span aria-hidden="true" className={`pointer-events-none absolute top-[10px] -translate-y-1/2 rounded-sm border border-current bg-[#0B192C] px-1.5 py-0.5 font-mono text-xs font-bold ${i === 0 ? 'left-full' : 'right-full'}`}>{cell}</span>
      </button>)}
      <div className="pointer-events-none absolute bottom-2 left-2 w-28 rounded border border-[#567991] bg-[#0B192C] px-2 py-1" role="img" aria-label="Simulated FLIR temperature scale, 20 to 80 degrees Celsius"><div className="h-1.5 rounded-sm bg-[linear-gradient(90deg,#3B0764,#6D28D9,#c42c85,#F59E0B,#FEF08A,#fffdeb)]" /><div className="mt-0.5 flex justify-between font-mono text-xs font-semibold text-white"><span>20°C</span><span>80°C</span></div></div>
    </div>
    <div className="grid min-w-0 grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-2 border-t border-[#567991] bg-[#0B192C] px-2 py-1.5 sm:px-3">
      <div className={`${mono} grid gap-0.5`} aria-live="polite">{findings.map(({ cell, temperature, delta }, i) => <div key={cell} className={`leading-tight ${i === finding ? 'text-[#ffe3a3]' : 'text-[#eadcf0]'}`}>CELL {cell}: {temperature} <span className="whitespace-nowrap">| ΔT {delta}</span></div>)}</div>
      <div><div className="font-mono text-xs text-[#f0dbf6]">ΔT histogram</div><div role="img" aria-label="Simulated temperature histogram with a rising hotspot peak" className="mt-1 flex h-6 items-end gap-[3px] border-b border-[#967baa]">{[24, 39, 68, 54, 31, 42, 78, 96, 67].map((height, i) => <motion.span key={i} className="w-full origin-bottom" style={{ height: `${height}%`, backgroundColor: i < 5 ? '#a383d1' : i < 7 ? '#e96845' : '#ffc76b' }} animate={still ? undefined : { scaleY: [1, .68 + ((i + finding) % 3) * .1, 1] }} transition={{ duration: 1.25 + i * .1, repeat: Infinity }} />)}</div></div>
    </div>
  </div>
}

function LiveReportInspector({ onReport }: { onReport: () => void }) {
  const [finding, setFinding] = useState(0)
  const { cell, temperature, delta, coordinate } = findings[finding]
  return <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 bg-ink p-2.5 sm:px-3">
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1"><h3 className="text-sm leading-tight font-extrabold text-white sm:text-base">Live Report Inspector Preview</h3><span className={`${mono} text-[#dbe6ef]`}>SITE MAP / SAMPLE</span></div>
    <div className="grid flex-1 grid-cols-[minmax(0,1fr)_minmax(6.6rem,.66fr)] gap-2">
      <div className="relative min-h-[68px] overflow-hidden rounded border border-[#89649e]" role="group" aria-label="Annotated FLIR thermal image">
        <div className="absolute inset-0"><CaptureThumb thermal variant={1} inspector /></div>
        {findings.map(({ cell: target }, i) => <button key={target} type="button" aria-label={`Inspect cell ${target}`} aria-pressed={finding === i} onClick={() => setFinding(i)} className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded focus-visible:outline-white" style={{ left: i === 0 ? '69%' : '36%', top: i === 0 ? '60%' : '40%' }}><span className={`grid size-[26px] place-content-center rounded-sm border font-mono text-xs font-bold ${finding === i ? 'border-[#ffde97] bg-[#ffde97] text-ink' : 'border-[#f7ac9c] bg-[#261733] text-white'}`}>{target}</span></button>)}
      </div>
      <div className="grid min-w-0 content-center gap-1 rounded border border-[#89649e] bg-[#342047] px-2 py-1.5" aria-live="polite">
        <div className={`${mono} leading-tight text-[#ffda92]`}>Heat data: {temperature} / <span className="whitespace-nowrap">ΔT {delta}</span></div>
        <div className="font-mono text-xs leading-tight text-[#eadbf6]">Position: {coordinate} • {cell}</div>
        <div className="text-sm leading-tight text-[#ffda92]">Likely cause: {finding === 0 ? 'bypass diode' : 'connector fault'}</div>
      </div>
    </div>
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-2 gap-y-1 max-md:gap-2 max-[359px]:grid-cols-1">
      <button type="button" onClick={onReport} className={`${reportButton} min-w-0 text-center focus-visible:outline-white`}>Preview Report</button>
      <PdfDownloadButton label="Download PDF" className="min-w-0 border-[#d7dce5] bg-[#f8fafc] text-ink hover:bg-[#e5edf4] focus-visible:outline-white" statusClassName="col-span-full empty:hidden text-[#e6f5ec]" />
    </div>
  </div>
}

function WorkflowVisual({ still, children }: { still: boolean; children: ReactNode }) {
  const present = useIsPresent()
  return <motion.div
    className={present ? 'relative z-10 flex h-full min-h-0 flex-1 flex-col' : 'pointer-events-none absolute inset-0 flex flex-col'}
    inert={!present}
    initial={still ? false : { opacity: 0, y: 6, scale: .99 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: still ? 0 : .4, ease: 'easeInOut' }}
  >{children}</motion.div>
}

export default function InspectionWorkflow({ still, onReport }: { still: boolean; onReport: () => void }) {
  const [step, setStep] = useState(0)
  const cards = useRef<(HTMLElement | null)[]>([])
  const progress = useRef(0)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)

  function startSwipe(event: TouchEvent<HTMLDivElement>) {
    if (!window.matchMedia('(max-width: 1023px)').matches || event.touches.length !== 1) {
      swipeStart.current = null
      return
    }
    if (event.target instanceof Element && event.target.closest('button, a, input, select, textarea, [role="button"]')) {
      swipeStart.current = null
      return
    }
    swipeStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
  }

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start || !window.matchMedia('(max-width: 1023px)').matches) return

    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - start.x
    const deltaY = touch.clientY - start.y
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.25) return

    setStep(current => Math.max(0, Math.min(stages.length - 1, current + (deltaX < 0 ? 1 : -1))))
  }

  useLayoutEffect(() => {
    const cutoff = 64
    let frame = 0
    let scrollStep = 0
    const measure = () => {
      frame = 0
      let next = 0
      while (next < stages.length - 1 && (cards.current[next]?.getBoundingClientRect().bottom ?? Infinity) <= cutoff) next++
      if (next === scrollStep) return
      scrollStep = next
      setStep(next)
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(measure) }
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    measure()
    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <div
    className="mt-8 grid items-start gap-5 max-lg:touch-pan-y lg:grid-cols-[1.16fr_.84fr] lg:gap-8"
    onTouchStart={startSwipe}
    onTouchEnd={finishSwipe}
    onTouchCancel={() => { swipeStart.current = null }}
  >
    <div className="min-w-0 self-start lg:sticky lg:top-24 lg:h-fit lg:max-h-[calc(100vh-7rem)] lg:max-h-[calc(100dvh-7rem)] [@media(max-height:530px)]:lg:static [@media(max-height:530px)]:lg:max-h-none">
      <div className={`${panel} bg-ink text-white ${step === 2 ? 'border-[#6f5284] bg-[#2b193d]' : ''}`}>
        <div className={`${mono} flex min-h-9 flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-white/25 px-3 py-1.5 uppercase`}><span className="flex items-center gap-1.5"><ScanLine size={15} className="text-[#ffc879]" /> Inspection Workflow</span><span aria-live="polite" className="text-[#ffda93]">STEP 0{step + 1} / 0{stages.length}</span></div>
        <div id="workflow-visual" className={`relative isolate overflow-hidden ${step === 3 ? 'flex min-h-[280px] flex-col sm:min-h-[310px] lg:min-h-[clamp(11.5rem,calc(100dvh-22rem),20.5rem)] [@media(max-height:530px)]:lg:min-h-[265px] max-md:min-h-[280px]' : 'h-[280px] sm:h-[310px] lg:h-[clamp(11.5rem,calc(100dvh-22rem),20.5rem)] [@media(max-height:530px)]:lg:h-[265px] max-md:h-[280px]'}`}>
          <AnimatePresence initial={false}>
          <WorkflowVisual key={step} still={still}>
          {step === 0 && <div className="relative h-full bg-[#6B7548]">
            <div className="absolute inset-0"><SolarScene thermal={false} progress={progress} still={still} step={0} /></div>
            <div className={`${mono} pointer-events-none absolute top-2 left-2 max-w-[calc(100%-1rem)] rounded border border-[#bb995a] bg-ink px-2 py-1 text-[#ffde9c]`}><Camera size={14} className="mr-1.5 inline" />RGB + IR CAPTURE • AUTONOMOUS FLIGHT</div>
            <div className={`${mono} pointer-events-none absolute bottom-2 left-2 rounded border border-[#bb995a] bg-ink px-2 py-1 text-[#ffde9c]`}>PV-01 / WAYPOINT GRID</div>
          </div>}
          {step === 1 && <Ingest still={still} />}
          {step === 2 && <Analysis still={still} />}
          {step === 3 && <LiveReportInspector onReport={onReport} />}
          </WorkflowVisual>
          </AnimatePresence>
        </div>
      </div>
      <div className={`${panel} mt-2 bg-[#102b43] text-white ${step === 2 ? 'border-[#6f5284] bg-[#2b193d]' : ''}`}>
        <div role="group" aria-label="Inspection workflow pipeline" className="relative grid grid-cols-4">
          <div aria-hidden="true" className="absolute top-[17px] left-[12.5%] h-px w-3/4 bg-[#71899c]"><motion.div className="h-px bg-[#ffc46c]" animate={{ width: `${step * 100 / (stages.length - 1)}%` }} transition={{ duration: still ? 0 : .4 }} /></div>
          {stages.map((title, i) => {
            const current = step === i
            const marker = `grid size-7 place-items-center rounded-full border motion-safe:transition-colors motion-safe:duration-400 ${current ? 'border-[#ffda92] bg-amber text-ink' : 'border-[#93aabd] bg-[#193951] text-white'}`
            return <div key={title} className="relative min-w-0">
              <button type="button" aria-label={`Show step ${i + 1}: ${title}`} aria-current={current ? 'step' : undefined} onClick={() => setStep(i)} className="relative flex min-h-[51px] w-full flex-col items-center justify-center gap-0.5 rounded py-1 text-center font-mono text-xs font-semibold lg:hidden">
                <span className={marker}>0{i + 1}</span>{title}
              </button>
              <span aria-current={current ? 'step' : undefined} className="relative hidden min-h-[51px] min-w-0 flex-col items-center justify-center gap-0.5 rounded py-1 text-center font-mono text-xs font-semibold lg:flex">
                <span className={marker}>0{i + 1}</span>{title}
              </span>
            </div>
          })}
        </div>
        <div className="flex min-h-11 items-center justify-center border-t border-white/25 px-2 text-center text-sm font-semibold">
          <Workflow size={15} className="mr-2 shrink-0 text-[#ffca7c]" />{['Waypoint survey in progress', 'Encrypted frame verification', 'Panel-level anomaly detection', 'Select a cell to inspect its ΔT'][step]}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {['Analysis for ~1 MW', 'Recommended interval'].map((label, i) => <div key={label} className="rounded border border-line bg-white px-2.5 py-2 sm:px-3"><div className="font-mono text-xl leading-none font-bold sm:text-2xl">{i === 0 ? <Count end={3} prefix="About " suffix=" days" /> : <Count end={6} suffix=" months" />}</div><div className="mt-1 text-sm leading-tight text-muted">{label}</div></div>)}
      </div>
    </div>
    <div className="grid min-w-0 gap-3 lg:pb-[clamp(14rem,30vh,19rem)] [@media(max-height:530px)]:lg:pb-0">
      {steps.map(([Icon, title, description], i) => {
        const shell = `min-h-[116px] min-w-0 rounded-md border border-l-[3px] text-left ring-1 motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-400 lg:min-h-[190px] ${step === i ? 'border-[#cb8b27] bg-[#fffcf4] ring-[#cb8b27]' : 'border-line bg-white ring-transparent'}`
        const summary = <>
          <span className={`${mono} grid size-9 shrink-0 place-items-center rounded border ${step === i ? 'border-[#e2bc74] bg-[#fff2d2] text-[#815007]' : 'border-line bg-[#f1f5f9] text-muted'}`}>0{i + 1}</span>
          <span className="min-w-0 flex-1"><span className="block text-lg leading-tight font-bold text-ink">{title}</span><span className="mt-1.5 block text-sm leading-relaxed text-muted">{description}</span></span>
          <Icon size={19} className="hidden shrink-0 text-muted sm:block" />
        </>
        return i === 3
          ? <div key={title} ref={node => { cards.current[i] = node }} aria-current={step === i ? 'step' : undefined} className={`${shell} flex flex-col justify-center`}>
            <div className="flex w-full items-center gap-3 rounded text-left px-4 pt-4 pb-2 lg:px-5">{summary}</div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 pt-1 pb-4 sm:pl-16 lg:pl-[68px] max-md:gap-2 max-sm:[&>button]:w-full">
              <button type="button" onClick={onReport} className={reportButton}>Preview Sample Report <ArrowRight size={15} className="shrink-0" aria-hidden="true" /></button>
              <PdfDownloadButton label="Download PDF" className="border-transparent text-ink underline underline-offset-4 hover:bg-[#edf2f6]" statusClassName="basis-full empty:hidden text-muted" />
            </div>
          </div>
          : <div key={title} ref={node => { cards.current[i] = node }} aria-current={step === i ? 'step' : undefined} className={`${shell} flex items-center gap-3 p-4 lg:p-5`}>{summary}</div>
      })}
    </div>
  </div>
}
