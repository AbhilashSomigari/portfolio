'use client'

import { useMemo, type ReactNode } from 'react'
import Link from 'next/link'
import { isExternal, parseMarkdown, type Inline } from '@/lib/rexon/markdown'

function renderInline(nodes: Inline[], onNavigate?: () => void): ReactNode[] {
  return nodes.map((node, i) => {
    switch (node.type) {
      case 'text':
        return node.text
      case 'strong':
        return (
          <strong key={i} className="font-semibold text-fg">
            {renderInline(node.children, onNavigate)}
          </strong>
        )
      case 'em':
        return <em key={i}>{renderInline(node.children, onNavigate)}</em>
      case 'code':
        return (
          <code key={i} className="rounded bg-surface px-1 py-0.5 text-[0.85em]">
            {node.text}
          </code>
        )
      case 'link':
        if (isExternal(node.href) || /^(mailto:|tel:|\/resume)/.test(node.href)) {
          // The résumé is a PDF behind a redirect: open it like any file, in a new tab.
          const external = isExternal(node.href) || node.href.startsWith('/resume')
          return (
            <a
              key={i}
              href={node.href}
              className="link text-fg"
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {renderInline(node.children, onNavigate)}
            </a>
          )
        }
        return (
          <Link key={i} href={node.href} className="link text-fg" onClick={onNavigate}>
            {renderInline(node.children, onNavigate)}
          </Link>
        )
    }
  })
}

/** Renders an answer's Markdown subset as React elements (no HTML injection). */
export function Markdown({ text, onNavigate }: { text: string; onNavigate?: () => void }) {
  const blocks = useMemo(() => parseMarkdown(text), [text])
  return (
    <div className="space-y-2.5">
      {blocks.map((block, i) => {
        if (block.type === 'p') return <p key={i}>{renderInline(block.children, onNavigate)}</p>
        const items = block.items.map((item, j) => (
          <li key={j} className="pl-1">
            {renderInline(item, onNavigate)}
          </li>
        ))
        return block.type === 'ul' ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-fg-3">
            {items}
          </ul>
        ) : (
          <ol key={i} start={block.start} className="list-decimal space-y-1.5 pl-5 marker:text-fg-3">
            {items}
          </ol>
        )
      })}
    </div>
  )
}
