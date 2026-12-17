import { useEffect, useState, useSyncExternalStore } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'

export const prefersReducedMotion = () => window.matchMedia(REDUCED).matches

export function useReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(REDUCED)
      query.addEventListener('change', notify)
      return () => query.removeEventListener('change', notify)
    },
    prefersReducedMotion,
    () => false,
  )
}

/** Storage can be blocked (private mode, strict settings); the site must not care. */
export const storage = {
  get(key: string, area: 'local' | 'session' = 'local') {
    try {
      return window[`${area}Storage`].getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string, area: 'local' | 'session' = 'local') {
    try {
      window[`${area}Storage`].setItem(key, value)
    } catch {
      /* preference simply is not remembered */
    }
  },
}

/** Id of the section crossing the middle of the viewport. */
export function useActiveSection() {
  const [active, setActive] = useState('home')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])
  return active
}

export type Theme = 'dark' | 'light'
const subscribeTheme = (notify: () => void) => {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}
export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, () => 'dark' as Theme)
  const toggle = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    storage.set('theme', next)
  }
  return { theme, toggle }
}
