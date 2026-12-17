import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type PerspectiveCamera,
} from 'three'
import { ATOMS, METALS, cell, hopsFrom, neighbours, seeded } from '../lattice/geometry'
import { MAX_BONDS, ORBIT_RADIUS, type Formation, type FormationName } from '../lattice/formations'
import { siteOf } from '../content/skills'
import { currentTheme, prefersReducedMotion, type Theme } from '../hooks/environment'
import { live } from '../state/live'
import { getState, setState } from '../state/store'
import * as opening from './intro'
import { revealPage } from '../components/stage/intro'
import { CAMERA_Z, VIEW_HEIGHT, readScroll, smooth } from './layout'
import { applyTheme, atomMaterial, bondMaterial, dustMaterial, haloMaterial, shared } from './materials'

const X = new Vector3(1, 0, 0)
const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
const IDENTITY = new Quaternion()
/** Bonds, plus one light trail per atom during the intro. */
const INSTANCES = MAX_BONDS + ATOMS
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

/** All per-frame state, allocated once. */
function createSimulation() {
  const random = seeded(7)
  return {
    delay: Float32Array.from({ length: ATOMS }, () => random()),
    orbit: new Float32Array((ATOMS - METALS) * 3),
    orbitSize: new Float32Array(ATOMS - METALS).fill(1),
    position: new Float32Array(ATOMS * 3),
    offset: new Float32Array(ATOMS * 3),
    velocity: new Float32Array(ATOMS * 3),
    glow: new Float32Array(ATOMS),
    labelAlpha: new Float32Array(ATOMS),
    labelWidth: new Float32Array(ATOMS),
    labelShown: new Uint8Array(ATOMS),
    turn: new Quaternion(),
    tiltA: new Quaternion(),
    tiltB: new Quaternion(),
    hops: null as number[] | null,
    pulseTime: 0,
    introTime: -1,
    introRate: 1,
    /** Where each atom was a moment ago, for the light trails of the intro. */
    flight: new Float32Array(3),
    trail: new Float32Array(3),
    shown: 0,
    theme: '' as Theme | '',
    parallaxX: 0,
    parallaxY: 0,
    labels: [] as HTMLElement[],
  }
}

const q = new Quaternion()
const v = new Vector3()
const w = new Vector3()
const mid = new Vector3()
const scaleVector = new Vector3()
const matrix = new Matrix4()

