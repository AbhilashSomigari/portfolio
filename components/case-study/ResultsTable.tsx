import type { ResultsTable as Table } from '@/content/types'
import { cn } from '@/lib/site'
import { SourceLink } from './SourceLink'

export function ResultsTable({ table }: { table: Table }) {
  return (
    <figure className="card overflow-hidden rounded-2xl">
      <p aria-hidden="true" className="border-b hairline px-5 py-3.5 text-xs leading-relaxed text-text-tertiary">
        {table.caption}
      </p>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Table: ${table.caption}`}>
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">{table.caption}</caption>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column} scope="col" className="border-b hairline px-5 py-3 font-mono text-[0.68rem] font-normal uppercase tracking-wider text-text-tertiary">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr
                key={row.join('|')}
                className={cn(
                  'border-b hairline last:border-b-0',
                  table.highlight === rowIndex && 'bg-accent-soft/60',
                )}
              >
                {row.map((cell, cellIndex) =>
                  cellIndex === 0 ? (
                    <th
                      key={cellIndex}
                      scope="row"
                      className={cn('px-5 py-3 font-normal', table.highlight === rowIndex ? 'text-text' : 'text-text-secondary')}
                    >
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={cellIndex}
                      className={cn(
                        'px-5 py-3 font-mono text-[0.8rem] tabular-nums',
                        table.highlight === rowIndex ? 'text-text' : 'text-text-secondary',
                      )}
                    >
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="space-y-1.5 border-t hairline px-5 py-3 text-xs text-text-tertiary">
        {table.note ? <p className="leading-relaxed text-text-secondary">{table.note}</p> : null}
        <p>
          Source: <SourceLink source={table.source} className="text-accent hover:underline" />
        </p>
      </figcaption>
    </figure>
  )
}
