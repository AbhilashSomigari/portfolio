// View model for the site: content/ shaped for the components, so pages never
// reach into raw content files themselves. Facts live in content/; this file
// only selects, orders and derives.
import { caseStudies, featured, getCaseStudy, researchCaseStudies } from '@/content/case-studies'
import { projects } from '@/content/projects'
import { experience } from '@/content/experience'
import { brainNet, researchNote } from '@/content/research'
import { skills } from '@/content/skills'
import { education, certifications } from '@/content/education'
import { links, codingProfiles } from '@/content/links'
import { profile, sectionCopy, stats as contentStats } from '@/content/profile'
import type { CaseStudy, Stat } from '@/content/types'
import { demoUrl, getRepo, githubProfileUrl, projectRepoCount, repoUrl, uncuratedRepos } from '@/lib/github'

export const person = {
  name: links.name,
  role: profile.role,
  credential: profile.credential,
  headline: profile.headline,
  intro: profile.intro,
  about: profile.about,
  location: links.location,
  availability: profile.availability,
}

export const contacts = [
  { kind: 'resume', label: 'Résumé', href: links.resume, external: false },
  { kind: 'github', label: 'GitHub', href: links.github, external: true },
  { kind: 'linkedin', label: 'LinkedIn', href: links.linkedin, external: true },
  {
    kind: 'email',
    label: 'Email',
    href: `mailto:${links.email}`,
    external: false,
  },
] as const

export const email = links.email
export const phone = { href: `tel:${links.phone}`, label: links.phoneDisplay }

/** Home-page numbers: the sourced ones from content, plus the live repo count. */
export const stats: Stat[] = [
  ...contentStats,
  {
    value: String(projectRepoCount()),
    label: 'public projects on GitHub',
    context: 'Public, non-fork repositories in the daily GitHub snapshot, tutorial repos left out.',
    sources: [{ label: 'GitHub repositories', href: githubProfileUrl }],
  },
]

export { sectionCopy }

/** Every case study, for the /work index: main systems first, then research. */
/** The chip shown on unpublished research. */
export function statusLabel(status: CaseStudy['status']) {
  if (status === 'manuscript') return 'Manuscript in preparation'
  if (status === 'unpublished') return 'Unpublished research'
  return undefined
}

const caseCard = (study: (typeof caseStudies)[number]) => ({
  slug: study.slug,
  title: study.title,
  kicker: study.kicker,
  oneLiner: study.oneLiner,
  stack: study.stack.slice(0, 5),
  metric: study.metrics[0],
  repoUrl: study.repo ? repoUrl(study.repo) : undefined,
  linkedinPost: study.linkedinPost,
  status: statusLabel(study.status),
})
export const systemCaseStudies = featured.map(caseCard)
export const researchCaseCards = researchCaseStudies.map(caseCard)
export const caseStudyCount = caseStudies.length

export const mainProjects = featured.map((study) => ({
  slug: study.slug,
  title: study.title,
  kicker: study.kicker,
  oneLiner: study.oneLiner,
  metric: study.metrics[0],
  repoUrl: study.repo ? repoUrl(study.repo) : undefined,
  linkedinPost: study.linkedinPost,
}))

const caseTitle = (slug?: string) => caseStudies.find((study) => study.slug === slug)?.title

export const roles = experience.map((role) => ({
  role: role.role,
  organization: role.organization,
  location: role.location,
  start: role.start,
  end: role.end,
  // "2025–26" when a role spans two years, so the timeline reads in order.
  year: role.start.slice(-4) === role.end.slice(-4) ? role.start.slice(-4) : `${role.start.slice(-4)}–${role.end.slice(-2)}`,
  summary: role.bullets[0],
  detail: role.bullets.slice(1),
  tech: role.tech,
  caseStudies: (role.caseStudies ?? []).map((slug) => ({
    slug,
    title: caseTitle(slug) ?? slug,
  })),
  impact: role.impact,
}))

/** Research: the research case studies, then the B.Tech publication. */
export const research = [
  ...researchCaseStudies.map((study) => ({
    kind: 'case-study' as const,
    title: study.title,
    description: study.oneLiner,
    tags: study.stack.slice(0, 3),
    href: `/work/${study.slug}`,
    repoUrl: study.repo ? repoUrl(study.repo) : undefined,
    status: statusLabel(study.status),
    metric: study.metrics[0],
    venue: undefined,
  })),
  {
    kind: 'publication' as const,
    title: brainNet.title,
    description: brainNet.description,
    tags: ['VGG16', 'VGG19', 'Transfer learning'],
    href: brainNet.href,
    repoUrl: undefined,
    status: undefined,
    metric: brainNet.metric,
    venue: `${brainNet.venue} · ${brainNet.citation} · ${brainNet.date} · ${brainNet.authors.join(', ')}`,
  },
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
    metric: project.results?.[0],
  }
})

export const otherRepos = uncuratedRepos([
  ...projects.map((project) => project.repo),
  ...caseStudies.flatMap((study) => (study.repo ? [study.repo] : [])),
]).map((repo) => ({
  name: repo.name,
  description: repo.description,
  language: repo.language,
  href: repo.url,
}))

export { skills, education, certifications, codingProfiles }

/** GOES-16 test MAE in kelvin (persistence, residual CNN, residual ConvLSTM), from RESULTS.md. */
export const goesMae = getCaseStudy('goes-cloud-forecasting')!
  .evaluation.tables[0].rows.slice(0, 3)
  .map((row) => ({ model: row[0], kelvin: Number(row[2]) }))