export function Lattice({ playIntro }: { playIntro: boolean }) {
  const group = useRef<Group>(null)
  const { size, camera } = useThree()
  const sim = useMemo(createSimulation, [])

  const parts = useMemo(() => {
    const dynamic = <T extends BufferAttribute>(a: T) => a.setUsage(DynamicDrawUsage) as T
    const kind = Float32Array.from({ length: ATOMS }, (_, i) => (i < METALS ? 0 : 1))

    const atomGeometry = new IcosahedronGeometry(1, 4)
    const glow = dynamic(new InstancedBufferAttribute(sim.glow, 1))
    atomGeometry.setAttribute('aKind', new InstancedBufferAttribute(kind, 1))
    atomGeometry.setAttribute('aGlow', glow)
    const atoms = new InstancedMesh(atomGeometry, atomMaterial, ATOMS)

    const bondGeometry = new CylinderGeometry(1, 1, 1, 6, 1, true)
    const ends = dynamic(new InstancedBufferAttribute(new Float32Array(INSTANCES * 4), 4))
    const fade = dynamic(new InstancedBufferAttribute(new Float32Array(INSTANCES), 1))
    bondGeometry.setAttribute('aEnds', ends)
    bondGeometry.setAttribute('aFade', fade)
    const bonds = new InstancedMesh(bondGeometry, bondMaterial, INSTANCES)

    const haloGeometry = new BufferGeometry()
    const haloPosition = dynamic(new BufferAttribute(sim.position, 3))
    const haloGlow = dynamic(new BufferAttribute(sim.glow, 1))
    haloGeometry.setAttribute('position', haloPosition)
    haloGeometry.setAttribute('aKind', new BufferAttribute(kind, 1))
    haloGeometry.setAttribute('aGlow', haloGlow)

    for (const mesh of [atoms, bonds]) {
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.frustumCulled = false
    }
    atoms.renderOrder = 2
    bonds.renderOrder = 1
    return { atoms, bonds, glow, ends, fade, haloGeometry, haloPosition, haloGlow }
  }, [sim])

  useEffect(() => {
    sim.labels = [...document.querySelectorAll<HTMLElement>('[data-atom]')]
    return () => {
      parts.atoms.geometry.dispose()
      parts.bonds.geometry.dispose()
      parts.haloGeometry.dispose()
      parts.atoms.dispose()
      parts.bonds.dispose()
    }
  }, [parts, sim])

  useFrame(({ clock, gl }, rawDelta) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(rawDelta, 1 / 30)
    const time = clock.elapsedTime
    const still = prefersReducedMotion()
    const scroll = readScroll(size.width, size.height)
    if (!scroll) return
    const { from, to, fromName, toName, a, b } = scroll
    const t = still ? Math.round(scroll.t) : scroll.t
    const crystal = mix(fromName === 'crystal' ? 1 : 0, toName === 'crystal' ? 1 : 0, t)
    const free = mix(from.free ? 1 : 0, to.free ? 1 : 0, t)
    const unit = VIEW_HEIGHT / size.height

    // --- Intro clock. It follows real time, so a slow device drops frames, not pace.
    let u = opening.INTRO_END
    if (playIntro && getState().intro !== 'done') {
      if (sim.introTime < 0) {
        sim.introTime = 0
        document.documentElement.dataset.intro = 'play'
        setState({ intro: 'playing' })
      } else {
        if (live.introSkipped && sim.introRate === 1) sim.introRate = Math.max(1, (opening.INTRO_END - sim.introTime) / 0.6)
        sim.introTime += Math.min(rawDelta, 0.1) * sim.introRate
      }
      u = Math.min(opening.INTRO_END, sim.introTime)
      if (u >= opening.INTRO_REVEAL) revealPage()
      if (u >= opening.INTRO_END) setState({ intro: 'done' })
    }
    const opened = u >= opening.INTRO_END
    const glide = opening.glide(u)

    // The intro is always dark; the visitor's theme fades in as the page arrives.
    const theme = document.documentElement.dataset.intro ? 'dark' : currentTheme()
    applyTheme(theme, sim.theme ? damp(opened ? 30 : 5, dt) : 1)
    sim.theme = theme
    sim.shown += (1 - sim.shown) * damp(2.5, dt)

    // --- Placement
    const px = mix(a.x, b.x, t)
    const py = mix(a.y, b.y, t)
    live.zoom += (Math.min(1.7, Math.max(0.7, live.zoom)) - live.zoom) * damp(8, dt)
    const placed = mix(a.scale, b.scale, t) * mix(1, live.zoom, crystal)
    const scale = mix(Math.min(size.width * 0.4, size.height * 0.34) / 1.12, placed, glide) * unit
    g.position.set((px - size.width / 2) * unit * glide, (size.height / 2 - py) * unit * glide, 0)
    g.scale.setScalar(scale)

    // --- Orientation: visitor's turn, momentum, then a return to rest.
    const turn = sim.turn
    turn.premultiply(q.setFromAxisAngle(Y, live.turnY + live.spinY * dt))
    turn.premultiply(q.setFromAxisAngle(X, live.turnX + live.spinX * dt))
    live.turnX = live.turnY = 0
    const drag = Math.exp(-1.7 * dt)
    live.spinX *= drag
    live.spinY *= drag
    const idle = performance.now() - live.lastTouch > 1400
    if (!live.dragging && live.facing < 0 && !still)
      turn.premultiply(q.setFromAxisAngle(Y, 0.14 * free * dt * (getState().selectedSkill ? 0.25 : 1)))
    if (idle && !live.dragging) turn.slerp(IDENTITY, damp(2.4 * (1 - free), dt))
    const sway = still
      ? 0
      : Math.sin(time * 0.45) * 0.16 * (1 - free) * (fromName === 'orbit' && toName !== 'orbit' ? t : toName === 'orbit' ? 1 - t : 1)
    setTilt(sim.tiltA, from, sway)
    setTilt(sim.tiltB, to, sway)
    g.quaternion.copy(sim.tiltA).slerp(sim.tiltB, t).premultiply(turn)
    if (live.facing >= 0 && crystal > 0.5) {
      const [x, y, z] = cell[live.facing]
      v.set(x, y, z).normalize().applyQuaternion(g.quaternion)
      q.setFromUnitVectors(v, w.set(0.25, 0.15, 1).normalize())
      turn.premultiply(IDENTITY.clone().slerp(q, still ? 1 : damp(5, dt)))
    }
    if (!opened) g.quaternion.premultiply(q.setFromAxisAngle(Y, opening.unwind(u)))
    g.updateMatrixWorld()

    // --- Project ring follows the cards.
    updateOrbit(sim, still ? 1 : damp(14, dt))

    // --- Pulse and highlight
    const { selectedSkill, hoveredSkill } = getState()
    if (live.pulseAtom >= 0) {
      sim.hops = hopsFrom(live.pulseAtom)
      sim.pulseTime = time
      if (!still) {
        const p = live.pulseAtom
        for (const n of neighbours[p]) for (let c = 0; c < 3; c++) sim.velocity[n * 3 + c] += (cell[n][c] - cell[p][c]) * 3.2
      }
      live.pulseAtom = -1
    }
    const selected = siteOf(selectedSkill)
    const hovered = siteOf(hoveredSkill)
    const ringed = mix(fromName === 'orbit' ? 1 : 0, toName === 'orbit' ? 1 : 0, t)
    const front = live.orbitCount ? (((Math.round(live.orbitPos) % live.orbitCount) + live.orbitCount) % live.orbitCount) + METALS : -1
    for (let i = 0; i < ATOMS; i++) {
      let target = opened ? 0 : opening.atomGlow(i, u)
      if (i === selected) target = crystal
      else if (selected >= 0 && neighbours[selected].includes(i)) target = 0.35 * crystal
      if (i === hovered || i === live.pulled || i === live.facing) target = Math.max(target, 0.8 * crystal)
      if (i === front) target = Math.max(target, ringed)
      if (sim.hops && !still) {
        const age = time - sim.pulseTime - sim.hops[i] * 0.2
        if (age > 0 && age < 3) target = Math.max(target, Math.exp(-age * 2.4) * crystal)
      }
      sim.glow[i] += (target - sim.glow[i]) * damp(14, dt)
    }

    // --- Atom positions: formation, spring offsets, then the intro's flight path.
    stepSprings(sim, g, unit, size, dt, still)
    let count = 0
    for (let i = 0; i < ATOMS; i++) {
      const own = smooth(sim.delay[i] * 0.35, 0.65 + sim.delay[i] * 0.35, t)
      if (!opened) {
        opening.flight(i, u, sim.flight, 0)
        opening.flight(i, u - 0.2, sim.trail, 0)
      }
      for (let c = 0; c < 3; c++) {
        const k = i * 3 + c
        const shake = still ? 0 : Math.sin(time * (1.6 + sim.delay[i]) + k * 1.9) * 0.011
        const formed = mix(site(sim, fromName, from, i, c), site(sim, toName, to, i, c), own)
        sim.position[k] = formed + sim.offset[k] * crystal + shake + (opened ? 0 : sim.flight[c])
      }
      if (!opened) {
        v.fromArray(sim.position, i * 3)
        w.fromArray(sim.trail).sub(mid.fromArray(sim.flight)).negate()
        const length = w.length()
        if (opening.hasStarted(i, u) && length > 0.02) {
          const kind = i < METALS ? 0 : 1
          matrix.compose(
            mid.copy(v).addScaledVector(w, -0.5),
            q.setFromUnitVectors(Y, w.multiplyScalar(1 / length)),
            scaleVector.set(0.026, length, 0.026),
          )
          parts.bonds.setMatrixAt(count, matrix)
          parts.ends.setXYZW(count, kind, kind, 0, 1)
          parts.fade.setX(count++, -Math.min(0.9, length * 2.5))
        }
      }
      const ringSize = mix(1, i < METALS ? 0.42 : 0.85 * sim.orbitSize[i - METALS], ringed)
      const radius = (i < METALS ? 0.088 : 0.064) * (1 + sim.glow[i] * 0.4) * ringSize * (opened ? 1 : opening.atomSize(i, u))
      matrix.compose(v.fromArray(sim.position, i * 3), IDENTITY, scaleVector.setScalar(radius))
      parts.atoms.setMatrixAt(i, matrix)
    }
    parts.atoms.instanceMatrix.needsUpdate = true
    parts.glow.needsUpdate = parts.haloGlow.needsUpdate = parts.haloPosition.needsUpdate = true

    // --- Bonds: the old set lets go before the new set forms.
    const addBonds = (formation: Formation, strength: number, growing = false) => {
      if (strength <= 0.01) return
      for (const bond of formation.bonds) {
        const flip = growing && !opening.landedFirst(bond[0], bond[1])
        const i = flip ? bond[1] : bond[0]
        const j = flip ? bond[0] : bond[1]
        const growth = growing ? opening.bondGrowth(i, j, u) : 1
        if (growth <= 0) continue
        const spark = growing ? opening.bondGlow(i, j, u) : 0
        v.fromArray(sim.position, i * 3)
        w.fromArray(sim.position, j * 3).sub(v)
        const full = w.length()
        if (full < 1e-4) continue
        const length = full * growth
        q.setFromUnitVectors(Y, w.multiplyScalar(1 / full))
        v.addScaledVector(w, length / 2)
        matrix.compose(v, q, scaleVector.set(0.0125, length, 0.0125))
        parts.bonds.setMatrixAt(count, matrix)
        parts.ends.setXYZW(count, i < METALS ? 0 : 1, j < METALS ? 0 : 1, Math.max(sim.glow[i], spark * 0.5), Math.max(sim.glow[j], spark))
        parts.fade.setX(count, strength)
        count++
      }
    }
    if (from === to) addBonds(from, 1)
    else {
      addBonds(from, 1 - smooth(0, 0.45, t), !opened && fromName === 'crystal')
      addBonds(to, smooth(0.6, 1, t))
    }
    parts.bonds.count = count
    parts.bonds.instanceMatrix.needsUpdate = parts.ends.needsUpdate = parts.fade.needsUpdate = true

    // --- Camera: pulls out during the intro, breathes between chapters, leans with the mouse.
    const mouse = !still && live.pointerX >= 0 ? 1 : 0
    sim.parallaxX += (mouse * (live.pointerX / size.width - 0.5) * 0.9 - sim.parallaxX) * damp(3, dt)
    sim.parallaxY += (mouse * (0.5 - live.pointerY / size.height) * 0.6 - sim.parallaxY) * damp(3, dt)
    const cam = camera as PerspectiveCamera
    const back = opening.pullBack(u)
    cam.up.copy(Y).applyAxisAngle(Z, (1 - back) * 0.35)
    // The intro opens close to the seed atom, creeps closer, then pulls back.
    const near = 7.6 - smooth(0, 1.9, u) * 0.7
    cam.position.set(sim.parallaxX, sim.parallaxY, mix(near, CAMERA_Z - Math.sin(Math.PI * t) * 1.1, back))
    cam.lookAt(0, 0, 0)
    cam.updateMatrixWorld()

    // --- Shared uniforms
    shared.uTime.value = still ? 0 : time
    shared.uAlpha.value = mix(a.alpha, b.alpha, t) * sim.shown
    shared.uCentre.value = cam.position.z
    shared.uSpan.value = scale
    haloMaterial.uniforms.uPixels.value = (scale / unit) * 0.62 * gl.getPixelRatio()
    const dust = dustMaterial.uniforms
    dust.uOrder.value = Math.min(crystal, opening.dustOrder(u))
    dust.uScroll.value = still ? 0 : (window.scrollY / size.height) * 1.4
    dust.uPixels.value = 3.1 * gl.getPixelRatio()
    dust.uStrength.value = sim.shown * (theme === 'dark' ? 0.85 : 0.6) * (1 + (1 - glide) * 0.5)
    ;(dust.uLattice.value as Matrix4).copy(g.matrixWorld)

    const labelled = (t < 0.5 ? a.labelled : b.labelled) && crystal > 0.96 && opened
    updateLabels(sim, g, cam, size, labelled, selected, hovered, dt)
  })

  return (
    <group ref={group}>
      <points geometry={parts.haloGeometry} material={haloMaterial} frustumCulled={false} renderOrder={0} />
      <primitive object={parts.bonds} />
      <primitive object={parts.atoms} />
    </group>
  )
}

