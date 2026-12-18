'use client'

import { useState } from 'react'
import { cssVar, mulberry32, useCanvasLoop, type FrameInfo } from './useCanvasLoop'

// The GOES-16 set-up in motion: six past infrared frames go into a CNN that
// predicts the *change* from the last frame (the residual), and last frame +
// change = the next frame. The clouds are synthetic (drifting fractal noise);
// the numbers under the canvas are the real test results from RESULTS.md.

const FIELD_W = 192 // tileable horizontally, so the clouds can drift forever
const FIELD_H = 48
const MAP = 32 // pixels per rendered map (scaled up with smoothing)
const PAINT_HZ = 30 // maps repaint at most this often; the page still draws at 60
const INPUTS = 6
const STEP = 0.55 // seconds of drift between frames (5 minutes in the real data)
const WIND = 7 // field cells per second, eastward

function makeField(seed: number) {
  const rand = mulberry32(seed)
  const grid = (w: number, h: number) => Array.from({ length: w * h }, rand)
  const field = new Float32Array(FIELD_W * FIELD_H)
  const octaves = [
    { cells: 6, amp: 0.55 },
    { cells: 12, amp: 0.27 },
    { cells: 24, amp: 0.13 },
    { cells: 48, amp: 0.05 },
  ].map((o) => ({
    ...o,
    rows: Math.max(2, Math.round((o.cells * FIELD_H) / FIELD_W)),
    lattice: grid(o.cells, 64),
  }))
  const smooth = (x: number) => x * x * (3 - 2 * x)
  for (let y = 0; y < FIELD_H; y++) {
    for (let x = 0; x < FIELD_W; x++) {
      let v = 0
      for (const o of octaves) {
        const gx = (x / FIELD_W) * o.cells
        const gy = (y / FIELD_H) * o.rows
        const x0 = Math.floor(gx)
        const y0 = Math.floor(gy)
        const fx = smooth(gx - x0)
        const fy = smooth(gy - y0)
        const at = (i: number, j: number) => o.lattice[(j % 64) * o.cells + (((i % o.cells) + o.cells) % o.cells)]
        const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx
        const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx
        v += (top + (bottom - top) * fy) * o.amp
      }
      field[y * FIELD_W + x] = v
    }
  }
  return field
}

