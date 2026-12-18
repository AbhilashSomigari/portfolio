// Hero, about and site-wide copy. Positioning: AI/ML engineer with
// software-engineering rigor (evaluation, reliability, backend/infra depth).
// Source for every fact: public/resume.pdf and the linked repositories.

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

/** Steps of the hero "system trace": an agent run that ends at an eval gate. */
export const systemTrace = [
  { label: 'alert', detail: 'checkout 5xx ↑' },
  { label: 'metrics', detail: 'prometheus' },
  { label: 'logs', detail: 'payment_processor_error' },
  { label: 'traces', detail: 'checkout → payment' },
  { label: 'root cause', detail: 'payment · availability' },
  { label: 'approval', detail: 'human · at-most-once' },
  { label: 'eval gate', detail: 'PASS' },
] as const
