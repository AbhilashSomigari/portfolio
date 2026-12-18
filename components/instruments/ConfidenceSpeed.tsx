'use client'

import { useId, useState } from 'react'
import { m } from 'motion/react'
import { MotionScope } from '@/components/motion/MotionScope'

// Constants from the fast-when-certain README and docs/DECISIONS.md:
//   v = v_min + c · (v_profile − v_min),  v_min = 0.8 m/s       (README)
//   c = clamp((r − conf_low) / (conf_high − conf_low)), car 0.35 / 0.55  (D-018)
//   v_profile on the straights at speed_scale 0.85 ≈ 2.04 m/s (sim)    (README)
const V_MIN = 0.8
const V_PROFILE = 2.04
const CONF_LOW = 0.35
const CONF_HIGH = 0.55
// Median inlier ratio over the recorded real-car demo bags, short beams left out (D-018).
const CAR_MEDIAN = 0.73

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const confidenceFor = (ratio: number) => clamp((ratio - CONF_LOW) / (CONF_HIGH - CONF_LOW))
const speedFor = (confidence: number) => V_MIN + confidence * (V_PROFILE - V_MIN)

// Chart geometry (SVG user units).
const W = 320
const H = 150
const PAD = { left: 34, right: 12, top: 12, bottom: 26 }
const x = (ratio: number) => PAD.left + ratio * (W - PAD.left - PAD.right)
const y = (speed: number) => PAD.top + (1 - (speed - 0.6) / (2.2 - 0.6)) * (H - PAD.top - PAD.bottom)

/**
 * Interactive version of the controller's core idea: how well the lidar scan
 * fits the map becomes a confidence, and confidence scales the speed. The
 * smoothing and rate limit (confidence may rise 0.5/s) are not modelled.
 */
export function ConfidenceSpeed() {
  const id = useId()
  const [ratio, setRatio] = useState(0.45)
  const confidence = confidenceFor(ratio)
  const speed = speedFor(confidence)

  const curve = [0, CONF_LOW, CONF_HIGH, 1].map((r) => `${x(r)},${y(speedFor(confidenceFor(r)))}`).join(' ')

  return (
    <MotionScope>
      <figure className="card overflow-hidden rounded-2xl">
        <div className="border-b hairline px-5 py-3">
          <p className="font-mono text-[0.7rem] text-text-tertiary">Instrument · confidence-aware speed</p>
        </div>
        <div className="grid gap-6 p-5 sm:grid-cols-[1fr_minmax(0,20rem)] sm:p-6">
          <div>
            <label htmlFor={`${id}-ratio`} className="text-sm text-text">
              Scan inlier ratio <span className="text-text-tertiary">(share of beams that fit the map)</span>
            </label>
            <div className="mt-3 flex items-center gap-4">
              <input
                id={`${id}-ratio`}
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={ratio}
                onChange={(event) => setRatio(Number(event.target.value))}
                className="range w-full"
                aria-valuetext={`${Math.round(ratio * 100)} percent of beams fit the map`}
              />
              <output htmlFor={`${id}-ratio`} className="w-12 text-right font-mono text-sm tabular-nums text-text">
                {ratio.toFixed(2)}
              </output>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4">
              <div className="border-t hairline pt-3">
                <dt className="eyebrow">Confidence</dt>
                <dd className="font-display mt-1 text-3xl tabular-nums text-text">{confidence.toFixed(2)}</dd>
              </div>
              <div className="border-t hairline pt-3">
                <dt className="eyebrow">Target speed</dt>
                <dd className="font-display mt-1 text-3xl tabular-nums text-text" aria-live="polite">
                  {speed.toFixed(2)} <span className="text-base text-text-secondary">m/s</span>
                </dd>
              </div>
            </dl>
            <p className="mt-5 font-mono text-[0.72rem] leading-relaxed text-text-tertiary">
              v = v<sub>min</sub> + c · (v<sub>profile</sub> − v<sub>min</sub>), v<sub>min</sub> = 0.8 m/s
              <br />c maps the ratio linearly between 0.35 and 0.55 (car thresholds)
              <br />recorded car laps (demo bags): median ratio 0.73
            </p>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Speed rises from 0.8 to 2.04 metres per second as the inlier ratio goes from 0.35 to 0.55. Current: ${speed.toFixed(2)} metres per second.`}>
            {[0.8, 1.4, 2.04].map((v) => (
              <g key={v}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="stroke-border" strokeDasharray="2 4" />
                <text x={PAD.left - 6} y={y(v) + 3} textAnchor="end" className="fill-text-tertiary font-mono text-[9px]">
                  {v.toFixed(1)}
                </text>
              </g>
            ))}
            <rect
              x={x(CONF_LOW)}
              y={PAD.top}
              width={x(CONF_HIGH) - x(CONF_LOW)}
              height={H - PAD.top - PAD.bottom}
              className="fill-accent-soft"
            />
            <line x1={x(CAR_MEDIAN)} x2={x(CAR_MEDIAN)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-text-tertiary" strokeDasharray="3 3" />
            <text x={x(CAR_MEDIAN) + 4} y={PAD.top + 30} className="fill-text-tertiary font-mono text-[8.5px]">
              car median
            </text>
            <polyline points={curve} fill="none" className="stroke-text-secondary" strokeWidth={1.5} />
            <m.circle
              r={5}
              className="fill-accent stroke-bg-card"
              strokeWidth={2}
              initial={false}
              animate={{ cx: x(ratio), cy: y(speed) }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            />
            {[0, 0.35, 0.55, 1].map((r) => (
              <text key={r} x={x(r)} y={H - 8} textAnchor="middle" className="fill-text-tertiary font-mono text-[9px]">
                {r}
              </text>
            ))}
          </svg>
        </div>
        <figcaption className="border-t hairline px-5 py-3 text-xs leading-relaxed text-text-tertiary">
          Real constants from the repository; the 2.04 m/s straight-line speed is the simulator’s at speed_scale 0.85.
          Smoothing and the 0.5/s rise limit on confidence are left out.
        </figcaption>
      </figure>
    </MotionScope>
  )
}
