import { useEffect, useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Activity, CalendarDays, Check, Crosshair, Pause, Play } from 'lucide-react'

const modes = [
  { title: 'Every 6 Months', interval: 6, badge: 'Lowest Loss (~3%)', detail: '2 Drone Flights / Year (Apr & Oct)', color: '#10B981', ink: '#7AF3CB' },
  { title: 'Every 12 Months', interval: 12, badge: 'Moderate Loss (~5%)', detail: '1 Drone Flight / Year (Apr only)', color: '#F59E0B', ink: '#FFCF78' },
  { title: 'No Inspection', interval: 0, badge: 'Continuous Loss (7%+)', detail: '0 Flights • Faults Keep Building', color: '#EF4444', ink: '#FF9B9B' },
] as const
type Schedule = (typeof modes)[number]

const markers = [
  { month: 0, date: 'Apr', season: 'Summer' },
  { month: 6, date: 'Oct', season: 'Post-Monsoon' },
  { month: 12, date: 'Apr', season: 'Pre-Monsoon' },
  { month: 18, date: 'Oct', season: 'Post-Monsoon' },
  { month: 24, date: 'Apr', season: 'Summer' },
]
const seasonBands = [
  [0, 2, '#997A46'], [2, 6, '#487D99'], [6, 12, '#537379'],
  [12, 14, '#997A46'], [14, 18, '#487D99'], [18, 24, '#537379'],
] as const
const rate = .85 // Illustrative percentage points of unresolved loss added per month.
const annualKwh = 15_000_000
const format = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const mono = 'font-mono text-xs font-semibold tracking-wide'
const well = 'min-w-0 rounded-lg border border-[#41627A] bg-[#0A2033]'

function stateAt(month: number, interval: number) {
  const flights = interval ? Math.floor(month / interval) : 0
  const age = month - flights * interval
  const integratedLoss = rate * (flights * interval ** 2 + age ** 2) / 2
  return {
    loss: age * rate,
    hotspots: Math.round(age * 14 / 24),
    kwh: Math.round(integratedLoss * annualKwh / 1200),
    lastFlight: flights ? flights * interval : null,
  }
}

const base = 217
const depth = [48, -30]
const xAt = (month: number) => 65 + month * 22.75
const yAt = (loss: number) => base - loss * 7.4

function Wedges({ until, schedule, projected, gradient }: { until: number; schedule: Schedule; projected?: boolean; gradient: string }) {
  const ends = schedule.interval ? markers.filter(({ month }) => month > 0 && month % schedule.interval === 0).map(({ month }) => month) : [24]
  return <g opacity={projected ? .34 : 1}>{ends.map((end, i) => {
    const start = ends[i - 1] ?? 0
    const stop = Math.min(end, until)
    if (stop <= start) return null
    const a = xAt(start), b = xAt(stop), y = yAt((stop - start) * rate)
    return <g key={end} strokeLinejoin="round">
      <path d={`M${a} ${base}L${b} ${y}l${depth.join(' ')}L${a + depth[0]} ${base + depth[1]}Z`} fill={schedule.color} fillOpacity={projected ? .15 : .47} stroke={schedule.ink} strokeOpacity=".68" />
      <path d={`M${b} ${y}l${depth.join(' ')}v${base - y}l${-depth[0]} ${-depth[1]}Z`} fill={schedule.color} fillOpacity={projected ? .15 : .35} stroke={schedule.ink} strokeOpacity=".58" />
      <path d={`M${a} ${base}L${b} ${y}V${base}Z`} fill={`url(#${gradient})`} stroke={schedule.color} strokeWidth={projected ? 1 : 1.5} />
      <path d={`M${a} ${base}L${b} ${y}`} fill="none" stroke={schedule.ink} strokeWidth={projected ? 1.2 : 2.4} />
    </g>
  })}</g>
}

