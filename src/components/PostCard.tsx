import type { CSSProperties } from 'react'
import type { Post } from '../data/posts'
import type { ViewMode } from '../config/viewModes'

type PostCardProps = {
  post: Post
  mode: ViewMode
  index: number
  searchQuery: string
  articleClassName: string
}

function normalizeSearchValue(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function highlightSearchMatch(value: string, query: string) {
  const normalizedQuery = normalizeSearchValue(query.trim())
  if (!normalizedQuery) return value

  let normalizedValue = ''
  const sourcePositions: Array<{ start: number; end: number }> = []

  for (let index = 0; index < value.length; index += 1) {
    const normalizedCharacter = normalizeSearchValue(value[index])
    for (const character of normalizedCharacter) {
      normalizedValue += character
      sourcePositions.push({ start: index, end: index + 1 })
    }
  }

  const matchStart = normalizedValue.indexOf(normalizedQuery)
  if (matchStart < 0) return value

  const start = sourcePositions[matchStart]?.start
  const end = sourcePositions[matchStart + normalizedQuery.length - 1]?.end
  if (start === undefined || end === undefined) return value

  return (
    <>
      {value.slice(0, start)}
      <mark className="search-match">{value.slice(start, end)}</mark>
      {value.slice(end)}
    </>
  )
}

export function PostCard({ post, mode, index, searchQuery, articleClassName }: PostCardProps) {
  const viewTransitionStyle = {
    viewTransitionName: 'post-card-' + post.id,
  } as CSSProperties
  if (mode === 'compact') {
    return (
      <a className="post-link" href={`?post=${post.id}`} style={viewTransitionStyle} aria-label={`Read ${highlightSearchMatch(post.title, searchQuery)}`} data-transition-item="post-card" data-post-id={post.id}><article className={articleClassName} tabIndex={0}>
        <div className="compact-copy">
          <span className="post-category">{highlightSearchMatch(post.category, searchQuery)}</span>
          <span className="compact-title">{highlightSearchMatch(post.title, searchQuery)}</span>
        </div>
        <span className="compact-date post-date-text">{post.date}</span>
      </article></a>
    )
  }

  if (mode === 'magazine') {
    return (
      <a className="post-link" href={`?post=${post.id}`} style={viewTransitionStyle} aria-label={`Read ${highlightSearchMatch(post.title, searchQuery)}`} data-transition-item="post-card" data-post-id={post.id}><article
        className={`${articleClassName}${index === 0 ? ' is-featured' : ''}`}
        tabIndex={0}
      >
        <div className="post-kicker">{highlightSearchMatch(post.category, searchQuery)} · <span className="post-kicker-date">{post.date}</span></div>
        <h4 className="soft-emboss soft-emboss--glass">{highlightSearchMatch(post.title, searchQuery)}</h4>
        {index === 0 && <p>{highlightSearchMatch(post.excerpt, searchQuery)}</p>}
      </article></a>
    )
  }

  if (mode === 'grid') {
    return (
      <a className="post-link" href={`?post=${post.id}`} style={viewTransitionStyle} aria-label={`Read ${highlightSearchMatch(post.title, searchQuery)}`} data-transition-item="post-card" data-post-id={post.id}><article className={articleClassName} tabIndex={0}>
        <div className="post-kicker">{highlightSearchMatch(post.category, searchQuery)}</div>
        <h4 className="soft-emboss soft-emboss--glass">{highlightSearchMatch(post.title, searchQuery)}</h4>
        <p>{highlightSearchMatch(post.excerpt, searchQuery)}</p>
        <div className="post-date post-date-text">{post.date}</div>
      </article></a>
    )
  }

  return (
    <a className="post-link" href={`?post=${post.id}`} style={viewTransitionStyle} aria-label={`Read ${highlightSearchMatch(post.title, searchQuery)}`} data-transition-item="post-card" data-post-id={post.id}><article className={articleClassName} tabIndex={0}>
      <h4 className="soft-emboss soft-emboss--glass">{highlightSearchMatch(post.title, searchQuery)}</h4>
      <p>{highlightSearchMatch(post.excerpt, searchQuery)}</p>
      <div className="post-meta">
        <span>{highlightSearchMatch(post.category, searchQuery)}</span>
        <span><span className="post-date-text">{post.date}</span> · {post.readTime}</span>
      </div>
    </article></a>
  )
}
