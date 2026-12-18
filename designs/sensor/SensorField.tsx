'use client'

import { useState, type RefObject } from 'react'
import { cssVar, mulberry32, useCanvasLoop, type FrameInfo } from '../shared/useCanvasLoop'

// The controller's real constants (README + DECISIONS D-018):
//   c = clamp((r − 0.35) / (0.55 − 0.35)),  v = 0.8 + c · (2.04 − 0.8)
const CONF_LOW = 0.35
const CONF_HIGH = 0.55
const V_MIN = 0.8
const V_PROFILE = 2.04

const SAMPLES = 320
const HALF_WIDTH = 0.12
const RAYS = 45
const FOV = (270 * Math.PI) / 180
const RANGE = 0.75
const PARTICLES = 140
const HIT_LIFE = 1.4

type V2 = { x: number; y: number }

function buildTrack() {
  const center: V2[] = []
  for (let i = 0; i < SAMPLES; i++) {
    const a = (i / SAMPLES) * Math.PI * 2
    // Superellipse: long straights (feature-poor corridors) joined by tight corners,
    // with a chicane on the top straight.
    const cx = Math.cos(a)
    const sy = Math.sin(a)
    const chicane = 0.2 * Math.exp(-(((a - Math.PI * 1.5) / 0.32) ** 2))
    center.push({
      x: 1.18 * Math.sign(cx) * Math.abs(cx) ** 0.45,
      y: 0.6 * Math.sign(sy) * Math.abs(sy) ** 0.45 + chicane,
    })
  }
  const inner: V2[] = []
  const outer: V2[] = []
  const heading: number[] = []
  const length: number[] = [0]
  for (let i = 0; i < SAMPLES; i++) {
    const prev = center[(i - 1 + SAMPLES) % SAMPLES]
    const next = center[(i + 1) % SAMPLES]
    const tx = next.x - prev.x
    const ty = next.y - prev.y
    const n = Math.hypot(tx, ty)
    heading.push(Math.atan2(ty, tx))
    inner.push({ x: center[i].x - (ty / n) * HALF_WIDTH, y: center[i].y + (tx / n) * HALF_WIDTH })
    outer.push({ x: center[i].x + (ty / n) * HALF_WIDTH, y: center[i].y - (tx / n) * HALF_WIDTH })
    if (i > 0) length.push(length[i - 1] + Math.hypot(center[i].x - center[i - 1].x, center[i].y - center[i - 1].y))
  }
  const total = length[SAMPLES - 1] + Math.hypot(center[0].x - center[SAMPLES - 1].x, center[0].y - center[SAMPLES - 1].y)
  const walls: [V2, V2][] = []
  for (let i = 0; i < SAMPLES; i++) {
    const j = (i + 1) % SAMPLES
    walls.push([inner[i], inner[j]], [outer[i], outer[j]])
  }
  return { center, inner, outer, heading, length, total, walls }
}

/** Ray from p in direction d against segment ab: distance or Infinity. */
function cast(p: V2, dx: number, dy: number, a: V2, b: V2) {
  const ex = b.x - a.x
  const ey = b.y - a.y
  const den = dx * ey - dy * ex
  if (Math.abs(den) < 1e-9) return Infinity
  const t = ((a.x - p.x) * ey - (a.y - p.y) * ex) / den
  const u = ((a.x - p.x) * dy - (a.y - p.y) * dx) / den
  return t > 0 && u >= 0 && u <= 1 ? t : Infinity
}

/** Simulated scan-fit (inlier) ratio along the lap: two long, feature-poor
 *  straights pull it under the low threshold. Illustrative, not car data. */
function inlierRatio(s: number, t: number) {
  const dip = (centre: number, width: number, depth: number) => {
    let d = Math.abs(s - centre)
    d = Math.min(d, 1 - d)
    return depth * Math.exp(-((d / width) ** 2))
  }
  return 0.68 + 0.025 * Math.sin(t * 2.3) - dip(0.25, 0.06, 0.42) - dip(0.63, 0.04, 0.3)
}

export interface Readout {
  r: HTMLElement | null
  c: HTMLElement | null
  v: HTMLElement | null
  bar: HTMLElement | null
}

