'use client'

import { useRef } from 'react'
import { SensorField, type Readout } from '../sensor/SensorField'

/** The Fast When Certain simulation at tile size, with its confidence and speed. */
export function FwcTile() {
  const readout = useRef<Readout>({ r: null, c: null, v: null, bar: null })
  return (
    <div className="overflow-hidden rounded-p border border-p-line bg-p-bg">
      <div className="relative aspect-[16/9]">
        <SensorField readout={readout} />
      </div>
      <div className="flex items-center gap-4 border-t border-p-line px-3 py-2 font-p-mono text-[0.68rem] text-p-text-3">
        <span>
          c{' '}
          <span
            className="tabular-nums text-p-text"
            ref={(el) => {
              readout.current.c = el
            }}
          >
            1.00
          </span>
        </span>
        <span>
          v{' '}
          <span
            className="tabular-nums text-p-text"
            ref={(el) => {
              readout.current.v = el
            }}
          >
            2.04
          </span>{' '}
          m/s
        </span>
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-p-surface-2">
          <span
            className="block h-full origin-left rounded-full bg-p-accent transition-transform duration-150"
            ref={(el) => {
              readout.current.bar = el
            }}
          />
        </span>
        <span className="hidden sm:inline">simulation</span>
      </div>
    </div>
  )
}
