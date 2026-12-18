# Abhilash Reddy Somigari — Portfolio

Personal portfolio and project case studies. Every number on the site links
to the file it came from: a repo README, a committed results file, or the
résumé.

- **Site:** deployed on Vercel (production = `main`). The old
  `abhilashsomigari.github.io` URL redirects there, keeping the path and `#hash`.
- **Stack:** Next.js (App Router, fully static), React, TypeScript (strict),
  Tailwind CSS v4, Motion, Lucide. No backend, no database.

## Commands

```bash
npm install
npm run dev          # local dev server on :3000
npm run build        # production build; every route is prerendered
npm start            # serve the production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm test             # unit tests: GitHub sync, redirect site, content integrity
npm run test:e2e     # Playwright (needs `npm run build` first)
npm run check        # lint + typecheck + unit tests + build
npm run sync         # refresh the GitHub snapshot (GITHUB_TOKEN=$(gh auth token) avoids rate limits)
```

Review screenshots at 390 / 768 / 1440 px in both themes:
`SCREENSHOTS=1 npx playwright test screenshots --project=chromium` (written to `test-results/screens/`).

## Project structure

```
app/                     routes: /, /work, /work/[slug], sitemap, robots, OG images, 404
components/
  layout/                header (condensing pill nav), command palette (⌘K), theme toggle, footer
  sections/              home page sections
  case-study/            metric cards, architecture diagram, results tables, TOC
  instruments/           hero system trace, confidence-speed slider
  work/                  project cards, work index, GitHub repo list
  ui/ motion/            primitives; Motion is loaded only where something animates
content/                 ALL site copy and data (edit here, not in components)
  case-studies/*.ts      one file per case study
  generated/github.json  written by `npm run sync`; never hand-edit
lib/                     GitHub snapshot accessors, theme, site URL, hooks
scripts/                 sync-github.mjs, redirect-site.mjs (+ tests)
tests/unit/              content integrity tests
tests/e2e/               Playwright: smoke, interactions, axe accessibility, screenshots
```

## Updating content

| What | File |
| --- | --- |
| Name, links, email, résumé path | `content/links.ts` |
| Hero headline, intro, about text | `content/profile.ts` |
| Case studies | `content/case-studies/<slug>.ts`, registered in `content/case-studies/index.ts` (order = display order) |
| Smaller projects | `content/projects.ts` |
| Experience, research, skills, education, focus areas | `content/<name>.ts` |
| Repos hidden from "Also on GitHub" | `HIDDEN_REPOS` in `lib/github.ts` |

Types live in `content/types.ts`. A case study needs exactly three headline
metrics, and every metric, results table and source must link to a repo file,
the PyPI page or the résumé. `tests/unit/content.test.ts` enforces this, plus
public repos, existing images and valid cross-links, so a missing source fails CI.
`repoFile(repo, path, label, anchor?)` in `content/sources.ts` builds the links.

**Content rule:** only state what the GitHub repos, their READMEs and results
files, or `public/resume.pdf` support. Keep caveats next to the numbers they
qualify (synthetic benchmarks, simulation vs. real car, and so on).

### Adding a case study

1. Copy an existing file in `content/case-studies/`, change `slug` and `repo`, and fill in every section.
2. Add it to the `caseStudies` array in `content/case-studies/index.ts`.
3. Put any images in `public/work/<slug>/` and reference them as `/work/<slug>/file.png`.
4. Run `npm test && npm run build`. The page, its OG image, the sitemap entry and the ⌘K entry are generated.

## Updating the résumé

Replace `public/resume.pdf`. The build hashes it (`next.config.ts`), and every
résumé link points to `/resume.pdf?v=<hash>`, so browsers fetch the new file.
`/resume` redirects to the current version.

## How GitHub sync works

```
GitHub REST API ──► scripts/sync-github.mjs ──► content/generated/github.json ──► next build
                      (daily Action or manual)     (committed, last known good)      (static HTML)
```

- **Automatic:** for every public, non-fork repo, the sync collects description, language, topics,
  stars, license, archived state, last push, homepage and Pages URL. Renames are tracked
  by repo ID. New repos appear under "Also on GitHub" with no code change.
- **Curated:** names, copy, metrics and order come from `content/`. Sync never overwrites them.
- **Failure handling:** the snapshot is only replaced after a complete, sane response.
  Errors leave the last good snapshot in place.
- **When:** `.github/workflows/sync.yml` runs daily (06:23 UTC) or manually. If the snapshot
  changed and lint, types, tests and build pass, `github-actions[bot]` commits it to `main`,
  and Vercel deploys that commit. Run `git pull` before pushing local work.

## Deployment

| Workflow | Trigger | Does |
| --- | --- | --- |
| Vercel (GitHub app) | every push / PR | production from `main`, preview deploys for branches and PRs |
| `ci.yml` | push to `main`/`next`, PRs | lint, typecheck, unit tests, build, Playwright (Chromium, WebKit, mobile) with axe |
| `sync.yml` | daily, manual | GitHub metadata refresh (above) |
| `pages-redirect.yml` | changes to the redirect script, manual | publishes the redirect site to GitHub Pages |

One-time setup:

1. **Vercel:** import the repository (framework is detected as Next.js; no
   settings needed). Set `NEXT_PUBLIC_SITE_URL` to the production URL (see
   `.env.example`). If unset, `VERCEL_PROJECT_PRODUCTION_URL` is used.
2. **GitHub repository variable `SITE_URL`:** the same URL. The Pages
   redirect refuses to build without it.
3. **Optional secret `VERCEL_DEPLOY_HOOK`:** only if Vercel does not deploy the
   bot's snapshot commits.
4. GitHub Pages must stay on Actions deployment:
   `gh api repos/AbhilashSomigari/AbhilashSomigari.github.io/pages -q .build_type` must print `workflow`.
