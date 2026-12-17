import { ATOMS } from '../lattice/geometry'

/**
 * Values that change every frame or on every pointer event. They are plain
 * mutable data on purpose: React never re-renders because of them.
 */
export const live = {
  /** Angular velocity in radians per second. */
  spinX: 0,
  spinY: 0,
  /** Rotation waiting to be applied by the next frame, in radians. */
  turnX: 0,
  turnY: 0,
  dragging: false,
  lastTouch: -1e9,
  zoom: 1,
  /** Pointer position in viewport pixels, for parallax. */
  pointerX: -1,
  pointerY: -1,
  /** Atom being pulled by the pointer, or -1. */
  pulled: -1,
  /** Atom a keyboard user focused; the crystal turns to show it. */
  facing: -1,
  /** Set by taps; the scene turns it into a message-passing pulse. */
  pulseAtom: -1,
  /** x, y in viewport pixels and depth (0 back to 1 front) for each atom. */
  screen: new Float32Array(ATOMS * 3),
  /** Project ring: the projects shown, and the continuous front position. */
  orbitCount: 8,
  orbitPos: 0,
  introSkipped: false,
}
