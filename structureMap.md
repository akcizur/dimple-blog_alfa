# Dimple · Structure Map

## Application flow

~~~text
index.html
  └── src/main.tsx
        └── src/App.tsx
              ├── hooks/usePreferences.ts
              ├── config/viewModes.ts
              ├── data/posts.ts
              │     └── content/posts/*.md
              ├── components/HomePage.tsx
              │     └── components/PostCard.tsx
              ├── components/PostPage.tsx
              │     └── components/MarkdownContent.tsx
              └── motion/index.ts
~~~

## Responsibilities

| Path | Responsibility |
|---|---|
| src/App.tsx | Global app state, URL navigation, search state, theme/layout controls, route and layout transitions |
| src/components/HomePage.tsx | Journal masthead content, archive header, category filters, result state, view composition |
| src/components/PostCard.tsx | Rendering for List, Grid, Magazine, and Compact |
| src/components/PostPage.tsx | Article header, reading progress, share/copy action, related reading, previous/next |
| src/components/MarkdownContent.tsx | Markdown block and inline rendering without raw HTML |
| src/config/viewModes.ts | View-mode names, icons, classes, and cycle order |
| src/data/posts.ts | Article metadata, Markdown imports, word count, estimated reading time |
| src/content/posts/*.md | Long-form article bodies |
| src/hooks/usePreferences.ts | Persistent theme and view preferences |
| src/motion/index.ts | Shared motion presets and exclusive WAAPI channels |
| public/styles.css | Tokens, typography, layout, component styling, responsive rules |
| vite.config.ts | Build and GitHub Pages base path |

## Content model

The Post type includes:

- id: stable numeric identifier used by the current ?post= URL.
- slug: future-facing editorial slug.
- title: display title.
- excerpt: archive and social description.
- category: primary category.
- date: human-readable date.
- publishedAt: ISO date for semantic time metadata.
- tags: search terms.
- content: imported Markdown body.
- relatedIds: ordered related article identifiers.
- wordCount: calculated from the body.
- readTime: calculated at 220 words per minute.
- seoTitle: derived title used by document metadata.

Metadata and Markdown body are deliberately separate. Add a body file under src/content/posts/, import it with Vite's ?raw suffix, add the import to contentById, and add a matching metadata entry.

## Markdown renderer

MarkdownContent.tsx supports:

- headings (# through ### output levels),
- paragraphs,
- strong and italic emphasis,
- inline code and fenced code blocks,
- links,
- blockquotes,
- ordered and unordered lists,
- horizontal rules.

Raw HTML is never inserted into the document. Add renderer support before relying on additional Markdown syntax in article files.

## URL and history

The current static route is:

~~~text
/?post=1
~~~

App.tsx reads the query parameter on initial load and listens to popstate. In-app article links are intercepted so route changes can use the motion director while preserving browser Back/Forward and list scroll restoration.

The slug field is present for a later migration to clean editorial URLs. It is not currently used as a route.

## View system

viewModes.ts defines the mode cycle:

1. List
2. Grid
3. Magazine
4. Compact

Each mode has a distinct card composition in PostCard.tsx. Stable viewTransitionName values allow articles to move between layouts without losing their identity.

## Motion ownership

- motionDirector owns route and control WAAPI motion.
- CSS owns hover, borders, and surface feedback.
- Native View Transitions own supported shared-layout snapshots.
- FLIP is the fallback for layout changes in browsers without View Transitions.

Do not stack two animation owners on one element/property. Page exit and entry remain serial.

## Persistence

Local storage keys:

- dimple-theme
- dimple-view

If storage is unavailable, the current session still works with in-memory state.

## Deployment

- ci.yml: TypeScript check and Vite build.
- deploy-pages.yml: build and deploy dist/ to GitHub Pages.
- vite.config.ts: derives the base path from GITHUB_REPOSITORY.

The production path is /dimple-blog_alfa/, generated from the repository name rather than hard-coded.
