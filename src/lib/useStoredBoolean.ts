import { useState } from 'react'

export function readStoredBoolean(key: string, initial: boolean): boolean {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? initial : raw === 'true'
  } catch {
    return initial
  }
}

export function writeStoredBoolean(key: string, value: boolean) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    /* storage blocked: keep it in memory only */
  }
}

// A true/false setting remembered in this browser (e.g. a toggle switch). Saves as soon as it changes.
export function useStoredBoolean(key: string, initial: boolean) {
  const [value, setValue] = useState<boolean>(() => readStoredBoolean(key, initial))

  function set(next: boolean) {
    setValue(next)
    writeStoredBoolean(key, next)
  }

  return [value, set] as const
}
