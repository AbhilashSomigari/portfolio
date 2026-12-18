import type { ResultsTable as Table } from '@/content/types'
import { cn } from '@/lib/site'
import { SourceLink } from './SourceLink'

export function ResultsTable({ table }: { table: Table }) {
  return (
    <figure className="overflow-hidden rounded-panel border border-line bg-surface">
      <p aria-hidden="true" className="border-b border-line px-5 py-3.5 text-[0.9rem] font-medium leading-relaxed text-fg">
        {table.caption}
      </p>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Table: ${table.caption}`}>
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">{table.caption}</caption>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column} scope="col" className="border-b border-line bg-surface-2 px-5 py-2.5 text-[0.78rem] font-semibold text-fg-2">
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
                  'border-b border-line last:border-b-0',
                  table.highlight === rowIndex && 'bg-accent-soft',
                )}
              >
                {row.map((cell, cellIndex) =>
                  cellIndex === 0 ? (
                    <th
                      key={cellIndex}
                      scope="row"
                      className={cn('px-5 py-3 text-[0.9rem]', table.highlight === rowIndex ? 'font-semibold text-fg' : 'font-medium text-fg-2')}
                    >
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={cellIndex}
                      className={cn(
                        'px-5 py-3 text-[0.9rem] tabular-nums',
                        table.highlight === rowIndex ? 'font-medium text-fg' : 'text-fg-2',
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
      <figcaption className="space-y-1.5 border-t border-line px-5 py-3 text-[0.82rem] text-fg-3">
        {table.note ? <p className="leading-relaxed text-fg-2">{table.note}</p> : null}
        <p>
          Source: <SourceLink source={table.source} className="text-accent hover:underline" />
        </p>
      </figcaption>
    </figure>
  )
}
