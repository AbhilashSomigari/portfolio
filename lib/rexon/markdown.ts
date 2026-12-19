// A deliberately small Markdown subset for chat answers: paragraphs, - and 1.
// lists, **bold**, *italic*, `code` and links. It returns a token tree that
// the client renders as React elements (never as HTML), and a link survives
// only if it points at this site or one of Abhilash's own public profiles.

export type Inline =
  | { type: 'text'; text: string }
  | { type: 'strong'; children: Inline[] }
  | { type: 'em'; children: Inline[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; children: Inline[] }

export type Block =
  | { type: 'p'; children: Inline[] }
  | { type: 'ul'; items: Inline[][] }
  | { type: 'ol'; items: Inline[][]; start: number }

const ALLOWED_LINKS = [
  // Pages that exist: home sections, the work index and case studies, the résumé.
  /^\/(#[\w-]+)?$/,
  /^\/work(\/[a-z0-9-]+)?\/?(#[\w-]+)?$/,
  /^\/resume(\.pdf)?$/,
  /^#[\w-]+$/,
  /^https:\/\/github\.com\/AbhilashSomigari(\/[\w\-./#?=&%]*)?$/i,
  /^https:\/\/(www\.)?linkedin\.com\/(in\/abhilashreddysomigari|posts\/abhilashreddysomigari_)[\w\-./%]*$/i,
  /^https:\/\/pypi\.org\/project\/evalforge-agents\/?$/,
  /^https:\/\/historymedjournal\.com\/index\.php\/medicine\/article\/view\/750$/,
  /^https:\/\/(leetcode\.com\/u|codeforces\.com\/profile|www\.codechef\.com\/users|www\.hackerrank\.com\/profile)\/[\w-]+\/?$/,
  /^https:\/\/smartinterviews\.in\/certificate\/[\w-]+$/,
  /^https:\/\/catalog-education\.oracle\.com\/ords\/certview\/sharebadge\?id=[\w]+$/,
  /^https:\/\/www\.coursera\.org\/account\/accomplishments\/specialization\/[\w]+$/,
  /^mailto:abhilashreddysomigari@gmail\.com$/,
  /^tel:\+16812091760$/,
]

export function isAllowedLink(href: string): boolean {
  return ALLOWED_LINKS.some((pattern) => pattern.test(href))
}

export function isExternal(href: string): boolean {
  return /^https?:/i.test(href)
}

const READ_MORE: Inline[] = [{ type: 'text', text: 'Read more' }]

const LIST_ITEM = /^\s{0,3}([-*•]|\d{1,2}[.)])\s+(.*)$/

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = []
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  let paragraph: string[] = []
  let list: { ordered: boolean; start: number; items: string[] } | undefined

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'p', children: parseInline(paragraph.join(' ')) })
    paragraph = []
  }
  const flushList = () => {
    if (!list) return
    const items = list.items.map((item) => parseInline(item))
    blocks.push(list.ordered ? { type: 'ol', items, start: list.start } : { type: 'ul', items })
    list = undefined
  }

  for (const raw of lines) {
    // Headings and rules aren't wanted in chat; keep their text as a paragraph.
    const line = raw.replace(/^\s{0,3}#{1,6}\s+/, '').replace(/^\s{0,3}([-*_])\1{2,}\s*$/, '')
    const item = LIST_ITEM.exec(line)
    if (item) {
      flushParagraph()
      const ordered = /\d/.test(item[1])
      if (!list || list.ordered !== ordered) {
        flushList()
        list = { ordered, start: ordered ? Number.parseInt(item[1], 10) : 1, items: [] }
      }
      list.items.push(item[2])
    } else if (!line.trim()) {
      flushParagraph()
      flushList()
    } else if (list && /^\s{2,}\S/.test(raw)) {
      // Indented continuation of a list item.
      list.items[list.items.length - 1] += ` ${line.trim()}`
    } else {
      flushList()
      paragraph.push(line.trim())
    }
  }
  flushParagraph()
  flushList()
  return blocks
}

const BARE_URL = /https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]/g

export function parseInline(text: string): Inline[] {
  const out: Inline[] = []
  let buffer = ''
  const flush = () => {
    if (buffer) out.push(...autolink(buffer))
    buffer = ''
  }

  let i = 0
  while (i < text.length) {
    const rest = text.slice(i)

    if (rest.startsWith('`')) {
      const end = text.indexOf('`', i + 1)
      if (end > i + 1) {
        flush()
        out.push({ type: 'code', text: text.slice(i + 1, end) })
        i = end + 1
        continue
      }
    }

    if (rest.startsWith('**') || rest.startsWith('__')) {
      const marker = rest.slice(0, 2)
      const end = text.indexOf(marker, i + 2)
      if (end > i + 2) {
        flush()
        out.push({ type: 'strong', children: parseInline(text.slice(i + 2, end)) })
        i = end + 2
        continue
      }
    }

    if ((rest[0] === '*' || rest[0] === '_') && rest[1] && rest[1] !== ' ' && rest[1] !== rest[0]) {
      // `_` only opens emphasis at a word boundary, so snake_case stays text.
      const opensWord = rest[0] === '*' || i === 0 || /[\s(]/.test(text[i - 1])
      const end = text.indexOf(rest[0], i + 1)
      if (opensWord && end > i + 1 && text[end - 1] !== ' ') {
        flush()
        out.push({ type: 'em', children: parseInline(text.slice(i + 1, end)) })
        i = end + 1
        continue
      }
    }

    if (rest[0] === '[') {
      const link = /^\[([^\]]{1,200})\]\(([^)\s]{1,500})\)/.exec(rest)
      if (link) {
        flush()
        // A link whose text is just its own path reads better as "Read more".
        const children = link[1] === link[2] && link[2].startsWith('/') ? READ_MORE : parseInline(link[1])
        if (isAllowedLink(link[2])) out.push({ type: 'link', href: link[2], children })
        else out.push(...children)
        i += link[0].length
        continue
      }
      // Models sometimes write a page as "[/work/rootline]" with no (url).
      const bare = /^\[(\/[^\]\s]{0,200})\](?!\()/.exec(rest)
      if (bare && isAllowedLink(bare[1])) {
        flush()
        out.push({ type: 'link', href: bare[1], children: READ_MORE })
        i += bare[0].length
        continue
      }
    }

    buffer += text[i]
    i += 1
  }
  flush()
  return out
}

/** Turns allowed bare URLs into links; anything else stays plain text. */
function autolink(text: string): Inline[] {
  const out: Inline[] = []
  let last = 0
  for (const match of text.matchAll(BARE_URL)) {
    const url = match[0]
    if (!isAllowedLink(url)) continue
    if (match.index > last) out.push({ type: 'text', text: text.slice(last, match.index) })
    out.push({ type: 'link', href: url, children: [{ type: 'text', text: url.replace(/^https:\/\/(www\.)?/, '') }] })
    last = match.index + url.length
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) })
  return out
}

/** Plain text of a tree, for screen-reader announcements and tests. */
export function plainText(blocks: Block[]): string {
  const inline = (nodes: Inline[]): string =>
    nodes.map((n) => (n.type === 'text' || n.type === 'code' ? n.text : inline(n.children))).join('')
  return blocks
    .map((b) => (b.type === 'p' ? inline(b.children) : b.items.map((item) => inline(item)).join('\n')))
    .join('\n')
}
