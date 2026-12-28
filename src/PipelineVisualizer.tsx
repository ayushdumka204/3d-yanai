import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Activity, CheckCircle2, Crosshair, Download, FileText, MapPin, Radio, ScanLine } from 'lucide-react'
import { PdfDownloadButton } from './SamplePdf'

const technical = 'font-mono text-xs font-semibold uppercase tracking-wide'
const instrument = 'min-w-0 rounded-md border border-[#426078] bg-[#102a40] p-3 sm:p-4'
const badge = 'inline-flex items-center gap-1.5 rounded-sm border border-[#537088] bg-[#142f45] px-2 py-1 font-mono text-xs font-medium text-[#e0edf5]'
const control = 'inline-flex min-h-11 items-center justify-center gap-2 rounded border px-3 py-2 text-sm leading-tight font-semibold focus-visible:outline-white'
const base = 34.2
const peak = 78.6
const delta = '44.4'
const record = {
  mapping: 'INV-02 / STR-14 / MOD-08',
  cell: 'C16',
  severity: 'Class 3 — Critical',
  estimatedLoss: 288,
  angles: 3,
}

function Sensor({ still }: { still: boolean }) {
  const [sample, setSample] = useState(63)
  const id = useId()
  const intensity = (x: number) => Math.max(0, Math.min(1, Math.exp(-Math.pow((x - 63) / 14, 2)) + Math.sin((x - 63) * .6) * .055))
  const readings = Array.from({ length: 101 }, (_, i) => [i * 5.6, 126 - intensity(i) * 94])
  const line = readings.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join('')
  const selected = readings[sample]
  const value = (base + intensity(sample) * (peak - base)).toFixed(1)
  const rawValue = Math.round(16383 * (.28 + .44 * intensity(sample)))
  return <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
    <div className={instrument}>
      <div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="text-base font-bold">14-bit Thermal Sensor Waveform</h4><span className={`${technical} text-[#a8c1d5]`}>Radiometric sensor values</span></div><span className={`${badge} text-[#ffdc98]`}>{value}°C / cursor</span></div>
      <div className="mt-3 flex items-stretch gap-2 sm:mt-5">
        <div aria-hidden="true" className="flex shrink-0 flex-col justify-between py-1 font-mono text-xs text-[#b8cede]"><span>78.6°C</span><span>34.2°C</span></div>
        <div className="min-w-0 flex-1 border-b border-l border-[#658398]">
          <svg viewBox="0 0 560 144" preserveAspectRatio="none" className="block h-[122px] w-full sm:h-[156px]" role="img" aria-label={`Sensor waveform: ${base} degrees Celsius baseline, ${peak} degrees Celsius peak, ${value} degrees at cursor`}>
            <defs><linearGradient id={id} x1="0%" x2="0%" y1="0%" y2="100%"><stop stopColor="#ffb841" stopOpacity=".43" /><stop offset="1" stopColor="#ffb841" stopOpacity=".02" /></linearGradient></defs>
            {[0, 36, 72, 108].map(y => <path key={y} d={`M0 ${y}H560`} stroke="#30516a" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
            {[80, 160, 240, 320, 400, 480].map(x => <path key={x} d={`M${x} 0V144`} stroke="#30516a" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
            <path d={`${line} L560,144 L0,144 Z`} fill={`url(#${id})`} />
            <motion.path d={line} fill="none" stroke="#ffc36a" strokeWidth="2" vectorEffect="non-scaling-stroke" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: still ? 0 : .8 }} />
            {!still && <motion.line x1="0" x2="0" y1="0" y2="144" stroke="#a4c9dc" opacity=".55" strokeDasharray="3 4" animate={{ x: [0, 560] }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }} />}
            <path d={`M${selected[0]} 0V144`} stroke="#ffdda2" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            <circle cx={selected[0]} cy={selected[1]} r="5" fill="#ffdb94" stroke="#102a40" strokeWidth="1.8" />
          </svg>
        </div>
      </div>
      <label className="mt-2 flex min-h-11 flex-wrap items-center gap-x-3 text-sm font-semibold">Sample cursor <input type="range" min="0" max="100" value={sample} onChange={e => setSample(+e.currentTarget.value)} aria-valuetext={`Sample ${sample}: ${value} degrees Celsius`} className="h-11 min-w-[90px] flex-1 accent-[#f59e0b] focus-visible:outline-white" /><span className="font-mono text-xs text-[#b8cede]">PX {String(sample).padStart(3, '0')}</span></label>
    </div>
    <div className={instrument}>
      <h4 className="text-base font-bold">Raw Pixel Matrix</h4>
      <div className="mt-2 grid grid-cols-10 gap-[3px]" role="img" aria-label="Raw 14-bit thermal pixel readings shown in false color">
        {Array.from({ length: 50 }, (_, i) => {
          const x = i % 10, y = Math.floor(i / 10)
          const heat = Math.round(intensity(x * 11) * (y === 2 ? 5 : y === 1 || y === 3 ? 3 : 1))
          return <div key={i} className={`h-3.5 rounded-[1px] border ${sample >= x * 10 && sample < (x + 1) * 10 + (x === 9 ? 1 : 0) ? 'border-[#fff4db]' : 'border-white/10'}`} style={{ backgroundColor: ['#302957', '#512e72', '#87366e', '#bf485e', '#fa8a2f', '#ffdc87'][heat] }} />
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5"><span className={badge}>SIMULATED EXIF • Emissivity 0.95</span><span className={badge}>14-BIT RAW / DN {rawValue}</span></div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#426078] pt-2">
        <span className="text-sm font-semibold">RGB + IR lens alignment</span>
        <svg viewBox="0 0 112 46" width="96" height="40" role="img" aria-label="RGB and infrared lenses aligned to the same axis"><path d="M3 23H109M25 5V41m62-36v36" stroke="#94aebf" strokeDasharray="3 4" /><circle cx="25" cy="23" r="16" fill="#235275" fillOpacity=".45" stroke="#9ecbe5" /><circle cx="87" cy="23" r="16" fill="#642f5a" fillOpacity=".55" stroke="#fec575" /><path d="M20 23h10m-5-5v10m57-5h10m-5-5v10" stroke="#fff" /></svg>
      </div>
    </div>
  </div>
}

function Orthomosaic({ still }: { still: boolean }) {
  const [aligned, setAligned] = useState(true)
  const gridId = useId()
  const coordinates = [[112, 22], [240, 22], [368, 22], [112, 112], [240, 112], [368, 112]]
  const offsets = [[-35, 8, -10], [1, -14, 7], [26, -4, -6], [-38, 6, 7], [0, 14, -7], [38, 7, 11]]
  return <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
    <div className={instrument}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-base font-bold">Orthomosaic &amp; Geo-Tagging Grid</h4><span className={badge}>{aligned ? 'CALIBRATED MAP' : 'RAW DRONE TILES'}</span></div>
      <svg viewBox="0 0 600 225" className="mt-3 block w-full rounded border border-[#426078] bg-[#0a1d2c]" role="img" aria-label={aligned ? 'Six aligned solar survey tiles in a calibrated map grid' : 'Six raw flight tiles before alignment'}>
        <defs><pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="#355772" strokeWidth=".75" /></pattern></defs>
        <rect width="600" height="225" fill={`url(#${gridId})`} />
        <path d="M112 22h384v180H112Z" fill="none" stroke="#96b0c3" strokeWidth="1" strokeDasharray="4 5" />
        {coordinates.map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}>
          <motion.g initial={still ? false : { x: offsets[i][0], y: offsets[i][1], rotate: offsets[i][2] }} animate={{ x: aligned ? 0 : offsets[i][0], y: aligned ? 0 : offsets[i][1], rotate: aligned ? 0 : offsets[i][2] }} transition={{ duration: still ? 0 : .43, delay: aligned && !still ? i * .04 : 0 }}>
            <rect x="1" y="1" width="126" height="88" rx="2" fill={i % 2 ? '#263e48' : '#2d464c'} stroke={aligned ? '#8faea8' : '#f2ae59'} />
            {Array.from({ length: 5 }, (_, row) => <g key={row}><path d={`M8 ${16 + row * 13}h110`} stroke="#7e865f" strokeWidth="11" /><path d={`M10 ${15 + row * 13}h100`} stroke="#1b354b" strokeWidth="7" strokeDasharray="13 3" /><path d={`M10 ${15 + row * 13}h100`} stroke="#9bb0bc" strokeWidth="1" strokeDasharray="13 3" /></g>)}
          </motion.g>
        </g>)}
        <path d="M300 10v206M101 112h407" stroke="#ffca70" strokeDasharray="6 5" opacity={aligned ? .93 : .23} /><circle cx="300" cy="112" r="6.5" fill="#f59e0b" stroke="#fff1ce" strokeWidth="2" />
      </svg>
    </div>
    <div className={`${instrument} flex flex-col justify-center gap-3`}>
      <div><div className={`${technical} text-[#b8cede]`}><MapPin size={15} className="mr-1 inline" /> GPS RTK coordinates</div><div className="mt-1 font-mono text-base font-bold text-[#ffdc98]">28.6139° N, 77.2090° E</div></div>
      <div className="grid gap-2 border-y border-[#426078] py-3 text-sm">
        <div className="flex items-center justify-between gap-2"><span>Lens distortion correction</span><span className={badge}>{aligned ? 'APPLIED' : 'PENDING'}</span></div>
        <div className="flex items-center justify-between gap-2"><span>Irradiance normalization</span><span className={badge}>940 W/m²</span></div>
      </div>
      <button type="button" aria-pressed={aligned} onClick={() => setAligned(previous => !previous)} className={`${control} self-start border-[#7997ab] bg-[#183a52] text-white hover:bg-[#284c65]`}><Crosshair size={16} />{aligned ? 'Show uncorrected tiles' : 'Align survey tiles'}</button>
    </div>
  </div>
}

function ModuleHeatmap({ hot, segmentation }: { hot: boolean; segmentation: boolean }) {
  return <svg viewBox="0 0 176 103" className="mt-2 block w-full rounded-sm bg-[#211631]" role="img" aria-label={hot ? 'Defective module with a concentrated hotspot' : 'Healthy module at reference temperature'}>
    {Array.from({ length: 36 }, (_, i) => {
      const x = i % 9, y = Math.floor(i / 9), distance = Math.hypot(x - 6, y - 1)
      const fill = !hot || distance > 2.4 ? ['#302051', '#432860', '#51306a'][i % 3] : distance < .1 ? '#fff0a1' : distance <= 1 ? '#f57926' : distance < 1.5 ? '#cc365b' : '#743871'
      return <rect key={i} x={8 + x * 18} y={8 + y * 22} width="16" height="20" rx="1" fill={fill} stroke="#ac8cb8" strokeWidth=".35" />
    })}
    {segmentation && <rect x={hot ? 97 : 7} y={hot ? 23 : 7} width={hot ? 54 : 162} height={hot ? 36 : 88} rx="2" fill="none" stroke={hot ? '#fff1a0' : '#b6dbef'} strokeWidth="2" strokeDasharray="5 3" />}
  </svg>
}

function Segmentation({ still }: { still: boolean }) {
  const [segmentation, setSegmentation] = useState(true)
  return <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
    <div className={instrument}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-base font-bold">AI Neural Segmentation &amp; ΔT Heatmap Comparison</h4><button type="button" aria-pressed={segmentation} onClick={() => setSegmentation(on => !on)} className={`${control} border-[#7997ab] bg-[#183a52] text-white hover:bg-[#284c65]`}><ScanLine size={16} /> Overlay {segmentation ? 'on' : 'off'}</button></div>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:gap-3">{[false, true].map(hot => <div className="min-w-0 rounded border border-[#426078] bg-[#142e45] px-2 pt-2 pb-1.5" key={String(hot)}><div className="flex flex-wrap items-center justify-between gap-x-2"><span className="text-sm font-semibold">{hot ? 'Defective module' : 'Healthy reference'}</span><span className={`${technical} ${hot ? 'text-[#ffda92]' : 'text-[#bee1f5]'}`}>{hot ? peak : base}°C</span></div><ModuleHeatmap hot={hot} segmentation={segmentation} /></div>)}</div>
    </div>
    <div className={`${instrument} flex flex-col justify-center gap-3`}>
      <div className="flex flex-wrap items-baseline justify-between gap-1"><span className={`${technical} text-[#b8cede]`}>Temperature delta</span><strong className="font-mono text-xl text-[#ffdc98]">ΔT = +{delta}°C</strong></div>
      <div className="h-2 rounded-full bg-[#25435a]" role="img" aria-label="Temperature delta of 44.4 degrees Celsius on an illustrative 50 degree scale"><motion.div className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#7651a2,#dc517a,#ffb44f)]" style={{ width: '88.8%' }} initial={still ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: still ? 0 : .65 }} /></div>
      <div className="grid gap-2.5 border-t border-[#426078] pt-3"><div><span className={`${technical} block text-[#b8cede]`}>Demonstration finding</span><span className="mt-1 inline-block rounded border border-[#ae6273] bg-[#3b2237] px-2 py-1 text-sm font-bold text-[#ffb6b9]">Suspected hot spot</span></div><div className="flex items-center justify-between gap-2 text-sm"><span>Field validation</span><strong className="font-mono text-[#ffdc98]">Pending</strong></div></div>
    </div>
  </div>
}

const csv = `asset,cell,reference_c,hotspot_c,delta_c,estimated_kwh_year\n${record.mapping},${record.cell},${base},${peak},${delta},${record.estimatedLoss}`
const geojson = JSON.stringify({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [77.2090, 28.6139] },
  properties: { asset: record.mapping, cell: record.cell, delta_c: Number(delta), estimated_kwh_year: record.estimatedLoss, simulated: true },
}, null, 2)

function saveText(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function OutputCard() {
  const [format, setFormat] = useState<'PDF' | 'CSV' | 'GeoJSON'>('PDF')
  return <div className="grid gap-3 lg:grid-cols-[1fr_1.35fr]">
    <div className={instrument}>
      <h4 className="text-base font-bold">Automated Engineering Output Card</h4>
      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="All three camera angles verified">{['01', '02', '03'].map(angle => <span className={badge} key={angle}><CheckCircle2 size={14} className="text-[#a6dfb8]" /> Angle {angle}</span>)}</div>
      <div className="mt-2 text-sm font-bold text-[#b7e7c8]">{record.angles}/3 Angles Verified</div>
      <div className="mt-3 grid gap-2 border-t border-[#426078] pt-3">
        <div><span className={`${technical} block text-[#b8cede]`}>String / inverter mapping</span><span className="font-mono text-sm font-bold">{record.mapping}</span></div>
        <div><span className={`${technical} block text-[#b8cede]`}>Estimated energy loss</span><span className="font-mono text-lg font-bold text-[#ffdc98]">{record.estimatedLoss} kWh/year</span><p className="text-sm text-[#c1d5e3]">Sample estimate: 0.18 kW × 1,600 equivalent hours.</p></div>
      </div>
    </div>
    <div className={instrument}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-base font-bold">Export preview</h4><div role="group" aria-label="Export format" className="flex flex-wrap gap-1">
        {(['PDF', 'CSV', 'GeoJSON'] as const).map(value => <button type="button" key={value} aria-pressed={format === value} aria-controls="export-preview" onClick={() => setFormat(value)} className={`${control} ${format === value ? 'border-[#edac43] bg-amber text-ink' : 'border-[#617d91] bg-[#112d43] text-white hover:bg-[#284c65]'}`}>{value}</button>)}
      </div></div>
      <div id="export-preview" className="mt-2 grid min-h-[126px] content-center rounded border border-[#426078] bg-[#0c2235] p-2.5 sm:px-3">
        {format === 'PDF' ? <div className="grid gap-2"><div className="flex items-start gap-2"><FileText size={19} className="mt-0.5 shrink-0 text-[#ffdc98]" /><div><div className="text-sm font-bold">PV-01 Thermal Inspection Report</div><div className="font-mono text-xs text-[#c1d5e3]">CELL C16 / ΔT +{delta}°C / PDF</div></div></div><PdfDownloadButton className="justify-self-start border-[#7391a8] bg-[#eff5f9] text-ink hover:bg-white" statusClassName="empty:hidden text-[#c4ecd3]" /></div> : <>
          <pre tabIndex={0} aria-label={`${format} export contents`} className="max-h-[104px] overflow-auto whitespace-pre-wrap break-all font-mono text-xs text-[#d1e7f5]">{format === 'CSV' ? csv : geojson}</pre>
          <button className={`${control} mt-1 justify-self-start border-[#7391a8] bg-[#eff5f9] text-ink hover:bg-white`} type="button" onClick={() => format === 'CSV' ? saveText('PV01_Findings.csv', csv, 'text/csv;charset=utf-8') : saveText('PV01_Findings.geojson', geojson, 'application/geo+json')}><Download size={16} /> Download {format}</button>
        </>}
      </div>
    </div>
  </div>
}

export default function PipelineVisualizer({ stage }: { stage: number }) {
  const still = !!useReducedMotion()
  return <div className="border-t border-[#456078] bg-[#0b2133] px-3 py-4 text-[#edf6fb] sm:px-5 sm:py-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2"><Activity size={17} className="text-[#ffd082]" /><h3 className="text-base font-extrabold sm:text-lg">Live Pipeline Visualizer</h3></div>
      <span className={`${badge} text-[#dbece2]`}><Radio size={14} className="text-[#a6dfb8]" /> Simulated data <span aria-hidden="true">/</span> 0{stage + 1}</span>
    </div>
    <motion.div key={stage} initial={still ? false : { opacity: .65, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: still ? 0 : .24 }}>
      {stage === 0 && <Sensor still={still} />}
      {stage === 1 && <Orthomosaic still={still} />}
      {stage === 2 && <Segmentation still={still} />}
      {stage === 3 && <OutputCard />}
    </motion.div>
  </div>
}
