// Hero, about and site-wide copy. Positioning: AI/ML engineer with
// software-engineering rigor (evaluation, reliability, backend/infra depth).
// Source for every fact: public/resume.pdf and the linked repositories.
import type { ConsoleLine, Stat } from './types.ts'
import { RESUME, repoFile, repoRoot } from './sources.ts'
import { brainNet } from './research.ts'
import { caseStudies } from './case-studies/index.ts'

export const profile = {
  role: 'AI/ML Engineer',
  disciplines: ['Agentic systems', 'LLM evaluation', 'Applied ML research'],
  headline: 'I build AI systems, and the evaluation that proves they work.',
  intro:
    'I design tool-using agents, the harnesses that measure them, and the backend and infrastructure that keep them safe in production. I care about baselines, variance and honest caveats as much as accuracy.',
  education: 'M.S. Computer Science, West Virginia University · 2026',
  credential: 'M.S. Computer Science · West Virginia University · 2026',
  location: 'Morgantown, WV',
  availability: 'Open to AI/ML and software engineering roles',
  about: [
    'I completed my M.S. in Computer Science at West Virginia University in December 2026 (GPA 3.70). My work sits where machine learning meets software engineering: LangGraph agents that investigate incidents, an evaluation harness published on PyPI, uncertainty-aware control on a real race car, and research on whether a detector’s explanations are faithful.',
    'Across all of it, the habit I bring is measurement. I compare against a baseline, report the range rather than the best run, fix the eval harness before trusting a number, and write down the caveats.',
  ],
} as const

/**
 * The hero console: one Rootline incident, step by step. Every step names
 * something the Rootline README describes (its tools, the payment service's
 * real error log, the decoy change, the at-most-once approval) and the last
 * line is its measured benchmark result.
 */
export const heroTrace: ConsoleLine[] = [
  { text: 'alert       checkout · 5xx errors rising', tone: 'warn' },
  { text: '→ metrics   prometheus · errors by service', tone: 'mid' },
  { text: '→ logs      payment_processor_error', tone: 'mid' },
  { text: '→ traces    jaeger · checkout → payment', tone: 'mid' },
  { text: '→ changes   recent deploys, one is a decoy', tone: 'mid' },
  { text: 'root cause  payment · availability', tone: 'accent', gap: true },
  { text: 'fix         proposed, waiting for approval', tone: 'warn' },
  { text: '✓ approved  by a human · runs at most once', tone: 'good' },
  { text: '✓ audit     every step recorded', tone: 'good' },
  {
    text: 'benchmark   93.3% top-1 vs 30.0% alert-only',
    tone: 'fg',
    gap: true,
  },
]

/** Home-page numbers. Each one names the files it is counted from. */
export const stats: Stat[] = [
  {
    value: '3+',
    label: 'years building AI and software, since 2023',
    context:
      'From my B.Tech final-year project (2023–24, published April 2024) through an internship, graduate research and teaching to the M.S. in December 2026.',
    sources: [{ label: 'B.Tech final-year paper', href: brainNet.href }, RESUME],
  },
  {
    value: String(caseStudies.length),
    label: 'in-depth case studies, each with its evaluation',
    context:
      'Rootline, EvalForge, Fast When Certain and GOES-16 forecasting (public code), plus two research projects: explainable detection (public code) and surgical video analysis (manuscript in preparation; résumé).',
    sources: [
      repoRoot('rootline'),
      repoRoot('evalforge'),
      repoRoot('fast-when-certain'),
      repoRoot('yolov5-satellite-image-detector'),
      repoRoot('spatiotemporal-cloud-forecasting'),
      RESUME,
    ],
  },
  {
    value: '5',
    label: 'backend services and APIs, FastAPI and Flask',
    context: 'FastAPI: Rootline, EvalForge, Citewise. Flask: the XAI detection web app and the REST APIs at SAK Informatics.',
    sources: [
      repoFile('rootline', 'README.md', 'Rootline README'),
      repoFile('evalforge', 'README.md', 'EvalForge README'),
      repoFile('citewise', 'README.md', 'Citewise README'),
      RESUME,
    ],
  },
  {
    value: '256',
    label: 'automated tests across three systems',
    context: 'Rootline 47 and EvalForge 121 (résumé), Fast When Certain 88 (README; pytest collects 88).',
    sources: [RESUME, repoFile('fast-when-certain', 'README.md', 'Fast When Certain README', 'quick-start')],
  },
  {
    value: '1',
    label: 'open-source package on PyPI',
    context: 'evalforge-agents, released through hash-pinned builds and OIDC trusted publishing.',
    sources: [
      {
        label: 'evalforge-agents on PyPI',
        href: 'https://pypi.org/project/evalforge-agents/',
      },
    ],
  },
]

/** Each home section's eyebrow and the line that says what it shows about me. */
export const sectionCopy = {
  work: {
    eyebrow: 'What I build',
    tagline: 'AI systems that prove they work before they ship.',
  },
  experience: {
    eyebrow: 'Where I’ve shipped',
    tagline: 'Research, teaching and industry, each with a number to show for it.',
  },
  research: {
    eyebrow: 'What I investigate',
    tagline: 'Computer vision research, measured honestly.',
  },
  projects: {
    eyebrow: 'Smaller builds',
    tagline: 'Side projects, built with the same care.',
  },
  skills: {
    eyebrow: 'My toolkit',
    tagline: 'From the model to production, the stack I reach for.',
  },
  about: {
    eyebrow: 'Who I am',
    tagline: 'An engineer who trusts measurements over demos.',
  },
  contact: {
    eyebrow: 'Let’s talk',
    tagline: 'Have a system that needs to be reliable? Let’s build it.',
  },
} as const
