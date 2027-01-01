// localStorage that never throws: it can be switched off, full, or missing in private windows.
export function stored(key: string): string | null {
  try { return localStorage.getItem(key) } catch { return null }
}

// Saves a value, or removes it when it is null.
export function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch { /* storage unavailable */ }
}