function Drone({ scan, still, id }: { scan: boolean; still: boolean; id: string }) {
  return <motion.g initial={scan && !still ? { x: -36, y: -12, opacity: 0 } : false} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ duration: still ? 0 : .55 }}>
    {scan && <><path d="M0 -49 -17 0H17Z" fill={`url(#${id}-beam)`} /><path d="M0-47V0" stroke="#FFCF78" strokeWidth="1.5" strokeDasharray="3 3" /><ellipse cx="0" cy="0" rx="19" ry="5" fill="none" stroke="#F59E0B" strokeWidth="1.5" /></>}
    <g transform="translate(0 -54)">
      <path d="m-19-10 38 20m0-20-38 20" stroke="#D7E9F6" strokeWidth="3" />
      {[[-19, -10], [19, -10], [-19, 10], [19, 10]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="11" ry="4" fill="#17384F" stroke="#9DBACD" /><path d={`M${x - 8} ${y}h16`} stroke="#F1F8FD" /></g>)}
      <path d="m0-9 13 6v6L0 10-13 3v-6Z" fill="#9FB8CB" stroke="#EDF7FF" />
      <path d="m-13-3 13 6L13-3v6L0 10-13 3Z" fill="#284B65" />
      <circle cy="6" r="3" fill="#F59E0B" />
    </g>
  </motion.g>
}

