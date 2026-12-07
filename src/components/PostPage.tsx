import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Post } from '../data/posts'
import { MarkdownContent } from './MarkdownContent'

type PostPageProps = {
  post: Post
  posts: Post[]
}

export function PostPage({ post, posts }: PostPageProps) {
  const postIndex = posts.findIndex(item => item.id === post.id)
  const olderPost = posts[postIndex + 1]
  const newerPost = postIndex > 0 ? posts[postIndex - 1] : undefined

  const sameCategory = posts.filter(
    item => item.id !== post.id && item.category === post.category,
  )
  const otherPosts = posts.filter(
    item => item.id !== post.id && item.category !== post.category,
  )
  const relatedPosts = [...sameCategory, ...otherPosts].slice(0, 2)
  const articleNumber = String(Math.max(postIndex + 1, 1)).padStart(2, '0')
  const articleTotal = String(posts.length).padStart(2, '0')

  return (
    <main className="main-content post-page">
      <div className="post-page-topline">
        <a className="back-link" href="./" aria-label="Back to all posts" data-transition-item="back-link" data-cursor-object="true">
          <ArrowLeft className="ui-icon" size={16} strokeWidth={2} aria-hidden="true" />
          <span>All posts</span>
        </a>
        <span className="post-page-index">
          ARTICLE {articleNumber} <span aria-hidden="true">/</span> {articleTotal}
        </span>
      </div>

      <article className="post-detail" aria-labelledby="post-detail-title">
        <div className="post-detail-kicker" data-transition-item="post-kicker">
          <span>{post.category}</span>
          <span aria-hidden="true">·</span>
          <span className="post-date-text">{post.date}</span>
        </div>

        <h1
          id="post-detail-title"
          className="post-detail-title soft-emboss soft-emboss--canvas"
          data-transition-item="post-title"
        >
          {post.title}
        </h1>

        <div className="post-detail-meta" data-transition-item="post-meta">
          <span className="post-detail-readtime">{post.readTime} read</span>
          <span className="post-detail-meta-dot" aria-hidden="true">·</span>
          <span className="post-detail-meta-label">Independent writing</span>
        </div>

        <div className="post-detail-rule" data-transition-item="post-rule" />

        <p className="post-detail-excerpt" data-transition-item="post-excerpt">
          {post.excerpt}
        </p>
      </article>

      <section className="post-reading-body" aria-label="Article content">
        <MarkdownContent source={post.content} />
      </section>

      <section className="post-related" aria-labelledby="post-related-title">
        <div className="post-related-heading">
          <div>
            <span className="post-related-eyebrow">KEEP EXPLORING</span>
            <h2 id="post-related-title">More to read</h2>
          </div>
          <span className="post-related-count">{relatedPosts.length} ARTICLES</span>
        </div>

        <div className="post-related-grid">
          {relatedPosts.map(item => (
            <a
              className="post-related-card"
              href={'?post=' + item.id}
              data-cursor-object="true"
              key={item.id}
              aria-label={'Read ' + item.title}
            >
              <span className="post-related-category">{item.category}</span>
              <strong>{item.title}</strong>
              <span className="post-related-meta">
                {item.date} <span aria-hidden="true">·</span> {item.readTime}
              </span>
              <ArrowUpRight className="post-related-arrow" size={16} strokeWidth={1.8} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <nav className="post-neighbors" aria-label="Article navigation">
        {olderPost ? (
          <a className="post-neighbor post-neighbor--older" href={'?post=' + olderPost.id} data-cursor-object="true">
            <span className="post-neighbor-direction">
              <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
              Previous article
            </span>
            <strong>{olderPost.title}</strong>
          </a>
        ) : (
          <span className="post-neighbor post-neighbor--muted">
            <span className="post-neighbor-direction">Start of the archive</span>
            <strong>You are at the latest article.</strong>
          </span>
        )}

        {newerPost ? (
          <a className="post-neighbor post-neighbor--newer" href={'?post=' + newerPost.id} data-cursor-object="true">
            <span className="post-neighbor-direction">
              Next article
              <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <strong>{newerPost.title}</strong>
          </a>
        ) : (
          <a className="post-neighbor post-neighbor--newer" href="./" data-cursor-object="true">
            <span className="post-neighbor-direction">Back to archive</span>
            <strong>Browse all writing</strong>
          </a>
        )}
      </nav>
    </main>
  )
}
