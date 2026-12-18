# Portfolio

Personal portfolio of **Abhilash Reddy Somigari**: AI/ML engineer working on
agentic systems and LLM evaluation.

The site has in-depth case studies of Rootline, EvalForge, Fast When Certain,
explainable satellite object detection and GOES-16 cloud forecasting. Every
number on it links to the file it came from: a repository README, a committed
results file, or the résumé.

**Stack:** Next.js (App Router, statically generated), React, TypeScript,
Tailwind CSS, Motion, Lucide. No backend. Deployed on Vercel.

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
| Name, links, email | `content/links.ts` |
| Headline and about | `content/profile.ts` |
| Case studies | `content/case-studies/*.ts` (order set in `index.ts`) |
| Other projects | `content/projects.ts` |
| Experience, research, skills, education | `content/*.ts` |
| Résumé | `public/resume.pdf` (links are versioned automatically) |

Each case-study metric needs a source: a repository file, the PyPI page or the
résumé. `tests/unit/content.test.ts` fails the build if one is missing.

Project metadata such as stars, languages, last push and new repositories comes
from the GitHub API. It is stored in `content/generated/github.json` by
`npm run sync`, which runs daily in `.github/workflows/sync.yml`. Don't edit
that file by hand.

## Deployment

Vercel deploys `main` to production and builds previews for other branches
and pull requests. Set `NEXT_PUBLIC_SITE_URL` to the production URL (see
`.env.example`). `.github/workflows/ci.yml` runs every check and the browser
tests on each push and pull request.