type Simulation = ReturnType<typeof createSimulation>

function setTilt(out: Quaternion, formation: Formation, sway: number) {
  out.setFromAxisAngle(X, formation.tilt[0]).multiply(q.setFromAxisAngle(Y, formation.tilt[1] + sway))
}

function site(sim: Simulation, name: FormationName, formation: Formation, atom: number, axis: number) {
  return name === 'orbit' && atom >= METALS ? sim.orbit[(atom - METALS) * 3 + axis] : formation.positions[atom][axis]
}

function updateOrbit(sim: Simulation, rate: number) {
  const n = live.orbitCount
  for (let k = 0; k < ATOMS - METALS; k++) {
    const inRing = k < n
    const angle = ((k - live.orbitPos) / Math.max(n, 1)) * Math.PI * 2
    const r = inRing ? ORBIT_RADIUS : 0
    const o = k * 3
    sim.orbit[o] += (Math.sin(angle) * r - sim.orbit[o]) * rate
    sim.orbit[o + 1] += (0 - sim.orbit[o + 1]) * rate
    sim.orbit[o + 2] += (Math.cos(angle) * r - sim.orbit[o + 2]) * rate
    sim.orbitSize[k] += ((inRing ? 1 : 0.2) - sim.orbitSize[k]) * rate
  }
}

