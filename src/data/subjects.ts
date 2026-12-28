export type ProfileId = 'real' | 'uman'
export type SpecId =
  | 'mate-info'
  | 'stiinte-naturii'
  | 'filologie'
  | 'stiinte-socio-umane'

export interface Specialization {
  id: SpecId
  name: string
  profile: ProfileId
}

/** A subcategory: one kind of exam paper that exists for a subject. */
export interface Track {
  id: string
  name: string
  note?: string
  /** Specialisations whose students can sit this paper. */
  specs: readonly SpecId[]
}

/**
 * E.a = Romanian, compulsory for everyone
 * E.c = compulsory subject of the profile
 * E.d = the subject the student picks
 */
export type Exam = 'E.a' | 'E.c' | 'E.d'

export interface Subject {
  id: string
  name: string
  exam: Exam
  tracks: readonly Track[]
}

export const PROFILES: readonly { id: ProfileId; name: string }[] = [
  { id: 'real', name: 'Real' },
  { id: 'uman', name: 'Uman' },
]

export const SPECIALIZATIONS: readonly Specialization[] = [
  { id: 'mate-info', name: 'Matematică-Informatică', profile: 'real' },
  { id: 'stiinte-naturii', name: 'Științe ale Naturii', profile: 'real' },
  { id: 'filologie', name: 'Filologie', profile: 'uman' },
  { id: 'stiinte-socio-umane', name: 'Științe Socio-Umane', profile: 'uman' },
]

export const EXAM_LABELS: Record<Exam, string> = {
  'E.a': 'Proba E.a, obligatorie pentru toți',
  'E.c': 'Proba E.c, obligatorie a profilului',
  'E.d': 'Proba E.d, la alegere',
}

const REAL: readonly SpecId[] = ['mate-info', 'stiinte-naturii']
const UMAN: readonly SpecId[] = ['filologie', 'stiinte-socio-umane']

/** Subjects where every humanities student gets the same paper. */
const singlePaper: readonly Track[] = [
  {
    id: 'uman',
    name: 'Profil Uman',
    note: 'Același subiect la Filologie și la Științe Socio-Umane.',
    specs: UMAN,
  },
]

export const SUBJECTS: readonly Subject[] = [
  {
    id: 'romana',
    name: 'Română',
    exam: 'E.a',
    tracks: [
      {
        id: 'real',
        name: 'Profil Real',
        note: 'Același subiect la Matematică-Informatică și la Științe ale Naturii.',
        specs: REAL,
      },
      {
        id: 'uman',
        name: 'Profil Uman',
        note: 'Același subiect la Filologie și la Științe Socio-Umane.',
        specs: UMAN,
      },
    ],
  },
  {
    id: 'matematica',
    name: 'Matematică',
    exam: 'E.c',
    tracks: [
      {
        id: 'mate-info',
        name: 'Matematică-Informatică',
        note: 'Subiectul M_mate-info.',
        specs: ['mate-info'],
      },
      {
        id: 'stiinte-naturii',
        name: 'Științe ale Naturii',
        note: 'Subiectul M_șt-nat.',
        specs: ['stiinte-naturii'],
      },
    ],
  },
  {
    id: 'informatica',
    name: 'Informatică',
    exam: 'E.d',
    tracks: [
      {
        id: 'mate-info',
        name: 'Matematică-Informatică',
        note: 'Alegi limbajul: C/C++ sau Pascal.',
        specs: ['mate-info'],
      },
      {
        id: 'stiinte-naturii',
        name: 'Științe ale Naturii',
        note: 'Alegi limbajul: C/C++ sau Pascal.',
        specs: ['stiinte-naturii'],
      },
    ],
  },
  {
    id: 'fizica',
    name: 'Fizică',
    exam: 'E.d',
    tracks: [
      {
        id: 'teoretic',
        name: 'Profil Real',
        note: 'Rezolvi două arii din patru: mecanică, termodinamică, curent continuu, optică.',
        specs: REAL,
      },
    ],
  },
  {
    id: 'biologie',
    name: 'Biologie',
    exam: 'E.d',
    tracks: [
      {
        id: 'vegetala-animala',
        name: 'Vegetală și animală',
        note: 'Materia claselor a IX-a și a X-a.',
        specs: REAL,
      },
      {
        id: 'anatomie',
        name: 'Anatomie, genetică și ecologie umană',
        note: 'Materia claselor a XI-a și a XII-a.',
        specs: REAL,
      },
    ],
  },
  {
    id: 'chimie',
    name: 'Chimie',
    exam: 'E.d',
    tracks: [
      { id: 'organica', name: 'Organică', specs: REAL },
      { id: 'anorganica', name: 'Anorganică', specs: REAL },
    ],
  },
  { id: 'istorie', name: 'Istorie', exam: 'E.c', tracks: singlePaper },
  { id: 'logica', name: 'Logică', exam: 'E.d', tracks: singlePaper },
  { id: 'geografie', name: 'Geografie', exam: 'E.d', tracks: singlePaper },
  { id: 'psihologie', name: 'Psihologie', exam: 'E.d', tracks: singlePaper },
  { id: 'filosofie', name: 'Filosofie', exam: 'E.d', tracks: singlePaper },
  { id: 'sociologie', name: 'Sociologie', exam: 'E.d', tracks: singlePaper },
  { id: 'economie', name: 'Economie', exam: 'E.d', tracks: singlePaper },
]
