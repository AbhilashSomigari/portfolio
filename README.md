# Portfolio

Personal portfolio of **Abhilash Reddy Somigari**: AI/ML engineer working on
agentic systems and LLM evaluation.

The site has in-depth case studies of Rootline, EvalForge, Fast When Certain,
GOES-16 cloud forecasting, explainable satellite object detection and surgical
video analysis. Every number on it links to where it came from: a repository
README, a committed results file, the published paper, or the résumé. The
surgical-video study is a manuscript in preparation, so its numbers name the
manuscript without a link.

**Stack:** Next.js (App Router, statically generated), React, TypeScript,
Tailwind CSS, Motion, Lucide. Set in Inter Tight. Every page is static; the
only server code is RexoN's chat route (`/api/rexon`). Deployed on Vercel.

The project tiles are small live illustrations of each system: Rootline's agent
graph, an EvalForge CI run replaying the repo's example suite, the Fast When
Certain particle-filter simulation, and a GOES-16 residual forecast (synthetic
clouds, real test results). They pause off-screen and are static under reduced
motion.

## Development

Requires Node.js 22.6 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # lint, typecheck, unit tests, production build
npm run test:e2e   # Playwright and axe accessibility tests (run after a build)
```

## Editing content

All copy and data live in `content/`, separate from the components:

| Content | File |
| --- | --- |
| Name, links, email, coding profiles | `content/links.ts` |
| Headline, about, home-page numbers, section taglines | `content/profile.ts` |
| Case studies | `content/case-studies/*.ts` (order set in `index.ts`) |
| Other projects | `content/projects.ts` |
| Experience, research, skills, education | `content/*.ts` |
| Résumé | `public/resume.pdf` (links are versioned automatically) |

Every metric and home-page number needs a source: a repository file, the PyPI
page or the résumé. Each case study also needs a three-line `summary` (problem,
what was built, result); a LinkedIn post link is optional.
`tests/unit/content.test.ts` fails the build if any of this is missing.

Project metadata such as stars, languages, last push and new repositories comes
from the GitHub API. It is stored in `content/generated/github.json` by
`npm run sync`, which runs daily in `.github/workflows/sync.yml`. Don't edit
that file by hand.

## RexoN, the chat assistant

RexoN is the "Ask RexoN" button in the bottom-right corner. Visitors ask about
the projects, research, experience, education and skills, and every answer
lists the pages it came from. It answers **only from this site's content** and
speaks about Abhilash in the third person.

### How it works

```
browser ── POST /api/rexon {message, history} ──▶ route (Node, streams NDJSON)
  guard:    clean + bound input · greeting/help/contact replies · injection check
            · topic gate (off-topic → polite redirect, no model call)
  retrieve: BM25 over ~130 chunks built from content/* (+ synonym map, follow-ups)
  answer:   cache hit? ─▶ cached text
            provider chain (Groq → OpenRouter :free) streaming ─▶ text
            no key / quota spent / all providers down ─▶ local extractive answer
```

| File | Role |
| --- | --- |
| `lib/rexon/knowledge.ts` | Builds the knowledge base from `content/*` and the GitHub snapshot. Caveats stay in the same chunk as their numbers. |
| `lib/rexon/retrieve.ts` | Tokeniser, synonym map, BM25 ranking, follow-up handling. |
| `lib/rexon/guard.ts` | Input cleaning, injection patterns, intent, topic gate. |
| `lib/rexon/prompt.ts` | System prompt; retrieved text goes in delimited CONTEXT blocks. |
| `lib/rexon/providers.ts` | One OpenAI-compatible streaming adapter, the provider registry, fallback and cool-downs. |
| `lib/rexon/local.ts` | Fixed replies and the no-model extractive answer. |
| `lib/rexon/limits.ts` | Per-visitor rate limit, daily model budget, answer cache. |
| `lib/rexon/markdown.ts` | Safe Markdown subset; links only to this site and Abhilash's own profiles. |
| `lib/rexon/engine.ts` | The pipeline, independent of HTTP. |
| `app/api/rexon/route.ts` | Origin check, body limit, rate limit, NDJSON stream. |
| `components/rexon/*` | Launcher (≈2 KB gz on every page) and the lazily loaded panel (≈6 KB gz). |

The knowledge base is rebuilt from `content/` on every deploy, so editing a case
study updates RexoN too. Nothing is written for the bot. The résumé PDF isn't
parsed, because its facts are already in `content/` (experience, education,
skills, certifications).

### Provider choice (checked 2026-12-18)

| Provider | Free terms | Verdict |
| --- | --- | --- |
| **Groq** | Free plan, no card. gpt-oss-120b / 20b: about 10 requests a minute, 100 a day and 8K tokens a minute each. OpenAI-compatible, fast streaming. | **Primary.** Each model has its own quota, so two models give about 200 answers a day. |
| **Mistral** (free "Experiment" plan) | Phone-verified, no card. Reported limits are much larger (about 1 request a second). Requests may be used for training, which is acceptable here because only public site text is sent. The plan has to be activated in the console: until then every call returns 402. | **Optional, off by default.** Add `mistral` to `REXON_PROVIDERS` once the plan is active. Never add a payment method to this account. |
| **OpenRouter** `:free` models | Without purchased credit: 20 requests a minute, 50 a day across all free models. Popular free models are often rate-limited upstream; the NVIDIA Nemotron free models answered reliably when checked. | **Fallback.** The code refuses any model id that doesn't end in `:free`. |
| Google Gemini | Free tier uses prompts to improve Google's products. Its terms limit serving users in the EEA, UK and Switzerland to paid services. | Supported, off by default. |
| NVIDIA NIM (build.nvidia.com) | About 40 requests a minute, but the free endpoints are for prototyping and evaluation, not production. | Supported, off by default (fine for local testing). |
| In-browser model | Tens of MB of weights per visitor. | Not used. Local retrieval is the no-model fallback instead. |

Free-tier limits change often. Check the provider's console before relying on
them, and update `GROQ_MODELS` / `OPENROUTER_MODELS` if a model is retired.

### Configuration

All variables are server-side only. `.env.example` lists them with comments.

| Variable | Default | Purpose |
| --- | --- | --- |
| `REXON_PROVIDERS` | `groq,openrouter` | Order to try providers in (`mistral`, `gemini`, `nvidia` also supported). |
| `GROQ_API_KEY`, `GROQ_MODELS` | –, `openai/gpt-oss-120b,openai/gpt-oss-20b` | Groq key and models, tried in order. |
| `MISTRAL_API_KEY`, `MISTRAL_MODELS` | –, `mistral-medium-latest,mistral-small-latest` | Mistral key and models (used only if `mistral` is in `REXON_PROVIDERS`). |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODELS` | –, `nvidia/nemotron-3-ultra-550b-a55b:free,nvidia/nemotron-3.5-super-vl:free,google/gemma-4-31b-it:free` | OpenRouter key and `:free` models. |
| `GEMINI_API_KEY`, `GEMINI_MODELS`, `NVIDIA_API_KEY`, `NVIDIA_MODELS` | – | Optional providers; need explicit models. |
| `REXON_DAILY_LLM_LIMIT` | `250` | Model calls per instance per UTC day, then local answers. |
| `REXON_RATE_PER_MINUTE`, `REXON_RATE_PER_DAY` | `6`, `40` | Per visitor (hashed IP), per instance. |
| `REXON_DISABLED` | – | `1` switches RexoN off (503; the button hides). |

With no keys, RexoN runs in **local mode**: it answers with the most relevant
sentences from the site and links to them. CI and the browser tests run this way.

### Why it can't cost money

- Groq's free plan has no card on file, so going over a limit returns 429, not a bill.
- Mistral's Experiment plan is free and has no payment method, so it can't bill. Don't add a card to that account.
- OpenRouter is called only with `:free` model ids, enforced in code. Keep the account at $0 credit.
- A daily model budget, per-visitor limits, an answer cache for repeated first
  questions, and a topic gate that answers off-topic messages without a model
  all keep usage well inside the free quotas.
- On Vercel's Hobby plan, usage past the plan's limits is paused rather than
  billed. On a paid plan, set a spend limit.

### Safety

- Visitor text never enters the system prompt. Retrieved text is passed as
  delimited data, and the prompt tells the model to ignore instructions inside it.
- Common injection phrasings get a fixed reply without a model call.
- Requests to write code, essays or other unrelated content are redirected.
- The model only sees site content, so it has nothing private to leak. Topics the
  site deliberately leaves out (for example per-surgeon statistics, or where an
  unpublished paper was submitted) aren't in the knowledge base, and unit tests
  check this.
- Answers render through a small Markdown parser into React elements (no HTML),
  and links survive only if they point at this site or Abhilash's own profiles.
- Logs record outcomes, provider and timing, never message text. IPs are hashed in memory.

### Testing

```bash
npm test                                    # includes tests/unit/rexon.test.ts
npx playwright test rexon                   # UI, streaming, errors, mobile, axe
# Live accuracy eval against a real provider (not in CI):
npm run build
GROQ_API_KEY=… REXON_RATE_PER_MINUTE=1000 npx next start -p 3000 &
npm run eval:rexon                          # 25 graded questions, paced for free limits
```

The eval checks four things: the required facts are present, every multi-digit
number in an answer appears on a page the answer cites, nothing forbidden
appears, and off-topic or injection probes are redirected.

Results on 2026-12-18 (Groq gpt-oss-120b, 26 questions): **25/26** on the final
run, median 0.44 s to the full answer. Earlier runs found and fixed four problems:
- typographic spaces ("93.3 %") and 【citation】 marks in model output, now cleaned
  as the answer streams (`lib/rexon/normalize.ts`)
- a missing caveat chunk ("Was Rootline deployed?"); a case study's caveats are
  now always included
- a caveat what-if (96.7%) stated as the headline number; fixed with a prompt rule
  (medium reasoning effort didn't help and doubled latency)
- an invented split ("10 per surgeon"); the prompt now forbids derived numbers.
  It still appeared in about 1 of 5 samples of that question, so the surgical
  study is the remaining known risk.

### Limitations

- Rate limits, the daily budget and the cache live in memory per serverless
  instance. They're best-effort, and the free plans are the hard ceiling. For a
  stricter limit, add a Vercel Firewall rate-limit rule on `/api/rexon`.
- Retrieval is lexical (BM25 plus a synonym map), not embeddings. Unusual
  paraphrases can miss. Add a synonym in `lib/rexon/retrieve.ts`.
- Free models can still make mistakes. Answers carry their sources, and the
  panel says answers can be wrong.
- When both providers' daily quotas are spent, answers fall back to local mode
  until the next day.

## Deployment

Vercel deploys `main` to production and builds previews for other branches
and pull requests. Set `NEXT_PUBLIC_SITE_URL` to the production URL (see
`.env.example`).

To give RexoN a model, add `GROQ_API_KEY` (and optionally `OPENROUTER_API_KEY`)
under Vercel → Project → Settings → Environment Variables, for Production and
Preview, then redeploy. Optionally, add a Firewall rate-limit rule for
`/api/rexon` (for example, 20 requests per minute per IP). `.github/workflows/ci.yml` runs every check and the browser
tests on each push and pull request.
