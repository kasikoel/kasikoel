import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderActivitySvg } from './refresh-activity.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const assetsDir = resolve(root, 'assets')
await mkdir(assetsDir, { recursive: true })

// Style guide palette (6d8f09c5-ac41-4ead-af64-0a87b067c549.pdf)
const LIGHT = {
  page: '#FFFFFF',
  surface: '#F6F6F6',
  text: '#202020',
  muted: '#555555',
  subtle: '#737373',
  border: '#D9D9D9',
  accent: '#202020',
  accentText: '#FFFFFF',
}
const DARK = {
  page: '#1C1C1C',
  surface: '#262626',
  text: '#F5F5F5',
  muted: '#C8C8C8',
  subtle: '#9A9A9A',
  border: '#484848',
  accent: '#F5F5F5',
  accentText: '#1C1C1C',
}
const FONT = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace"

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function identiconGroup(x, y, size, bg = '#F6F6F6', fg = '#5AC1C2') {
  const s = size / 100
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect width="100" height="100" rx="14" fill="${bg}"/>
    <g fill="${fg}">
      <rect x="12" y="12" width="15" height="30"/>
      <rect x="73" y="12" width="15" height="30"/>
      <rect x="12" y="42" width="76" height="16"/>
      <rect x="12" y="72" width="15" height="16"/>
      <rect x="73" y="72" width="15" height="16"/>
    </g>
  </g>`
}

function svgWrap(w, h, title, desc, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d" font-family="${FONT}">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>
  ${body}
</svg>\n`
}

// 1. Editorial Hero Banner (light + dark)
function heroBanner(theme) {
  const c = theme === 'dark' ? DARK : LIGHT
  const idBg = theme === 'dark' ? '#262626' : '#F6F6F6'
  return svgWrap(
    880, 316,
    'Eliada Kasiko — Data and applied AI',
    'I build data platforms and applied AI systems. Recent work includes a retail data warehouse, a utility-bill validation pipeline, and a computer vision prototype.',
    `<rect x="0.5" y="0.5" width="879" height="315" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <line x1="0.5" y1="38" x2="879.5" y2="38" stroke="${c.border}"/>
    <text x="24" y="24" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="${MONO}">KASIKOEL / PROFILE</text>
    <text x="856" y="24" text-anchor="end" fill="${c.subtle}" font-size="10.5" font-weight="500" letter-spacing="1" font-family="${MONO}">DATA · APPLIED AI · ENGINEERING · RESEARCH</text>
    ${identiconGroup(414, 58, 52, idBg, '#5AC1C2')}
    <text x="440" y="160" text-anchor="middle" fill="${c.text}" font-size="50" font-weight="700" letter-spacing="-1.6">Eliada Kasiko</text>
    <text x="440" y="196" text-anchor="middle" fill="${c.muted}" font-size="22" font-weight="500" letter-spacing="-0.4">Data platforms and applied AI</text>
    <text x="440" y="232" text-anchor="middle" fill="${c.muted}" font-size="14.5" font-weight="400">I turn raw data into reliable systems and actionable insights — bringing together</text>
    <text x="440" y="253" text-anchor="middle" fill="${c.muted}" font-size="14.5" font-weight="400">data engineering, analytics, software development, and cybersecurity.</text>
    <line x1="0.5" y1="276" x2="879.5" y2="276" stroke="${c.border}"/>
    <text x="440" y="300" text-anchor="middle" fill="${c.subtle}" font-size="11" font-family="${MONO}">M.S. Data Analytics &amp; AI (NSU)   ·   B.S. CS &amp; Cybersecurity (UCA)   ·   Python · SQL · dbt · Power BI</text>`,
  )
}

