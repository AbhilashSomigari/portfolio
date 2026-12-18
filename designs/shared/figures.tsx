import Image from 'next/image'
import { cn } from '@/lib/site'
import { figures } from './data'
import { InView } from './InView'

/* Mini figures for the four main projects. Every value comes from `figures`
   (read from the case-study tables). Entrance motion is CSS in looks.css. */

export function RootlineBars({ className }: { className?: string }) {
  const { agent, baseline } = figures.rootline
  const rows = [
    { label: 'Rootline', value: agent, strong: true },
    { label: 'Alert-only baseline', value: baseline, strong: false },
  ]
  return (
    <InView className={cn('space-y-2.5', className)}>
      <p className="font-p-mono text-[0.64rem] text-p-text-3">root-cause top-1 · mean of 3 runs</p>
      {rows.map((row, i) => (
        <div key={row.label}>
          <div className="flex justify-between font-p-mono text-[0.7rem]">
            <span className={row.strong ? 'text-p-text' : 'text-p-text-3'}>{row.label}</span>
            <span className={row.strong ? 'text-p-accent' : 'text-p-text-3'}>{row.value.toFixed(1)}%</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-p-surface-2">
            <div
              className={cn('fig-bar h-full rounded-full', row.strong ? 'bg-p-accent' : 'bg-p-text-3/60')}
              style={{ width: `${row.value}%`, transitionDelay: `${i * 120}ms` }}
            />
          </div>
        </div>
      ))}
    </InView>
  )
}

export function GraderGates({ className }: { className?: string }) {
  return (
    <InView className={className}>
      <p className="font-p-mono text-[0.64rem] text-p-text-3">{figures.evalforge.length} grader types</p>
      <ul className="mt-2 flex flex-wrap gap-1">
        {figures.evalforge.map((grader, i) => (
          <li
            key={grader}
            className="fig-gate rounded-[4px] border border-p-line bg-p-surface px-1.5 py-0.5 font-p-mono text-[0.62rem] text-p-text-2"
            style={{ transitionDelay: `${i * 70}ms` }}
          >
            <span className="fig-check text-p-good" aria-hidden="true">
              ✓
            </span>{' '}
            {grader}
          </li>
        ))}
      </ul>
    </InView>
  )
}

export function LapTicks({ className }: { className?: string }) {
  const { laps, clean } = figures.fastWhenCertain
  return (
    <InView className={className}>
      <p className="font-p-mono text-[0.64rem] text-p-text-3">real car · laps without contact</p>
      <ol className="mt-2 grid grid-cols-10 gap-1" aria-label={`${clean} of ${laps} laps without contact`}>
        {Array.from({ length: laps }, (_, i) => (
          <li
            key={i}
            className={cn('fig-lap grid h-7 place-items-center rounded-[4px] font-p-mono text-[0.6rem]', i < clean ? 'bg-p-accent text-p-accent-ink' : 'bg-p-surface-2 text-p-text-3')}
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            {i + 1}
          </li>
        ))}
      </ol>
    </InView>
  )
}

/** Test MAE in kelvin, lower is better; the persistence baseline is the bar to beat. */
export function GoesMae({ className }: { className?: string }) {
  const max = Math.max(...figures.goes.map((row) => row.kelvin))
  return (
    <InView className={cn('space-y-2', className)}>
      <p className="font-p-mono text-[0.64rem] text-p-text-3">test MAE, kelvin · lower is better</p>
      {figures.goes.map((row, i) => (
        <div key={row.model} className="grid grid-cols-[7.5rem_1fr_2.4rem] items-center gap-2 font-p-mono text-[0.66rem]">
          <span className={cn('truncate', i === 1 ? 'text-p-text' : 'text-p-text-3')}>{row.model.replace(' (last frame)', '').replace('simple_cnn --residual', 'CNN, residual').replace('convlstm --residual', 'ConvLSTM, residual')}</span>
          <span className="h-2 rounded-full bg-p-surface-2">
            <span
              className={cn('fig-bar block h-full rounded-full', i === 0 ? 'bg-p-text-3/60' : i === 1 ? 'bg-p-accent' : 'bg-p-accent/45')}
              style={{ width: `${(row.kelvin / max) * 100}%`, transitionDelay: `${i * 120}ms` }}
            />
          </span>
          <span className={cn('text-right', i === 1 ? 'text-p-accent' : 'text-p-text-3')}>{row.kelvin.toFixed(2)}</span>
        </div>
      ))}
    </InView>
  )
}

/** The real forecasting crop, with a scan line passing over it. */
export function GoesFrame({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-p border border-p-line bg-black', className)}>
      <Image
        src="/work/goes/cropped.png"
        alt="The GOES-16 band-13 crop the models forecast."
        width={1300}
        height={900}
        sizes="(min-width: 768px) 280px, 90vw"
        className="h-full w-full object-cover opacity-90 grayscale"
      />
      <span className="fig-scan pointer-events-none absolute inset-x-0 top-0 h-10 bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--p-accent)_30%,transparent),transparent)]" aria-hidden="true" />
    </div>
  )
}
