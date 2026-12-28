/**
 * Rebuilds src/data/papers.json. Run it after each exam session: npm run papers
 *
 * The Ministry's archive (subiecte.edu.ro) names its files consistently, e.g.
 * E_d_Informatica_2025_sp_MI_C_var_04_LRO.pdf. edupedu.ro re-publishes them
 * under the same names, one PDF per paper, so the name tells us the subject,
 * the year and whether it is a paper (var) or a marking scheme (bar).
 * variante-mate.ro completes the maths papers.
 *
 * Behind a proxy, run it with NODE_USE_ENV_PROXY=1.
 */
import { writeFileSync } from 'node:fs'

const MEDIA_API = 'https://www.edupedu.ro/wp-json/wp/v2/media'
const MATHS = 'https://variante-mate.ro'
const OUTPUT = new URL('../src/data/papers.json', import.meta.url)

async function request(url, options = {}) {
  let error
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(25_000) })
      if (response.status < 500 && response.status !== 429) return response
      error = new Error(`HTTP ${response.status}`)
    } catch (e) {
      error = e
    }
    await new Promise((done) => setTimeout(done, 1000 * (attempt + 1)))
  }
  throw new Error(`${url}: ${error.message}`)
}

/** Runs `work` over `items`, a few at a time to stay polite to the servers. */
async function inParallel(items, work, limit = 16) {
  const queue = [...items]
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (queue.length) await work(queue.shift())
    }),
  )
}

// ---- edupedu.ro -----------------------------------------------------------

const TRACKS = [
  [/^E_a_romana_real/i, 'romana/real'],
  [/^E_a_romana_uman/i, 'romana/uman'],
  [/^E_c_matematica_M_mate-?_?info/i, 'matematica/mate-info'],
  [/^E_c_matematica_M_st-?_?nat/i, 'matematica/stiinte-naturii'],
  [/^E_c_istorie/i, 'istorie/uman'],
  [/^E_d_informatica_.*_MI_/i, 'informatica/mate-info'],
  [/^E_d_informatica_.*_SN_/i, 'informatica/stiinte-naturii'],
  [/^E_d_fizica_teoretic/i, 'fizica/teoretic'],
  [/^E_d_bio_veg/i, 'biologie/vegetala-animala'],
  [/^E_d_anat/i, 'biologie/anatomie'],
  [/^E_d_chimie_organica/i, 'chimie/organica'],
  [/^E_d_chimie_anorganica/i, 'chimie/anorganica'],
  [/^E_d_logica/i, 'logica/uman'],
  [/^E_d_geografie/i, 'geografie/uman'],
  [/^E_d_psihologie/i, 'psihologie/uman'],
  [/^E_d_filosofie/i, 'filosofie/uman'],
  [/^E_d_sociologie/i, 'sociologie/uman'],
  [/^E_d_economie/i, 'economie/uman'],
]

// Translations for minority-language schools (LMA, LGE...), mocks for the 11th
// grade, and mocks written by a single county rather than the Ministry.
const NOT_OURS = /minoritat|_L(?!RO)[A-Z]{2}(?![A-Za-z])|_XI_|judeteana|_(ian|febr?|apr|dec)[_-]20/

function classify({ source_url, date, link }) {
  const name = decodeURIComponent(source_url.split('/').pop())
    .replace(/\.pdf$/i, '')
    .replace(/-\d+$/, '') // "-1" is added when the same file is uploaded twice
  if (NOT_OURS.test(name)) return null

  const track = TRACKS.find(([pattern]) => pattern.test(name))?.[1]
  const year = Number(name.match(/_(20\d\d)(?=_|$)/)?.[1])
  const part = name.match(/_(var|bar|test)_?(?:0?(\d+)|(model|simulare))(?=_|$)/i)
  if (!track || !year || !part) return null

  const [, type, number, named] = part
  const uploaded = { year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) }
  const article = new URL(link).pathname

  let session
  if (named) session = named.toLowerCase()
  else if (/^test$/i.test(type) || /_test_/i.test(name)) session = 'antrenament'
  else if (uploaded.year !== year) return null
  else if (/special/.test(article) || uploaded.month === 5) session = 'speciala'
  else if (uploaded.month === 6 || uploaded.month === 7) session = 'vara'
  else if (uploaded.month === 8 || uploaded.month === 9) session = 'toamna'
  else return null // numbered papers outside the exam months are county mocks

  return {
    track,
    year,
    session,
    number: number ? Number(number) : 0,
    language: /_P(ascal)?(?=_|$)/i.test(name) ? 'Pascal' : /_C(?=_|$)/.test(name) ? 'C/C++' : '',
    kind: /^bar$/i.test(type) ? 'marking' : 'subject',
    // The CDN and the main site serve the same uploads.
    url: source_url.replace('//cdn.edupedu.ro/', '//www.edupedu.ro/'),
    date,
  }
}

async function fromEdupedu() {
  const files = []
  const load = async ({ prefix, page }) => {
    const query = new URLSearchParams({
      search: prefix,
      mime_type: 'application/pdf',
      per_page: '100',
      page: String(page),
    })
    const response = await request(`${MEDIA_API}?${query}`)
    if (!response.ok) throw new Error(`${prefix} page ${page}: HTTP ${response.status}`)
    files.push(...(await response.json()))
    return Number(response.headers.get('x-wp-totalpages'))
  }
  const rest = []
  for (const prefix of ['E_a_', 'E_c_', 'E_d_']) {
    const pages = await load({ prefix, page: 1 })
    for (let page = 2; page <= pages; page++) rest.push({ prefix, page })
  }
  await inParallel(rest, load, 5)
  return files.map(classify).filter(Boolean)
}