// 2. Crisp monochrome buttons (4px radius, 1px border, zero shadow)
function buttonSvg(label, width, primary, theme) {
  const c = theme === 'dark' ? DARK : LIGHT
  const fill = primary ? c.accent : c.page
  const stroke = primary ? c.accent : c.border
  const textFill = primary ? c.accentText : c.text
  return svgWrap(
    width, 40,
    label,
    label,
    `<rect x="0.5" y="0.5" width="${width - 1}" height="39" rx="4" fill="${fill}" stroke="${stroke}"/>
    <text x="${width / 2}" y="25" text-anchor="middle" fill="${textFill}" font-size="13.5" font-weight="600">${esc(label)}</text>`,
  )
}

// 3. Featured projects grouped database table (light + dark)
function featuredTable(theme) {
  const c = theme === 'dark' ? DARK : LIGHT
  const groups = [
    ['Data platforms', [
      ['01', 'NorthStar Retail Intelligence', 'Data warehouse', 'Local test'],
      ['02', 'Historical customer records', 'dbt Core', 'Type 2'],
      ['03', 'Power BI measures', 'Analytics', 'Reconciled'],
      ['04', 'Utility Bill Verification', 'Data quality', 'Pipeline'],
      ['05', 'Provider-specific PDF parsing', 'Excel exports', 'Implemented'],
    ]],
    ['Applied AI', [
      ['06', 'Self-Aware Camera', 'Computer vision', 'Prototype'],
      ['07', 'Detection reliability scoring', 'Object detection', 'Prototype'],
      ['08', 'Forecasting and return-risk scoring', 'Machine learning', 'Experiment'],
    ]],
    ['Software development', [
      ['09', 'SimplifiedWaste', 'Collection platform', 'Prototype'],
      ['10', 'Scheduling and map workflows', 'GPS and maps', 'Prototype'],
      ['11', 'QR-coded bins and language settings', 'Platform features', 'Prototype'],
    ]],
  ]
  const w = 880
  let y = 86
  const rows = []
  for (const [groupName, items] of groups) {
    rows.push(`<rect x="1" y="${y}" width="${w - 2}" height="32" fill="${c.surface}"/>`)
    rows.push(`<line x1="1" y1="${y}" x2="${w - 1}" y2="${y}" stroke="${c.border}"/>`)
    rows.push(`<text x="24" y="${y + 21}" fill="${c.text}" font-size="11.5" font-weight="600">${esc(groupName)}<tspan dx="8" fill="${c.subtle}" font-weight="400" font-family="${MONO}">${items.length}</tspan></text>`)
    y += 32
    for (const [idx, title, area, stage] of items) {
      rows.push(`<line x1="1" y1="${y}" x2="${w - 1}" y2="${y}" stroke="${c.border}"/>`)
      rows.push(`<text x="24" y="${y + 24}" fill="${c.subtle}" font-size="11.5" font-family="${MONO}">${esc(idx)}</text>`)
      rows.push(`<text x="60" y="${y + 24}" fill="${c.text}" font-size="13.5" font-weight="500">${esc(title)}</text>`)
      rows.push(`<text x="518" y="${y + 24}" fill="${c.muted}" font-size="13">${esc(area)}</text>`)
      rows.push(`<text x="854" y="${y + 24}" text-anchor="end" fill="${c.text}" font-size="11.5" font-weight="500" font-family="${MONO}">${esc(stage)}</text>`)
      y += 38
    }
  }
  const h = y + 46
  return svgWrap(
    w, h,
    'kasikoel Featured projects',
    'Grouped table of 11 workstreams across Data platforms, Applied AI, and Software development.',
    `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <rect x="1" y="1" width="${w - 2}" height="52" rx="3" fill="${c.page}"/>
    <text x="24" y="32" fill="${c.text}" font-size="14.5" font-weight="600">kasikoel / Featured projects</text>
    <text x="854" y="32" text-anchor="end" fill="${c.subtle}" font-size="11" font-family="${MONO}">OVERVIEW · BY DOMAIN · RESEARCH</text>
    <line x1="1" y1="53" x2="${w - 1}" y2="53" stroke="${c.border}"/>
    <text x="60" y="74" fill="${c.subtle}" font-size="11" font-weight="600" font-family="${MONO}">TITLE</text>
    <text x="518" y="74" fill="${c.subtle}" font-size="11" font-weight="600" font-family="${MONO}">AREA</text>
    <text x="854" y="74" text-anchor="end" fill="${c.subtle}" font-size="11" font-weight="600" font-family="${MONO}">STAGE</text>
    ${rows.join('\n    ')}
    <line x1="1" y1="${y}" x2="${w - 1}" y2="${y}" stroke="${c.border}"/>
    <text x="440" y="${y + 28}" text-anchor="middle" fill="${c.muted}" font-size="12" font-weight="600" font-family="${MONO}">Python   ·   PostgreSQL   ·   dbt Core   ·   Power BI   ·   FastAPI   ·   GitHub</text>`,
  )
}

