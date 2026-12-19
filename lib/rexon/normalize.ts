// Cleans model output as it streams: invisible characters, typographic spaces
// before units ("30.0 %" → "30.0%"), non-breaking hyphens, and the 【…】
// citation marks some models add. Text that could still change with the next
// chunk (a trailing space, an open 【) is held back until it can't.

const INVISIBLE = /[\u200B-\u200D\u2060\uFEFF]/g

export class OutputNormalizer {
  private held = ''
  private lastChar = ''

  push(text: string): string {
    let input = (this.held + text).replace(INVISIBLE, '')
    this.held = ''
    // "30.0" was already sent; a space carried over from it must not precede "%".
    if (/\d/.test(this.lastChar)) input = input.replace(/^[ \u00A0\u202F]+(?=%)/, '')
    // An unfinished citation mark: wait for its end (or give up after 60 chars).
    const open = input.lastIndexOf('【')
    if (open >= 0 && input.indexOf('】', open) < 0 && input.length - open < 60) {
      this.held = input.slice(open)
      input = input.slice(0, open)
    }
    // A trailing space might sit before a "%" in the next chunk.
    const trailing = /[ \u00A0\u202F]+$/.exec(input)
    if (trailing) {
      this.held = trailing[0] + this.held
      input = input.slice(0, trailing.index)
    }
    const out = clean(input)
    if (out) this.lastChar = out.at(-1)!
    return out
  }

  flush(): string {
    const rest = clean(this.held.replace(/【[^】]*$/, ''))
    this.held = ''
    return rest
  }
}

function clean(text: string): string {
  return text
    .replace(/【[^】]{0,60}】/g, '')
    .replace(/[\u2010\u2011]/g, '-')
    .replace(/(\d)[ \u00A0\u202F]+%/g, '$1%')
    .replace(/[\u00A0\u202F]/g, ' ')
}
