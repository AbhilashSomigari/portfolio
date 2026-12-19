// Content model for the whole site. Components only render these shapes;
// every word of portfolio copy lives under content/.

export type ProjectTag = 'Agentic AI' | 'AI/ML' | 'Backend' | 'Full Stack' | 'Frontend' | 'Research' | 'Robotics'

export const PROJECT_TAGS: ProjectTag[] = [
  'Agentic AI',
  'AI/ML',
  'Research',
  'Robotics',
  'Backend',
  'Full Stack',
  'Frontend',
]

/** Where a claim can be checked. Every number on the site points at one. */
export interface Source {
  label: string
  /** Left out only for an unpublished manuscript, which has no public copy yet. */
  href?: string
}

/** A measured outcome. `context` says how it was measured; `source` proves it. */
export interface Metric {
  value: string
  label: string
  context?: string
  source: Source
}

/** A headline number on the home page; may draw on several files. */
export interface Stat {
  value: string
  label: string
  /** How the number is made up, shown with its sources. */
  context: string
  sources: Source[]
}

export interface LinkItem {
  label: string
  href: string
}

export interface ExperienceEntry {
  role: string
  organization: string
  location: string
  start: string
  end: string
  bullets: string[]
  tech: string[]
  /** Case-study slugs this role's work is written up in. */
  caseStudies?: string[]
  /** The role's headline result, taken from one of its bullets. */
  impact?: { value: string; label: string }
}

/** Compact project card (projects without a full case study). */
export interface Project {
  slug: string
  /** GitHub repository name; joins this entry to the synced metadata. */
  repo: string
  name: string
  oneLiner: string
  tags: ProjectTag[]
  problem: string
  approach: string
  highlights: string[]
  results?: Metric[]
  stack: string[]
  /** Overrides the GitHub homepage / Pages URL if set. */
  demo?: string
  extraLink?: LinkItem
}

// ---------------------------------------------------------------------------
// Case studies
// ---------------------------------------------------------------------------

/** One column of an architecture diagram; parallel nodes share a stage. */
export interface DiagramStage {
  label: string
  nodes: { label: string; detail: string; kind?: 'gate' | 'store' | 'model' | 'io' }[]
}

export interface Diagram {
  caption: string
  stages: DiagramStage[]
}

export interface Decision {
  title: string
  /** Reference into the repo's decision log, e.g. "D-005". */
  ref?: string
  choice: string
  why: string
  tradeoff: string
}

export interface Challenge {
  title: string
  problem: string
  fix: string
}

export interface ResultsTable {
  caption: string
  columns: string[]
  rows: string[][]
  /** Row index to emphasise (the headline configuration). */
  highlight?: number
  note?: string
  source: Source
}

export interface Media {
  kind: 'image' | 'video-link'
  src: string
  alt: string
  caption: string
  width?: number
  height?: number
  /** For video-link: where the full video is hosted. */
  href?: string
}

export interface CaseStudy {
  slug: string
  /** Public repository. Only a study whose write-up is a manuscript may have none. */
  repo?: string
  /**
   * Set for research whose write-up isn't published: `manuscript` (in preparation,
   * no public copy) or `unpublished` (finished but not published; the code is public).
   */
  status?: 'manuscript' | 'unpublished'
  title: string
  /** Short category line, e.g. "Agentic AI · Incident response". */
  kicker: string
  oneLiner: string
  /** What kind of work this was: independent, research, coursework. */
  context: string
  period: string
  tags: ProjectTag[]
  stack: string[]
  links: LinkItem[]
  /** Exactly three headline numbers, shown at the top and on cards. */
  metrics: [Metric, Metric, Metric]
  /** The 30-second read: one sentence each, condensed from the sections below. */
  summary: { problem: string; built: string; result: string }
  /** Public LinkedIn post about the project (no tracking query). */
  linkedinPost?: string
  problem: string[]
  architecture: { intro: string; diagram: Diagram }
  decisions: Decision[]
  challenges: Challenge[]
  evaluation: { method: string[]; tables: ResultsTable[]; caveats: string[] }
  results: string[]
  next: string[]
  media?: Media[]
  /** Optional interactive widget rendered in the architecture section. */
  instrument?: 'confidence-speed' | 'resection'
  sources: Source[]
}

/** A published paper. */
export interface Publication {
  title: string
  authors: string[]
  venue: string
  /** Volume, issue and pages as printed. */
  citation: string
  date: string
  href: string
  description: string
  metric: Metric
}

/** One line of a console replay. */
export type ConsoleTone = 'fg' | 'dim' | 'mid' | 'good' | 'warn' | 'accent'

export interface ConsoleLine {
  text: string
  tone: ConsoleTone
  /** Extra space above the line, to separate phases of the run. */
  gap?: boolean
}

/** One system's run in the hero console. */
export interface HeroRun {
  /** Case-study slug the run links to. */
  slug: string
  title: string
  /** Status shown once the run has finished, e.g. "passed". */
  doneLabel: string
  script: ConsoleLine[]
}

export interface SkillGroup {
  category: string
  skills: string[]
}

export interface EducationEntry {
  degree: string
  institution: string
  location: string
  start: string
  end: string
  gpa?: string
  coursework?: string[]
}

export interface Certification {
  name: string
  issuer: string
  date?: string
  /** Public verification page for the credential. */
  href?: string
}