// 4. Split story 1 — NorthStar (light + dark)
function northstarCard(theme) {
  const c = theme === 'dark' ? DARK : LIGHT
  return svgWrap(
    880, 236,
    'Build a reliable data warehouse — NorthStar Retail Intelligence',
    'NorthStar Retail Intelligence is a locally tested PostgreSQL, dbt, and Power BI platform that reconciled 119,352 sales lines and preserved effective-dated customer history.',
    `<rect x="0.5" y="0.5" width="879" height="235" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <text x="40" y="54" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="${MONO}">DATA WAREHOUSE</text>
    <text x="40" y="88" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">Build a reliable</text>
    <text x="40" y="120" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">data warehouse</text>
    <text x="40" y="156" fill="${c.muted}" font-size="14">NorthStar Retail Intelligence is a locally tested</text>
    <text x="40" y="177" fill="${c.muted}" font-size="14">PostgreSQL, dbt, and Power BI platform for</text>
    <text x="40" y="198" fill="${c.muted}" font-size="14">historical retail analysis.</text>
    <rect x="440" y="28" width="400" height="180" rx="4" fill="${c.surface}" stroke="${c.border}"/>
    <text x="464" y="60" fill="${c.text}" font-size="16" font-weight="700">NorthStar Retail Intelligence</text>
    <text x="464" y="80" fill="${c.subtle}" font-size="11.5" font-family="${MONO}">Locally tested · 3 validation notes</text>
    <line x1="464" y1="96" x2="816" y2="96" stroke="${c.border}"/>
    <text x="464" y="120" fill="${c.text}" font-size="12.5" font-weight="600">Warehouse validation</text>
    <rect x="464" y="133" width="10" height="10" rx="2" fill="none" stroke="${c.text}" stroke-width="1.2"/>
    <text x="482" y="142" fill="${c.muted}" font-size="13">Reconciled 119,352 sales lines</text>
    <rect x="464" y="156" width="10" height="10" rx="2" fill="none" stroke="${c.text}" stroke-width="1.2"/>
    <text x="482" y="165" fill="${c.muted}" font-size="13">Preserved effective-dated customer history</text>
    <rect x="464" y="179" width="10" height="10" rx="2" fill="none" stroke="${c.text}" stroke-width="1.2"/>
    <text x="482" y="188" fill="${c.muted}" font-size="13">Forecasting and return-risk experiments</text>`,
  )
}

