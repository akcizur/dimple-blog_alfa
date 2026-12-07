import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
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
  const transitionStyle = {
    viewTransitionName: 'post-card-' + post.id,
  } as CSSProperties
  const number = String(index + 1).padStart(2, '0')
  const title = highlightSearchMatch(post.title, searchQuery)
  const category = highlightSearchMatch(post.category, searchQuery)
  const excerpt = highlightSearchMatch(post.excerpt, searchQuery)

  if (mode === 'magazine' && index === 0) {
    return (
      <a
        className="post-link post-link--feature"
        href={'?post=' + post.id}
        style={transitionStyle}
        aria-label={'Read ' + post.title}
        data-transition-item="post-card"
        data-post-id={post.id}
      >
        <article className={articleClassName + ' is-featured'}>
          <div className="feature-copy">
            <div className="post-kicker">
              <span>{category}</span>
              <i aria-hidden="true">/</i>
              <span>{post.date}</span>
            </div>
            <span className="feature-label">THE LEAD STORY</span>
            <h3>{title}</h3>
            <p>{excerpt}</p>
            <span className="feature-read-link">Read the story <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" /></span>
          </div>
          <div className="feature-art" aria-hidden="true">
            <span className="feature-art-caption">DIMPLE JOURNAL</span>
            <strong>{number}</strong>
            <span className="feature-art-bottom">A THOUGHT, GIVEN ROOM</span>
          </div>
          <div className="feature-meta">
            <span>{post.readTime} read</span>
            <span>{post.wordCount.toLocaleString('en-US')} words</span>
            <span>№ {number}</span>
          </div>
        </article>
      </a>
    )
  }

  if (mode === 'magazine') {
    return (
      <a
        className="post-link post-link--magazine-row"
        href={'?post=' + post.id}
        style={transitionStyle}
        aria-label={'Read ' + post.title}
        data-transition-item="post-card"
        data-post-id={post.id}
      >
        <article className="post post-magazine-row">
          <span className="post-row-number">{number}</span>
          <div className="post-row-copy">
            <span className="post-kicker">{category} <i aria-hidden="true">/</i> {post.date}</span>
            <h3>{title}</h3>
            <p>{excerpt}</p>
          </div>
          <span className="post-row-readtime">{post.readTime}</span>
          <ArrowUpRight className="post-row-arrow" size={17} strokeWidth={1.7} aria-hidden="true" />
        </article>
      </a>
    )
  }

  if (mode === 'grid') {
    return (
      <a
        className="post-link"
        href={'?post=' + post.id}
        style={transitionStyle}
        aria-label={'Read ' + post.title}
        data-transition-item="post-card"
        data-post-id={post.id}
      >
        <article className={articleClassName}>
          <div className="grid-card-top">
            <span className="post-kicker">{category}</span>
            <span className="grid-card-number">{number}</span>
          </div>
          <h3>{title}</h3>
          <p>{excerpt}</p>
          <div className="grid-card-bottom">
            <span>{post.date}</span>
            <span>{post.readTime} read</span>
            <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
          </div>
        </article>
      </a>
    )
  }

  if (mode === 'compact') {
    return (
      <a
        className="post-link"
        href={'?post=' + post.id}
        style={transitionStyle}
        aria-label={'Read ' + post.title}
        data-transition-item="post-card"
        data-post-id={post.id}
      >
        <article className={articleClassName}>
          <span className="compact-number">{number}</span>
          <span className="compact-category">{category}</span>
          <span className="compact-title">{title}</span>
          <span className="compact-date">{post.date}</span>
          <span className="compact-readtime">{post.readTime}</span>
          <ArrowUpRight className="compact-arrow" size={15} strokeWidth={1.7} aria-hidden="true" />
        </article>
      </a>
    )
  }

  return (
    <a
      className="post-link"
      href={'?post=' + post.id}
      style={transitionStyle}
      aria-label={'Read ' + post.title}
      data-transition-item="post-card"
      data-post-id={post.id}
    >
      <article className={articleClassName}>
        <span className="list-number">{number}</span>
        <div className="list-copy">
          <div className="post-kicker">
            <span>{category}</span>
            <i aria-hidden="true">/</i>
            <span>{post.date}</span>
          </div>
          <h3>{title}</h3>
          <p>{excerpt}</p>
        </div>
        <div className="list-meta">
          <span>{post.readTime} read</span>
          <ArrowUpRight size={17} strokeWidth={1.7} aria-hidden="true" />
        </div>
      </article>
    </a>
  )
}
