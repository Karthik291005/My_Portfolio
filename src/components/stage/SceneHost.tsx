import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from 'react'
import { storage } from '../../hooks/environment'
import { setState, useStore } from '../../state/store'
import { prepareIntro, revealPage } from './intro'

const Universe = lazy(() => import('../../three/Universe'))

const turnOff = () => {
  revealPage()
  setState({ scene: 'off', intro: 'done' })
}

/** Anything that fails in the 3D layer leaves a complete, working page behind. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    turnOff()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** "on" forces the scene, "off" disables it, anything else lets the device decide. */
function canRender(preference: string | null) {
  if (preference === 'off') return false
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (preference !== 'on' && connection?.saveData) return false
  const probe = document.createElement('canvas').getContext('webgl2', {
    // Software rendering would be slower than no scene at all.
    failIfMajorPerformanceCaveat: preference !== 'on',
  })
  probe?.getExtension('WEBGL_lose_context')?.loseContext()
  return !!probe
}

export function setScenePreference(on: boolean) {
  storage.set('scene', on ? 'on' : 'off')
  if (!on) turnOff()
  else setState({ scene: canRender('on') ? 'loading' : 'off' })
}

export function SceneHost() {
  const scene = useStore('scene')
  const [playIntro, setPlayIntro] = useState(false)

  useEffect(() => {
    if (!canRender(storage.get('scene'))) return turnOff()
    const start = () => setState({ scene: 'loading' })
    const { play, cleanup } = prepareIntro()
    setPlayIntro(play)
    if (play) {
      start()
      return cleanup
    }
    // Let the text paint first; the scene is an enhancement.
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 600 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(start, 120)
    return () => clearTimeout(id)
  }, [])

  if (scene !== 'loading' && scene !== 'on') return null
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div className="intro-light" />
      <SceneBoundary>
        <Suspense fallback={null}>
          <Universe playIntro={playIntro} />
        </Suspense>
      </SceneBoundary>
    </div>
  )
}