// 5. Split story 2 — SimplifiedWaste (light + dark)
function simplifiedwasteCard(theme) {
  const c = theme === 'dark' ? DARK : LIGHT
  const idBg = theme === 'dark' ? '#1C1C1C' : '#F6F6F6'
  return svgWrap(
    880, 236,
    'Coordinate waste collection — SimplifiedWaste',
    'Co-founded waste collection platform prototype covering household, collector, and administrator workflows, GPS maps, QR-coded bins, and language settings.',
    `<rect x="0.5" y="0.5" width="879" height="235" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <rect x="40" y="28" width="400" height="180" rx="4" fill="${c.surface}" stroke="${c.border}"/>
    <text x="64" y="54" fill="${c.subtle}" font-size="11.5" font-weight="600" font-family="${MONO}">PROTOTYPE · SIMPLIFIEDWASTE</text>
    <rect x="64" y="66" width="352" height="58" rx="4" fill="${c.page}" stroke="${c.border}"/>
    ${identiconGroup(78, 82, 24, idBg, '#5AC1C2')}
    <text x="114" y="88" fill="${c.text}" font-size="13" font-weight="600">Collection workflows</text>
    <text x="114" y="108" fill="${c.muted}" font-size="12">Scheduling, map, and GPS workflows.</text>
    <rect x="64" y="134" width="352" height="58" rx="4" fill="${c.page}" stroke="${c.border}"/>
    ${identiconGroup(78, 150, 24, idBg, '#5AC1C2')}
    <text x="114" y="156" fill="${c.text}" font-size="13" font-weight="600">Bin identification and language</text>
    <text x="114" y="176" fill="${c.muted}" font-size="12">QR-coded bins and language settings.</text>
    <text x="484" y="68" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="${MONO}">PRODUCT ENGINEERING</text>
    <text x="484" y="102" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">Coordinate waste</text>
    <text x="484" y="134" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">collection</text>
    <text x="484" y="168" fill="${c.muted}" font-size="14">I co-founded SimplifiedWaste, a waste collection</text>
    <text x="484" y="189" fill="${c.muted}" font-size="14">platform for households, collectors, and admins.</text>`,
  )
}

// 6. Dark split story 3 — Self-Aware Camera monochrome constellation
function selfAwareCameraDark() {
  const c = DARK
  const cx = 236, cy = 148
  const pts = [
    [136, 98], [194, 78], [286, 86], [344, 118], [352, 174],
    [304, 212], [220, 218], [148, 200], [116, 146], [260, 126],
  ]
  const lines = pts.map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#686868" stroke-width="1"/>`).join('')
  const ringLinks = pts.map(([x, y], i) => {
    const [nx, ny] = pts[(i + 1) % pts.length]
    return `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="#484848" stroke-width="0.8"/>`
  }).join('')
  const dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#F5F5F5"/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#686868" stroke-width="0.8"/>`).join('')
  return svgWrap(
    880, 286,
    'Score detection reliability — Self-Aware Camera',
    'Monochrome constellation diagram for Self-Aware Camera, which combines object detections with available device signals to return a detection trust score.',
    `<rect x="0.5" y="0.5" width="879" height="285" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <rect x="36" y="28" width="400" height="230" rx="4" fill="${c.surface}" stroke="${c.border}"/>
    <text x="56" y="52" fill="${c.muted}" font-size="11.5" font-weight="600" font-family="${MONO}">kasikoel · Self-Aware Camera</text>
    <line x1="36" y1="64" x2="436" y2="64" stroke="${c.border}"/>
    <line x1="56" y1="${cy}" x2="416" y2="${cy}" stroke="#333333" stroke-width="0.8"/>
    <line x1="${cx}" y1="74" x2="${cx}" y2="224" stroke="#333333" stroke-width="0.8"/>
    <ellipse cx="${cx}" cy="${cy}" rx="126" ry="70" fill="none" stroke="#3D3D3D" stroke-dasharray="2 4"/>
    <ellipse cx="${cx}" cy="${cy}" rx="74" ry="42" fill="none" stroke="#3D3D3D" stroke-dasharray="2 4"/>
    ${ringLinks}
    ${lines}
    ${dots}
    <circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#9A9A9A" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="6" fill="#F5F5F5"/>
    <line x1="36" y1="228" x2="436" y2="228" stroke="${c.border}"/>
    <text x="56" y="246" fill="${c.subtle}" font-size="10.5" font-family="${MONO}">01 DETECT   →   02 SCORE   →   03 LOG</text>
    <text x="484" y="84" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="${MONO}">APPLIED AI</text>
    <text x="484" y="118" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">Score detection</text>
    <text x="484" y="150" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">reliability</text>
    <text x="484" y="184" fill="${c.muted}" font-size="14">Self-Aware Camera combines object detections</text>
    <text x="484" y="205" fill="${c.muted}" font-size="14">with available device signals and returns a</text>
    <text x="484" y="226" fill="${c.muted}" font-size="14">detection trust score.</text>`,
  )
}

