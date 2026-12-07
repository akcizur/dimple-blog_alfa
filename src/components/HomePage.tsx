import { useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, BookOpen, Search } from 'lucide-react'
import type { Post } from '../data/posts'
import type { ViewMode } from '../config/viewModes'
import { VIEW_MODES } from '../config/viewModes'
import { PostCard } from './PostCard'

type HomePageProps = {
  posts: Post[]
  allPosts: Post[]
  mode: ViewMode
  searchQuery: string
  onClearSearch: () => void
}

export function HomePage({ posts, allPosts, mode, searchQuery, onClearSearch }: HomePageProps) {
  const [activeCategory, setActiveCategory] = useState('All')

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(allPosts.map(post => post.category)))],
    [allPosts],
  )

  useEffect(() => {
    setActiveCategory('All')
  }, [searchQuery])

  const visiblePosts = useMemo(
    () => activeCategory === 'All'
      ? posts
      : posts.filter(post => post.category === activeCategory),
    [activeCategory, posts],
  )

  const modeLabel = VIEW_MODES[mode].label
  const isSearching = searchQuery.trim().length > 0

  return (
    <main className="main-content">
      <section className={'journal-intro' + (isSearching ? ' journal-intro--search' : '')}>
        <div className="journal-intro-topline">
          <span className="eyebrow">INDEPENDENT JOURNAL</span>
          <span className="issue-marker">VOL. 01 <i aria-hidden="true">/</i> 2026</span>
        </div>

        <div className="journal-hero-grid">
          <div className="journal-hero-main">
            <p className="journal-overline">
              {isSearching ? 'THE ARCHIVE, SEARCHED' : 'NOTES ON CRAFT, IDEAS & THE CREATIVE LIFE'}
            </p>
            <h1>
              {isSearching ? (
                <>Search the <em>journal.</em></>
              ) : (
                <>Ideas worth <em>sitting with.</em></>
              )}
            </h1>
            <p className="journal-intro-copy">
              {isSearching
                ? <>Showing articles that match <strong>“{searchQuery.trim()}”</strong>. Search across titles, topics, and the full text.</>
                : 'A small independent journal about writing, thinking, and making things with care. Less noise. Better questions. Work worth returning to.'}
            </p>
            {!isSearching && (
              <div className="journal-signature">
                <span className="signature-rule" aria-hidden="true" />
                <span>Read slowly. Think clearly. Make something.</span>
              </div>
            )}
          </div>

          <aside className="journal-hero-aside" aria-label="About this journal">
            <div className="aside-index">01</div>
            <div className="aside-note">
              <span className="eyebrow">A LIVING ARCHIVE</span>
              <p>Field notes for curious people, independent makers, and anyone who prefers depth over velocity.</p>
            </div>
            <div className="aside-bottom">
              <span>EST. 2026</span>
              <span>ISSUE NO. 01</span>
            </div>
          </aside>
        </div>
      </section>

      <section className="journal-archive" aria-labelledby="archive-title">
        <div className="archive-heading">
          <div>
            <span className="eyebrow">{isSearching ? 'SEARCH' : 'THE COLLECTION'}</span>
            <h2 id="archive-title">{isSearching ? 'Search results' : 'The journal'}</h2>
          </div>
          <div className="archive-summary" aria-live="polite">
            <span>{visiblePosts.length.toString().padStart(2, '0')}</span>
            <span>{visiblePosts.length === 1 ? 'ARTICLE' : 'ARTICLES'}</span>
          </div>
        </div>

        <div className="archive-toolbar">
          <div className="category-filters" aria-label="Filter articles by category">
            {categories.map(category => (
              <button
                type="button"
                key={category}
                className={'category-filter' + (activeCategory === category ? ' is-active' : '')}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="view-indicator">
            <BookOpen size={13} strokeWidth={1.8} aria-hidden="true" />
            <span>{modeLabel} view</span>
          </div>
        </div>

        {visiblePosts.length > 0 ? (
          <div id="journal-list" className={VIEW_MODES[mode].containerClass}>
            {visiblePosts.map((post, index) => (
              <PostCard
                key={post.id}
                post={post}
                mode={mode}
                index={index}
                searchQuery={searchQuery}
                articleClassName={VIEW_MODES[mode].articleClassName}
              />
            ))}
          </div>
        ) : (
          <div className="empty-search">
            <Search size={22} strokeWidth={1.6} aria-hidden="true" />
            <strong>No entries in this corner of the archive.</strong>
            <span>Try another topic or return to all articles.</span>
            <button
              type="button"
              className="text-action"
              onClick={isSearching ? onClearSearch : () => setActiveCategory('All')}
            >
              {isSearching ? 'Clear search' : 'Show every article'} <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      <section className="journal-colophon" aria-label="About Dimple">
        <div className="colophon-mark">D.</div>
        <div className="colophon-copy">
          <span className="eyebrow">A NOTE BEFORE YOU GO</span>
          <p>Good ideas rarely arrive in a hurry. This is a place to give them a little room.</p>
        </div>
        <ArrowDownRight className="colophon-arrow" size={22} strokeWidth={1.2} aria-hidden="true" />
      </section>
    </main>
  )
}
