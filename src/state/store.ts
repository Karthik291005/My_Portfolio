import { useSyncExternalStore } from 'react'

export interface AppState {
  selectedSkill: string | null
  hoveredSkill: string | null
  openProject: string | null
  skillFilter: string | null
  /** pending: undecided, loading: chunk on its way, on: rendering, off: static version */
  scene: 'pending' | 'loading' | 'on' | 'off'
  intro: 'idle' | 'playing' | 'done'
}

const initial: AppState = {
  selectedSkill: null,
  hoveredSkill: null,
  openProject: null,
  skillFilter: null,
  scene: 'pending',
  intro: 'idle',
}
let state = initial
const listeners = new Set<() => void>()

export const getState = () => state

export function setState(patch: Partial<AppState>) {
  const keys = Object.keys(patch) as (keyof AppState)[]
  if (keys.every((k) => state[k] === patch[k])) return
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Subscribe to one field, so a component only re-renders when that field changes. */
export function useStore<K extends keyof AppState>(key: K): AppState[K] {
  return useSyncExternalStore(
    subscribe,
    () => state[key],
    () => initial[key],
  )
}