// 7. Dark Technical expertise panel (11 domains)
function expertisePanelDark() {
  const c = DARK
  const rows = [
    ['Programming languages', 'Python · TypeScript · JavaScript · SQL · Java · C++ · Bash'],
    ['Data engineering', 'dbt Core · ETL · dimensional modeling · Type 2 customer history'],
    ['Analytics & BI', 'Power BI · DAX · Excel · pandas · data reconciliation · semantic models'],
    ['AI and machine learning', 'scikit-learn · YOLOv8 · forecasting and anomaly detection experiments'],
    ['Databases', 'PostgreSQL · PostGIS · SQLite · Oracle SQL coursework'],
    ['Frontend development', 'React · Next.js · Streamlit'],
    ['Backend development', 'FastAPI · Flask · Node.js · Express'],
    ['Cloud computing', 'Supabase · hosted PostgreSQL coursework'],
    ['DevOps', 'Docker Compose configuration · GitHub Actions CI configuration'],
    ['Cybersecurity', 'Cyberphysical security · access controls · patch follow-up · least-privilege analytics'],
    ['Development tools', 'Git · GitHub · pytest'],
  ]
  const rowH = 38
  const startY = 132
  const h = startY + rows.length * rowH + 26
  const body = rows.map(([domain, stack], i) => {
    const y = startY + i * rowH
    return `<line x1="36" y1="${y}" x2="844" y2="${y}" stroke="${c.border}"/>
      <text x="52" y="${y + 24}" fill="${c.text}" font-size="13" font-weight="600">${esc(domain)}</text>
      <text x="246" y="${y + 24}" fill="${c.muted}" font-size="13">${esc(stack)}</text>`
  }).join('\n    ')
  return svgWrap(
    880, h,
    'Technical expertise',
    'Eleven domains of project and coursework experience from data modeling to secure software.',
    `<rect x="0.5" y="0.5" width="879" height="${h - 1}" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <text x="440" y="54" text-anchor="middle" fill="${c.text}" font-size="32" font-weight="700" letter-spacing="-0.8">Technical expertise</text>
    <text x="440" y="80" text-anchor="middle" fill="${c.muted}" font-size="14">Tools and methods from projects and coursework, from data modeling to secure software.</text>
    <rect x="36" y="100" width="808" height="${h - 126}" rx="4" fill="${c.surface}" stroke="${c.border}"/>
    <text x="52" y="122" fill="${c.text}" font-size="12" font-weight="600">kasikoel / Technical expertise</text>
    <text x="828" y="122" text-anchor="end" fill="${c.subtle}" font-size="10.5" font-family="${MONO}">SKILLS · TOOLS · COURSEWORK</text>
    ${body}`,
  )
}

