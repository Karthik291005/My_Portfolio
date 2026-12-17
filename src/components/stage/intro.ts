import { storage } from '../../hooks/environment'
import { live } from '../../state/live'
import { getState, setState } from '../../state/store'

/**
 * <html data-intro> holds the curtain: "wait" until the scene is ready, "play"
 * while it runs, absent otherwise. A script in index.html sets it before the
 * first paint, once per session and never with reduced motion. The styles for
 * it are in index.css, including a reveal that works if this code never runs.
 */
const root = () => document.documentElement

/** How long the page waits for the 3D code before carrying on without an intro. */
const PATIENCE = 2600
/** Nothing may hold the page longer than this. */
const LIMIT = 9000

export const revealPage = () => {
  delete root().dataset.intro
}

function finish() {
  revealPage()
  setState({ intro: 'done' })
}

/** Decides whether the intro plays, and arranges every way out of it. */
export function prepareIntro(): { play: boolean; cleanup: () => void } {
  storage.set('intro', 'seen', 'session')
  const play = root().dataset.intro === 'wait' && performance.now() < PATIENCE && window.scrollY < 80
  if (!play) {
    finish()
    return { play, cleanup: () => {} }
  }
  // Any sign that the visitor wants the page brings it straight back.
  const skip = () => {
    live.introSkipped = true
    if (getState().intro === 'idle') finish()
    else revealPage()
  }
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  events.forEach((e) => window.addEventListener(e, skip, { passive: true }))
  const late = setTimeout(() => getState().intro === 'idle' && finish(), PATIENCE - performance.now())
  const limit = setTimeout(finish, LIMIT)
  return {
    play,
    cleanup: () => {
      events.forEach((e) => window.removeEventListener(e, skip))
      clearTimeout(late)
      clearTimeout(limit)
    },
  }
}

export function replayIntro() {
  storage.set('intro', 'replay', 'session')
  window.location.assign(window.location.pathname)
}
