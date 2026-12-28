import { useMemo, useSyncExternalStore } from 'react'
import { NO_FILTER, parseFilter, type Filter } from './data/filter'

/**
 * The hash is the single source of truth, e.g.
 *   #/matematica/mate-info?profil=real&specializare=mate-info
 * so every view can be bookmarked and shared, also on GitHub Pages.
 */
export interface Route {
  subjectId?: string
  trackId?: string
  filter: Filter
}

const STORAGE_KEY = 'bac-filter'

function savedFilter(): Filter {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return parseFilter(saved?.profile, saved?.spec)
  } catch {
    return NO_FILTER
  }
}

export function saveFilter(filter: Filter) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filter))
  } catch {
    // Storage can be blocked; the filter still lives in the URL.
  }
}

export function parseHash(hash: string): Route {
  const [path, query] = hash.replace(/^#\/?/, '').split('?')
  if (!path && !query) return { filter: savedFilter() }
  const [subjectId, trackId] = path.split('/').filter(Boolean)
  const params = new URLSearchParams(query)
  return {
    subjectId,
    trackId,
    filter: parseFilter(params.get('profil'), params.get('specializare')),
  }
}

export function buildHash({ subjectId, trackId, filter }: Route): string {
  const params = new URLSearchParams()
  if (filter.profile) params.set('profil', filter.profile)
  if (filter.spec) params.set('specializare', filter.spec)
  const path = [subjectId, trackId].filter(Boolean).join('/')
  const query = params.toString()
  return `#/${path}${query ? `?${query}` : ''}`
}

/**
 * Browsers fire hashchange asynchronously, long enough for a controlled radio
 * button to flick back to its old value, so tell subscribers right away.
 */
export function navigate(route: Route) {
  window.location.hash = buildHash(route)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return useMemo(() => parseHash(hash), [hash])
}