// 8. Dark Research interests table + copy
function researchDark() {
  const c = DARK
  const areas = [
    ['Data quality', 'Reconciliation'],
    ['Anomaly detection', 'Synthetic BI data'],
    ['Machine learning', 'Unsupervised methods'],
    ['Artificial intelligence', 'Applied AI'],
    ['Business intelligence', 'Analytics'],
    ['Information systems', 'Decision support'],
    ['Knowledge management', 'Data and insights'],
  ]
  const rowH = 34
  const startY = 66
  const rows = areas.map(([area, focus], i) => {
    const y = startY + i * rowH
    return `<line x1="36" y1="${y}" x2="486" y2="${y}" stroke="${c.border}"/>
      <text x="52" y="${y + 22}" fill="${c.muted}" font-size="13">${esc(area)}</text>
      <text x="292" y="${y + 22}" fill="${c.text}" font-size="13" font-weight="500">${esc(focus)}</text>`
  }).join('\n    ')
  const h = startY + areas.length * rowH + 34
  return svgWrap(
    880, h,
    'Research interests',
    'Seven research areas and unpublished graduate manuscript comparing deterministic and unsupervised anomaly detection methods in synthetic BI transactions.',
    `<rect x="0.5" y="0.5" width="879" height="${h - 1}" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <rect x="36" y="34" width="450" height="${h - 68}" rx="4" fill="${c.surface}" stroke="${c.border}"/>
    <text x="52" y="55" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="0.8" font-family="${MONO}">RESEARCH AREA</text>
    <text x="292" y="55" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="0.8" font-family="${MONO}">FOCUS</text>
    ${rows}
    <text x="526" y="102" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="${MONO}">GRADUATE RESEARCH</text>
    <text x="526" y="136" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">Research</text>
    <text x="526" y="168" fill="${c.text}" font-size="28" font-weight="700" letter-spacing="-0.6">interests</text>
    <text x="526" y="204" fill="${c.muted}" font-size="14">My unpublished graduate manuscript compares</text>
    <text x="526" y="225" fill="${c.muted}" font-size="14">deterministic and unsupervised methods for</text>
    <text x="526" y="246" fill="${c.muted}" font-size="14">detecting anomalies in synthetic BI transactions.</text>`,
  )
}

// 9. Dark 3-column data workflows
function workflowsDark() {
  const c = DARK
  const cols = [
    ['01  Utility Bill Verification', ['Provider PDF', 'Deterministic validation', 'Excel export for Power BI']],
    ['02  NorthStar Retail Intelligence', ['PostgreSQL data', 'dbt dimensional models', 'Reconciled Power BI measures']],
    ['03  Self-Aware Camera', ['Object detections', 'Available device signals', 'Detection trust score']],
  ]
  const colSvg = cols.map(([heading, steps], idx) => {
    const x = 36 + idx * 276
    const boxes = steps.map((step, sIdx) => {
      const y = 132 + sIdx * 42
      return `<rect x="${x}" y="${y}" width="256" height="32" rx="4" fill="${c.surface}" stroke="${c.border}"/>
        <text x="${x + 12}" y="${y + 21}" fill="${c.text}" font-size="12.5" font-weight="500">${esc(step)}</text>`
    }).join('\n    ')
    return `<text x="${x}" y="118" fill="${c.text}" font-size="12.5" font-weight="600">${esc(heading)}</text>\n    ${boxes}`
  }).join('\n    ')
  return svgWrap(
    880, 286,
    'Build reliable data workflows',
    'Three workflow pipelines: Utility Bill Verification, NorthStar Retail Intelligence, and Self-Aware Camera.',
    `<rect x="0.5" y="0.5" width="879" height="285" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <text x="440" y="52" text-anchor="middle" fill="${c.text}" font-size="30" font-weight="700" letter-spacing="-0.7">Build reliable data workflows</text>
    <text x="440" y="78" text-anchor="middle" fill="${c.muted}" font-size="14">Reconcile utility bills, model historical retail data, and combine signals to score detections.</text>
    ${colSvg}`,
  )
}

// 10. Context preview cards (2-up, 430px wide)
function contextUtility(theme = 'light') {
  const c = theme === 'dark' ? DARK : LIGHT
  return svgWrap(
    430, 240,
    'Utility Bill Verification workflow preview',
    'Command preview showing Provider PDF received, validation of provider-specific fields, reconciling totals, and Excel export for Power BI.',
    `<rect x="0.5" y="0.5" width="429" height="239" rx="4" fill="${c.surface}" stroke="${c.border}"/>
    <rect x="20" y="20" width="390" height="200" rx="4" fill="#1C1C1C" stroke="#484848"/>
    <text x="40" y="54" fill="#9A9A9A" font-family="${MONO}" font-size="11.5"># Utility Bill Verification</text>
    <line x1="20" y1="68" x2="410" y2="68" stroke="#333333"/>
    <text x="40" y="96" fill="#F5F5F5" font-family="${MONO}" font-size="12">Provider PDF received</text>
    <text x="40" y="124" fill="#F5F5F5" font-family="${MONO}" font-size="12">Validate provider-specific fields</text>
    <text x="40" y="152" fill="#F5F5F5" font-family="${MONO}" font-size="12">Reconcile totals against workbook</text>
    <text x="40" y="180" fill="#C8C8C8" font-family="${MONO}" font-size="12">Export Excel tables for Power BI</text>`,
  )
}

