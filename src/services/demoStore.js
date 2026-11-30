import { demoPublications, demoUsers } from '../data/seed'

const STORAGE_KEY = 'saber50-demo-v2'

export function getInitialDemoState() {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed?.users?.length && Array.isArray(parsed.publications)) return parsed
      }
    } catch {
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Storage can be unavailable in private browsing.
      }
    }
  }
  return {
    currentUserId: null,
    users: demoUsers,
    publications: demoPublications,
  }
}

export function saveDemoState(state) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be unavailable in private browsing or when the quota is full.
  }
}

export function clearDemoState() {
  if (typeof window !== 'undefined') window.localStorage.removeItem(STORAGE_KEY)
}
