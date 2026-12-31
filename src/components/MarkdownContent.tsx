import type { ReactNode } from 'react'

function safeLink(destination: string) {
  const value = destination.trim()
  if (
    value.startsWith('#') ||
    (value.startsWith('/') && !value.startsWith('//')) ||
    value.startsWith('./') ||
    value.startsWith('../') ||
    /^https?:\/\//i.test(value) ||
    /^mailto:/i.test(value)
  ) return value

  return null
}

function renderInline(value: string): ReactNode[] {
  const tokenPattern = /(\[[^\]]+\]\([^)]+\)|\*\*.+?\*\*|__.+?__|~~.+?~~|`[^`]+`|\*[^*]+\*|_[^_]+_)/g
  return value.split(tokenPattern).filter(Boolean).map((token, index) => {
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      const href = safeLink(linkMatch[2])
      return href
        ? <a key={index} href={href} target={/^https?:\/\//i.test(href) ? '_blank' : undefined} rel={/^https?:\/\//i.test(href) ? 'noreferrer' : undefined}>{linkMatch[1]}</a>
        : <span key={index}>{linkMatch[1]}</span>
    }

    if (token.startsWith('**') || token.startsWith('__')) {
      return <strong key={index}>{token.slice(2, -2)}</strong>
    }
    if (token.startsWith('~~')) {
      return <del key={index}>{token.slice(2, -2)}</del>
    }
    if (token.startsWith('`')) {
      return <code key={index}>{token.slice(1, -1)}</code>
    }
    if (token.startsWith('*') || token.startsWith('_')) {
      return <em key={index}>{token.slice(1, -1)}</em>
    }
    return <span key={index}>{token}</span>
  })
}

function isBlockStart(line: string) {
  return /^#{1,6}\s/.test(line) ||
    /^>\s?/.test(line) ||
    /^[-*+]\s/.test(line) ||
    /^\d+\.\s/.test(line) ||
    /^(`{3,}|---+$|___+$|\*\*\*+$)/.test(line.trim())
}

export function MarkdownContent({ source }: { source: string }) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index]
    if (!line.trim()) {
      index += 1
      continue
    }

    if (/^`{3,}/.test(line.trim())) {
      const language = line.trim().slice(3).trim()
      index += 1
      const codeLines: string[] = []
      while (index < lines.length && !/^`{3,}/.test(lines[index].trim())) {
        codeLines.push(lines[index])
        index += 1
      }
      index += 1
      blocks.push(
        <pre key={blocks.length} data-language={language || undefined}>
          <code>{codeLines.join('\n')}</code>
        </pre>,
      )
      continue
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/)
    if (heading) {
      const level = Math.min(heading[1].length, 3)
      const content = renderInline(heading[2])
      blocks.push(
        level === 1
          ? <h2 key={blocks.length}>{content}</h2>
          : level === 2
            ? <h2 key={blocks.length}>{content}</h2>
            : <h3 key={blocks.length}>{content}</h3>,
      )
      index += 1
      continue
    }

    if (/^(---+|___+|\*\*\*+)$/.test(line.trim())) {
      blocks.push(<hr key={blocks.length} />)
      index += 1
      continue
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = []
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        quote.push(lines[index].replace(/^>\s?/, '').trim())
        index += 1
      }
      blocks.push(<blockquote key={blocks.length}>{renderInline(quote.join(' '))}</blockquote>)
      continue
    }

    if (/^[-*+]\s/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^[-*+]\s/.test(lines[index])) {
        items.push(lines[index].replace(/^[-*+]\s/, ''))
        index += 1
      }
      blocks.push(
        <ul key={blocks.length}>
          {items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item)}</li>)}
        </ul>,
      )
      continue
    }

    if (/^\d+\.\s/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\d+\.\s/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s/, ''))
        index += 1
      }
      blocks.push(
        <ol key={blocks.length}>
          {items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item)}</li>)}
        </ol>,
      )
      continue
    }

    const paragraph = [line.trim()]
    index += 1
    while (
      index < lines.length &&
      lines[index].trim() &&
      !isBlockStart(lines[index])
    ) {
      paragraph.push(lines[index].trim())
      index += 1
    }
    blocks.push(<p key={blocks.length}>{renderInline(paragraph.join(' '))}</p>)
  }

  return <div className="markdown-content">{blocks}</div>
}