function contextSimplifiedwaste(theme = 'light') {
  const c = theme === 'dark' ? DARK : LIGHT
  return svgWrap(
    430, 240,
    'SimplifiedWaste mobile prototype preview',
    'Two mobile frames illustrating Collections (schedule pickups, GPS workflow, QR bins) and Pickup details (collection schedule, map, language settings).',
    `<rect x="0.5" y="0.5" width="429" height="239" rx="4" fill="${c.surface}" stroke="${c.border}"/>
    <rect x="44" y="24" width="160" height="192" rx="10" fill="#1C1C1C" stroke="#484848"/>
    <text x="60" y="48" fill="#9A9A9A" font-size="10">9:41</text>
    <text x="60" y="76" fill="#F5F5F5" font-size="16" font-weight="700">Collections</text>
    <rect x="60" y="92" width="128" height="28" rx="4" fill="#262626" stroke="#484848"/>
    <text x="70" y="110" fill="#F5F5F5" font-size="10.5">Schedule pickups</text>
    <rect x="60" y="128" width="128" height="28" rx="4" fill="#262626" stroke="#484848"/>
    <text x="70" y="146" fill="#F5F5F5" font-size="10.5">Map &amp; GPS routes</text>
    <rect x="60" y="164" width="128" height="28" rx="4" fill="#262626" stroke="#484848"/>
    <text x="70" y="182" fill="#F5F5F5" font-size="10.5">Manage QR bins</text>
    <rect x="226" y="34" width="160" height="182" rx="10" fill="#1C1C1C" stroke="#484848"/>
    <text x="242" y="58" fill="#9A9A9A" font-size="10">9:41</text>
    <text x="242" y="86" fill="#F5F5F5" font-size="15" font-weight="700">Pickup details</text>
    <rect x="242" y="102" width="128" height="26" rx="4" fill="#262626" stroke="#484848"/>
    <text x="252" y="119" fill="#C8C8C8" font-size="10.5">Collection schedule</text>
    <rect x="242" y="136" width="128" height="26" rx="4" fill="#262626" stroke="#484848"/>
    <text x="252" y="153" fill="#C8C8C8" font-size="10.5">Map and GPS</text>
    <rect x="242" y="170" width="128" height="26" rx="4" fill="#262626" stroke="#484848"/>
    <text x="252" y="187" fill="#C8C8C8" font-size="10.5">Language settings</text>`,
  )
}

