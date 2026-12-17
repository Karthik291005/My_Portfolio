import { AdditiveBlending, Color, LinearSRGBColorSpace, Matrix4, NormalBlending, ShaderMaterial, type IUniform } from 'three'
import type { Theme } from '../hooks/environment'

/** Colours are authored in sRGB and written out unchanged, so skip conversion. */
const rgb = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace)

const palettes = {
  dark: { metal: rgb(0x5f7bff), oxygen: rgb(0xffb020), rim: rgb(0x9fe6ff), page: rgb(0x050816), dust: rgb(0x8ea2ff) },
  light: { metal: rgb(0x2f4be0), oxygen: rgb(0xf59b00), rim: rgb(0xffffff), page: rgb(0xf3f5fc), dust: rgb(0x3a4fb8) },
}

/** Shared by all materials, so one write per frame updates everything. */
export const shared = {
  uTime: { value: 0 },
  uAlpha: { value: 0 },
  uCentre: { value: 14 },
  uSpan: { value: 1 },
  uMetal: { value: palettes.dark.metal.clone() },
  uOxygen: { value: palettes.dark.oxygen.clone() },
  uRim: { value: palettes.dark.rim.clone() },
  uPage: { value: palettes.dark.page.clone() },
  uDust: { value: palettes.dark.dust.clone() },
} satisfies Record<string, IUniform>

/** Atoms further from the viewer sink towards the page colour. */
const depthFog = /* glsl */ `
  uniform float uCentre, uSpan;
  float depthFog(float viewZ) {
    return clamp(0.5 + (-viewZ - uCentre) / (uSpan * 2.4), 0.0, 1.0) * 0.72;
  }
`

export const atomMaterial = new ShaderMaterial({
  uniforms: shared,
  transparent: true,
  vertexShader: /* glsl */ `
    attribute float aKind, aGlow;
    varying vec3 vNormal;
    varying float vKind, vGlow, vFog;
    ${depthFog}
    void main() {
      vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      vNormal = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal);
      vKind = aKind; vGlow = aGlow; vFog = depthFog(mv.z);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uMetal, uOxygen, uRim, uPage;
    uniform float uAlpha;
    varying vec3 vNormal;
    varying float vKind, vGlow, vFog;
    void main() {
      vec3 n = normalize(vNormal);
      vec3 l = normalize(vec3(-0.45, 0.75, 0.6));
      vec3 base = mix(uMetal, uOxygen, vKind);
      float light = 0.38 + 0.72 * clamp(dot(n, l) * 0.6 + 0.4, 0.0, 1.0);
      float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.6);
      float spec = pow(clamp(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 42.0);
      vec3 c = base * light + uRim * (rim * 0.4 + spec * 0.65);
      c = mix(c, base * 1.15 + uRim * 0.25, vGlow * 0.6);
      c = mix(c, uPage, vFog * (1.0 - vGlow * 0.8));
      gl_FragColor = vec4(c, uAlpha);
    }`,
})

export const bondMaterial = new ShaderMaterial({
  uniforms: shared,
  transparent: true,
  depthWrite: false,
  vertexShader: /* glsl */ `
    attribute vec4 aEnds; // kind A, kind B, glow A, glow B
    attribute float aFade; // negative marks a light trail, which tapers to nothing
    varying float vAlong, vFade, vFog;
    varying vec4 vEnds;
    ${depthFog}
    void main() {
      vAlong = position.y + 0.5;
      vEnds = aEnds; vFade = aFade;
      vec3 p = position;
      if (aFade < 0.0) p.xz *= vAlong;
      vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
      vFog = depthFog(mv.z);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uMetal, uOxygen, uRim;
    uniform float uAlpha, uTime;
    varying float vAlong, vFade, vFog;
    varying vec4 vEnds;
    void main() {
      vec3 c = mix(mix(uMetal, uOxygen, vEnds.x), mix(uMetal, uOxygen, vEnds.y), smoothstep(0.25, 0.75, vAlong));
      float glow = mix(vEnds.z, vEnds.w, vAlong);
      float message = smoothstep(0.75, 1.0, sin((vAlong - uTime * 0.9) * 12.566)) * glow;
      c = mix(c, uRim, message * 0.7);
      if (vFade < 0.0) {
        gl_FragColor = vec4(mix(c, uRim, vAlong * 0.35), uAlpha * -vFade * vAlong * vAlong);
        return;
      }
      gl_FragColor = vec4(c, uAlpha * vFade * (0.34 + glow * 0.66) * (1.0 - vFog * 0.75));
    }`,
})

export const haloMaterial = new ShaderMaterial({
  uniforms: { ...shared, uPixels: { value: 60 } },
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  vertexShader: /* glsl */ `
    attribute float aKind, aGlow;
    uniform float uPixels, uCentre;
    varying float vKind, vGlow;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vKind = aKind; vGlow = aGlow;
      gl_PointSize = uPixels * (0.55 + aGlow * 0.75) * uCentre / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uMetal, uOxygen;
    uniform float uAlpha;
    varying float vKind, vGlow;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float a = pow(max(0.0, 1.0 - d), 2.4) * (0.2 + vGlow * 0.75);
      gl_FragColor = vec4(mix(uMetal, uOxygen, vKind), a * uAlpha);
    }`,
})

/**
 * Background dust. With uOrder at 1 every speck sits on a site of the same
 * crystal, repeated outwards; at 0 the specks drift as a gas.
 */
export const dustMaterial = new ShaderMaterial({
  uniforms: {
    ...shared,
    uOrder: { value: 0 },
    uScroll: { value: 0 },
    uPixels: { value: 3 },
    uStrength: { value: 1 },
    uLattice: { value: new Matrix4() },
  },
  transparent: true,
  depthWrite: false,
  vertexShader: /* glsl */ `
    attribute vec3 aGas;
    attribute float aSeed;
    uniform float uOrder, uScroll, uPixels, uTime;
    uniform mat4 uLattice;
    varying float vAlpha;
    void main() {
      vec3 gas = aGas;
      gas.x += sin(uTime * 0.12 + aSeed * 40.0) * 0.25;
      gas.y = mod(gas.y + uScroll * (0.35 + aSeed * 0.9) + 6.0, 12.0) - 6.0;
      vec3 site = (uLattice * vec4(position, 1.0)).xyz;
      float order = smoothstep(aSeed * 0.45, 0.55 + aSeed * 0.45, uOrder);
      vec4 mv = viewMatrix * vec4(mix(gas, site, order), 1.0);
      float near = smoothstep(2.0, 7.0, -mv.z);
      vAlpha = near * mix(0.12 + aSeed * 0.4, 0.95 * exp(-length(position) * 0.4), order);
      gl_PointSize = uPixels * mix(0.6 + aSeed * 0.8, 1.9, order) * 14.0 / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uDust;
    uniform float uStrength;
    varying float vAlpha;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      gl_FragColor = vec4(uDust, smoothstep(1.0, 0.35, d) * vAlpha * uStrength);
    }`,
})

/** Moves the scene's colours towards a theme; an amount of 1 switches at once. */
export function applyTheme(theme: Theme, amount: number) {
  const p = palettes[theme]
  shared.uMetal.value.lerp(p.metal, amount)
  shared.uOxygen.value.lerp(p.oxygen, amount)
  shared.uRim.value.lerp(p.rim, amount)
  shared.uPage.value.lerp(p.page, amount)
  shared.uDust.value.lerp(p.dust, amount)
  haloMaterial.blending = theme === 'dark' ? AdditiveBlending : NormalBlending
}