function Plot({ schedule, month, loss, checkpoint, running, onTogglePlayback }: { schedule: Schedule; month: number; loss: number; checkpoint: number | null; running: boolean; onTogglePlayback: () => void }) {
  const id = useId()
  const still = !!useReducedMotion()
  const flightMonths = schedule.interval ? markers.filter(marker => marker.month % schedule.interval === 0).map(marker => marker.month) : []
  const next = flightMonths.find(value => value > month)
  const droneAt = checkpoint ?? next
  const x = xAt(month)
  return <div className={`${well} overflow-hidden`}>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#41627A] px-3 py-3 sm:px-4">
      <div className="flex items-center gap-2 text-sm font-bold"><Crosshair size={17} className="shrink-0 text-[#FFBF59]" /> Unrecovered Power Loss</div>
      <div className="flex items-center gap-2">
        <span className="rounded border border-[#547188] bg-[#12314A] px-2 py-1 font-mono text-sm font-bold" style={{ color: schedule.ink }}>{loss.toFixed(1)}% now</span>
        <button type="button" onClick={onTogglePlayback} aria-pressed={running} aria-label={running ? 'Pause seasonal simulation' : 'Play seasonal simulation'} className="inline-flex min-h-11 items-center gap-1.5 rounded border border-[#F59E0B] bg-[#F59E0B] px-2.5 text-sm font-bold text-[#0F2942] hover:bg-[#FFBE52] focus-visible:outline-white lg:hidden">
          {running ? <Pause size={16} /> : <Play size={16} />}{running ? 'Pause' : 'Play'}
        </button>
      </div>
    </div>
    <div className="relative bg-[radial-gradient(ellipse_at_65%_70%,#1a3b55,transparent_72%)] px-2 pb-1 sm:px-3">
      <div className="flex flex-wrap justify-between gap-2 px-1 pt-3">
        {[['Pre-Monsoon Flight (April)', 12], ['Post-Monsoon Flight (October)', 6]].map(([text, point]) => {
          const scheduled = flightMonths.includes(Number(point))
          return <div key={text} className={`flex items-start gap-2 rounded border px-2 py-1.5 text-sm leading-tight ${scheduled ? 'border-[#AB7C35] bg-[#362A20] text-[#FFE1AA]' : 'border-[#47677F] bg-[#102D44] text-[#C4D7E7]'}`}><CalendarDays size={15} className="shrink-0" /><span>{text}{!scheduled && <span className="block text-xs">Not scheduled</span>}</span></div>
        })}
      </div>
      <svg viewBox="0 0 680 249" className="block w-full" role="img" aria-label={`Isometric loss terrain for ${schedule.title}: ${loss.toFixed(1)} percent at month ${month.toFixed(1)}. ${checkpoint !== null ? 'Flight completed and current losses reset to zero at the checkpoint.' : 'The faint terrain shows the remaining months.'}`}>
        <defs>
          <linearGradient id={`${id}-wedge`} x2="0%" y2="100%"><stop stopColor={schedule.color} stopOpacity=".67" /><stop offset="1" stopColor={schedule.color} stopOpacity=".14" /></linearGradient>
          <linearGradient id={`${id}-beam`} x2="0%" y2="100%"><stop stopColor="#F59E0B" stopOpacity=".75" /><stop offset="1" stopColor="#F59E0B" stopOpacity=".13" /></linearGradient>
        </defs>
        <path d={`M${xAt(0)} ${base}H${xAt(24)}l48-30H${xAt(0) + 48}Z`} fill="#0B2338" stroke="#63869F" />
        {seasonBands.map(([start, end, fill]) => <path key={start} d={`M${xAt(start)} ${base}H${xAt(end)}l48-30H${xAt(start) + 48}Z`} fill={fill} fillOpacity=".45" />)}
        {[0, 5, 10, 15, 20].map(tick => <g key={tick}><path d={`M${xAt(0)} ${yAt(tick)}l48-30H${xAt(24) + 48}`} fill="none" stroke="#55748C" strokeOpacity=".6" strokeDasharray={tick ? '4 5' : undefined} /><text x="54" y={yAt(tick) + 5} fill="#D0E2F0" textAnchor="end" fontSize="18" className="hidden font-mono sm:block">{tick}%</text></g>)}
        {Array.from({ length: 25 }, (_, tick) => <path key={tick} d={`M${xAt(tick)} ${base}l48-30`} stroke={tick % 6 ? '#304F66' : '#7898AD'} />)}
        {flightMonths.filter(Boolean).map(point => <path key={point} d={`M${xAt(point)} ${base}v-71`} stroke="#F59E0B" strokeOpacity=".7" strokeDasharray="3 5" />)}
        <Wedges until={24} schedule={schedule} projected gradient={`${id}-wedge`} />
        <Wedges until={month} schedule={schedule} gradient={`${id}-wedge`} />
        <path d={`M${x} ${base + 11}V${yAt(loss) - 9}`} stroke="#F8FAFC" strokeWidth="1.4" strokeDasharray="3 4" />
        <circle cx={x} cy={yAt(loss)} r="4.5" fill={schedule.ink} stroke="#F8FAFC" strokeWidth="1.5" />
        {flightMonths.filter(Boolean).map(point => <circle key={point} cx={xAt(point)} cy={base} r={point === checkpoint ? 5 : 3.8} fill={point === checkpoint ? '#FEF08A' : '#F59E0B'} stroke="#112A41" />)}
        {droneAt !== undefined && <g transform={`translate(${xAt(droneAt) + (checkpoint === null ? 20 : 0)} ${base})`} opacity={checkpoint === null ? .67 : 1}><Drone key={`${droneAt}-${checkpoint !== null}`} scan={checkpoint !== null} still={still} id={id} /></g>}
        {markers.map(({ month: point, date }) => <text key={point} x={xAt(point)} y="242" textAnchor="middle" fill="#C3D9EA" fontSize="18" className="hidden font-mono sm:block">{date}</text>)}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-2 pb-3 text-sm text-[#CDDEEB]"><span className="flex items-center gap-2"><span className="h-2 w-4 rounded-sm" style={{ background: schedule.color }} />Elapsed</span><span className="flex items-center gap-2"><span className="h-2 w-4 rounded-sm border border-[#7E9BB0]" />Projected</span>{checkpoint !== null && <span className="font-semibold text-[#FFCF78]">Faults Repaired · reset to 0%</span>}</div>
    </div>
  </div>
}

const cells = Array.from({ length: 24 }, (_, i) => (i * 7) % 24)

function ArrayHealth({ hotspots }: { hotspots: number }) {
  return <svg viewBox="0 0 270 120" className="mx-auto block max-h-32 w-full max-w-[300px]" role="img" aria-label={`${hotspots} active untreated ${hotspots === 1 ? 'cell' : 'cells'} highlighted on an illustrated solar panel block`}>
    <path d="M19 69 156 26l96 35-135 49Z" fill="#0D293F" stroke="#46647D" />
    <path d="m30 69 87 32 123-43M56 60l88 32m-62-41 88 31m-61-40 89 30M78 91l128-46M52 81l128-45" fill="none" stroke="#314F68" />
    <g transform="matrix(1 -.30 .89 .53 29 48)">
      <path d="M0 59h148v10H0Z" fill="#0B283F" stroke="#6E91A9" />
      <rect width="148" height="61" rx="2" fill="#102A43" stroke="#92B0C6" strokeWidth="2" />
      {cells.map((rank, i) => {
        const x = 3 + i % 6 * 24, y = 3 + Math.floor(i / 6) * 14.3
        const fault = rank < hotspots
        return <g key={i}><rect x={x} y={y} width="22" height="12.5" rx="1" fill={fault ? '#AF432F' : i % 2 ? '#214E70' : '#286084'} stroke={fault ? '#FFC878' : '#7396B1'} strokeWidth=".75" /><path d={`M${x + 11} ${y + 1}v10`} stroke={fault ? '#FFE293' : '#9BBDD3'} strokeWidth=".6" />{fault && <circle cx={x + 11} cy={y + 6} r="3.1" fill="#FCD46D" stroke="#FFF2B4" strokeWidth=".7" />}</g>
      })}
    </g>
  </svg>
}

export default function SeasonalLoss() {
  const [mode, setMode] = useState(0)
  const [month, setMonth] = useState(4)
  const [playing, setPlaying] = useState(false)
  const schedule = modes[mode]
  const { loss, hotspots, kwh, lastFlight } = stateAt(month, schedule.interval)
  const checkpoint = lastFlight !== null && month - lastFlight <= .5 ? lastFlight : null
  const inYear = month % 12
  const season = inYear < 2 ? 'Summer' : inYear < 6 ? 'Monsoon' : 'Dry season'
  const timeLabel = `${month.toFixed(month % 1 ? 2 : 0)} / 24 months`
  const status = mode === 0 ? 'HEALTHY • REPAIRED ON SCHEDULE' : mode === 1 ? 'WATCH • ANNUAL REPAIR CYCLE' : 'CRITICAL • LOSS COMPOUNDING'
  const running = playing && month < 24

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setMonth(previous => Math.min(24, previous + .125)), 80)
    return () => window.clearInterval(timer)
  }, [running])

  function scrub(value: number) {
    setPlaying(false)
    setMonth(value)
  }

  function togglePlayback() {
    if (running) {
      setPlaying(false)
      return
    }
    if (month >= 24) setMonth(0)
    setPlaying(true)
  }

  return <section aria-labelledby="seasonal-loss-title" className="mt-9 rounded-xl border border-[#355772] bg-[#0F2942] p-4 text-[#F8FAFC] shadow-[0_12px_30px_-18px_#0F2942] sm:p-6 lg:p-8">
    <div className="flex items-center gap-2 text-[#FFC66B]"><Activity size={17} /><span className={mono}>PV FIELD MODEL / SEASONAL SIMULATION</span></div>
    <h3 id="seasonal-loss-title" className="mt-3 text-[clamp(1.85rem,4vw,3rem)] leading-tight font-extrabold tracking-[-.045em]">Why every 6 months</h3>
    <p className="mt-2 max-w-3xl text-base leading-relaxed text-[#DFEBF4]">Faults start all year round. Two flights a year fit the Indian seasons—one before the monsoon (April) and one after it (October)—cutting average power loss by more than half.</p>
    <div role="group" aria-label="Inspection schedule" className="mt-6 grid gap-2.5 sm:grid-cols-3 max-md:grid-cols-1">
      {modes.map(({ title, badge, detail, ink, color }, i) => <button key={title} type="button" aria-pressed={i === mode} onClick={() => setMode(i)} className={`flex min-h-32 min-w-0 flex-col items-start gap-2 rounded-lg border p-3 text-left transition-colors focus-visible:outline-[#FFCB76] sm:p-4 ${i === mode ? 'border-[#F59E0B] bg-[#1C3C55] shadow-[inset_0_2px_0_#F59E0B]' : 'border-[#547188] bg-[#112E46] hover:bg-[#1A3A53]'}`}>
        <span className="flex w-full items-start justify-between gap-1"><span className="text-base font-extrabold leading-tight">{title}{i === 0 && <span className="mt-1 block text-sm font-semibold text-[#FFD899]">(Recommended)</span>}</span><span className={`grid size-5 shrink-0 place-items-center rounded border ${i === mode ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0F2942]' : 'border-[#7496AD]'}`} aria-hidden="true">{i === mode && <Check size={14} />}</span></span>
        <span className="mt-auto rounded-sm border px-2 py-0.5 text-sm font-bold" style={{ color: ink, borderColor: color }}>{badge}</span>
        <span className="text-sm leading-snug text-[#D2E3F0]">{detail}</span>
      </button>)}
    </div>
    <div className="mt-4 grid items-stretch gap-3 lg:grid-cols-[minmax(0,2.25fr)_minmax(0,1fr)] max-md:grid-cols-1">
      <Plot schedule={schedule} month={month} loss={loss} checkpoint={checkpoint} running={running} onTogglePlayback={togglePlayback} />
      <div className={`${well} flex flex-col justify-between p-3 sm:p-4`} aria-live={running ? 'off' : 'polite'}>
        <div className={`${mono} flex items-center justify-between gap-2 text-[#BFD7EA] max-md:flex-wrap`}><span>LIVE ARRAY HEALTH</span><span className="text-right text-[#FFCF78]">{season} · {timeLabel}</span></div>
        <ArrayHealth hotspots={hotspots} />
        <dl className="grid gap-2 max-md:grid-cols-1 max-md:[overflow-wrap:anywhere]">
          <div className="rounded border border-[#41627A] bg-[#0F2942] px-3 py-2"><dt className="text-sm text-[#D8E8F4]">Active Untreated Hotspots</dt><dd className="mt-0.5 font-mono text-xl font-extrabold" style={{ color: schedule.ink }}>{hotspots} <span className="text-sm">{hotspots === 1 ? 'cell' : 'cells'}</span></dd></div>
          <div className="rounded border border-[#41627A] bg-[#0F2942] px-3 py-2"><dt className="text-sm text-[#D8E8F4]">Cumulative Output Lost</dt><dd className="mt-0.5 font-mono text-xl font-extrabold" style={{ color: schedule.ink }}>{format.format(kwh)} <span className="text-sm">kWh</span></dd></div>
        </dl>
        <p className={`mt-3 rounded border px-2.5 py-2 ${mono}`} style={{ color: schedule.ink, borderColor: schedule.color }}>{status}</p>
      </div>
    </div>
    <div className={`${well} mt-4 p-3 sm:p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="seasonal-scrubber" className="text-sm font-bold">24-Month Seasonal Timeline</label>
        <button type="button" onClick={togglePlayback} className="inline-flex min-h-11 items-center gap-2 rounded border border-[#F59E0B] bg-[#F59E0B] px-3 text-sm font-bold text-[#0F2942] hover:bg-[#FFBE52] focus-visible:outline-white">{running ? <Pause size={16} /> : <Play size={16} />} {running ? 'Pause Simulation' : 'Auto-Play Simulation'}</button>
      </div>
      <input id="seasonal-scrubber" type="range" min="0" max="24" step=".125" value={month} aria-valuetext={`${timeLabel}, ${season}`} onChange={event => scrub(Number(event.currentTarget.value))} className="mt-1 block h-11 w-full cursor-ew-resize accent-[#F59E0B] focus-visible:outline-white" />
      <div className="grid grid-cols-5 gap-1">{markers.map(({ month: value, date, season: label }) => <button type="button" key={value} onClick={() => scrub(value)} aria-label={`Jump to month ${value}: ${date} ${label}`} aria-pressed={month === value} className={`min-h-11 min-w-0 rounded px-0.5 py-1 text-center font-mono text-xs leading-tight focus-visible:outline-white ${month === value ? 'bg-[#254761] text-[#FFCF78]' : 'text-[#D2E3F0] hover:bg-[#1A3A53]'}`}><span className="block font-bold">{value} · {date}</span><span className="mt-1 hidden sm:block">{label}</span></button>)}</div>
    </div>
    <p className="mt-4 border-t border-[#496981] pt-3 text-sm leading-relaxed text-[#D5E4F0]">Illustration of the principle for a 10 MW Indian solar plant assuming faults appear steadily and are repaired after each flight. The model assumes 15 million kWh of potential annual generation; figures are illustrative, not measured results.</p>
  </section>
}
