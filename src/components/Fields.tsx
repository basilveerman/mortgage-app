import { useState } from 'react'

export function Field({
  label,
  value,
  onChange,
  min = 0,
  max = 1e9,
  integer = false,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  integer?: boolean
}) {
  const [draft, set] = useState<string | null>(null)
  const invalid =
    draft !== null &&
    (!draft.trim() ||
      !Number.isFinite(+draft) ||
      +draft < min ||
      +draft > max ||
      (integer && !Number.isInteger(+draft)))
  return (
    <label>
      {label}
      <input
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
    </label>
  )
}
