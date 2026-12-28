import { SESSIONS, papersByYear, type Paper } from '../data/papers'

interface Props {
  subjectId: string
  trackId: string
}

function paperName(paper: Paper) {
  const session = SESSIONS[paper.session]
  return paper.variant ? `${session}, ${paper.variant}` : session
}

function PaperLink({ href, kind, paper }: { href: string; kind: 'Subiect' | 'Barem'; paper: Paper }) {
  return (
    <a
      className={kind === 'Subiect' ? 'paper-link' : 'paper-link marking'}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${kind} ${paper.year}, ${paperName(paper)}`}
    >
      {kind}
    </a>
  )
}

export function PaperList({ subjectId, trackId }: Props) {
  const years = papersByYear(subjectId, trackId)

  if (years.length === 0) {
    return (
      <p className="empty">
        Încă nu avem subiecte aici. Le găsești în{' '}
        <a href="http://subiecte.edu.ro/" target="_blank" rel="noreferrer">
          arhiva oficială a Ministerului Educației
        </a>
        .
      </p>
    )
  }

  return (
    <div className="years">
      {years.map(({ year, papers }) => (
        <section key={year} className="year">
          <h3>{year}</h3>
          <ul>
            {papers.map((paper) => (
              <li key={`${paper.session}-${paper.variant ?? ''}`}>
                <span className="paper-name">{paperName(paper)}</span>
                <span className="paper-links">
                  {paper.subject && <PaperLink href={paper.subject} kind="Subiect" paper={paper} />}
                  {paper.marking && <PaperLink href={paper.marking} kind="Barem" paper={paper} />}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
