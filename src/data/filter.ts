import {
  SPECIALIZATIONS,
  SUBJECTS,
  type ProfileId,
  type SpecId,
  type Subject,
  type Track,
} from './subjects'

export interface Filter {
  profile: ProfileId | null
  spec: SpecId | null
}

export const NO_FILTER: Filter = { profile: null, spec: null }

/** Turns arbitrary input (URL, storage) into a filter that cannot contradict itself. */
export function parseFilter(profile: unknown, spec: unknown): Filter {
  const known = SPECIALIZATIONS.find((s) => s.id === spec)
  if (known) return { profile: known.profile, spec: known.id }
  if (profile === 'real' || profile === 'uman') return { profile, spec: null }
  return NO_FILTER
}

export function specsFor(filter: Filter): SpecId[] {
  if (filter.spec) return [filter.spec]
  return SPECIALIZATIONS.filter(
    (s) => !filter.profile || s.profile === filter.profile,
  ).map((s) => s.id)
}

export function visibleTracks(subject: Subject, filter: Filter): Track[] {
  const allowed = specsFor(filter)
  return subject.tracks.filter((t) => t.specs.some((s) => allowed.includes(s)))
}

export function visibleSubjects(filter: Filter): Subject[] {
  return SUBJECTS.filter((s) => visibleTracks(s, filter).length > 0)
}
