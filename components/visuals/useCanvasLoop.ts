'use client'

import { useEffect, useRef } from 'react'

export interface FrameInfo {
  ctx: CanvasRenderingContext2D
  /** CSS pixels. */
  width: number
  height: number
  /** Seconds since the loop started (frozen while paused). */
  t: number
  /** Seconds since the previous frame, clamped to 0.05. */
  dt: number
  /** Pointer position in CSS pixels, or null when outside the canvas. */
  pointer: { x: number; y: number } | null
  reducedMotion: boolean
}

interface Options {
  /** Time used for the single static frame under prefers-reduced-motion. */
  staticTime?: number
  /** Called on pointer down with the current pointer position. */
  onPointerDown?: (pointer: { x: number; y: number }) => void
}

/**
 * Drives a canvas animation with the rules every illustration here follows:
 * - device pixel ratio capped at 2, canvas resized with its box;
 * - the loop runs only while the canvas is on screen and the tab is visible;
 * - prefers-reduced-motion draws one representative frame and stops.
 * `draw` must be pure with respect to `t`: the same `t` draws the same frame.
 */
export function useCanvasLoop(draw: (frame: FrameInfo) => void, options: Options = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawRef = useRef(draw)
  const optionsRef = useRef(options)

  useEffect(() => {
    drawRef.current = draw
    optionsRef.current = options
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = motionQuery.matches
    let width = 0
    let height = 0
    let visible = false
    let raf = 0
    let last = 0
    let t = 0
    let pointer: FrameInfo['pointer'] = null

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      t += dt
      render(dt)
      raf = requestAnimationFrame(frame)
    }

    const render = (dt: number) => {
      if (!width || !height) return
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const dpr = canvas.width / width
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawRef.current({
        ctx,
        width,
        height,
        t: reduced ? (optionsRef.current.staticTime ?? 6) : t,
        dt,
        pointer,
        reducedMotion: reduced,
      })
    }

    const start = () => {
      if (raf || reduced || !visible || document.hidden) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const refresh = () => {
      stop()
      if (reduced || !visible) render(0)
      start()
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      render(0)
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    intersection.observe(canvas)

    const onVisibility = () => (document.hidden ? stop() : start())
    const onMotion = () => {
      reduced = motionQuery.matches
      refresh()
    }
    const toLocal = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const onMove = (event: PointerEvent) => {
      pointer = toLocal(event)
      if (reduced) render(0)
    }
    const onLeave = () => {
      pointer = null
      if (reduced) render(0)
    }
    const onDown = (event: PointerEvent) => optionsRef.current.onPointerDown?.(toLocal(event))

    document.addEventListener('visibilitychange', onVisibility)
    motionQuery.addEventListener('change', onMotion)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointerdown', onDown)
    resize()

    return () => {
      stop()
      resizeObserver.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      motionQuery.removeEventListener('change', onMotion)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return canvasRef
}

/** Small deterministic PRNG so every frame and every render agree. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let r = Math.imul(a ^ (a >>> 15), 1 | a)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** Reads a CSS custom property from an element (for canvas colours). */
export function cssVar(element: Element | null, name: string, fallback: string): string {
  if (!element) return fallback
  const value = getComputedStyle(element).getPropertyValue(name).trim()
  return value || fallback
}
