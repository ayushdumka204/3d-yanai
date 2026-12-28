import { useState } from 'react'
import { ArrowDownToLine, Check, LoaderCircle } from 'lucide-react'
import { productName } from './content'

export const defaultReportSite = 'PV-01 / Sector 04'
export const samplePdfName = 'PV01_Thermal_Report.pdf'

async function downloadReport(site: string) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  pdf.setFillColor('#0f2942'); pdf.rect(0, 0, 210, 43, 'F')
  pdf.setTextColor('#ffffff'); pdf.setFontSize(20); pdf.text('Sample inspection report', 16, 24)
  pdf.setFontSize(10); pdf.text(`YANAI / ${productName} / DEMONSTRATION DATA / ${new Date().toLocaleDateString()}`, 16, 34)
  pdf.setTextColor('#0f2942')
  const siteText = pdf.splitTextToSize(`Site: ${site}`, 177)
  pdf.text(siteText, 16, 53)
  pdf.text('No inspection has been performed.', 16, 57 + siteText.length * 4)
  const base = 69 + siteText.length * 4
  const colors = ['#372354', '#4e2a6c', '#b33155', '#e96823', '#fff192']
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
    const d = Math.hypot(x - 5, y - 2)
    pdf.setFillColor(colors[d < .1 ? 4 : d < 1.1 ? 3 : d < 1.6 ? 2 : (x + y) % 2])
    pdf.rect(16 + x * 22.3, base + y * 12, 21.8, 11.5, 'F')
  }
  pdf.setDrawColor('#ffffff'); pdf.setLineWidth(.5); pdf.rect(16 + 5 * 22.3, base + 24, 21.8, 11.5)
  pdf.setFontSize(12); pdf.text('Module R04-M05 / Cell C16', 16, base + 71)
  pdf.setFontSize(10); pdf.text('Hotspot 78.6 C / Reference 34.2 C / Temperature difference +44.4 C', 16, base + 82)
  pdf.text('Bypass diode: suspected fault / Estimated loss: 0.18 kW', 16, base + 90)
  pdf.text('Previous sample: observed 57.6 C / reference 39.2 C / difference +18.4 C', 16, base + 100)
  pdf.text(pdf.splitTextToSize('Recommendation: Have a qualified PV technician verify the finding on site under comparable operating conditions before scheduling maintenance.', 176), 16, base + 116)
  pdf.save(samplePdfName)
}

export function PdfDownloadButton({ site = defaultReportSite, className = '', statusClassName = '', label = 'Download Sample PDF' }: { site?: string; className?: string; statusClassName?: string; label?: string }) {
  const [status, setStatus] = useState<'idle' | 'generating' | 'downloaded' | 'error'>('idle')
  const generating = status === 'generating'

  async function startDownload() {
    if (generating) return
    setStatus('generating')
    try {
      await new Promise<void>(resolve => { window.setTimeout(resolve, 220) })
      await downloadReport(site)
      setStatus('downloaded')
    } catch {
      setStatus('error')
    }
  }

  return <>
    <button type="button" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded border px-2.5 py-1.5 text-sm leading-tight font-bold disabled:cursor-wait ${className}`} disabled={generating} onClick={startDownload}>
      {generating ? <LoaderCircle size={16} className="shrink-0 motion-safe:animate-spin" /> : <ArrowDownToLine size={16} className="shrink-0" />}
      {generating ? 'Generating PDF...' : label}
    </button>
    <p role="status" className={`break-words text-sm leading-tight ${statusClassName}`}>
      {generating && <span className="sr-only">Generating PDF...</span>}
      {status === 'downloaded' && <><Check size={15} className="mr-1 inline" aria-hidden="true" />{samplePdfName} Downloaded</>}
      {status === 'error' && 'PDF could not be generated. Please try again.'}
    </p>
  </>
}
