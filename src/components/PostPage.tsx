import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Copy, Share2 } from 'lucide-react'
import type { Post } from '../data/posts'
import { MarkdownContent } from './MarkdownContent'

type PostPageProps = {
  post: Post
  posts: Post[]
}

export function PostPage({ post, posts }: PostPageProps) {
  const articleRef = useRef<HTMLElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const [copyLabel, setCopyLabel] = useState('Copy link')
  const postIndex = posts.findIndex(item => item.id === post.id)
  const olderPost = posts[postIndex + 1]
  const newerPost = postIndex > 0 ? posts[postIndex - 1] : undefined

  const relatedPosts = (post.relatedIds ?? [])
    .map(id => posts.find(item => item.id === id))
    .filter((item): item is Post => Boolean(item))
    .slice(0, 3)

  useEffect(() => {
    const updateProgress = () => {
      const article = articleRef.current
      const progress = progressRef.current
      if (!article || !progress) return

      const start = window.scrollY + article.getBoundingClientRect().top
      const travel = Math.max(1, article.offsetHeight - window.innerHeight)
      const value = Math.min(1, Math.max(0, (window.scrollY - start) / travel))
      progress.style.transform = 'scaleX(' + value + ')'
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [post.id])

  async function copyArticleLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyLabel('Link copied')
    } catch {
      setCopyLabel('Copy unavailable')
    }
  }

  const articleNumber = String(Math.max(postIndex + 1, 1)).padStart(2, '0')
  const articleTotal = String(posts.length).padStart(2, '0')

  return (
    <>
      <div className="reading-progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>

      <main className="main-content post-page">
        <div className="post-page-topline">
          <a className="back-link" href="./" aria-label="Back to all posts" data-transition-item="back-link">
            <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>Back to journal</span>
          </a>
          <span className="post-page-index">ENTRY {articleNumber} <i aria-hidden="true">/</i> {articleTotal}</span>
        </div>

        <article className="post-detail" ref={articleRef} aria-labelledby="post-detail-title">
          <header className="post-detail-header">
            <div className="post-detail-kicker">
              <span>{post.category}</span>
              <i aria-hidden="true">/</i>
              <time dateTime={post.publishedAt}>{post.date}</time>
            </div>
            <h1 id="post-detail-title" className="post-detail-title">{post.title}</h1>
            <p className="post-detail-excerpt">{post.excerpt}</p>
            <div className="post-detail-meta">
              <span>{post.readTime} read</span>
              <span aria-hidden="true">·</span>
              <span>{post.wordCount.toLocaleString('en-US')} words</span>
              <span aria-hidden="true">·</span>
              <span>Independent writing</span>
            </div>
            <div className="post-detail-tools">
              <span className="eyebrow">A DIMPLE JOURNAL ENTRY</span>
              <button type="button" className="copy-link-button" onClick={copyArticleLink}>
                <Copy size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>{copyLabel}</span>
              </button>
            </div>
          </header>

          <div className="post-reading-layout">
            <aside className="reading-aside" aria-label="Article details">
              <span className="eyebrow">IN THIS ENTRY</span>
              <span className="reading-aside-number">{articleNumber}</span>
              <span className="reading-aside-category">{post.category}</span>
              <span className="reading-aside-rule" />
              <span className="reading-aside-note">Read at your own pace.</span>
            </aside>

            <div className="post-body">
              <MarkdownContent source={post.content} />
              <div className="post-endnote">
                <span className="endnote-symbol">✳</span>
                <p>Thank you for giving this idea a little of your time.</p>
              </div>
            </div>
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <section className="post-related" aria-labelledby="post-related-title">
            <div className="post-related-heading">
              <div>
                <span className="eyebrow">KEEP THE THREAD GOING</span>
                <h2 id="post-related-title">Related reading</h2>
              </div>
              <span className="post-related-count">{relatedPosts.length.toString().padStart(2, '0')} ENTRIES</span>
            </div>
            <div className="post-related-list">
              {relatedPosts.map((item, index) => (
                <a className="post-related-link" href={'?post=' + item.id} key={item.id}>
                  <span className="post-related-number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="post-related-copy">
                    <span className="post-related-category">{item.category}</span>
                    <strong>{item.title}</strong>
                  </span>
                  <span className="post-related-meta">{item.readTime}</span>
                  <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        )}

        <nav className="post-neighbors" aria-label="Article navigation">
          {olderPost ? (
            <a className="post-neighbor post-neighbor--older" href={'?post=' + olderPost.id}>
              <span className="post-neighbor-direction"><ArrowLeft size={14} aria-hidden="true" /> Previous entry</span>
              <strong>{olderPost.title}</strong>
            </a>
          ) : (
            <span className="post-neighbor post-neighbor--muted">
              <span className="post-neighbor-direction">The beginning</span>
              <strong>You are at the first entry.</strong>
            </span>
          )}

          {newerPost ? (
            <a className="post-neighbor post-neighbor--newer" href={'?post=' + newerPost.id}>
              <span className="post-neighbor-direction">Next entry <ArrowRight size={14} aria-hidden="true" /></span>
              <strong>{newerPost.title}</strong>
            </a>
          ) : (
            <a className="post-neighbor post-neighbor--newer" href="./">
              <span className="post-neighbor-direction">Return to the journal</span>
              <strong>Browse all writing <ArrowUpRight size={14} aria-hidden="true" /></strong>
            </a>
          )}
        </nav>

        <div className="post-bottom-share">
          <span>END OF ENTRY <i aria-hidden="true">/</i> {articleNumber}</span>
          <button type="button" onClick={copyArticleLink}>
            <Share2 size={14} strokeWidth={1.8} aria-hidden="true" />
            {copyLabel}
          </button>
        </div>
      </main>
    </>
  )
}
