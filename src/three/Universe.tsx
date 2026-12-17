import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor'
import { BufferAttribute, BufferGeometry } from 'three'
import { CELL, HALF, cell, seeded } from '../lattice/geometry'
import { revealPage } from '../components/stage/intro'
import { live } from '../state/live'
import { setState } from '../state/store'
import { CAMERA_Z, FOV } from './layout'
import { Lattice } from './Lattice'
import { dustMaterial } from './materials'

/** The metal sites of neighbouring cells, each paired with a random gas position. */
function Dust({ reach }: { reach: number }) {
  const geometry = useMemo(() => {
    const random = seeded(21)
    const sites: number[] = []
    const base = [cell[0], [cell[0][0], 0, 0], [0, cell[0][1], 0], [0, 0, cell[0][2]]]
    for (let i = -reach; i <= reach; i++)
      for (let j = -reach; j <= reach; j++)
        for (let k = -reach; k <= reach; k++)
          for (const [x, y, z] of base) {
            const p = [x + i * CELL, y + j * CELL, z + k * CELL]
            // The central cell is drawn as real atoms.
            if (Math.max(...p.map(Math.abs)) > HALF * 1.01) sites.push(...p)
          }
    const count = sites.length / 3
    const gas = new Float32Array(sites.length)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      gas.set([(random() - 0.5) * 20, (random() - 0.5) * 12, random() * 12 - 9], i * 3)
      seeds[i] = random()
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(sites), 3))
    g.setAttribute('aGas', new BufferAttribute(gas, 3))
    g.setAttribute('aSeed', new BufferAttribute(seeds, 1))
    return g
  }, [reach])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <points geometry={geometry} material={dustMaterial} frustumCulled={false} renderOrder={-1} />
}

const onLost = () => {
  revealPage()
  setState({ scene: 'off', intro: 'done' })
}

export default function Universe({ playIntro }: { playIntro: boolean }) {
  const small = window.innerWidth < 768
  const best = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75)
  const [dpr, setDpr] = useState(best)
  const [reach, setReach] = useState(small ? 2 : 3)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      live.pointerX = e.clientX
      live.pointerY = e.clientY
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return (
    <Canvas
      flat
      dpr={dpr}
      camera={{ fov: FOV, position: [0, 0, CAMERA_Z], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      events={() => ({ enabled: false, priority: 0 })}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', onLost, { once: true })
        setState({ scene: 'on' })
      }}
    >
      <PerformanceMonitor
        flipflops={2}
        onDecline={() => {
          setDpr((d) => Math.max(1, d - 0.4))
          setReach(2)
        }}
      />
      <Dust reach={reach} />
      <Lattice playIntro={playIntro} />
    </Canvas>
  )
}