/** Simulation state lives outside React: the loop mutates it every frame. */
function createSimulation(readout: RefObject<Readout>) {
  const track = buildTrack()
  const state = {
    s: 0.06,
    hits: [] as { x: number; y: number; born: number }[],
    offsets: (() => {
      const rand = mulberry32(11)
      return Array.from({ length: PARTICLES }, () => {
        const u = Math.max(1e-9, rand())
        const g1 = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
        const g2 = Math.sqrt(-2 * Math.log(Math.max(1e-9, rand()))) * Math.cos(2 * Math.PI * rand())
        return { x: g1, y: g2, phase: rand() * Math.PI * 2 }
      })
    })(),
    mode: '',
    colors: { ink: '', line: '', accent: '', warn: '', surface: '', mono: '' },
    lastReadout: 0,
  }
  return ({ ctx, width, height, t, dt, reducedMotion }: FrameInfo) => {
      const root = ctx.canvas.closest('.p-root')
      const mode = root?.getAttribute('data-mode') ?? 'light'
      if (mode !== state.mode) {
        state.mode = mode
        const el = ctx.canvas
        state.colors = {
          ink: cssVar(el, '--p-text', '#0e1116'),
          line: cssVar(el, '--p-line-strong', '#c9c9c2'),
          accent: cssVar(el, '--p-accent', '#1f4fff'),
          warn: cssVar(el, '--p-warn', '#9a5b00'),
          surface: cssVar(el, '--p-surface-2', '#efefec'),
          mono: cssVar(el, '--font-geist-mono', 'ui-monospace, monospace'),
        }
      }
      const { ink, line, accent, warn, surface } = state.colors

      // Lap position advances at the controller's speed (scaled for the screen).
      const r = inlierRatio(state.s, t)
      const c = Math.max(0, Math.min(1, (r - CONF_LOW) / (CONF_HIGH - CONF_LOW)))
      const v = V_MIN + c * (V_PROFILE - V_MIN)
      if (!reducedMotion) state.s = (state.s + (v * dt) / 26) % 1

      // Fit the track into the canvas.
      const scale = Math.min(width / 2.75, height / 1.75)
      const ox = width / 2
      const oy = height / 2
      const X = (p: V2) => ox + p.x * scale
      const Y = (p: V2) => oy + p.y * scale

      // Car pose on the centreline.
      const target = state.s * track.total
      let i = 0
      while (i < SAMPLES - 1 && track.length[i + 1] < target) i++
      const car = track.center[i]
      const heading = track.heading[i]

      // Map (what the filter localises against), drawn faintly.
      ctx.lineWidth = 1.25
      ctx.strokeStyle = line
      for (const wall of [track.inner, track.outer]) {
        ctx.beginPath()
        wall.forEach((p, k) => (k ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p))))
        ctx.closePath()
        ctx.stroke()
      }
      ctx.setLineDash([3, 6])
      ctx.strokeStyle = surface
      ctx.beginPath()
      track.center.forEach((p, k) => (k ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p))))
      ctx.closePath()
      ctx.stroke()
      ctx.setLineDash([])

      // LiDAR: 270° fan of rays against nearby walls; hits persist briefly.
      const near = track.walls.filter(([a]) => Math.hypot(a.x - car.x, a.y - car.y) < RANGE + 0.1)
      const sweep = reducedMotion ? 0.5 : (t * 1.6) % 1
      ctx.lineWidth = 1
      for (let k = 0; k < RAYS; k++) {
        const angle = heading - FOV / 2 + (k / (RAYS - 1)) * FOV
        const dx = Math.cos(angle)
        const dy = Math.sin(angle)
        let best = RANGE
        for (const [a, b] of near) best = Math.min(best, cast(car, dx, dy, a, b))
        const hx = car.x + dx * best
        const hy = car.y + dy * best
        const lit = Math.abs(k / (RAYS - 1) - sweep) < 0.08
        ctx.globalAlpha = lit ? 0.35 : 0.08
        ctx.strokeStyle = accent
        ctx.beginPath()
        ctx.moveTo(X(car), Y(car))
        ctx.lineTo(X({ x: hx, y: hy }), Y({ x: hx, y: hy }))
        ctx.stroke()
        if (best < RANGE && (lit || reducedMotion)) state.hits.push({ x: hx, y: hy, born: t })
      }
      state.hits = state.hits.filter((h) => t - h.born < HIT_LIFE).slice(-900)
      ctx.fillStyle = accent
      for (const h of state.hits) {
        ctx.globalAlpha = reducedMotion ? 0.9 : Math.max(0, 1 - (t - h.born) / HIT_LIFE)
        ctx.fillRect(X(h) - 1.3, Y(h) - 1.3, 2.6, 2.6)
      }

      // Particle cloud: spread grows as confidence drops.
      const spread = (0.012 + (1 - c) * 0.07) * scale
      ctx.fillStyle = warn
      for (const p of state.offsets) {
        const wob = Math.sin(t * 2 + p.phase) * 0.15
        ctx.globalAlpha = 0.55
        ctx.beginPath()
        ctx.arc(X(car) + (p.x + wob) * spread, Y(car) + (p.y - wob) * spread, 1.3, 0, Math.PI * 2)
        ctx.fill()
      }

      // The car.
      ctx.globalAlpha = 1
      ctx.save()
      ctx.translate(X(car), Y(car))
      ctx.rotate(heading)
      ctx.fillStyle = ink
      ctx.fillRect(-8, -4.5, 16, 9)
      ctx.fillStyle = accent
      ctx.fillRect(4, -4.5, 4, 9)
      ctx.restore()

      // Readouts, written straight to the DOM a few times a second.
      if (t - state.lastReadout > 0.1 || reducedMotion || dt === 0) {
        state.lastReadout = t
        const out = readout.current
        if (out?.r) out.r.textContent = r.toFixed(2)
        if (out?.c) out.c.textContent = c.toFixed(2)
        if (out?.v) out.v.textContent = v.toFixed(2)
        if (out?.bar) out.bar.style.transform = `scaleX(${(v - V_MIN) / (V_PROFILE - V_MIN) || 0.002})`
      }
      ctx.globalAlpha = 1
    }
}

export function SensorField({ readout }: { readout: RefObject<Readout> }) {
  const [draw] = useState(() => createSimulation(readout))
  const canvasRef = useCanvasLoop(draw, { staticTime: 3 })
  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
}
