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
Tailwind CSS, Motion, Lucide. Set in Inter Tight. No backend. Deployed on Vercel.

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

## Deployment

Vercel deploys `main` to production and builds previews for other branches
and pull requests. Set `NEXT_PUBLIC_SITE_URL` to the production URL (see
`.env.example`). `.github/workflows/ci.yml` runs every check and the browser
tests on each push and pull request.
