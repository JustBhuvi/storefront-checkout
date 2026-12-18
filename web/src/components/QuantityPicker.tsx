interface QuantityPickerProps {
  value: number
  min?: number
  max?: number
  disabled?: boolean
  onChange: (quantity: number) => void
}

export default function QuantityPicker({ value, min = 1, max = 10, disabled, onChange }: QuantityPickerProps) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  )
}