// 11. Editorial About & Education Card (replaces bordered HTML table)
function aboutCard(theme = 'light') {
  const c = theme === 'dark' ? DARK : LIGHT
  return svgWrap(
    880, 250,
    'About Eliada Kasiko and education',
    'Eliada Kasiko (kasikoel). Nova Southeastern University, M.S. in Data Analytics and Artificial Intelligence, GPA 4.00/4.00. University of Central Arkansas, B.S. in Computer Science and B.S. in Cybersecurity, December 2025.',
    `<rect x="0.5" y="0.5" width="879" height="249" rx="4" fill="${c.page}" stroke="${c.border}"/>
    <circle cx="110" cy="125" r="64" fill="${c.surface}" stroke="${c.border}"/>
    <g transform="translate(70 85) scale(0.8)" fill="#5AC1C2">
      <rect x="12" y="12" width="15" height="30"/>
      <rect x="73" y="12" width="15" height="30"/>
      <rect x="12" y="42" width="76" height="16"/>
      <rect x="12" y="72" width="15" height="16"/>
      <rect x="73" y="72" width="15" height="16"/>
    </g>
    <text x="212" y="64" fill="${c.text}" font-size="19" font-weight="600" letter-spacing="-0.3">“I’m passionate about data. I turn raw data into insights</text>
    <text x="212" y="90" fill="${c.text}" font-size="19" font-weight="600" letter-spacing="-0.3">people can act on and build software that keeps it reliable.”</text>
    <text x="212" y="120" fill="${c.text}" font-size="13" font-weight="600">Eliada Kasiko<tspan dx="10" fill="${c.subtle}" font-weight="400" font-family="${MONO}">@kasikoel</tspan></text>
    <line x1="212" y1="140" x2="840" y2="140" stroke="${c.border}"/>
    <text x="212" y="168" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="1" font-family="${MONO}">GRADUATE</text>
    <text x="212" y="190" fill="${c.text}" font-size="13.5" font-weight="600">Nova Southeastern University</text>
    <text x="212" y="210" fill="${c.muted}" font-size="12.5">M.S. Data Analytics &amp; AI · GPA 4.00/4.00</text>
    <text x="556" y="168" fill="${c.subtle}" font-size="10.5" font-weight="600" letter-spacing="1" font-family="${MONO}">UNDERGRADUATE · DEC 2025</text>
    <text x="556" y="190" fill="${c.text}" font-size="13.5" font-weight="600">University of Central Arkansas</text>
    <text x="556" y="210" fill="${c.muted}" font-size="12.5">B.S. Computer Science &amp; B.S. Cybersecurity</text>`,
  )
}

const dataPath = process.argv[2]
if (!dataPath) {
  console.error('Usage: node scripts/generate-assets.mjs <path-to-live-github-json>')
  process.exit(1)
}
const live = JSON.parse(await readFile(resolve(dataPath), 'utf8'))

const outputs = {
  'hero-banner-light.svg': heroBanner('light'),
  'hero-banner-dark.svg': heroBanner('dark'),
  'btn-portfolio-light.svg': buttonSvg('Explore my portfolio', 184, true, 'light'),
  'btn-portfolio-dark.svg': buttonSvg('Explore my portfolio', 184, true, 'dark'),
  'btn-github-light.svg': buttonSvg('View GitHub', 124, false, 'light'),
  'btn-github-dark.svg': buttonSvg('View GitHub', 124, false, 'dark'),
  'btn-contact-light.svg': buttonSvg('Portfolio and CV', 152, true, 'light'),
  'btn-contact-dark.svg': buttonSvg('Portfolio and CV', 152, true, 'dark'),
  'btn-linkedin-light.svg': buttonSvg('LinkedIn', 108, false, 'light'),
  'btn-linkedin-dark.svg': buttonSvg('LinkedIn', 108, false, 'dark'),
  'featured-projects-light.svg': featuredTable('light'),
  'featured-projects-dark.svg': featuredTable('dark'),
  'section-northstar-light.svg': northstarCard('light'),
  'section-northstar-dark.svg': northstarCard('dark'),
  'section-simplifiedwaste-light.svg': simplifiedwasteCard('light'),
  'section-simplifiedwaste-dark.svg': simplifiedwasteCard('dark'),
  'section-camera-dark.svg': selfAwareCameraDark(),
  'expertise-panel-dark.svg': expertisePanelDark(),
  'research-dark.svg': researchDark(),
  'github-activity.svg': renderActivitySvg(live),
  'workflows-dark.svg': workflowsDark(),
  'context-utility.svg': contextUtility('light'),
  'context-utility-dark.svg': contextUtility('dark'),
  'context-simplifiedwaste.svg': contextSimplifiedwaste('light'),
  'context-simplifiedwaste-dark.svg': contextSimplifiedwaste('dark'),
  'section-about-light.svg': aboutCard('light'),
  'section-about-dark.svg': aboutCard('dark'),
}

for (const [file, content] of Object.entries(outputs)) {
  await writeFile(resolve(assetsDir, file), content)
}
console.log(`Generated ${Object.keys(outputs).length} SVG assets in ${assetsDir}`)
