'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { cssVar, mulberry32, useCanvasLoop } from '../shared/useCanvasLoop'

export interface Cluster {
  label: string
  caption: string
  href: string
}

interface Point {
  x: number
  y: number
  z: number
  cluster: number // -1 = background
  phase: number
  size: number
}

const PER_CLUSTER = 115
const BACKGROUND = 240
const HUES = ['--p-c1', '--p-c2', '--p-c3', '--p-c4']

function gaussian(rand: () => number) {
  const u = Math.max(1e-9, rand())
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
}

/** Seeded point cloud: one elongated cluster per project plus background. */
function buildCloud(clusterCount: number) {
  const rand = mulberry32(7)
  const centers = Array.from({ length: clusterCount }, (_, i) => {
    const angle = (i / clusterCount) * Math.PI * 2 + 0.4
    return { x: Math.cos(angle) * 1.05, y: (i % 2 ? 0.28 : -0.22) + (i - 1.5) * 0.06, z: Math.sin(angle) * 1.05 }
  })
  const points: Point[] = []
  centers.forEach((center, cluster) => {
    // Each cluster gets its own principal axis, like a real embedding blob.
    const ax = { x: rand() - 0.5, y: (rand() - 0.5) * 0.6, z: rand() - 0.5 }
    const len = Math.hypot(ax.x, ax.y, ax.z)
    for (let i = 0; i < PER_CLUSTER; i++) {
      const along = gaussian(rand) * 0.26
      points.push({
        x: center.x + (ax.x / len) * along + gaussian(rand) * 0.1,
        y: center.y + (ax.y / len) * along + gaussian(rand) * 0.1,
        z: center.z + (ax.z / len) * along + gaussian(rand) * 0.1,
        cluster,
        phase: rand() * Math.PI * 2,
        size: 0.8 + rand() * 1.1,
      })
    }
  })
  for (let i = 0; i < BACKGROUND; i++) {
    const r = 1.75 * Math.cbrt(rand())
    const theta = rand() * Math.PI * 2
    const phi = Math.acos(2 * rand() - 1)
    points.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.cos(phi) * 0.6,
      z: r * Math.sin(phi) * Math.sin(theta),
      cluster: -1,
      phase: rand() * Math.PI * 2,
      size: 0.5 + rand() * 0.7,
    })
  }
  // A sparse k-nearest-neighbour graph inside each cluster, drawn on focus.
  const edges: [number, number][] = []
  for (let c = 0; c < clusterCount; c++) {
    const start = c * PER_CLUSTER
    for (let i = start; i < start + 40; i++) {
      const dists: [number, number][] = []
      for (let j = start; j < start + PER_CLUSTER; j++) {
        if (j === i) continue
        const d = (points[i].x - points[j].x) ** 2 + (points[i].y - points[j].y) ** 2 + (points[i].z - points[j].z) ** 2
        dists.push([d, j])
      }
      dists.sort((a, b) => a[0] - b[0])
      edges.push([i, dists[0][1]], [i, dists[1][1]])
    }
  }
  return { points, centers, edges }
}

interface Props {
  clusters: Cluster[]
  /** Cluster forced by the legend (hover/focus), or null. */
  forced: number | null
  /** Called when the cluster shown in focus changes. */
  onFocusChange: (index: number) => void
}

