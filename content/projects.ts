import type { Project } from './types.ts'
import { repoFile } from './sources.ts'

const citewiseResults = (section: string, anchor: string) =>
  repoFile('citewise', 'RESULTS.md', `Citewise RESULTS · ${section}`, anchor)

// Compact project cards: work without a full case study (those live in
// content/case-studies/). Array order is display order. Live metadata
// (language, last push, demo URL) comes from the GitHub sync.
//
// Every claim here is sourced from the repo README or public/resume.pdf.

export const projects: Project[] = [
  {
    slug: 'citewise',
    repo: 'citewise',
    name: 'Citewise',
    oneLiner:
      'A self-improving multi-agent SDR pipeline whose prompt optimiser only ships changes that pass statistical and regression gates.',
    tags: ['Agentic AI', 'AI/ML', 'Backend', 'Research'],
    problem:
      'Self-improving agents can “improve” on noise: picking the best of several prompt variants on a small eval almost always looks like a gain, even when nothing changed.',
    approach:
      'A LangGraph pipeline (prospect → enrich → verify → write → critique) where every personalised claim must cite a stored, source-linked fact. A nightly loop clusters eval failures into a learnings memory, proposes candidate prompts, and evaluates them on identical seeds through EvalForge.',
    results: [
      {
        value: '0 / 3',
        label: 'promoted prompts survived paired-bootstrap testing; the null result is published',
        context: 'Gains of +3, +2 and +1 out of 80 were within noise; significance-gated promotion would have rejected all three.',
        source: citewiseResults('Reading these numbers', 'reading-these-numbers'),
      },
      {
        value: '960',
        label: 'seeded eval trials on a local 7B model',
        context: '3 rounds × (the active prompt + 3 candidates) × 80 trials, same seeds for every variant.',
        source: citewiseResults('Self-improvement rounds', 'self-improvement-rounds'),
      },
      {
        value: '8 / 9',
        label: 'leads verified at confidence ≥ 0.7, without SMTP probing',
        source: citewiseResults('Campaign runs', 'campaign-runs'),
      },
    ],
    highlights: [
      'Paired-bootstrap significance gate that would have rejected all three earlier promotions',
      'Critic combines deterministic grounding checks with an LLM rubric; at most two rewrites',
      'Postgres + pgvector for prospect facts, learnings memory and a versioned prompt registry',
      'Guardrails: robots.txt and rate limits on fetches, sandbox-only email, simulated replies labelled',
    ],
    stack: ['Python', 'LangGraph', 'FastAPI', 'PostgreSQL', 'pgvector', 'OpenTelemetry', 'Ollama', 'Terraform'],
  },
  {
    slug: 'multi-agent-debate-rag',
    repo: 'multi_agent-debate-rag',
    name: 'Multi-Agent Debate RAG',
    oneLiner: 'Two independently retrieving agents argue over the evidence before a judge synthesises a cited answer.',
    tags: ['Agentic AI', 'AI/ML'],
    problem:
      'Single-pass RAG systems produce confident answers even when the retrieved context doesn’t actually support them.',
    approach:
      'Two agents retrieve with different strategies, draft grounded answers, cross-examine each other’s citations and revise. A judge synthesises the final answer, and a citation checker forces a rewrite of any uncited factual sentence.',
    highlights: [
      'Narrow (top-6) and broad, counterpoint-seeking (top-14) retrieval over a persistent Chroma store',
      'Cross-examination step: each agent checks the other’s claims against its cited chunks',
      'Runs entirely locally through Ollama, with no API keys',
    ],
    stack: ['Python', 'LangGraph', 'Ollama', 'Chroma', 'RAG'],
  },
  {
    slug: 'fras',
    repo: 'FRAS',
    name: 'Face Recognition Attendance',
    oneLiner: 'Webcam enrolment, live recognition and automated PDF reporting as one pipeline.',
    tags: ['AI/ML'],
    problem:
      'Automating attendance means enrolment, recognition, duplicate prevention and reporting have to work together as one reliable system, not a one-off script.',
    approach:
      'Students enrol through webcam capture, a live recognition loop matches faces with a 75-minute cooldown to prevent duplicates, and a reporting module turns the CSV log into a formatted PDF.',
    highlights: [
      'End to end: enrolment → recognition → CSV log → PDF report',
      'Per-student cooldown prevents duplicate entries within a session',
    ],
    stack: ['Python', 'OpenCV', 'face_recognition', 'dlib'],
  },
  {
    slug: 'blueprint-tic-tac-toe',
    repo: 'tic-tac-toe',
    name: 'Blueprint Minimax Tic-Tac-Toe',
    oneLiner:
      'A tic-tac-toe game whose “AI thinking” panel renders the exact Minimax search the computer used. Nothing on screen is faked.',
    tags: ['Frontend'],
    problem:
      'Simple game AIs are black boxes; the interesting problem isn’t beating the player, it’s making the search itself inspectable.',
    approach:
      'Every computer move runs a full Minimax search, and the UI renders that same search as board annotations, a decision report and a collapsible SVG game tree.',
    highlights: [
      'A single dependency-free HTML file: no build step, no framework',
      'Full keyboard play, aria-live status updates and reduced-motion support',
    ],
    stack: ['JavaScript', 'SVG', 'Web Animations API'],
  },
]
