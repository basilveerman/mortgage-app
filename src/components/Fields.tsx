import { Help } from './Help'
import { useId, useState } from 'react'

export function Field({
  label,
  text,
  value,
  onChange,
  min = 0,
  max = 1e9,
  integer = false,
}: {
  text: string
  label: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  integer?: boolean
}) {
  const id = useId()
  const [draft, set] = useState<string | null>(null)
  const invalid =
    draft !== null &&
    (!draft.trim() ||
      !Number.isFinite(+draft) ||
      +draft < min ||
      +draft > max ||
      (integer && !Number.isInteger(+draft)))
  return (
    <div>
      <div className="field-title">
        <label htmlFor={id}>{label}</label>
        <Help id={id + '-tip'} label={label} text={text} />
      </div>
      <input
        id={id}
        aria-describedby={id + '-tip'}
        type="number"
        min={min}
        max={max}
        step={integer ? 1 : 'any'}
        value={draft ?? value}
        aria-invalid={invalid}
        onChange={(e) => {
          const v = e.target.value
          set(v)
          if (v && e.target.validity.valid) onChange(+v)
        }}
        onBlur={() => set(null)}
      />
      {invalid && (
        <small>
          Use {integer ? 'a whole number ' : ''}from {min} to {max}. Last valid
          value retained.
        </small>
      )}
    </div>
  )
}
