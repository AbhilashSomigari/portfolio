// One view-model for every design direction: the same facts and the same
// information architecture, so directions differ only in look and motion.
import { featured, getCaseStudy, researchCaseStudies } from '@/content/case-studies'
import { projects } from '@/content/projects'
import { experience } from '@/content/experience'
import { researchThemes, researchNote } from '@/content/research'
import { skills } from '@/content/skills'
import { education, certifications } from '@/content/education'
import { links, codingProfiles } from '@/content/links'
import { profile } from '@/content/profile'
import { demoUrl, getRepo, repoUrl, uncuratedRepos } from '@/lib/github'
import { caseStudies } from '@/content/case-studies'

export const person = {
  name: links.name,
  firstName: 'Abhilash Reddy',
  lastName: 'Somigari',
  initials: links.initials,
  role: profile.role,
  credential: profile.credential,
  headline: profile.headline,
  intro: profile.intro,
  about: profile.about,
  location: links.location,
  availability: profile.availability,
  disciplines: profile.disciplines,
}

export const contacts = [
  { kind: 'resume', label: 'Résumé', href: links.resume, external: false },
  { kind: 'github', label: 'GitHub', href: links.github, external: true },
  { kind: 'linkedin', label: 'LinkedIn', href: links.linkedin, external: true },
  { kind: 'email', label: 'Email', href: `mailto:${links.email}`, external: false },
] as const

export const email = links.email

/** The four main projects, each with the one number that sums it up. */
export const mainProjects = featured.map((study) => ({
  slug: study.slug,
  title: study.title,
  kicker: study.kicker,
  oneLiner: study.oneLiner,
  period: study.period,
  context: study.context,
  stack: study.stack.slice(0, 5),
  metric: study.metrics[0],
  metrics: study.metrics,
  repoUrl: repoUrl(study.repo),
}))

export const roles = experience.map((role) => ({
  role: role.role,
  organization: role.organization,
  location: role.location,
  period: `${role.start} – ${role.end}`,
  summary: role.bullets[0],
  detail: role.bullets.slice(1),
  tech: role.tech,
  caseStudy: role.caseStudy,
}))

const caseTitle = (slug?: string) => caseStudies.find((study) => study.slug === slug)?.title

/** Research: explainable detection leads (it has a case study), then the
 *  surgical-video and agent-evaluation threads. */
export const research = [
  ...researchCaseStudies.map((study) => ({
    title: study.title,
    description: study.oneLiner,
    tags: study.stack.slice(0, 3),
    href: `/work/${study.slug}`,
    linkLabel: 'Read the case study',
    metric: study.metrics[0],
  })),
  ...researchThemes
    .filter((theme) => theme.title === 'Surgical Video Analysis' || theme.title === 'Evaluating AI Agents')
    .map((theme) => ({
      title: theme.title,
      description: theme.description,
      tags: theme.tags,
      href: theme.caseStudy ? `/work/${theme.caseStudy}` : undefined,
      linkLabel: theme.caseStudy ? `See ${caseTitle(theme.caseStudy)}` : undefined,
      metric: undefined,
    })),
]
export { researchNote }

export const moreProjects = projects.map((project) => {
  const repo = getRepo(project.repo)
  return {
    name: project.name,
    oneLiner: project.oneLiner,
    stack: project.stack.slice(0, 4),
    href: repoUrl(project.repo),
    demo: project.demo ?? demoUrl(repo),
  }
})

export const otherRepos = uncuratedRepos([
  ...projects.map((project) => project.repo),
  ...caseStudies.map((study) => study.repo),
]).map((repo) => ({ name: repo.name, description: repo.description, language: repo.language, href: repo.url }))

export { skills, education, certifications, codingProfiles }

export const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'research', label: 'Research' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

export const DIRECTIONS = [
  { key: 'a', name: 'Latent Space', blurb: 'Dark and spatial: your projects as clusters in an embedding space.' },
  { key: 'b', name: 'Agent Console', blurb: 'Mission control: a live agent run and its trace waterfall.' },
  { key: 'c', name: 'Sensor / Signal', blurb: 'Engineering instrument: LiDAR sweep and particle-filter localization.' },
  { key: 'd', name: 'Bento Studio', blurb: 'Product polish: a bento grid where every project animates.' },
] as const

/* Small data figures for project cards, read from the case-study tables so
   they stay tied to their sources. */
const pct = (cell: string) => Number(cell.match(/[\d.]+/)?.[0] ?? 0)
const rootlineRow = getCaseStudy('rootline')!.evaluation.tables[0].rows[0]
const goesRows = getCaseStudy('goes-cloud-forecasting')!.evaluation.tables[0].rows

export const figures = {
  /** Root-cause top-1: Rootline vs the alert-only baseline (README results). */
  rootline: { agent: pct(rootlineRow[1]), baseline: pct(rootlineRow[2]) },
  /** EvalForge's 11 grader types, as listed in its architecture's Grade stage. */
  evalforge: [
    'exact',
    'contains',
    'regex',
    'similarity',
    'JSON contract',
    'tool sequence',
    'tool arguments',
    'citation groundedness',
    'forbidden claims',
    'LLM-as-judge',
    'human scores',
  ],
  /** Laps without contact on the real car (demos 1 + 2). */
  fastWhenCertain: { laps: 10, clean: 10 },
  /** Test MAE in kelvin: persistence vs the two residual models (RESULTS.md). */
  goes: goesRows.slice(0, 3).map((row) => ({ model: row[0], kelvin: Number(row[2]) })),
}
