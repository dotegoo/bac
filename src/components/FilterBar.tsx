import { NO_FILTER, type Filter } from '../data/filter'
import { PROFILES, SPECIALIZATIONS } from '../data/subjects'

interface Props {
  filter: Filter
  onChange: (filter: Filter) => void
}

interface ChoiceProps {
  name: string
  label: string
  checked: boolean
  onSelect: () => void
}

function Choice({ name, label, checked, onSelect }: ChoiceProps) {
  return (
    <label className="choice">
      <input type="radio" name={name} checked={checked} onChange={onSelect} />
      <span>{label}</span>
    </label>
  )
}

export function FilterBar({ filter, onChange }: Props) {
  const specs = SPECIALIZATIONS.filter(
    (s) => !filter.profile || s.profile === filter.profile,
  )

  return (
    <div className="filters">
      <fieldset>
        <legend>Profil</legend>
        <Choice
          name="profil"
          label="Toate"
          checked={!filter.profile}
          onSelect={() => onChange(NO_FILTER)}
        />
        {PROFILES.map((p) => (
          <Choice
            key={p.id}
            name="profil"
            label={p.name}
            checked={filter.profile === p.id}
            onSelect={() => onChange({ profile: p.id, spec: null })}
          />
        ))}
      </fieldset>

      <fieldset>
        <legend>Specializare</legend>
        <Choice
          name="specializare"
          label="Toate"
          checked={!filter.spec}
          onSelect={() => onChange({ ...filter, spec: null })}
        />
        {specs.map((s) => (
          <Choice
            key={s.id}
            name="specializare"
            label={s.name}
            checked={filter.spec === s.id}
            onSelect={() => onChange({ profile: s.profile, spec: s.id })}
          />
        ))}
      </fieldset>
    </div>
  )
}
