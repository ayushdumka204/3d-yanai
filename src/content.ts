import { Activity, Aperture, BarChart3, Camera, ClipboardCheck, CloudUpload, Crosshair, Database, Flame, Gauge, Layers3, ScanLine, ShieldAlert, ShieldCheck, TrendingDown, TrendingUp, Workflow, Zap } from 'lucide-react'

export const productName = "IoT Ninja Bird's Eye"

export const features = [
  [Crosshair, 'Accurate Hotspot Detection', 'Identify energy loss, hidden defects, and fire risks using AI-based thermal analysis'],
  [ScanLine, 'Per-Image Precision Analysis', 'Analyze each panel independently to eliminate mapping errors and ensure reliable results'],
  [Workflow, 'Automated & Repeatable Inspection', 'Consistent results with AI-driven analysis, real-time insights, and multi-image validation'],
] as const

export const steps = [
  [Camera, '1. Fly', 'Local drone crew captures thermal and visible-light images of the whole site.'],
  [CloudUpload, '2. Analyse', `Yanai runs ${productName} to stitch 540+ drone frames into one overview, flag suspected hot spots and locate each panel.`],
  [Crosshair, '3. Check and repair', 'Your O&M team goes straight to the marked panels, confirms the cause and fixes it.'],
  [ClipboardCheck, '4. Record and repeat', 'The owner gets a close-out record. The next flight, 6 months later, shows what changed.'],
] as const

export const impact = [
  [Zap, 'Recover Energy Loss', 'Identify hotspots and defects that reduce output and recover lost energy production'],
  [TrendingUp, 'Increase Revenue', 'Turn underperforming panels into optimized assets with actionable insights'],
  [ShieldCheck, 'Prevent Failures', 'Detect risks like overheating and defects before they cause major damage or downtime'],
  [Gauge, 'Faster Inspections', 'AI-driven inspections are significantly faster than manual methods'],
  [Crosshair, 'High Accuracy & Reliability', 'Consistent results with AI-based detection and multi-image validation'],
  [Layers3, 'Scalable Operations', 'Inspect large-scale solar farms efficiently with automated workflows'],
] as const

export const specs = [
  { icon: Database, name: 'Supported Data Inputs', rows: [
    ['Thermal Image Formats', 'Supports standard thermal and RGB image formats from drone inspections'],
    ['Data Sources', 'Drone-based thermal imagery and inspection datasets'],
    ['Temperature Analysis', 'ΔT-based temperature difference analysis for accurate hotspot detection'],
  ] },
  { icon: Workflow, name: 'Processing Workflow', rows: [
    ['Processing Efficiency', 'Optimized for fast inspection of large-scale solar plants'],
    ['Scalability', 'Suitable for utility-scale solar farms and distributed installations'],
    ['Deployment', 'Cloud-based AI processing platform'],
  ] },
  { icon: ScanLine, name: 'Detection Capabilities', points: ['Hotspot detection using ΔT analysis', 'Hidden defects and abnormal temperature patterns', 'Energy loss and underperforming modules', 'Panel-level anomaly identification', 'Multi-image validated defect detection', 'Repeatable and consistent inspection results'] },
  { icon: BarChart3, name: 'Reporting & Insights', rows: [
    ['Data Processing', 'Automated analysis from uploaded inspection data'],
    ['Inspection Reports', 'Detailed reports with hotspot locations and severity insights'],
    ['Insights Delivery', 'Actionable insights for maintenance and performance optimization'],
  ] },
]

export const risks = [
  [Flame, 'Weed shade', '01', 'Shaded cells resist the current from the rest of the string and heat up around the weeds.', 'Cut back growth and check again on the next flight'],
  [TrendingDown, 'Bypassed panel', '02', 'Two of three cell groups in this panel have dropped out, so about two-thirds of it runs warm.', 'Test the panel and use the image to support a claim with the manufacturer'],
  [ShieldAlert, 'Dead string', '03', 'A tripped breaker or broken cable leaves a whole string producing nothing. Every panel in it glows.', 'Reset, repair the cable or connector. Treat it as urgent'],
  [Activity, 'Dirt, storm, lightning & animal damage', '04', 'Dust and droppings act like shade. Storms, lightning and animals crack glass and cut wiring. A photo beside each thermal image tells the technician which one it is.', ''],
] as const

export const proof = [
  [Crosshair, 'ΔT-Based Detection', 'Objective hotspot detection using temperature difference (ΔT) instead of visual estimation'],
  [Aperture, 'Per-Image Analysis', 'Each image is analyzed independently to eliminate mapping errors and improve accuracy'],
  [Layers3, 'Multi-Image Validation', 'Hotspots are verified across multiple images to ensure reliable and consistent detection'],
  [ClipboardCheck, 'Fully Repeatable Results', 'Same data always produces the same result, removing human inconsistency'],
  [Workflow, 'AI-Powered Workflow', 'Automated processing from data upload to final inspection report'],
  [Gauge, 'Scalable for Large Plants', 'Efficiently inspect utility-scale solar farms with fast and automated workflows'],
] as const