/** Bonds behave like springs: pull one atom and its neighbours follow, then ring. */
function stepSprings(sim: Simulation, g: Group, unit: number, size: { width: number; height: number }, dt: number, still: boolean) {
  const { offset, velocity } = sim
  const pulled = live.pulled
  if (pulled >= 0) {
    v.set((live.pointerX - size.width / 2) * unit, (size.height / 2 - live.pointerY) * unit, 0)
    w.fromArray(sim.position, pulled * 3).applyMatrix4(g.matrixWorld)
    const shrink = (CAMERA_Z - w.z) / CAMERA_Z
    v.set(v.x * shrink, v.y * shrink, w.z)
    g.worldToLocal(v).sub(w.fromArray(cell[pulled])).clampLength(0, 0.55)
    for (let c = 0; c < 3; c++) {
      const k = pulled * 3 + c
      offset[k] += (v.getComponent(c) - offset[k]) * damp(22, dt)
      velocity[k] = 0
    }
  }
  for (let i = 0; i < ATOMS; i++) {
    if (i === pulled) continue
    for (let c = 0; c < 3; c++) {
      const k = i * 3 + c
      let force = -70 * offset[k]
      for (const n of neighbours[i]) force += 34 * (offset[n * 3 + c] - offset[k])
      velocity[k] = (velocity[k] + force * dt) * Math.exp(-(still ? 30 : 4.2) * dt)
      offset[k] += velocity[k] * dt
    }
  }
}

