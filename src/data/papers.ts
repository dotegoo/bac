import data from './papers.json'

export const SESSIONS = {
  model: 'Model',
  simulare: 'Simulare',
  speciala: 'Sesiunea specială',
  vara: 'Sesiunea iunie-iulie',
  toamna: 'Sesiunea august-septembrie',
  antrenament: 'Teste de antrenament',
} as const

export type SessionId = keyof typeof SESSIONS

export interface Paper {
  /** "<subject id>/<track id>" */
  track: string
  year: number
  session: SessionId
  /** Tells apart papers of the same session, e.g. "C/C++" and "Pascal". */
  variant?: string
  subject?: string
  marking?: string
}

const SESSION_ORDER = Object.keys(SESSIONS)
const papers = data as Paper[]

export interface YearGroup {
  year: number
  papers: Paper[]
}

/** Papers of one subcategory, newest year first and in school-year order within it. */
export function papersByYear(subjectId: string, trackId: string): YearGroup[] {
  const groups = new Map<number, Paper[]>()
  for (const paper of papers) {
    if (paper.track !== `${subjectId}/${trackId}`) continue
    const group = groups.get(paper.year)
    if (group) group.push(paper)
    else groups.set(paper.year, [paper])
  }
  return [...groups]
    .sort(([a], [b]) => b - a)
    .map(([year, list]) => ({
      year,
      papers: list.sort(
        (a, b) =>
          SESSION_ORDER.indexOf(a.session) - SESSION_ORDER.indexOf(b.session) ||
          (a.variant ?? '').localeCompare(b.variant ?? '', 'ro', { numeric: true }),
      ),
    }))
}
