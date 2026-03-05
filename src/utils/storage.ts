export function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    if (!value) {
      return fallback
    }
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function writeLocalStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function removeLocalStorage(key: string) {
  localStorage.removeItem(key)
}
