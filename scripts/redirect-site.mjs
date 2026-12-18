#!/usr/bin/env node
// Builds the tiny static site that GitHub Pages serves at
// abhilashsomigari.github.io once the portfolio lives on Vercel.
//
// Every URL redirects to the same path on SITE_URL, keeping the query string
// and #hash. Section anchors from the old single-page site are mapped to their
// new ids, so shared links like /#projects keep landing in the right place.
//
//   SITE_URL=https://example.vercel.app node scripts/redirect-site.mjs
import { mkdir, rm, writeFile } from 'node:fs/promises'

const OUT_DIR = 'redirect-site'

// Old Vite site anchor → new section id.
export const HASH_MAP = { '#projects': '#work', '#hero': '' }

export function normalizeSiteUrl(raw) {
  if (!raw) throw new Error('SITE_URL is required (for example https://abhilashsomigari.vercel.app).')
  const url = new URL(raw)
  if (url.protocol !== 'https:') throw new Error(`SITE_URL must use https: ${raw}`)
  if (/github\.io$/i.test(url.hostname)) throw new Error('SITE_URL must not point back at GitHub Pages (redirect loop).')
  return url.origin
}

const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function redirectPage(origin) {
  const safe = escapeHtml(origin)
  // The meta refresh is the no-JS fallback (it cannot keep the path); the
  // script runs first and keeps path, query and hash.
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Abhilash Reddy Somigari · moved</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<link rel="canonical" href="${safe}/">
<script>
(function () {
  var map = ${JSON.stringify(HASH_MAP)};
  var hash = Object.prototype.hasOwnProperty.call(map, location.hash) ? map[location.hash] : location.hash;
  location.replace(${JSON.stringify(origin)} + location.pathname + location.search + hash);
})();
</script>
<meta http-equiv="refresh" content="0; url=${safe}/">
<style>body{font:16px/1.5 system-ui,sans-serif;margin:4rem auto;max-width:32rem;padding:0 1.25rem;color:#1b1a17;background:#f6f4ee}@media (prefers-color-scheme:dark){body{color:#f2f1ec;background:#0a0a0b}a{color:#5eead4}}</style>
</head>
<body>
<p>This portfolio has moved to <a href="${safe}/">${safe}</a>.</p>
</body>
</html>
`
}

async function main() {
  const origin = normalizeSiteUrl(process.env.SITE_URL)
  await rm(OUT_DIR, { recursive: true, force: true })
  await mkdir(OUT_DIR, { recursive: true })
  const html = redirectPage(origin)
  // index.html serves "/", 404.html serves every other path on Pages.
  await Promise.all([
    writeFile(`${OUT_DIR}/index.html`, html),
    writeFile(`${OUT_DIR}/404.html`, html),
    writeFile(`${OUT_DIR}/.nojekyll`, ''),
    writeFile(`${OUT_DIR}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`),
  ])
  console.log(`Redirect site written to ${OUT_DIR}/ → ${origin}`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
