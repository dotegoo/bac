import './App.css'
import { FilterBar } from './components/FilterBar'
import { PaperList } from './components/PaperList'
import { SubjectTabs } from './components/SubjectTabs'
import { visibleSubjects, visibleTracks, type Filter } from './data/filter'
import { EXAM_LABELS } from './data/subjects'
import { buildHash, navigate, saveFilter, useRoute, type Route } from './route'

/** A filter can hide what the URL points to; fall back to the first match. */
function resolve({ subjectId, trackId, filter }: Route) {
  const subjects = visibleSubjects(filter)
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0]
  const tracks = visibleTracks(subject, filter)
  const track = tracks.find((t) => t.id === trackId) ?? tracks[0]
  return { subjects, subject, tracks, track }
}

function App() {
  const route = useRoute()
  const { filter } = route
  const { subjects, subject, tracks, track } = resolve(route)

  function changeFilter(next: Filter) {
    const target = resolve({ subjectId: subject.id, trackId: track.id, filter: next })
    saveFilter(next)
    navigate({
      subjectId: target.subject.id,
      trackId: target.track.id,
      filter: next,
    })
  }

  return (
    <>
      <header>
        <h1>Bacu'</h1>
        <p>Subiecte și bareme de Bacalaureat, pe materii și specializări.</p>
        <FilterBar filter={filter} onChange={changeFilter} />
      </header>

      <SubjectTabs subjects={subjects} activeId={subject.id} filter={filter} />

      <main>
        <div className="subject-head">
          <h2>{subject.name}</h2>
          <p>{EXAM_LABELS[subject.exam]}</p>
        </div>

        <nav className="tracks" aria-label={`Categorii la ${subject.name}`}>
          <ul>
            {tracks.map((t) => (
              <li key={t.id}>
                <a
                  href={buildHash({ subjectId: subject.id, trackId: t.id, filter })}
                  aria-current={t.id === track.id ? 'page' : undefined}
                >
                  {t.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {track.note && <p className="track-note">{track.note}</p>}

        <PaperList subjectId={subject.id} trackId={track.id} />
      </main>
    </>
  )
}

export default App
