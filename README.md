# Dimple · The Quiet Journal

Dimple is a small, static-first editorial journal built with React, TypeScript, and Vite. Its design favours quiet typography, considered spacing, readable long-form pages, and motion that supports navigation rather than competing with the writing.

**Live site:** https://akcizur.github.io/dimple-blog_alfa/  
**Repository:** https://github.com/akcizur/dimple-blog_alfa  
**Brand direction:** The Quiet Journal

## What is included

- An editorial homepage with an issue-style masthead and a searchable article archive.
- Four distinct archive compositions: **List**, **Grid**, **Magazine**, and **Compact**.
- Category filters and accent-insensitive search across titles, excerpts, tags, and full Markdown text.
- Individual Markdown files for every article.
- A reading view with a narrow text measure, estimated reading time, reading progress, related entries, and previous/next navigation.
- Persistent light/dark theme and archive layout preferences.
- Keyboard-accessible controls, visible focus states, and reduced-motion support.
- Static GitHub Pages deployment. No server, API, database, or runtime CMS is required.

## Tech stack

- React 19 and React DOM
- TypeScript
- Vite
- Lucide React
- Google Sans and Fragment Mono
- Hand-authored CSS
- GitHub Actions and GitHub Pages

The visual system is intentionally implemented in public/styles.css. Tailwind is installed in the project but is not the active styling layer.

## Run locally

Requires Node.js 22 or newer.

~~~bash
npm install
npm run dev
~~~

Create a production build and run the same type check as CI:

~~~bash
npx tsc --noEmit
npm run build
npm run preview
~~~

## Article content

Article bodies live in src/content/posts/ as Markdown files. Each entry is imported as a raw string by Vite and rendered by the small, safe React renderer in src/components/MarkdownContent.tsx.

Article metadata lives in src/data/posts.ts:

- id is the stable internal identifier used by the current query-string route.
- slug is the editorial permalink identifier for future routing.
- title, excerpt, category, date, and publishedAt drive the archive and article header.
- tags are included in search.
- relatedIds define the related-reading links.
- seoTitle is derived from the article title.
- wordCount and readTime are calculated from the Markdown body. The estimate uses 220 words per minute.

To add an article:

1. Create a new Markdown file in src/content/posts/.
2. Import it with ?raw in src/data/posts.ts.
3. Add its content to contentById and add a metadata object to metadata.
4. Add its identifier to relevant relatedIds arrays when appropriate.

The Markdown renderer supports headings, paragraphs, emphasis, links, blockquotes, ordered and unordered lists, horizontal rules, and fenced code blocks. Raw HTML is not interpreted.

## Routing and preferences

The current detail route is query-based:

~~~text
/?post=1
~~~

This keeps the project compatible with static hosting and direct page refreshes. Browser Back and Forward remain integrated with the page transition system.

Preferences are stored locally under:

- dimple-theme
- dimple-view

The application remains usable for the current session when local storage is unavailable.

## Motion model

src/motion/index.ts owns shared animation presets and the exclusive Web Animations API channels.

- **Route motion** is serial: the outgoing page finishes before the destination page enters.
- **Layout motion** uses the browser View Transitions API when available, with a measured FLIP fallback.
- **Control motion** is single-flight so quick repeated clicks do not stack icon animations.
- **Reduced motion** skips the larger transitions.

CSS owns hover and surface feedback. WAAPI owns route and control motion. Avoid giving the same element/property two animation owners.

## Deployment

The repository includes:

- .github/workflows/ci.yml for type checking and production builds.
- .github/workflows/deploy-pages.yml for GitHub Pages deployment.

Pushes to main run both validation and deployment. The Vite base path is derived from GITHUB_REPOSITORY, so the project name is not hard-coded.

GitHub Pages must be enabled for the repository with **Build and deployment → GitHub Actions** as the source.

## Project map

~~~text
src/
  App.tsx                    app state, search, URL and motion orchestration
  components/
    HomePage.tsx             editorial landing and archive
    PostCard.tsx             four archive card compositions
    PostPage.tsx             long-form article reader
    MarkdownContent.tsx      safe Markdown-to-React renderer
  config/
    viewModes.ts             four archive modes
  content/posts/             one Markdown file per article
  data/posts.ts              metadata, imports, reading-time calculation
  hooks/usePreferences.ts    theme and layout persistence
  motion/index.ts            route/control motion director
public/
  styles.css                 design tokens, components, responsive system
~~~

## Scope

Dimple is a static publishing frontend, not a CMS. Articles are changed in Git and deployed through GitHub Actions. There is no newsletter provider connected, no comments service, no analytics integration, and no content API.