function sample(field: Float32Array, x: number, y: number) {
  const xw = ((x % FIELD_W) + FIELD_W) % FIELD_W
  const x0 = Math.floor(xw)
  const y0 = Math.min(FIELD_H - 2, Math.max(0, Math.floor(y)))
  const fx = xw - x0
  const fy = Math.min(1, Math.max(0, y - y0))
  const x1 = (x0 + 1) % FIELD_W
  const a = field[y0 * FIELD_W + x0]
  const b = field[y0 * FIELD_W + x1]
  const c = field[(y0 + 1) * FIELD_W + x0]
  const d = field[(y0 + 1) * FIELD_W + x1]
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** Cloud cover in [0, 1] at time t: two layers drifting at different speeds,
 *  so clouds also grow and thin instead of only sliding. */
function cover(fields: [Float32Array, Float32Array], u: number, v: number, t: number) {
  const x = u * FIELD_H
  const y = v * (FIELD_H - 1)
  const n = sample(fields[0], x - t * WIND, y) * 0.72 + sample(fields[1], x - t * WIND * 1.6 + 40, y) * 0.28
  const s = clamp01((n - 0.42) / 0.3)
  return s * s * (3 - 2 * s)
}

type RGB = [number, number, number]

function hex(value: string, fallback: RGB): RGB {
  const m = value.trim().match(/^#([0-9a-f]{6})$/i)
  if (!m) return fallback
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

// Infrared look in both themes: warm ground dark, cold cloud tops bright.
const GROUND: RGB = [16, 18, 26]
const CLOUD: RGB = [236, 238, 246]

function createForecast() {
  const fields: [Float32Array, Float32Array] = [makeField(7), makeField(23)]
  const maps =
    typeof document === 'undefined'
      ? []
      : Array.from({ length: INPUTS + 2 }, () => {
          const canvas = document.createElement('canvas')
          canvas.width = MAP
          canvas.height = MAP
          const ctx = canvas.getContext('2d')!
          return { canvas, ctx, image: ctx.createImageData(MAP, MAP) }
        })
  const state = {
    theme: '',
    accent: [147, 147, 243] as RGB,
    warn: [251, 191, 36] as RGB,
    fg3: '#63636e',
    line: '#d4d4d8',
    font: 'sans-serif',
  }

  // Cloud cover for the six inputs and the next frame, recomputed PAINT_HZ times a second.
  const covers = Array.from({ length: INPUTS + 1 }, () => new Float32Array(MAP * MAP))
  let paintedTick = -1

  function fill(out: Float32Array, t: number) {
    for (let j = 0; j < MAP; j++) for (let i = 0; i < MAP; i++) out[j * MAP + i] = cover(fields, i / MAP, j / MAP, t)
  }

  function put(index: number, colour: (p: number) => RGB) {
    const map = maps[index]
    const data = map.image.data
    for (let p = 0; p < MAP * MAP; p++) {
      const rgb = colour(p)
      data[p * 4] = rgb[0]
      data[p * 4 + 1] = rgb[1]
      data[p * 4 + 2] = rgb[2]
      data[p * 4 + 3] = 255
    }
    map.ctx.putImageData(map.image, 0, 0)
  }

  function cloud(values: Float32Array) {
    return (p: number) => {
      const c = values[p]
      const rgb = mix(GROUND, CLOUD, c)
      return c > 0.85 ? mix(rgb, state.accent, (c - 0.85) * 2.2) : rgb
    }
  }

  /** Maps 0–5: inputs t−5…t. Map 6: the change t → t+1. Map 7: frame t+1. */
  function paintAll(now: number) {
    for (let k = 0; k < INPUTS; k++) {
      fill(covers[k], now - (INPUTS - 1 - k) * STEP)
      put(k, cloud(covers[k]))
    }
    fill(covers[INPUTS], now + STEP)
    put(INPUTS + 1, cloud(covers[INPUTS]))
    const last = covers[INPUTS - 1]
    const next = covers[INPUTS]
    put(INPUTS, (p) => {
      const d = next[p] - last[p]
      return mix([22, 24, 32], d > 0 ? state.accent : state.warn, clamp01(Math.abs(d) * 3.2))
    })
  }

  function frame(ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, size: number, alpha = 1) {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.beginPath()
    ctx.roundRect(x, y, size, size, Math.max(4, size * 0.07))
    ctx.clip()
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(img, x, y, size, size)
    ctx.restore()
  }

  function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = state.fg3) {
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
  }

  return ({ ctx, width, height, t }: FrameInfo) => {
    if (!maps.length) return
    const theme = document.documentElement.dataset.theme ?? 'light'
    if (theme !== state.theme) {
      const el = ctx.canvas
      state.theme = theme
      state.accent = hex(cssVar(el, '--accent', '#9393f3'), [147, 147, 243])
      state.warn = hex(cssVar(el, '--warn', '#fbbf24'), [251, 191, 36])
      state.fg3 = cssVar(el, '--fg-3', '#63636e')
      state.line = cssVar(el, '--line-strong', '#d4d4d8')
      state.font = cssVar(el, '--font-inter-tight', 'ui-sans-serif, system-ui')
      paintedTick = -1
    }
    const tick = Math.floor(t * PAINT_HZ)
    if (tick !== paintedTick) {
      paintAll(t)
      paintedTick = tick
    }

    const pad = 14
    const labelH = 22
    // Width budget: deck (1.5f) + arrow + Δ box (0.9f) + "=" + forecast (1.15f).
    const f = Math.min((width - pad * 2) / 4.35, (height - pad * 2 - labelH) / 1.32)
    const off = f * 0.065
    const deckW = f + off * (INPUTS - 1)
    const total = deckW + 0.42 * f + 0.9 * f + 0.38 * f + 1.15 * f
    const x0 = (width - total) / 2
    const cy = (height - labelH) / 2 + 2
    const now = t
    const compact = f < 92

    ctx.font = `500 ${Math.max(10.5, Math.min(12, f * 0.11))}px ${state.font}`
    ctx.textBaseline = 'top'

    // Inputs: t−5 … t, oldest at the back.
    const deckTop = cy - (f + off * (INPUTS - 1)) / 2
    for (let k = 0; k < INPUTS; k++) {
      const img = maps[k].canvas
      const x = x0 + k * off
      const y = deckTop + k * off
      frame(ctx, img, x, y, f, 0.45 + 0.55 * (k / (INPUTS - 1)))
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(x + 0.5, y + 0.5, f - 1, f - 1, Math.max(4, f * 0.07))
      ctx.stroke()
    }
    const deckBottom = deckTop + f + off * (INPUTS - 1)
    ctx.textAlign = 'left'
    label(ctx, compact ? '6 inputs' : '6 past frames', x0, deckBottom + 8)

    // Arrow with data flowing into the model.
    const ax0 = x0 + deckW + f * 0.06
    const ax1 = ax0 + f * 0.3
    const flow = (from: number, to: number) => {
      ctx.strokeStyle = state.line
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(from, cy)
      ctx.lineTo(to, cy)
      ctx.stroke()
      ctx.fillStyle = `rgb(${state.accent.join(',')})`
      for (let i = 0; i < 3; i++) {
        const p = (now * 0.9 + i / 3) % 1
        ctx.beginPath()
        ctx.arc(from + (to - from) * p, cy, 1.8, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    flow(ax0, ax1)

    // The model's output: predicted change (blue = clouds forming, amber = clearing).
    const dSize = f * 0.9
    const dx = ax1 + f * 0.06
    const dTop = cy - dSize / 2
    frame(ctx, maps[INPUTS].canvas, dx, dTop, dSize)
    ctx.strokeStyle = `rgb(${state.accent.join(',')})`
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.roundRect(dx, dTop, dSize, dSize, Math.max(4, dSize * 0.07))
    ctx.stroke()
    label(ctx, compact ? 'CNN: Δ' : 'CNN predicts Δ', dx, dTop + dSize + 8)

    // "last frame + Δ ="
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const eqX = dx + dSize + f * 0.19
    ctx.font = `500 ${Math.max(14, f * 0.2)}px ${state.font}`
    label(ctx, '=', eqX, cy)

    // Forecast: next frame.
    const fSize = f * 1.15
    const fx = eqX + f * 0.19
    const fTop = cy - fSize / 2
    frame(ctx, maps[INPUTS + 1].canvas, fx, fTop, fSize)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.font = `500 ${Math.max(10.5, Math.min(12, f * 0.11))}px ${state.font}`
    label(ctx, compact ? 'next frame' : 'last frame + Δ = next', fx, fTop + fSize + 8)
  }
}

/** GOES-16 nowcasting, explained in one moving picture, with the real numbers under it. */
/** `mae` comes from the server (lib/portfolio `goesMae`), so the case-study content stays out of the browser bundle. */
export function ForecastStrip({ mae }: { mae: { model: string; kelvin: number }[] }) {
  const [draw] = useState(createForecast)
  const canvasRef = useCanvasLoop(draw, { staticTime: 3 })
  const [persistence, cnn] = mae
  const max = persistence.kelvin
  return (
    <div className="overflow-hidden rounded-card border border-line bg-bg">
      <div className="relative aspect-[16/9] sm:aspect-[5/2]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Illustration: six past infrared cloud frames feed a CNN that predicts the change from the last frame; the last frame plus that change gives the next frame. Clouds are synthetic."
          className="absolute inset-0 size-full"
        />
      </div>
      <div className="border-t border-line px-3.5 py-2.5 text-[0.75rem]">
        <dl className="grid gap-1.5">
          {[
            { name: 'Residual CNN', kelvin: cnn.kelvin, tone: 'bg-accent' },
            {
              name: 'Persistence',
              kelvin: persistence.kelvin,
              tone: 'bg-line-strong',
            },
          ].map((row) => (
            <div key={row.name} className="grid grid-cols-[6.5rem_1fr_3.2rem] items-center gap-2">
              <dt className="text-fg-2">{row.name}</dt>
              <dd className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <span
                  className={`block h-full rounded-full ${row.tone}`}
                  style={{ width: `${(row.kelvin / max) * 100}%` }}
                />
              </dd>
              <dd className="text-right tabular-nums text-fg">{row.kelvin.toFixed(2)} K</dd>
            </div>
          ))}
        </dl>
        <p className="pt-1.5 text-fg-3">Test MAE, real results · synthetic clouds</p>
      </div>
    </div>
  )
}
