// RexoN's knowledge base: the portfolio's own content, cut into small,
// self-contained chunks. Nothing here is written for the bot; every sentence
// is already on the site, so the bot can only repeat what the site says.
// Relative .ts imports keep this loadable by `node --test`.
import { caseStudies, featured, researchCaseStudies } from '../../content/case-studies/index.ts'
import { projects } from '../../content/projects.ts'
import { experience } from '../../content/experience.ts'
import { education, certifications } from '../../content/education.ts'
import { skills } from '../../content/skills.ts'
import { brainNet, researchNote } from '../../content/research.ts'
import { links, codingProfiles } from '../../content/links.ts'
import { profile, stats } from '../../content/profile.ts'
import type { CaseStudy, Metric } from '../../content/types.ts'

export interface Chunk {
  id: string
  /** Shown on the source chip, e.g. "Rootline · Results". */
  title: string
  text: string
  /** Page on this site where the text appears. */
  href: string
  /** Extra match terms (names, stack), weighted above body text. */
  keywords: string
  /** The entity the chunk is about (case-study slug, "education", …), for follow-ups. */
  topic: string
  /** A readable one- or two-sentence version, used when answering without a model. */
  lead?: string
}

/** A public repository from the GitHub snapshot that has no card of its own. */
export interface RepoSummary {
  name: string
  description: string | null
  language: string | null
  url: string
}

const metricLine = (m: Metric) => `${m.value}: ${m.label}.${m.context ? ` ${m.context}` : ''}`

function statusNote(study: CaseStudy): string {
  if (study.status === 'manuscript') return ' Status: manuscript in preparation (not yet published).'
  if (study.status === 'unpublished') return ' Status: unpublished research; the code is public.'
  return ''
}

function caseStudyChunks(study: CaseStudy): Chunk[] {
  const href = `/work/${study.slug}`
  const name = study.title
  const keywords = `${name} ${study.slug.replace(/-/g, ' ')} ${study.kicker} ${study.tags.join(' ')} ${study.stack.join(' ')}`
  const chunk = (part: string, label: string, text: string, anchor?: string): Chunk => ({
    id: `${study.slug}:${part}`,
    title: `${name} · ${label}`,
    text,
    href: anchor ? `${href}#${anchor}` : href,
    keywords,
    topic: study.slug,
  })
  const repo = study.repo ? ` Code: https://github.com/AbhilashSomigari/${study.repo}.` : ''

  const chunks: Chunk[] = [
    {
      ...chunk(
        'overview',
        'Overview',
        `${name} (${study.kicker}; ${study.period}; ${study.context}). ${study.oneLiner} Problem: ${study.summary.problem} What was built: ${study.summary.built} Result: ${study.summary.result}${statusNote(study)}${repo} Stack: ${study.stack.join(', ')}.`,
      ),
      lead: `${study.oneLiner} ${study.summary.result}`,
    },
    chunk('metrics', 'Headline numbers', study.metrics.map(metricLine).join(' '), 'evaluation'),
    chunk('problem', 'Problem', study.problem.join(' '), 'problem'),
    chunk(
      'architecture',
      'Architecture',
      `${study.architecture.intro} Pipeline: ${study.architecture.diagram.stages
        .map((stage) => `${stage.label}: ${stage.nodes.map((n) => `${n.label} (${n.detail})`).join('; ')}`)
        .join(' → ')}.`,
      'architecture',
    ),
    ...study.decisions.map((d, i) =>
      chunk(
        `decision-${i + 1}`,
        `Decision: ${d.title}`,
        `Design decision${d.ref ? ` ${d.ref}` : ''}: ${d.title}. Choice: ${d.choice} Why: ${d.why} Trade-off: ${d.tradeoff}`,
        'decisions',
      ),
    ),
    chunk(
      'challenges',
      'Challenges',
      study.challenges.map((c) => `${c.title}: ${c.problem} Fix: ${c.fix}`).join(' '),
      'challenges',
    ),
    chunk('evaluation', 'Evaluation method', study.evaluation.method.join(' '), 'evaluation'),
    ...study.evaluation.tables.map((table, i) =>
      chunk(
        `table-${i + 1}`,
        `Results table`,
        `${table.caption}. Columns: ${table.columns.join(' | ')}. ${table.rows
          .map((row) => row.join(' | '))
          .join('; ')}.${table.note ? ` Note: ${table.note}` : ''} Caveats: ${study.evaluation.caveats.join(' ')}`,
        'evaluation',
      ),
    ),
    chunk('caveats', 'Caveats', study.evaluation.caveats.join(' '), 'evaluation'),
    chunk('results', 'Results', study.results.join(' '), 'results'),
    chunk('next', 'What’s next', study.next.join(' '), 'next'),
  ]
  if (study.linkedinPost) {
    chunks.push(chunk('post', 'LinkedIn post', `Abhilash wrote about ${name} on LinkedIn: ${study.linkedinPost}`))
  }
  return chunks
}

