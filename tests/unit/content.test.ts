// Content integrity: the site's honesty rules, enforced in CI.
// Run with `npm test` (Node's built-in test runner with type stripping).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { caseStudies } from '../../content/case-studies/index.ts'
import { projects } from '../../content/projects.ts'
import { brainNet } from '../../content/research.ts'
import { heroRuns } from '../../content/hero.ts'
import { featured } from '../../content/case-studies/index.ts'
import { experience } from '../../content/experience.ts'
import { stats } from '../../content/profile.ts'
import type { Source } from '../../content/types.ts'

const root = new URL('../../', import.meta.url)
const snapshot = JSON.parse(readFileSync(new URL('content/generated/github.json', root), 'utf8')) as {
  repos: { name: string }[]
  aliases: Record<string, string>
}
const publicRepos = new Set(snapshot.repos.map((repo) => repo.name))

const ALLOWED_SOURCE = [
  /^https:\/\/github\.com\/AbhilashSomigari\/[\w.-]+(\/blob\/main\/[\w./-]+(#[\w-]+)?)?$/,
  /^https:\/\/pypi\.org\/project\/evalforge-agents\/$/,
  /^\/resume\.pdf$/,
  // The B.Tech paper's article page (its printed DOI does not resolve).
  /^https:\/\/historymedjournal\.com\/index\.php\/medicine\/article\/view\/750$/,
]

/** Only a case study written up in an unpublished manuscript may cite it without a link. */
function assertSource(source: Source, where: string, manuscript = false) {
  assert.ok(source.label.trim().length > 0, `${where}: source needs a label`)
  if (source.href === undefined) {
    assert.ok(manuscript, `${where}: only a manuscript study may cite a source without a link`)
    assert.match(source.label, /^Manuscript in preparation/, `${where}: an unlinked source must be the manuscript`)
    return
  }
  assert.ok(
    ALLOWED_SOURCE.some((pattern) => pattern.test(source.href!)),
    `${where}: source ${source.href} must be a repo file, the PyPI page, the paper or the résumé`,
  )
}

test('case-study slugs are unique and URL-safe', () => {
  const slugs = caseStudies.map((study) => study.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/)
})

test('every case study points at a public repository, or is a manuscript', () => {
  for (const study of caseStudies) {
    if (!study.repo) {
      assert.equal(study.status, 'manuscript', `${study.slug}: no repo, so it must be a manuscript in preparation`)
      assert.ok(
        study.evaluation.caveats.some((caveat) => /not been peer reviewed/.test(caveat)),
        `${study.slug}: a manuscript study must say it hasn't been peer reviewed`,
      )
      continue
    }
    assert.ok(publicRepos.has(study.repo) || snapshot.aliases[study.repo], `${study.slug}: repo ${study.repo} is not public`)
    if (study.status === 'unpublished') {
      assert.ok(
        study.evaluation.caveats.some((caveat) => /not been peer reviewed/.test(caveat)),
        `${study.slug}: unpublished research must say it hasn't been peer reviewed`,
      )
    }
  }
})

test('every headline metric says where it came from', () => {
  for (const study of caseStudies) {
    assert.equal(study.metrics.length, 3, `${study.slug}: exactly three headline metrics`)
    study.metrics.forEach((metric, i) => {
      assert.ok(metric.value.trim(), `${study.slug} metric ${i}: value`)
      assertSource(metric.source, `${study.slug} metric ${i}`, study.status === 'manuscript')
    })
  }
})

test('every results table and listed source is verifiable', () => {
  for (const study of caseStudies) {
    for (const table of study.evaluation.tables) {
      assertSource(table.source, `${study.slug} table "${table.caption}"`, study.status === 'manuscript')
      for (const row of table.rows) assert.equal(row.length, table.columns.length, `${study.slug}: row width`)
    }
    assert.ok(study.sources.length > 0, `${study.slug}: sources`)
    study.sources.forEach((source, i) => assertSource(source, `${study.slug} source ${i}`, study.status === 'manuscript'))
  }
})

test('every case study is complete and keeps its caveats', () => {
  for (const study of caseStudies) {
    assert.ok(study.problem.length > 0, `${study.slug}: problem`)
    assert.ok(study.architecture.diagram.stages.length >= 3, `${study.slug}: diagram`)
    assert.ok(study.decisions.length >= 3, `${study.slug}: decisions`)
    assert.ok(study.challenges.length >= 2, `${study.slug}: challenges`)
    assert.ok(study.evaluation.caveats.length > 0, `${study.slug}: caveats are required`)
    assert.ok(study.results.length > 0 && study.next.length > 0, `${study.slug}: results and next`)
  }
})

test('case-study images exist in public/', () => {
  for (const study of caseStudies) {
    for (const media of study.media ?? []) {
      if (media.kind !== 'image') continue
      assert.ok(existsSync(new URL(`public${media.src}`, root)), `${study.slug}: missing ${media.src}`)
      assert.ok(media.alt.length > 20, `${study.slug}: ${media.src} needs descriptive alt text`)
    }
  }
})

test('project cards: public repos, sourced results', () => {
  for (const project of projects) {
    assert.ok(publicRepos.has(project.repo) || snapshot.aliases[project.repo], `${project.slug}: repo ${project.repo}`)
    project.results?.forEach((metric, i) => assertSource(metric.source, `${project.slug} result ${i}`))
  }
})

test('cross-links from research and experience resolve', () => {
  const slugs = new Set(caseStudies.map((study) => study.slug))
  for (const role of experience) for (const slug of role.caseStudies ?? []) assert.ok(slugs.has(slug), `${role.role}: ${slug}`)
})

test('the publication is cited accurately', () => {
  assert.equal(brainNet.authors.length, 4)
  assert.ok(brainNet.authors.includes('Abhilash Reddy Somigari'))
  assertSource(brainNet.metric.source, 'publication metric')
  assert.equal(brainNet.metric.source.href, brainNet.href)
  // Its body is about Alzheimer's/brain-tumour MRI, whatever the printed title says.
  assert.match(brainNet.description, /Alzheimer/)
  assert.match(brainNet.metric.context ?? '', /Table 1/)
})

test('the mentor role stays off the site', () => {
  assert.ok(!experience.some((role) => role.organization === 'Smart Interviews'))
  const years = stats.find((stat) => stat.value === '3+')
  assert.ok(years, 'years stat')
  assert.ok(
    years.sources.some((source) => source.href === brainNet.href),
    'years stat cites the B.Tech paper',
  )
  assert.ok(!/Smart Interviews/.test(years.context))
})

test('every home-page number names its sources', () => {
  assert.ok(stats.length >= 4, 'stats')
  for (const stat of stats) {
    assert.ok(stat.value.trim() && stat.label.trim() && stat.context.trim(), `stat ${stat.label}: text`)
    assert.ok(stat.sources.length > 0, `stat ${stat.label}: sources`)
    stat.sources.forEach((source, i) => assertSource(source, `stat ${stat.label} source ${i}`))
  }
})

test('the test-count stat adds up to its parts', () => {
  const tests = stats.find((stat) => /automated tests/.test(stat.label))
  assert.ok(tests, 'test-count stat')
  const parts = (tests.context.match(/\b\d+\b/g) ?? []).map(Number)
  // Rootline 47 + EvalForge 121 + Fast When Certain 88.
  assert.equal(47 + 121 + 88, Number(tests.value))
  assert.ok(parts.includes(47) && parts.includes(121) && parts.includes(88), 'context lists 47, 121 and 88')
})

test('every case study has a 30-second summary', () => {
  for (const study of caseStudies) {
    for (const key of ['problem', 'built', 'result'] as const) {
      assert.ok(study.summary[key].trim().length > 40, `${study.slug}: summary.${key}`)
    }
  }
})

test('LinkedIn post links are clean public post URLs', () => {
  const posts = caseStudies.flatMap((study) => (study.linkedinPost ? [study.linkedinPost] : []))
  assert.ok(posts.length >= 3)
  for (const post of posts) {
    assert.match(post, /^https:\/\/www\.linkedin\.com\/posts\/abhilashreddysomigari_[\w-]+\/$/, post)
  }
})

test('experience impacts are numbers stated in the role bullets', () => {
  for (const role of experience) {
    if (!role.impact) continue
    assert.ok(
      role.bullets.some((bullet) => bullet.includes(role.impact!.value)),
      `${role.role}: ${role.impact.value} must appear in a bullet`,
    )
  }
})

test('the hero console replays each main project once, in display order', () => {
  assert.deepEqual(
    heroRuns.map((run) => run.slug),
    featured.map((study) => study.slug),
  )
  for (const run of heroRuns) {
    assert.ok(run.script.length >= 5, `${run.slug}: script`)
    // Lines must fit a phone-width console without truncating.
    for (const line of run.script) assert.ok(line.text.length <= 46, `${run.slug}: "${line.text}" is too long`)
    // A 12-character label column, then the value.
    for (const line of run.script) assert.match(line.text, /^.{11} \S/u, `${run.slug}: "${line.text}" label column`)
  }
})
