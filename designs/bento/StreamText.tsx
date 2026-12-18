/** Text that arrives token by token, like an LLM response. Pure CSS: the
 *  server HTML is the full sentence, and reduced motion shows it at once. */
export function StreamText({ text, className, startMs = 250, stepMs = 75 }: { text: string; className?: string; startMs?: number; stepMs?: number }) {
  // Rough BPE-like split: words keep their leading space, punctuation is its own token.
  const tokens = text.match(/\s?[\w’'-]+|\s?[^\w\s]/g) ?? [text]
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.map((token, i) => (
          <span key={i} className="p-token" style={{ animationDelay: `${startMs + i * stepMs}ms` }}>
            {token}
          </span>
        ))}
      </span>
    </span>
  )
}
