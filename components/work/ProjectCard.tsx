import type { Project } from '@/content/types'
import { demoUrl, getRepo, repoUrl, formatMonth } from '@/lib/github'
import { ExternalLink } from '@/components/ui/ExternalLink'
import { GitHubIcon } from '@/components/ui/BrandIcons'
import { TagList } from '@/components/ui/Tag'

/** Compact card for a project without a full case study. */
export function ProjectCard({ project }: { project: Project }) {
  const repo = getRepo(project.repo)
  const demo = project.demo ?? demoUrl(repo)
  const lead = project.results?.[0]
  return (
    <article className="card flex h-full flex-col rounded-2xl p-6" aria-labelledby={`project-${project.slug}`}>
      <div className="flex items-start justify-between gap-4">
        <h3 id={`project-${project.slug}`} className="font-display text-2xl text-text">
          {project.name}
        </h3>
        {repo?.language ? <span className="mt-1.5 font-mono text-[0.68rem] text-text-tertiary">{repo.language}</span> : null}
      </div>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-text-secondary">{project.oneLiner}</p>

      {lead ? (
        <p className="mt-4 flex items-baseline gap-2 border-t hairline pt-4">
          <span className="font-display shrink-0 whitespace-nowrap text-2xl text-text">{lead.value}</span>
          <span className="text-xs leading-snug text-text-tertiary">{lead.label}</span>
        </p>
      ) : null}

      <details className="details-reset group mt-4 border-t hairline pt-3">
        <summary className="cursor-pointer select-none font-mono text-[0.72rem] text-text-tertiary transition-colors hover:text-text">
          <span className="group-open:hidden">+ Problem, approach, details</span>
          <span className="hidden group-open:inline">− Hide details</span>
        </summary>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-text-secondary">
          <p>
            <span className="text-text">Problem. </span>
            {project.problem}
          </p>
          <p>
            <span className="text-text">Approach. </span>
            {project.approach}
          </p>
          <ul className="list-disc space-y-1 pl-4 marker:text-text-tertiary">
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </div>
      </details>

      <div className="mt-auto pt-5">
        <TagList items={project.stack.slice(0, 5)} label={`${project.name} stack`} />
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <ExternalLink href={repoUrl(project.repo)} className="text-text-secondary hover:text-text">
            <GitHubIcon className="size-3.5" /> Source
          </ExternalLink>
          {demo ? (
            <ExternalLink href={demo} className="text-text-secondary hover:text-text">
              Live demo
            </ExternalLink>
          ) : null}
          {project.extraLink ? (
            <ExternalLink href={project.extraLink.href} className="text-text-secondary hover:text-text">
              {project.extraLink.label}
            </ExternalLink>
          ) : null}
          {repo ? (
            <span className="ml-auto font-mono text-[0.68rem] text-text-tertiary">Updated {formatMonth(repo.pushedAt)}</span>
          ) : null}
        </div>
      </div>
    </article>
  )
}
