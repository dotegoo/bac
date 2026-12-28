import { useLayoutEffect, useRef } from 'react'
import type { Filter } from '../data/filter'
import type { Subject } from '../data/subjects'
import { buildHash } from '../route'

interface Props {
  subjects: Subject[]
  activeId: string
  filter: Filter
}

export function SubjectTabs({ subjects, activeId, filter }: Props) {
  const list = useRef<HTMLUListElement>(null)

  // On phones the tabs scroll sideways; keep the active one on screen. The web
  // font changes the tab widths, so centre again once it has loaded.
  useLayoutEffect(() => {
    let current = true
    function centreActive() {
      const ul = list.current
      const active = ul?.querySelector('[aria-current]')
      if (!current || !ul || !active) return
      const box = ul.getBoundingClientRect()
      const tab = active.getBoundingClientRect()
      ul.scrollLeft += tab.left + tab.width / 2 - (box.left + box.width / 2)
    }
    centreActive()
    document.fonts.ready.then(centreActive)
    return () => {
      current = false
    }
  }, [activeId, subjects.length])

  return (
    <nav className="subjects" aria-label="Materii">
      <ul ref={list}>
        {subjects.map((s) => (
          <li key={s.id}>
            <a
              href={buildHash({ subjectId: s.id, filter })}
              aria-current={s.id === activeId ? 'page' : undefined}
            >
              {s.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