// ---- variante-mate.ro -----------------------------------------------------

const MATHS_PAGES = ['mateinfo', 'stiintele-naturii'].flatMap((track) => [
  `/bacalaureat/modele-subiecte-matematica-bac-${track}`,
  `/bacalaureat/subiecte-bac-matematica-${track}-sesiunea-iunie-iulie`,
  `/bacalaureat/subiecte-bac-matematica-${track}-sesiunea-august`,
])

function classifyMaths(url) {
  const name = url.split('/').pop()
  const year = Number(name.match(/20\d\d/)?.[0])
  // Before 2013 the exam was split into other maths programmes.
  if (/rezolv/i.test(name) || !(year >= 2013)) return null

  const track = /mate-?_?info/i.test(name)
    ? 'matematica/mate-info'
    : /st(iintele)?-?_?nat/i.test(name)
      ? 'matematica/stiinte-naturii'
      : null
  const session = /model/i.test(name)
    ? 'model'
    : /special|olimpici/i.test(name)
      ? 'speciala'
      : /iunie|iulie/i.test(name)
        ? 'vara'
        : /august/i.test(name)
          ? 'toamna'
          : null
  if (!track || !session) return null
  return {
    track,
    year,
    session,
    number: /rezerva/i.test(name) ? 1 : 0,
    reserve: /rezerva/i.test(name),
    language: '',
    kind: /barem|_bar_/i.test(name) ? 'marking' : 'subject',
    url,
    date: '',
  }
}

async function fromVarianteMate() {
  const links = new Set()
  await inParallel(MATHS_PAGES, async (path) => {
    const response = await request(MATHS + path)
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
    const html = await response.text()
    for (const [, href] of html.matchAll(/href="([^"]*\/descarca\/[^"]+)"/g)) {
      links.add(new URL(href, MATHS + path).href)
    }
  })
  return [...links].map(classifyMaths).filter(Boolean)
}

// ---- merging --------------------------------------------------------------

async function servesPdf(url) {
  if (!url.startsWith(MATHS)) {
    const response = await request(url, { method: 'HEAD' })
    return response.ok && response.headers.get('content-type')?.includes('pdf')
  }
  // variante-mate.ro shows the PDF inside a page, and answers 200 even for
  // pages that do not exist, so look for the document itself.
  const response = await request(url)
  return response.ok && /viewer\?url=[^"&]+\.pdf/i.test(await response.text())
}

async function dropDeadLinks(files) {
  const alive = new Set()
  const dead = []
  await inParallel(new Set(files.map((f) => f.url)), async (url) => {
    const ok = await servesPdf(url).catch(() => false)
    if (ok) alive.add(url)
    else dead.push(url)
  })
  console.log(`Checked ${alive.size + dead.length} links, dropped ${dead.length}`)
  for (const url of dead) console.log(`  ${url}`)
  return files.filter((f) => alive.has(f.url))
}

/** Pairs each paper with its marking scheme, grouped by track, year and session. */
function pairUp(files) {
  const sessions = new Map()
  // Newest upload last, so that a corrected file replaces the original.
  for (const file of [...files].sort((a, b) => a.date.localeCompare(b.date))) {
    const key = [file.track, file.year, file.session].join('|')
    if (!sessions.has(key)) sessions.set(key, new Map())
    const papers = sessions.get(key)
    const id = `${file.number}|${file.language}`
    papers.set(id, { ...papers.get(id), ...file, [file.kind]: file.url })
  }
  for (const [key, papers] of sessions) {
    // Informatics has one marking scheme for both programming languages.
    for (const [id, paper] of papers) {
      if (paper.language) continue
      const versions = [...papers.values()].filter((p) => p.language && p.number === paper.number)
      if (!versions.length) continue
      for (const version of versions) version.marking ??= paper.marking
      papers.delete(id)
    }
    sessions.set(key, [...papers.values()])
  }
  return sessions
}

const isComplete = (papers) => papers.every((p) => p.subject && p.marking)

function label(paper, siblings) {
  const parts = []
  if (paper.session === 'antrenament') parts.push(`testul ${paper.number}`)
  else if (paper.reserve) parts.push('variantă de rezervă')
  else if (new Set(siblings.map((p) => p.number)).size > 1 && paper.number) {
    parts.push(`varianta ${paper.number}`)
  }
  if (paper.language) parts.push(paper.language)
  return parts.join(', ') || undefined
}

const [edupedu, maths] = await Promise.all([fromEdupedu(), fromVarianteMate()])
const [sessions, mathsSessions] = (
  await Promise.all([dropDeadLinks(edupedu), dropDeadLinks(maths)])
).map(pairUp)
for (const [key, papers] of mathsSessions) {
  if (!sessions.has(key) || (!isComplete(sessions.get(key)) && isComplete(papers))) {
    sessions.set(key, papers)
  }
}

const papers = [...sessions.values()]
  .flatMap((group) =>
    group.map((p) => ({
      track: p.track,
      year: p.year,
      session: p.session,
      variant: label(p, group),
      subject: p.subject,
      marking: p.marking,
    })),
  )
  .sort(
    (a, b) =>
      a.track.localeCompare(b.track) ||
      b.year - a.year ||
      a.session.localeCompare(b.session) ||
      (a.variant ?? '').localeCompare(b.variant ?? '', 'ro', { numeric: true }),
  )

writeFileSync(OUTPUT, `[\n${papers.map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n`)
console.log(`Wrote ${papers.length} papers.`)
