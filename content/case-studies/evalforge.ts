import type { CaseStudy } from '../types.ts'
import { RESUME, repoFile, repoRoot } from '../sources.ts'

const README = (label: string, anchor?: string) => repoFile('evalforge', 'README.md', label, anchor)
const DECISIONS = (label: string) => repoFile('evalforge', 'docs/DECISIONS.md', label)
const PYPI = { label: 'evalforge-agents on PyPI', href: 'https://pypi.org/project/evalforge-agents/' }

// Sources: evalforge README (features, graders, gates, API security),
// docs/DECISIONS.md (D-001…D-016), PyPI, public/resume.pdf (tests, benchmark).
export const evalforge: CaseStudy = {
  slug: 'evalforge',
  repo: 'evalforge',
  title: 'EvalForge',
  kicker: 'LLM evaluation · CI/CD',
  oneLiner:
    'CI/CD evaluation for tool-using AI agents: run scenarios, grade the whole trajectory, and block the merge when quality regresses.',
  context: 'Open-source Python package · published on PyPI',
  period: 'Sep – Nov 2026',
  tags: ['Agentic AI', 'AI/ML', 'Backend'],
  stack: ['Python', 'FastAPI', 'PostgreSQL', 'Pydantic', 'Typer', 'YAML', 'GitHub Actions', 'Docker', 'PyPI'],
  links: [
    { label: 'Source on GitHub', href: 'https://github.com/AbhilashSomigari/evalforge' },
    { label: 'PyPI package', href: PYPI.href },
  ],
  summary: {
    problem:
      'Agents are non-deterministic and act through tools, so a test on the final string can’t show whether a prompt, model or tool-schema change made them worse.',
    built:
      'An open-source evaluation harness: YAML suites, 11 grader types that score the whole trajectory, versioned run artifacts, and CI gates that block a merge when quality regresses.',
    result:
      'Published on PyPI with 121 tests, and its per-task comparison surfaced a refund-handling gap between two models that their aggregate scores hid.',
  },
  linkedinPost: 'https://www.linkedin.com/posts/abhilashreddysomigari_aiengineering-aiagents-llm-ugcPost-7524148624012939264-vf3M/',
  metrics: [
    {
      value: '11',
      label: 'grader types, from tool-sequence checks to LLM-as-judge',
      context:
        'exact_match, contains, regex, similarity, json_contract, tool_sequence, tool_arguments, citation_groundedness, no_forbidden_claims, llm_judge, human.',
      source: README('EvalForge README · Graders', 'graders'),
    },
    {
      value: '121',
      label: 'automated tests, including Postgres integration tests',
      context: 'Run in CI, including a job without the Postgres extra to prove the optional import stays lazy.',
      source: RESUME,
    },
    {
      value: '4.7×',
      label: 'cost gap found benchmarking GPT-4o against Claude Opus 5.5',
      context:
        '24 trials per model on the same suite; a 4.7× cost and 3.6× latency trade-off, plus a refund-handling gap that the aggregate score hid.',
      source: RESUME,
    },
  ],
  problem: [
    'Agents are non-deterministic, make several model calls, use tools and change external state. A unit test on the final string can’t tell you whether a prompt, model or tool-schema change made the agent worse.',
    'Teams end up eyeballing a few transcripts before merging. I wanted the same discipline as a test suite: a change runs scenarios, gets graded on what the agent did (not just what it said), and CI blocks the merge if it regressed against the branch’s baseline.',
  ],
  architecture: {
    intro:
      'A YAML suite defines tasks, trials, graders and gates. The runner drives any agent through a language-agnostic adapter (JSON over stdin/stdout, or HTTP), records the full trajectory, grades it, and compares the summary against a baseline. The versioned run artifact is the product: CI, the API and human review all read the same JSON.',
    diagram: {
      caption: 'EvalForge run, from a YAML suite to a PASS / BLOCK exit code.',
      stages: [
        {
          label: 'Define',
          nodes: [{ label: 'YAML suite', detail: 'Tasks, trials per task, graders and gates. Unknown gate metrics are rejected at load time.', kind: 'io' }],
        },
        {
          label: 'Run',
          nodes: [
            { label: 'Eval runner', detail: 'Concurrent trials; retries are opt-in because they re-invoke real tool calls.' },
          ],
        },
        {
          label: 'Execute',
          nodes: [
            { label: 'Agent adapter', detail: 'Command (JSON over stdin/stdout) or HTTP. HTTP retries only timeouts and 5xx.', kind: 'model' },
            { label: 'Recorded replay', detail: 'Re-grade a saved run without calling the agent; keeps the original’s provenance.' },
          ],
        },
        {
          label: 'Grade',
          nodes: [
            { label: 'Code graders', detail: 'Exact, contains, regex, similarity, JSON contract.' },
            { label: 'Tool graders', detail: 'Tool sequence (ordered, exact or set) and tool arguments.' },
            { label: 'RAG & safety', detail: 'Citation groundedness and forbidden-claim guards.' },
            { label: 'Judges', detail: 'LLM-as-judge against a rubric; imported human scores.' },
          ],
        },
        {
          label: 'Record',
          nodes: [
            {
              label: 'Versioned run artifact',
              detail: 'One EvalRun JSON with schema_version; optionally mirrored to Postgres.',
              kind: 'store',
            },
          ],
        },
        {
          label: 'Gate',
          nodes: [
            {
              label: 'Regression gates',
              detail:
                'Absolute thresholds plus max regression against the latest run on the baseline branch. Exit 2 means a gate failed.',
              kind: 'gate',
            },
          ],
        },
      ],
    },
  },
  decisions: [
    {
      title: 'The run artifact is the product',
      ref: 'D-001',
      choice: 'Every consumer reads one EvalRun JSON object carrying schema_version; a mismatch fails with a readable “re-run the suite”.',
      why: 'CI gates, the API, dashboards and human review all read results. Changing the shape is a compatibility decision, so it should be explicit.',
      tradeoff: 'Old files are rejected rather than migrated.',
    },
    {
      title: 'Judge credentials and endpoint from the environment only',
      ref: 'D-004',
      choice:
        'EVALFORGE_JUDGE_API_KEY and EVALFORGE_JUDGE_BASE_URL are read only from the environment; a suite that sets base_url is rejected at load time.',
      why: 'Suites are committed. Whoever chooses the endpoint controls where the key is sent, so a YAML file must not be able to redirect it.',
      tradeoff: 'One judge endpoint per CI environment; a breaking change for suites that set base_url.',
    },
    {
      title: 'A missing baseline is a failed gate, not a crash',
      ref: 'D-013',
      choice: 'A regression gate with no baseline shows as a FAIL row with exit 2; usage errors exit 1 (D-015).',
      why: 'CI needs to tell “this change is blocked” apart from “this step is misconfigured”, and a traceback is not a result.',
      tradeoff: 'Relies on Click’s exception names to remap usage errors.',
    },
    {
      title: 'Rate limits counted in Postgres',
      ref: 'D-010',
      choice:
        'With a database configured, each request does an atomic INSERT … ON CONFLICT … RETURNING hits in a one-minute window, applied before authentication.',
      why: 'The first in-memory limiter bounded each replica, not the total, which left API-key guessing unthrottled across replicas. Postgres was already a dependency.',
      tradeoff: 'One extra round trip per request; a burst across a window boundary can reach about twice the limit.',
    },
    {
      title: 'Hash-pinned lockfiles and trusted publishing',
      ref: 'D-012 · D-014',
      choice:
        'One hash-pinned lock per install profile; releases check the tag against the version and publish through PyPI Trusted Publishing (OIDC).',
      why: 'Reproducible installs, protection against a tampered package at the same version, and no long-lived PyPI token.',
      tradeoff: 'Dependency changes need a re-lock; CI doesn’t check lock freshness.',
    },
  ],
  challenges: [
    {
      title: 'The obvious name was taken, twice',
      problem:
        '`evalforge` on PyPI is an unrelated project whose wheel also ships a top-level `evalforge` import, so installing both would overwrite files.',
      fix: 'Distribute as evalforge-agents, import as evalforge_agents, keep the evalforge CLI (D-014).',
    },
    {
      title: 'Replays could pass trials the agent never answered',
      problem:
        'Re-grading copied errored trials’ empty output into graders such as no_forbidden_claims, and reused the original run id, overwriting it in Postgres.',
      fix: 'Errored trials stay failed, a replay gets a new id with replayed_from, and keeps the original timestamp so it can’t displace newer runs as a baseline (D-016).',
    },
    {
      title: 'Insecure by default deployment',
      problem: 'The first Compose file started with the API open, published on all interfaces, with a committed database password.',
      fix: 'Compose now refuses to start without secrets from a gitignored .env and binds to localhost (D-011).',
    },
  ],
  evaluation: {
    method: [
      'EvalForge is tested like infrastructure: 121 tests, including Postgres integration tests, run in CI, alongside lint pinned to a ruff minor version so new default rules can’t break builds silently.',
      'It was then used on a real comparison: one suite run against GPT-4o and Claude Opus 5.5 agents, 24 trials each, compared task by task with evalforge compare.',
    ],
    tables: [
      {
        caption: 'What the gates compare. Every metric is computed from the run artifact.',
        columns: ['Gate metric', 'How it is computed'],
        rows: [
          ['task_success', 'Fraction of trials that passed; an errored trial fails'],
          ['tool_correctness', 'Mean score of grades from tool graders'],
          ['hallucination_rate', '1 − mean score of hallucination / forbidden-claim graders'],
          ['grader_score', 'Mean score of every grade'],
          ['avg_cost_usd · avg_latency_ms', 'Per-trial usage and wall-clock, from the trajectory'],
        ],
        note: 'Each gate is either an absolute threshold (task_success ≥ 0.9) or a max regression against a baseline run, resolved per branch.',
        source: README('EvalForge README · Gates and baselines', 'gates-and-baselines'),
      },
    ],
    caveats: [
      'The model benchmark figures (4.7× cost, 3.6× latency, 24 trials each) are from my résumé; the run artifacts aren’t committed to the repository.',
      'suite_version mismatches only warn; a gate can compare against a baseline from a different suite definition.',
      'If no grader matches a metric’s name pattern, that metric is 0.0, so a gate on it passes without measuring anything. This is documented, not prevented.',
    ],
  },
  results: [
    'Published to PyPI as evalforge-agents, released through hash-pinned builds and OIDC trusted publishing.',
    'The per-task comparison surfaced a refund-handling gap between two models that their aggregate scores hid. This is exactly the kind of regression a single success rate misses.',
    'EvalForge now gates other work: Citewise’s nightly prompt optimiser only promotes variants that pass an EvalForge suite.',
  ],
  next: [
    'Statistical confidence intervals and flaky-eval detection.',
    'Provider-native OpenAI and Anthropic adapters, and prompt/model matrix experiments.',
    'GitHub PR annotations and an observability UI built on the run schema.',
  ],
  sources: [
    README('README · Features, graders, gates, API security'),
    DECISIONS('docs/DECISIONS.md · D-001 to D-016'),
    PYPI,
    repoRoot('evalforge'),
    RESUME,
  ],
}