/** Builds every chunk. `otherRepos` comes from the GitHub snapshot (lib/github). */
export function buildKnowledge(otherRepos: RepoSummary[] = []): Chunk[] {
  const chunks: Chunk[] = []
  const push = (c: Chunk) => chunks.push(c)

  push({
    id: 'profile:intro',
    title: 'About Abhilash',
    text: `${links.name} is an ${profile.role} (${profile.disciplines.join(', ')}), based in ${links.location}. "${profile.headline}" ${profile.intro} ${profile.availability}.`,
    href: '/#about',
    keywords: 'who is abhilash about bio introduction summary role engineer background',
    topic: 'profile',
  })
  push({
    id: 'profile:about',
    title: 'About Abhilash · In his words',
    text: profile.about.join(' '),
    href: '/#about',
    keywords: 'about background story approach measurement philosophy values',
    topic: 'profile',
  })
  push({
    id: 'profile:availability',
    title: 'Availability',
    text: `${profile.availability}. He completed his M.S. in Computer Science at West Virginia University in December 2026 and is based in ${links.location}. To get in touch, use the contact section: email ${links.email}, LinkedIn ${links.linkedin}, or the résumé at /resume.`,
    href: '/#contact',
    keywords: 'hire hiring open to work roles jobs available availability looking opportunities recruit relocate',
    topic: 'contact',
  })
  push({
    id: 'profile:contact',
    title: 'Contact',
    text: `Email: ${links.email}. Phone: ${links.phoneDisplay}. LinkedIn: ${links.linkedin}. GitHub: ${links.github}. Résumé (PDF): /resume. Location: ${links.location}.`,
    href: '/#contact',
    keywords: 'contact email reach phone call linkedin github resume cv message touch',
    topic: 'contact',
  })
  push({
    id: 'profile:stats',
    title: 'At a glance',
    text: stats.map((s) => `${s.value} ${s.label} (${s.context})`).join(' '),
    href: '/',
    keywords: 'numbers overview summary experience years tests packages pypi services highlights',
    topic: 'profile',
  })

  for (const study of caseStudies) for (const c of caseStudyChunks(study)) push(c)

  experience.forEach((role, i) => {
    push({
      id: `experience:${i + 1}`,
      title: `${role.role}, ${role.organization}`,
      text: `${role.role} at ${role.organization}, ${role.location} (${role.start} – ${role.end}). ${role.bullets.join(' ')} Tools: ${role.tech.join(', ')}.`,
      href: '/#experience',
      keywords: `experience work job role employment ${role.role} ${role.organization} ${role.tech.join(' ')} ${(role.caseStudies ?? []).join(' ')}`,
      topic: 'experience',
    })
  })
  push({
    id: 'experience:all',
    title: 'Work experience',
    text: `Roles, most recent first: ${experience
      .map((r) => `${r.role}, ${r.organization} (${r.start} – ${r.end})`)
      .join('; ')}.`,
    href: '/#experience',
    keywords: 'experience work history jobs roles employment career internship timeline',
    topic: 'experience',
  })

  push({
    id: 'education:all',
    title: 'Education',
    // The dates alone read as "in progress" to a model; the About copy says it's done.
    text: `${education
      .map(
        (e) =>
          `${e.degree}, ${e.institution}, ${e.location} (${e.start} – ${e.end})${e.gpa ? `, GPA ${e.gpa}` : ''}${
            e.coursework ? `. Coursework: ${e.coursework.join(', ')}` : ''
          }.`,
      )
      .join(' ')} He completed his M.S. in Computer Science at West Virginia University in December 2026.`,
    href: '/#about',
    keywords: 'education degree university college school masters ms btech bachelor gpa coursework graduate graduated study',
    topic: 'education',
  })
  push({
    id: 'education:certifications',
    title: 'Certifications',
    text: `Certifications: ${certifications
      .map((c) => `${c.name} (${c.issuer}${c.date ? `, ${c.date}` : ''})`)
      .join('; ')}.`,
    href: '/#about',
    keywords: 'certifications certificates certified credentials oracle ibm smart interviews courses',
    topic: 'education',
  })

  push({
    id: 'skills:all',
    title: 'Skills',
    text: skills.map((g) => `${g.category}: ${g.skills.join(', ')}.`).join(' '),
    href: '/#skills',
    keywords: `skills stack technologies tools languages frameworks toolkit expertise proficient ${skills
      .flatMap((g) => g.skills)
      .join(' ')}`,
    topic: 'skills',
  })

  push({
    id: 'research:brain-net',
    title: 'Publication · Brain Net',
    text: `Published paper: "${brainNet.title}" by ${brainNet.authors.join(', ')}. ${brainNet.venue}, ${brainNet.citation}, ${brainNet.date}. ${brainNet.description} Result: ${metricLine(brainNet.metric)} Article: ${brainNet.href}`,
    href: '/#research',
    keywords: 'publication paper published journal brain net mri alzheimer tumour vgg16 vgg19 transfer learning btech final year',
    topic: 'brain-net',
  })
  push({
    id: 'research:overview',
    title: 'Research',
    // Mirrors the site's Research section; the main systems are listed under Work.
    text: `${researchNote} The Research section covers: ${researchCaseStudies
      .map((s) => `${s.title} (${s.kicker}): ${s.oneLiner}`)
      .join(' ')} And the published paper "${brainNet.title}" (${brainNet.venue}, ${brainNet.date}). The main systems (${featured
      .map((s) => s.title)
      .join(', ')}) are shown under Work, not Research.`,
    href: '/#research',
    keywords: 'research papers publications investigate academic graduate',
    topic: 'research',
  })

  for (const project of projects) {
    push({
      id: `project:${project.slug}`,
      title: `Project · ${project.name}`,
      text: `${project.name}: ${project.oneLiner} Problem: ${project.problem} Approach: ${project.approach} Highlights: ${project.highlights.join('; ')}.${
        project.results ? ` Results: ${project.results.map(metricLine).join(' ')}` : ''
      } Stack: ${project.stack.join(', ')}. Code: https://github.com/AbhilashSomigari/${project.repo}.`,
      href: '/#projects',
      keywords: `project side ${project.name} ${project.slug.replace(/-/g, ' ')} ${project.tags.join(' ')} ${project.stack.join(' ')}`,
      topic: `project:${project.slug}`,
    })
  }
  push({
    id: 'projects:all',
    title: 'All projects',
    text: `Main systems (case studies): ${caseStudies
      .map((s) => `${s.title}: ${s.oneLiner}`)
      .join(' ')} Smaller projects: ${projects.map((p) => `${p.name}: ${p.oneLiner}`).join(' ')}`,
    href: '/work',
    keywords: 'projects portfolio work built list all systems case studies',
    topic: 'projects',
  })

  if (otherRepos.length > 0) {
    push({
      id: 'github:other',
      title: 'More on GitHub',
      text: `Other public repositories: ${otherRepos
        .map((r) => `${r.name}${r.language ? ` (${r.language})` : ''}${r.description ? `: ${r.description}` : ''}`)
        .join('; ')}. All code: ${links.github}`,
      href: '/#projects',
      keywords: 'github repositories repos code open source other',
      topic: 'github',
    })
  }
  push({
    id: 'profile:coding',
    title: 'Coding profiles',
    text: `Competitive programming profiles: ${codingProfiles.map((p) => `${p.label} ${p.href}`).join('; ')}.`,
    href: '/#about',
    keywords: 'leetcode codeforces codechef hackerrank competitive programming dsa algorithms',
    topic: 'profile',
  })

  return chunks
}