/** Moves the real label buttons with their atoms and hides those that would collide. */
function updateLabels(
  sim: Simulation,
  g: Group,
  camera: PerspectiveCamera,
  size: { width: number; height: number },
  labelled: boolean,
  selected: number,
  hovered: number,
  dt: number,
) {
  const scale = g.scale.x
  const pixels = (scale * size.height) / VIEW_HEIGHT
  const drop = (i: number) => 4 + pixels * (i < METALS ? 0.088 : 0.064) * (0.95 + sim.glow[i] * 0.4)
  const depth = live.screen
  for (let i = 0; i < ATOMS; i++) {
    v.fromArray(sim.position, i * 3).applyMatrix4(g.matrixWorld)
    depth[i * 3 + 2] = Math.min(1, Math.max(0, 0.5 + v.z / (scale * 2.2)))
    v.project(camera)
    depth[i * 3] = (v.x * 0.5 + 0.5) * size.width
    depth[i * 3 + 1] = (0.5 - v.y * 0.5) * size.height
  }
  if (sim.labels.length !== ATOMS) return
  const rank = (i: number) => depth[i * 3 + 2] + (i === live.facing ? 4 : 0) + (i === hovered ? 3 : 0) + (i === selected ? 2 : 0)
  const queue = Array.from({ length: ATOMS }, (_, i) => i).sort((p, r) => rank(r) - rank(p))
  const placed: number[] = []
  const small = size.width < 640
  for (const i of queue) {
    const element = sim.labels[i]
    if (!sim.labelWidth[i]) sim.labelWidth[i] = element.offsetWidth
    const x = depth[i * 3]
    const y = depth[i * 3 + 1]
    const wanted = rank(i) > 1 || depth[i * 3 + 2] > (small ? 0.62 : 0.42)
    const clear = placed.every(
      (p) => Math.abs(depth[p * 3] - x) > (sim.labelWidth[p] + sim.labelWidth[i]) / 2 + 4 || Math.abs(depth[p * 3 + 1] - y) > 24,
    )
    const visible = labelled && wanted && clear && y > 70
    if (visible) placed.push(i)
    sim.labelAlpha[i] += ((visible ? 0.45 + 0.55 * depth[i * 3 + 2] : 0) - sim.labelAlpha[i]) * damp(labelled ? 9 : 16, dt)
    const alpha = i === live.facing || (i === selected && visible) ? 1 : sim.labelAlpha[i]
    // Hidden labels are left alone, so most chapters cost no style work at all.
    const shown = alpha >= 0.02
    if (!shown && sim.labelShown[i] === 1) continue
    sim.labelShown[i] = shown ? 2 : 1
    element.style.opacity = shown ? alpha.toFixed(2) : '0'
    element.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + drop(i)).toFixed(1)}px, 0) translateX(-50%)`
  }
}
