import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const username = 'kasikoel'
const api = 'https://api.github.com'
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

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]))
}

async function req(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'kasikoel-profile-activity',
      Accept: url.startsWith(api) ? 'application/vnd.github+json' : 'text/html',
    },
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res
}

function parseCalendar(html) {
  const counts = new Map()
  for (const m of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const { for: cell } = attrs(m[1])
    const c = m[2].trim().match(/^(No|[\d,]+) contributions? on /)?.[1]
    if (cell && c) counts.set(cell, c === 'No' ? 0 : Number(c.replaceAll(',', '')))
  }
  const days = [...html.matchAll(/<td\b([^>]*data-date[^>]*)>/g)].map(([, tag]) => {
    const { id, 'data-date': date, 'data-level': level } = attrs(tag)
    return { date, count: counts.get(id) ?? 0, level: Number(level) }
  }).sort((a, b) => a.date.localeCompare(b.date))
  if (days.length < 360 || days.length > 375) {
    throw new Error(`Unexpected GitHub calendar markup (${days.length} days). Keeping previous SVG.`)
  }
  let longest = 0, run = 0
  for (const { count } of days) {
    run = count > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  let cursor = days.length - 1 - (days.at(-1).count === 0 ? 1 : 0)
  let current = 0
  while (cursor >= 0 && days[cursor].count > 0) { current++; cursor-- }
  return { days, current, longest, total: days.reduce((s, d) => s + d.count, 0) }
}

async function countOwnedPublicRepos() {
  let next = `${api}/users/${username}/repos?per_page=100&type=owner`
  let count = 0
  while (next) {
    const res = await req(next)
    const rows = await res.json()
    count += rows.filter((r) => !r.fork && !r.private).length
    next = res.headers.get('link')?.match(/<(https:\/\/api\.github\.com\/users\/kasikoel\/repos\?[^>]+)>; rel="next"/)?.[1] || ''
  }
  if (!count) throw new Error('No owned public repositories returned.')
  return count
}

export function renderActivitySvg({ calendar, repoCount, capturedAt }) {
  const palette = ['#353535', '#5C5C5C', '#8C8C8C', '#C8C8C8', '#F5F5F5']
  const startDate = new Date(calendar.days[0].date + 'T00:00:00Z')
  const offset = startDate.getUTCDay()
  const tiles = []
  const monthLabels = []
  let lastMonth = -1
  let lastLabelCol = -10

  calendar.days.forEach(({ count, date, level }, idx) => {
    const pos = offset + idx
    const col = Math.floor(pos / 7)
    const row = pos % 7
    const x = 408 + col * 8
    const y = 132 + row * 10.5
    tiles.push(`<rect x="${x}" y="${y}" width="6" height="8" rx="1" fill="${palette[level]}"><title>${esc(date)} · ${count} contributions</title></rect>`)
    const month = Number(date.slice(5, 7))
    if (month !== lastMonth && row === 0 && col - lastLabelCol >= 6 && col < 49) {
      const label = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'))
      monthLabels.push(`<text x="${x}" y="124" fill="#9A9A9A" font-size="9.5" font-family="${MONO}">${esc(label)}</text>`)
      lastMonth = month
      lastLabelCol = col
    }
  })

  const stats = [
    [String(calendar.total), 'Contributions'],
    [`${calendar.current}d`, 'Current streak'],
    [`${calendar.longest}d`, 'Longest streak'],
    [String(repoCount), 'Public repos'],
  ]
  const statEls = stats.map(([val, label], i) => {
    const x = 408 + i * 106
    return `<text x="${x}" y="82" fill="#F5F5F5" font-size="24" font-weight="700">${esc(val)}</text>
      <text x="${x}" y="100" fill="#C8C8C8" font-size="11">${esc(label)}</text>`
  }).join('\n    ')

  const legend = palette.map((fill, i) => `<rect x="${752 + i * 9}" y="213" width="6" height="6" rx="1" fill="${fill}"/>`).join('')
  const start = calendar.days[0].date
  const end = calendar.days.at(-1).date
  const snap = capturedAt.slice(0, 10)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="260" viewBox="0 0 880 260" role="img" aria-labelledby="t d" font-family="${FONT}">
  <title id="t">Track GitHub activity</title>
  <desc id="d">GitHub activity snapshot ${esc(snap)}: ${calendar.total} contributions, ${calendar.current}d current streak, ${calendar.longest}d longest streak, ${repoCount} owned public repositories.</desc>
  <rect x="0.5" y="0.5" width="879" height="259" rx="4" fill="#1C1C1C" stroke="#484848"/>
  <text x="40" y="76" fill="#9A9A9A" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="${MONO}">OPEN SOURCE</text>
  <text x="40" y="112" fill="#F5F5F5" font-size="28" font-weight="700" letter-spacing="-0.6">Track GitHub</text>
  <text x="40" y="144" fill="#F5F5F5" font-size="28" font-weight="700" letter-spacing="-0.6">activity</text>
  <text x="40" y="178" fill="#C8C8C8" font-size="14">Public contributions, streaks,</text>
  <text x="40" y="199" fill="#C8C8C8" font-size="14">and owned repositories — refreshed daily.</text>
  <rect x="384" y="26" width="468" height="208" rx="4" fill="#262626" stroke="#484848"/>
  <text x="408" y="52" fill="#F5F5F5" font-size="13" font-weight="600">GitHub activity</text>
  <text x="828" y="52" text-anchor="end" fill="#9A9A9A" font-size="10" font-family="${MONO}">kasikoel</text>
  ${statEls}
  ${monthLabels.join('\n  ')}
  ${tiles.join('')}
  <text x="408" y="220" fill="#9A9A9A" font-size="10" font-family="${MONO}">${esc(start)} to ${esc(end)} · ${esc(snap)}</text>
  <text x="746" y="220" text-anchor="end" fill="#9A9A9A" font-size="9.5">Less</text>
  ${legend}
  <text x="804" y="220" fill="#9A9A9A" font-size="9.5">More</text>
</svg>\n`
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url))
  const assetsDir = resolve(root, 'assets')
  await mkdir(assetsDir, { recursive: true })
  const [repoCount, contribRes] = await Promise.all([
    countOwnedPublicRepos(),
    req(`https://github.com/users/${username}/contributions`),
  ])
  const calendar = parseCalendar(await contribRes.text())
  const capturedAt = new Date().toISOString()
  await writeFile(resolve(assetsDir, 'github-activity.svg'), renderActivitySvg({ calendar, repoCount, capturedAt }))
  console.log(`Updated github-activity.svg: ${repoCount} owned repos, ${calendar.total} contributions, current=${calendar.current}d, longest=${calendar.longest}d`)
}
