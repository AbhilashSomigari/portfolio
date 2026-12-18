import { uncuratedRepos, formatMonth } from '@/lib/github'
import { caseStudies } from '@/content/case-studies'
import { projects } from '@/content/projects'

/** Public repos that aren't curated anywhere, from the build-time snapshot. */
export function RepoList() {
  const repos = uncuratedRepos([...caseStudies.map((s) => s.repo), ...projects.map((p) => p.repo)])
  if (repos.length === 0) return null
  return (
    <ul className="divide-y divide-border border-y hairline">
      {repos.map((repo) => (
        <li key={repo.id}>
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid w-full grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[14rem_1fr_auto]"
          >
            <span className="font-mono text-sm text-text transition-colors group-hover:text-accent">{repo.name}</span>
            <span className="col-span-2 row-start-2 text-sm text-text-secondary sm:col-span-1 sm:row-start-auto">
              {repo.description ?? repo.readmeSummary ?? '—'}
            </span>
            <span className="col-start-2 row-start-1 whitespace-nowrap font-mono text-[0.68rem] text-text-tertiary sm:col-start-auto">
              {[repo.language, formatMonth(repo.pushedAt)].filter(Boolean).join(' · ')}
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
