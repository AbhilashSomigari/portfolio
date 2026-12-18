import type { Source } from './types.ts'

const GH = 'https://github.com/AbhilashSomigari'

/** A file (optionally a heading anchor) in one of the user's repositories. */
export function repoFile(repo: string, path: string, label: string, anchor?: string): Source {
  return { label, href: `${GH}/${repo}/blob/main/${path}${anchor ? `#${anchor}` : ''}` }
}

export function repoRoot(repo: string, label = `${repo} repository`): Source {
  return { label, href: `${GH}/${repo}` }
}

/** The résumé in public/. The version query is added by the link component. */
export const RESUME: Source = { label: 'Résumé (PDF)', href: '/resume.pdf' }
