import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
}

// Row of single-digit boxes. Auto-advances, supports Backspace, arrow keys and paste.
export default function OtpInput({ value, onChange, length = 6, disabled }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  function focusAt(i: number) {
    refs.current[Math.max(0, Math.min(length - 1, i))]?.focus()
  }

  function handleChange(i: number, raw: string) {
    const d = raw.replace(/\D/g, '').slice(-1)
    if (!d) return
    const next = digits.slice()
    next[i] = d
    onChange(next.join('').slice(0, length))
    focusAt(i + 1)
  }

  function handleKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const next = digits.slice()
      if (next[i]) {
        next[i] = ''
        onChange(next.join(''))
      } else {
        next[i - 1] = ''
        onChange(next.join(''))
        focusAt(i - 1)
      }
    } else if (e.key === 'ArrowLeft') focusAt(i - 1)
    else if (e.key === 'ArrowRight') focusAt(i + 1)
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    onChange(pasted)
    focusAt(pasted.length)
  }

  return (
    <div className="flex justify-center gap-2.5">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          value={d}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          autoFocus={i === 0}
          disabled={disabled}
          aria-label={`Digit ${i + 1}`}
          className="h-11 w-10 rounded-lg bg-field text-center text-lg font-bold text-navy outline-none transition focus:bg-white focus:ring-2 focus:ring-navy disabled:opacity-60"
        />
      ))}
    </div>
  )
}