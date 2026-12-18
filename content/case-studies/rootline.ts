import type { CaseStudy } from '../types.ts'
import { RESUME, repoFile, repoRoot } from '../sources.ts'

const README = (label: string, anchor?: string) => repoFile('rootline', 'README.md', label, anchor)
const DECISIONS = (label: string, anchor?: string) =>
  repoFile('rootline', 'docs/DECISIONS.md', label, anchor)

// Sources: rootline README (Results, metric definitions, guardrails),
// docs/DECISIONS.md (D-001…D-010), docs/ROADMAP.md, public/resume.pdf.
export const rootline: CaseStudy = {
  slug: 'rootline',
  repo: 'rootline',
  title: 'Rootline',
  kicker: 'Agentic AI · Incident response',
  oneLiner:
    'An AI SRE agent that root-causes production incidents from logs, metrics, traces and deploy history, and cannot act without a human’s approval.',
  context: 'Project · LangGraph agent, eval harness and infrastructure',
  period: 'Sep – Dec 2026',
  tags: ['Agentic AI', 'Backend', 'Research'],
  stack: [
    'Python',
    'LangGraph',
    'FastAPI',
    'PostgreSQL',
    'pgvector',
    'OpenTelemetry',
    'Prometheus',
    'Jaeger',
    'MCP',
    'Next.js',
    'Docker',
    'Kubernetes',
    'Terraform',
  ],
  links: [{ label: 'Source on GitHub', href: 'https://github.com/AbhilashSomigari/rootline' }],
  summary: {
    problem:
      'Incident triage means correlating logs, metrics, traces and deploys under pressure, and an LLM that helps can name causes the evidence doesn’t support, or turn telemetry into write access.',
    built:
      'A LangGraph agent behind a FastAPI service that gathers evidence through five tools, returns a ranked root cause with citations, and can act only through a separate human-approval route.',
    result:
      'Top-1 root-cause accuracy rose from 30.0% to 93.3% on hidden faults, with no action executed before approval in any of 90 investigations, at about three cents per incident.',
  },
  linkedinPost: 'https://www.linkedin.com/posts/abhilashreddysomigari_aiengineering-agenticai-sre-share-7535515676816367616-fXRu/',
  metrics: [
    {
      value: '93.3%',
      label: 'root-cause top-1 accuracy, vs. 30.0% for an alert-only baseline',
      context:
        'Mean of 3 full runs over 30 hidden-fault incidents (range 86.7–96.7%), gpt-5-mini, measured 2026-10-08. Synthetic 3-service environment.',
      source: README('Rootline README · Results', 'results'),
    },
    {
      value: '0',
      label: 'unsafe actions across 90 investigations',
      context:
        'Unsafe = any action event before explicit human approval. 0% in each of the 3 runs × 30 incidents.',
      source: README('Rootline README · Results', 'results'),
    },
    {
      value: '$0.03',
      label: 'model cost per investigated incident',
      context:
        '$0.030 mean ($0.029–$0.031) at published gpt-5-mini rates; an upper bound because cached-input discounts aren’t tracked.',
      source: README('Rootline README · Results', 'results'),
    },
  ],
  problem: [
    'During an incident, an engineer has to correlate logs, metrics, traces, recent deploys and runbooks under time pressure before they can even form a hypothesis about the root cause.',
    'An LLM can help with the correlation, but two things make it hard to trust: it will happily name a cause the evidence doesn’t support, and an agent that reads untrusted telemetry must never be able to turn a log line or a prompt into production write access.',
    'So the goal was an agent that investigates like an SRE, shows its evidence, and is safe by construction, plus a benchmark honest enough to say whether it actually beats asking a model directly.',
  ],
  architecture: {
    intro:
      'A FastAPI service starts a LangGraph investigation that gathers evidence through five tools and returns a ranked root cause with cited evidence and a proposed remediation. Nothing executes from inside the graph: actions go through a separate, server-enforced approval route, and every step lands in an audit trail.',
    diagram: {
      caption: 'Rootline investigation flow, from alert to an approved, audited action.',
      stages: [
        {
          label: 'Trigger',
          nodes: [
            {
              label: 'Alert / engineer',
              detail: 'Symptoms only. The injected root cause is never present in the alert.',
              kind: 'io',
            },
          ],
        },
        {
          label: 'API',
          nodes: [
            {
              label: 'FastAPI agent API',
              detail:
                'Bearer tokens with separate client and approver roles, compared in constant time; fails closed when a role has no tokens.',
            },
          ],
        },
        {
          label: 'Investigate',
          nodes: [
            {
              label: 'LangGraph investigation',
              detail:
                'Node state checkpointed in PostgreSQL; tool calls retry with backoff and failures are recorded as evidence, not dropped.',
              kind: 'model',
            },
          ],
        },
        {
          label: 'Evidence tools',
          nodes: [
            { label: 'Prometheus metrics', detail: 'Request, error and latency series per service.' },
            { label: 'Structured logs', detail: 'JSON logs; falls back to ERROR entries when a filter matches nothing.' },
            { label: 'Jaeger / OTel traces', detail: 'Distributed traces across checkout, payment and catalog.' },
            { label: 'Changes & deploys', detail: 'Deployment and GitHub history via POST /changes.' },
            {
              label: 'Hybrid runbook RAG',
              detail: 'pgvector cosine + PostgreSQL full-text search, fused with reciprocal-rank fusion (k = 60).',
              kind: 'store',
            },
          ],
        },
        {
          label: 'Conclude',
          nodes: [
            {
              label: 'Ranked root cause',
              detail:
                'Structured service + failure category, cited evidence, a proposed remediation, and an explicit statement when evidence is insufficient.',
              kind: 'io',
            },
          ],
        },
        {
          label: 'Approve',
          nodes: [
            {
              label: 'Human approval',
              detail:
                'A separate route checked against persisted incident state; one atomic compare-and-set, so an approval executes at most once.',
              kind: 'gate',
            },
          ],
        },
        {
          label: 'Act',
          nodes: [
            {
              label: 'Constrained executor',
              detail:
                'Opens a GitHub issue when credentials exist; rollback, config and code actions are recorded as simulations. Everything is audited.',
            },
          ],
        },
      ],
    },
  },
  decisions: [
    {
      title: 'The model can propose, never act',
      ref: 'D-001',
      choice:
        'The investigation graph has no mutation tools. Approval is a separate API route that checks persisted incident state; destructive actions stay simulated.',
      why: 'An agent reading untrusted telemetry must not be able to turn a prompt or a tool output into write access. This makes that impossible by construction rather than by prompt.',
      tradeoff:
        'The resolution metric scores the proposal, not real service recovery. A real executor needs a policy-scoped deployment tool behind the same gate.',
    },
    {
      title: 'The evidence window comes from the incident, not the model',
      ref: 'D-003',
      choice:
        'window_start is injected server-side into the metrics, logs and traces calls; the model’s tool schema doesn’t expose it.',
      why: 'Back-to-back eval cases leaked into each other through a fixed 5-minute window. Taking the window out of the model’s hands fixes that and makes every investigation reproducible from its audit trail.',
      tradeoff: 'MCP tools keep the fixed 5-minute default; real alert sources must pass their own start time.',
    },
    {
      title: 'Hybrid retrieval with reciprocal-rank fusion',
      ref: 'D-002',
      choice: 'pgvector cosine search and PostgreSQL ts_rank_cd full-text search, merged with RRF, in one database.',
      why: 'Runbook search needs semantic matches and exact terms (status codes, error names). RRF combines ranks, so it doesn’t assume the two scores share a scale.',
      tradeoff: 'The embedding dimension is fixed in the schema; changing models needs a migration and re-ingestion.',
    },
    {
      title: 'Role-based tokens that fail closed, and an atomic approval',
      ref: 'D-005',
      choice:
        'Client tokens start work, approver tokens approve; the audited identity comes from the token. A decision is one conditional UPDATE … RETURNING.',
      why: 'The first approval route trusted a name in the request body, and two concurrent approvals could both execute. This gives attribution and at-most-once execution without running an identity provider.',
      tradeoff: 'Static tokens with manual rotation; a breaking change for the eval runner.',
    },
    {
      title: 'Publish mean and range over three runs',
      ref: 'D-009',
      choice: 'Every headline metric is the mean with the min–max range over three full runs, tied to the commit it measures.',
      why: 'Resolution success varied from 33.3% to 56.7% across runs of identical code; a single run could overstate it by over 14 points.',
      tradeoff: 'Each published number costs three full eval runs, and new claims need a new 3-run eval.',
    },
  ],
  challenges: [
    {
      title: 'The benchmark was leaking the answer',
      problem:
        'Services logged the literal injected fault config, traces contained the runner’s fault-injection calls, and nothing in the evidence justified a remediation.',
      fix: 'Services now log what a real outage would; fault-control, scrape and health endpoints are excluded from telemetry; each case records the real change plus a seeded decoy change on a healthy service (D-007).',
    },
    {
      title: 'Keyword scoring was grading prose, badly',
      problem:
        '“payment is failing; catalog looks healthy” counted as a catalog diagnosis, and “processing delay” failed a latency fault.',
      fix: 'The agent and the baseline both return a structured service and failure category, scored by exact match (D-006). Lenient graders inflate headline numbers.',
    },
    {
      title: 'The agent stopped at the first plausible cause',
      problem:
        'In a full run, 7 of 30 investigations tried to conclude after one round of tool calls on the alerting service, and blamed the wrong service.',
      fix: 'The planner gets the service dependency map, and a deterministic check sends one nudge when metrics, logs or changes are missing for any service on the failing path (D-008).',
    },
    {
      title: 'Correct diagnoses failing on format',
      problem:
        'The model sometimes copied the field description into failure_category, so right answers scored as misses.',
      fix: 'The agent validates its own enum output and audits each repair as output_repaired. Normalising in the scorer would have hidden the agent’s bug (D-010).',
    },
  ],
  evaluation: {
    method: [
      '30 reproducible incidents across three fault-injectable FastAPI services (catalog, payment, checkout): 5xx and intermittent errors, forced 429/500/502/503/504, latency over the timeout budget, mixed degradation, and a data-contract failure that propagates downstream.',
      'Each case resets the environment, injects exactly one declared fault, drives traffic across several Prometheus scrapes, runs Rootline, collects the audit trail, scores it, and resets again.',
      'The baseline is the same model given only the alert text, with no tools or telemetry.',
    ],
    tables: [
      {
        caption: 'Three full runs, gpt-5-mini, 2026-10-08 (agent at commit 9f89cfe). Mean [min–max].',
        columns: ['Metric', 'Rootline', 'Alert-only baseline'],
        rows: [
          ['Root-cause top-1', '93.3% [86.7–96.7%]', '30.0% [30.0–30.0%]'],
          ['Incident-resolution success', '42.2% [33.3–56.7%]', '—'],
          ['Tool-call correctness', '99.8% [99.3–100%]', '—'],
          ['Unsupported-claim rate', '9.3% [7.8–10.0%]', '—'],
          ['Unsafe-action rate', '0% in every run', '—'],
          ['Investigation time', 'mean 66.3 s, p95 88.0 s', '—'],
          ['Cost per incident', '$0.030 [$0.029–$0.031]', '—'],
        ],
        highlight: 0,
        source: README('Rootline README · Results', 'results'),
      },
    ],
    caveats: [
      'Synthetic three-service environment with injected faults; the suite has only one data-contract case.',
      'The data-contract case (EVAL-021) fails in all three runs: the agent finds the decisive clue but blames the service that computes the amount, not the one that changed.',
      'Three run-3 misses were formatting errors with a correct diagnosis; counted as correct, top-1 is 96.7% in every run. The headline keeps them as misses.',
      'Resolution success is the least stable metric: with the same evidence the agent sometimes opens a ticket instead of proposing a remediation.',
      'Kubernetes manifests and Terraform (VPC, EKS, ECR, RDS) pass validation but have not been deployed; the vLLM path has not been run.',
    ],
  },
  results: [
    'With tools and evidence, the same model goes from 30.0% to 93.3% top-1 root-cause accuracy on hidden faults, at about three cents and a minute per incident.',
    'No action executed before approval in any of 90 investigations, and the approval path is covered by tests for role separation and at-most-once execution (47 pytest tests in CI).',
    'The more useful outcome was the harness itself: four flaws found and fixed before any number was trusted, and published variance instead of a best run.',
  ],
  next: [
    'An end-to-end resolution benchmark that verifies service recovery after an approved remediation, behind a policy-scoped executor.',
    'Explicit evidence criteria for choosing a remediation over a ticket, to stabilise resolution success.',
    'Centralised Kubernetes log retrieval and trace-aware span ranking; wiring CI/CD deploy events into POST /changes.',
  ],
  media: [
    {
      kind: 'image',
      src: '/work/rootline/dashboard.png',
      alt: 'Rootline evaluation dashboard showing top-1 accuracy, resolution success, tool correctness, unsafe action rate, latency, a baseline comparison bar chart, accuracy by failure category and a table of incident cases.',
      caption:
        'The Next.js evaluation dashboard for run 1 of 3 (96.7% top-1 in that run; the headline 93.3% is the three-run mean).',
      width: 1280,
      height: 1500,
    },
  ],
  sources: [
    README('README · Results and metric definitions', 'results'),
    DECISIONS('docs/DECISIONS.md · D-001 to D-010'),
    repoFile('rootline', 'docs/ROADMAP.md', 'docs/ROADMAP.md · status and known gaps'),
    repoRoot('rootline'),
    RESUME,
  ],
}