export function EmbeddingField({ clusters, forced, onFocusChange }: Props) {
  const router = useRouter()
  const cloud = useMemo(() => buildCloud(clusters.length), [clusters.length])
  const colors = useRef<{ hues: string[]; dim: string; text: string; mono: string } | null>(null)
  const state = useRef({ hovered: -1, reported: -1, projected: [] as { x: number; y: number }[] })
  const forcedRef = useRef(forced)
  useEffect(() => {
    forcedRef.current = forced
  }, [forced])

  const canvasRef = useCanvasLoop(
    ({ ctx, width, height, t, pointer, reducedMotion }) => {
      const canvas = ctx.canvas
      if (!colors.current) {
        colors.current = {
          hues: HUES.map((name, i) => cssVar(canvas, name, ['#c6f432', '#6cc7f0', '#ff9168', '#e8d38a'][i])),
          dim: cssVar(canvas, '--p-text-3', '#8a919b'),
          text: cssVar(canvas, '--p-text', '#eef0f2'),
          mono: cssVar(canvas, '--font-jetbrains', 'ui-monospace, monospace'),
        }
      }
      const { hues, dim, text, mono } = colors.current
      const wide = width > 900
      const cx = wide ? width * 0.73 : width * 0.5
      const cy = wide ? height * 0.46 : height * 0.56
      const scale = wide ? Math.min(width * 0.17, height * 0.3) : Math.min(width * 0.3, height * 0.34)

      const px = pointer ? (pointer.x - cx) / width : 0
      const py = pointer ? (pointer.y - cy) / height : 0
      const yaw = t * 0.07 + px * 0.5
      const pitch = 0.32 + py * 0.25
      const cyaw = Math.cos(yaw)
      const syaw = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)

      const project = (x: number, y: number, z: number) => {
        const x1 = x * cyaw - z * syaw
        const z1 = x * syaw + z * cyaw
        const y1 = y * cp - z1 * sp
        const z2 = y * sp + z1 * cp
        const persp = 3.4 / (3.4 + z2)
        return { x: cx + x1 * scale * persp, y: cy + y1 * scale * persp, depth: z2, persp }
      }

      // Which cluster is in focus: legend > hover > auto-cycle.
      const centers = cloud.centers.map((c) => project(c.x, c.y, c.z))
      state.current.projected = centers
      let hovered = -1
      if (pointer) {
        let best = 90
        centers.forEach((c, i) => {
          const d = Math.hypot(c.x - pointer.x, c.y - pointer.y)
          if (d < best) {
            best = d
            hovered = i
          }
        })
      }
      state.current.hovered = hovered
      canvas.style.cursor = hovered >= 0 ? 'pointer' : 'default'
      const focus = forcedRef.current ?? (hovered >= 0 ? hovered : reducedMotion ? 0 : Math.floor(t / 3.6) % clusters.length)
      if (focus !== state.current.reported) {
        state.current.reported = focus
        queueMicrotask(() => onFocusChange(focus))
      }

      const projected = cloud.points.map((p, i) => {
        const wobble = Math.sin(t * 0.8 + p.phase) * 0.012
        const q = project(p.x + wobble, p.y + wobble * 0.6, p.z)
        let { x, y } = q
        if (pointer) {
          const dx = x - pointer.x
          const dy = y - pointer.y
          const d = Math.hypot(dx, dy)
          if (d < 80 && d > 0.01) {
            const push = ((80 - d) / 80) ** 2 * 18
            x += (dx / d) * push
            y += (dy / d) * push
          }
        }
        return { i, x, y, depth: q.depth, persp: q.persp, p }
      })
      projected.sort((a, b) => b.depth - a.depth)

      // kNN edges of the focused cluster.
      ctx.lineWidth = 0.6
      ctx.strokeStyle = hues[focus]
      ctx.globalAlpha = 0.28
      ctx.beginPath()
      const byIndex = new Map(projected.map((q) => [q.i, q]))
      for (const [a, b] of cloud.edges) {
        if (cloud.points[a].cluster !== focus) continue
        const qa = byIndex.get(a)!
        const qb = byIndex.get(b)!
        ctx.moveTo(qa.x, qa.y)
        ctx.lineTo(qb.x, qb.y)
      }
      ctx.stroke()

      for (const q of projected) {
        const near = Math.max(0, Math.min(1, (1.8 - q.depth) / 3.6))
        const inFocus = q.p.cluster === focus
        const isBg = q.p.cluster < 0
        ctx.globalAlpha = isBg ? 0.14 + near * 0.22 : inFocus ? 0.6 + near * 0.4 : 0.28 + near * 0.32
        ctx.fillStyle = isBg ? dim : hues[q.p.cluster]
        const r = q.p.size * q.persp * (inFocus ? 1.7 : 1.15)
        ctx.beginPath()
        ctx.arc(q.x, q.y, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Label for the focused cluster, with a leader line.
      const c = centers[focus]
      const lx = Math.min(width - 16, c.x + 46)
      const ly = Math.max(28, c.y - 46)
      ctx.globalAlpha = 0.9
      ctx.strokeStyle = hues[focus]
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(c.x, c.y)
      ctx.lineTo(lx - 6, ly + 6)
      ctx.lineTo(lx + 2, ly + 6)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(c.x, c.y, 3, 0, Math.PI * 2)
      ctx.fillStyle = hues[focus]
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.font = `500 13px ${mono}`
      ctx.fillStyle = text
      ctx.textAlign = lx + 190 > width ? 'right' : 'left'
      const tx = ctx.textAlign === 'right' ? lx - 4 : lx + 6
      ctx.fillText(clusters[focus].label, tx, ly)
      ctx.font = `11px ${mono}`
      ctx.fillStyle = dim
      ctx.fillText(clusters[focus].caption, tx, ly + 16)
      ctx.textAlign = 'left'
      ctx.globalAlpha = 1
    },
    {
      staticTime: 2,
      onPointerDown: () => {
        const index = state.current.hovered
        if (index >= 0) router.push(clusters[index].href)
      },
    },
  )

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
}
