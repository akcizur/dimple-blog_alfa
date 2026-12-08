# Dimple

> Malé statické publikační rozhraní postavené na Vite + React + TypeScript, navržené pro minimalistický osobní publishing frontend a GitHub Pages.

**Repository:** akcizur/dimple-blog_alfa  
**UI brand:** Dimple  
**package.json name:** dimple  
**GitHub Pages:** https://akcizur.github.io/dimple-blog_alfa/  
**Website reference:** https://dimple.blog  
**Default branch:** main  
**Documented revision:** 24 November 2026 · exclusive motion framework

---

## UX refresh

The established Dimple design remains the visual source of truth: monochrome palette, existing typography, translucent surfaces, navbar proportions, card geometry, and motion language are preserved. The content layer now supports six full Markdown articles, long-form reading, and full-text search without replacing the original visual system.

## 1. Co projekt je

KAAP je malá klientská webová aplikace pro publikační rozhraní Dimple. Vše běží v prohlížeči a produkční výstup je statický.

Projekt aktuálně nemá:

- backend,
- databázi,
- API,
- CMS,
- server-side rendering,
- skutečnou newsletter integraci,
- integrovaný editor obsahu.

Metadata článků jsou v TypeScript datech a texty jednotlivých článků jsou v `src/content/posts/*.md`.

Hlavní technické části:

- Vite,
- React 19,
- TypeScript strict,
- Lucide React,
- Google Sans,
- Fragment Mono,
- ruční CSS,
- GitHub Actions,
- GitHub Pages.

---

## 2. Názvosloví

| Vrstva | Hodnota |
|---|---|
| repository | akcizur/dimple-blog_alfa |
| package name | dimple |
| application brand | Dimple |
| website | dimple.blog |
| Pages site | /kaap/ |

Repository name a UI identity nejsou stejné. To je současný záměrný stav.

---

## 3. Stav projektu

Aktuální stav dokumentace odpovídá revizi single-navbar architektury z 24. září 2026.

Poslední relevantní změny:

- Layout / Theme / Search jsou přímé navbar controls,
- Web / Mail / GitHub jsou ve footeru,
- odstraněn Settings menu,
- odstraněn subnavbar,
- odstraněny Language a Scale controls.

Při dalších architektonických změnách je nutné README znovu zkontrolovat.

---

## 4. Technologický stack

### Runtime

- React ^19.0.0
- React DOM ^19.0.0
- Locomotive Scroll ^5.1.2 (Lenis-based root scroll adapter)
- TypeScript ^5.7.0

### Build

- Vite ^8.0.5
- @vitejs/plugin-react ^6.0.0

### UI

- lucide-react ^1.47.0
- @fontsource/google-sans ^5.3.1
- @fontsource/fragment-mono ^5.3.0

### Development

- @types/node ^22.0.0
- @types/react ^19.0.0
- @types/react-dom ^19.0.0
- tailwindcss ^4.0.0
- @tailwindcss/vite ^4.0.0
- oxfmt ^0.2.0

### Důležitá poznámka k Tailwindu

Tailwind je v package.json, ale aktuální vite.config.ts nepřidává @tailwindcss/vite plugin. Současný vizuál je proto realizován ručním globálním CSS v public/styles.css.

**Aktuální styling authority = public/styles.css.**

---

## 5. Architektonický princip

Projekt je static-first.

Mentální model:

    index.html
        ↓
    src/main.tsx
        ↓
    src/App.tsx
        ├── posts
        ├── preferences
        ├── search
        ├── URL state
        ├── navbar state
        ├── PostCard
        ├── PostPage
                ↓
        public/styles.css

App.tsx je hlavní orchestrátor. Prezentační komponenty jsou malé a přijímají data přes props. Newsletter zatím pouze transparentně oznamuje, že integrace není připojena.

---

## 6. Root soubory

### index.html

HTML shell aplikace. Obsahuje:

- viewport,
- theme-color,
- description,
- title,
- styles.css,
- root #root,
- vstupní React modul.

### package.json

Definuje:

- package name,
- scripts,
- runtime dependencies,
- development dependencies.

### vite.config.ts

Definuje:

- React plugin,
- GitHub Pages base path,
- VITE_BASE_PATH override,
- vypnutí sourcemap pro build.

### tsconfig.json

Používá:

- ES2020 target,
- moduleResolution Bundler,
- JSX react-jsx,
- strict true,
- noEmit,
- alias @/* → ./src/*.

### .gitignore

Ignoruje build artefakty, node_modules, lokální environment files, Vite temporaries, logy a další vývojové soubory.

---

## 7. src/main.tsx

Bootstrap vrstva.

Jejím úkolem je pouze namountovat React aplikaci do #root.

Nemá obsahovat:

- data model,
- search logic,
- routing,
- persistentní preference,
- UI orchestrace.

---

## 8. src/App.tsx

App.tsx je centrální state + composition layer.

Vlastní zejména:

### State

- searchQuery,
- selectedPostId.

Preferences:
- theme,
- viewMode,
- spatialMode.

### Derived state

- selectedPost,
- filteredPosts

### Effects

- popstate listener,
- Ctrl/Cmd+K focuses the inline search input,
- Escape clears and blurs the active search input.

### Event behavior

- přepnutí jednotlivých Layout režimů,
- přepnutí Theme a Spatial,
- psaní, čištění a navigace ve Search inputu.

---

## 9. Data: src/data/posts.ts

Aktuální model:

    type Post = {
      id: number
      slug: string
      title: string
      excerpt: string
      category: string
      date: string
      publishedAt: string
      readTime: string
      wordCount: number
      tags: string[]
      content: string
      relatedIds: number[]
      seoTitle: string
    }

Pole znamenají:

| Pole | Účel |
|---|---|
| id | identifikace postu |
| title | title |
| excerpt | perex |
| category | tematická skupina |
| date | zobrazované datum |
| readTime | automaticky vypočtená délka čtení |
| slug | budoucí čistá adresa článku |
| publishedAt | ISO datum publikace |
| wordCount | počet slov vypočtený z těla |
| tags | hledatelné štítky |
| content | Markdown tělo článku |
| relatedIds | identifikátory souvisejících článků |
| seoTitle | odvozený titulek dokumentu |

Aktuálně je zde 6 postů.

Kategorie:

- Craft,
- Strategy,
- Writing,
- Ideas,
- Process.

### Content model

Metadata zůstávají v TypeScript datech. Plné texty jsou v samostatných Markdown souborech a vykresluje je bezpečný React renderer bez interpretace raw HTML.

---

## 10. PostCard.tsx

PostCard je hlavní renderer seznamu postů.

Je řízen propem mode.

### List

- title,
- excerpt,
- metadata,
- category,
- date,
- read time.

### Grid

- category,
- title,
- excerpt,
- date,
- card surface.

### Magazine

- první post = featured,
- ostatní posty = jednodušší editorial rows.

### Compact

- category,
- title,
- date,
- truncation.

Každý post je anchor s query parametrem ?post=<id>. Wrapper seznamu používá `VIEW_MODES[viewMode].containerClass`, takže jeho CSS layout odpovídá právě zvolenému režimu.

---

## 11. View mode configuration

Soubor:

src/config/viewModes.ts

Definuje:

- ViewMode union,
- VIEW_MODE_ORDER,
- VIEW_MODES,
- label,
- icon,
- class metadata.

Aktuální pořadí:

1. List
2. Grid
3. Magazine
4. Compact

PostCard potom podle mode zvolí konkrétní markup.

---

## 12. PostPage.tsx

Post detail je záměrně malý.

Obsah:

1. Back to posts,
2. category,
3. date,
4. title,
5. read time,
6. divider,
7. excerpt.

Není zde:

- markdown parsing,
- MDX,
- full article body,
- comments,
- author system,
- related posts.

---

## 13. Main navbar controls

The navbar is one fixed-height, adaptive row. It does not open a second
settings row or a detached search panel.

The row contains:

- Dimple brand (and Back to posts on article detail),
- four direct layout icon controls: List, Grid, Magazine, Compact,
- Light / Dark theme toggle,
- Spatial 3.0 toggle,
- an always-visible Search pill input.

### Layout

Each of the four layout icons selects its layout directly. The selected mode
has a quiet active surface and an accessible label/title.

### Theme and Spatial

Theme switches Light ↔ Dark. Spatial toggles the optional Ultra Spatial /
Standard Depth layer. Both controls remain available while reading an article.

### Search

Search is a real pill input inside the same navbar row. It expands when focused
and flexes to the available width; it never creates a second row or pushes the
page content. Ctrl/Cmd+K focuses and selects the query. Escape clears and
blurs the field. Matching remains accent-insensitive and searches article
content as well as metadata.

On narrow viewports, controls compress and the Spatial label and brand wordmark
can hide before any function is removed. Article detail hides only the
irrelevant layout selector.

Language and Scale controls remain out of scope.

## 14. Preferences

Hook:

src/hooks/usePreferences.ts

Aktuálně persistuje:

- theme,
- viewMode,
- spatialMode.

Storage keys:

    dimple-theme
    dimple-view

Theme initialization:

1. localStorage,
2. prefers-color-scheme,
3. light fallback.

View mode initialization:

1. validní localStorage value,
2. list fallback.
## 15. Theme

Theme je řízena atributem data-theme.

Light a dark používají stejné CSS classes, mění se tokeny.

### Light základ

- bg #fff
- surface #fafafa
- surface-strong #f5f5f5
- text #171717
- text-muted #525252
- text-soft #737373
- text-faint #a3a3a3
- border #ebebeb
- accent #000

### Dark základ

- bg #0a0a0a
- surface #0d0d0d
- surface-strong #141414
- text #f5f5f5
- text-muted #a3a3a3
- text-soft #737373
- text-faint #525252
- border #1f1f1f
- accent #fff

Design je záměrně monochromatický.

---

## 16. Typografie

### Google Sans

Primary font pro:

- brand,
- headings,
- body,
- navigation,
- controls,
- forms.

### Fragment Mono

Secondary font pro:

- data,
- category,
- kickers,
- metadata,
- editorial notes.

Fragment Mono není alternativní body font. Je to metadata/signature layer.

---

## 17. Layout

Hlavní max-width:

768px

Používají jej:

- header-inner,
- main-content,
- footer-inner,
- nav-panel-inner.

Design je proto úzký editorial column, ne široký dashboard.

### Desktop reference

- header 56px,
- horizontal padding 24px,
- main vertical padding 48px,
- hero margin-bottom 40px,
- post gap 36px,
- newsletter margin-top 64px.

### Mobile ≤640px

- horizontal padding 16px,
- controls 32 × 32px,
- main top 36px,
- main bottom 44px.

---

## 18. Navbar a footer

### Main navbar

All controls share the same 56px row: Dimple, four layout selectors, Theme,
Spatial, and the flexible Search pill.

### Search

Search is permanently embedded in that row. Its pill grows on focus and
shrinks with available width. No search overlay or second navbar row is rendered.

### Footer links

Externí odkazy jsou ve footeru:

- Website,
- Mail,
- GitHub.
## 19. Search

Search je čistě klientský a prohledává také tagy a celý Markdown obsah.

Query se:

1. trim(),
2. převede lowercase,
3. porovnává přes includes().

Prohledávají se:

- title,
- excerpt,
- category,
- date,
- tags,
- full Markdown body.

filteredPosts je memoized.

Při nulovém výsledku se zobrazí empty-search state.

---

## 20. Routing

Projekt nepoužívá React Router.

Používá query-param:

    /kaap/?post=1

Resolve:

    URLSearchParams
      ↓
    post
      ↓
    Number
      ↓
    selectedPostId
      ↓
    posts.find()

Když se post najde, renderuje se PostPage. Jinak listing.

App poslouchá popstate pro synchronizaci browser history.

Pro současný jeden detail route je to dostatečné. Při větším route systému je lepší zavést explicitní routing layer.

---

## 21. Newsletter

Newsletter je front-end demonstrace.

Flow:

Newsletter je pouze informační sekce. Formulář a simulovaný success stav byly odstraněny, aby UI netvrdilo, že proběhlo přihlášení, které ve skutečnosti nikam neodesílá.

Neexistuje:

- mailing provider,
- API,
- subscriber database,
- persistentní subscription.

---

## 22. Accessibility

Aktuálně jsou použity:

- aria-label,
- aria-expanded,
- aria-controls,
- aria-pressed,
- focus-visible,
- Escape,
- semantic header/nav/main/article/footer.

### Co ještě není kompletní

- skutečné i18n,
- full article semantics.

---

## 23. CSS architecture

Hlavní stylesheet:

public/styles.css

Přibližná struktura:

1. root tokens,
2. dark theme,
3. global base,
4. header,
5. navbar panels,
6. main content,
7. posts,
8. view modes,
9. newsletter,
10. footer,
11. utilities,
12. post detail,
13. responsive.

CSS je globální.

Nová třída musí být dostatečně specifická, aby náhodou nezasahovala jiné části.

---

## 24. UI scale

UI scale control byl odstraněn z aplikace. Rozložení používá standardní 100% browser scale.
## 25. Responsive

Breakpoints:

- 980px,
- 640px.

### ≤980px

Header actions mohou horizontálně scrollovat.

### ≤640px

- menší header,
- menší controls,
- menší main padding,
- Search pill remains in the single navbar row,
- newsletter se zmenší.

---

## 26. GitHub Pages

Validation workflow:

.github/workflows/ci.yml

Deployment workflow:

.github/workflows/deploy-pages.yml

Spouštění:

- push na main,
- workflow_dispatch.

Build:

    checkout
      ↓
    Node 22
      ↓
    npm install
      ↓
    npm run build
      ↓
    configure-pages
      ↓
    upload dist

Deploy:

    actions/deploy-pages@v4

Permissions:

- contents read,
- pages write,
- id-token write.

---

## 27. Vite base path

vite.config.ts používá:

- VITE_BASE_PATH pokud je nastaven,
- jinak GitHub Actions + název repository,
- lokálně /.

Pro repository akcizur/dimple-blog_alfa tak GitHub Pages build míří na:

/kaap/

To je důležitá část deployment konfigurace.

---

## 28. .nojekyll

public/.nojekyll je prázdný marker.

Vite jej kopíruje do dist/.nojekyll.

---

## 29. Development

Instalace:

    pnpm install

nebo:

    npm install

Development:

    pnpm dev

Build:

    pnpm build

Preview:

    pnpm preview

Format:

    npm run format

CI aktuálně používá npm install.

---

## 30. Package manager

Repozitář nemá lockfile v aktuální stromové mapě a package.json nepřipíná packageManager field.

Proto:

- lokálně lze použít npm nebo pnpm,
- CI používá npm,
- budoucí lockfile změna musí jít společně s úpravou CI.

---

## 31. Kam sahat při změnách

| Potřeba | Místo |
|---|---|
| nový post | src/data/posts.ts |
| změna Post modelu | src/data/posts.ts + consumers |
| nový view mode | viewModes.ts + PostCard.tsx + CSS |
| theme token | public/styles.css |
| navbar action | App.tsx |
| layout change | App.tsx + viewModes.ts |
| persistent preference | usePreferences.ts |
| detail postu | PostPage.tsx |
| build/base path | vite.config.ts |
| validation | .github/workflows/ci.yml |
| deployment | .github/workflows/deploy-pages.yml |
| page metadata | index.html |

---

## 32. Aktuální limity

### Content

Statické metadata a Markdown soubory v repozitáři.

### Detail

Plný obsah je vykreslen klientským Markdown rendererem.

### Search

Klientský substring filter přes title, excerpt, category, date, tagy a celý text článků.

### Newsletter

Lokální success state.

### Language

State + document lang, nikoli plná lokalizace.

### Preferences

Persistentní pouze theme a viewMode.

### Routing

Query-param post detail.

### Styling

Globální CSS.

### Tailwind

Instalovaný, ale aktuálně neaktivní jako styling engine.

---

## 33. Co zachovat

Bez vědomého redesignu zachovej:

- 768px content column,
- monochromatickou paletu,
- Google Sans + Fragment Mono,
- 56px header,
- direct navbar controls,
- malé ikony,
- tenké borders,
- minimum shadows,
- editorial whitespace,
- static-first deployment.

---

## 34. Growth path

Při růstu lze přidat:

### Content layer

Markdown je aktuální formát. Další možností je build-time MDX nebo externí Git-backed zdroj.

### Rich Post

Možná další metadata:

- author,
- updatedAt,
- canonical URL,
- cover image.

### Search

Build-time nebo indexed client search.

### Localization

Centrální translation source.

### Routing

Explicitní routing layer.

Důležité: tyto věci nejsou součástí současné implementace.

---

## 35. Change checklist

    [ ] install
    [ ] build
    [ ] desktop
    [ ] mobile
    [ ] light
    [ ] dark
    [ ] List
    [ ] Grid
    [ ] Magazine
    [ ] Compact
    [ ] search
    [ ] ?post=N
    [ ] Back to posts
    [ ] Layout
    [ ] Theme
    [ ] Search
    [ ] Escape
    [ ] keyboard focus
    [ ] 90%
    [ ] 100%
    [ ] 110%
    [ ] GitHub Pages path

---

## 36. Dokumentační sada

- README.md = co projekt je a jak funguje
- designRules.md = jak má projekt vypadat
- structureMap.md = kde co žije a jak data tečou

Tyto tři soubory tvoří dokumentační source of truth projektu.

---

## 37. Repository

https://github.com/akcizur/dimple-blog_alfa

---

## Motion framework

The dependency-free runtime lives in src/motion/index.ts. It exports shared MOTION presets, a motionDirector singleton, MotionHandle and MotionChannel.

Motion is split into two managed channels:
- route: exclusive serial page navigation. It cancels control motion and locks descendant CSS effects until the transition is cleaned up.
- control: single-flight icon motion. A new icon state cancels the previous animation instead of stacking another.

CSS owns hover and surface feedback. Web Animations API owns route movement and icon glyph transforms. One element/property must never have two animation owners.

Layout switches use shared-element View Transitions: each article keeps a stable identity while moving between List, Grid, Magazine and Compact without a page reload. Older browsers use a measured FLIP fallback for visible cards. The first visible article remains pinned to its viewport position, and reduced-motion preferences keep layout changes immediate.

Article navigation uses a cinematic, direction-aware depth move. The current page exits first, then the destination enters from the opposite side with a restrained Y rotation and focus blur; Back and Forward reverse the travel direction. The two pages never overlap. The layout control is intentionally hidden while an article detail is open.

Use MOTION and the matching CSS variables before introducing new timing values.

## 40. Spatial motion and dynamic lighting

The existing Dimple visual system remains the default. The spatial layer is an
extension of its current monochrome surfaces, typography, compact navigation,
glass treatment, and article transitions. It does not introduce a second UI
theme or a new content layout.

### Smooth scrolling

- `locomotive-scroll@^5.1.2` is initialized by `src/hooks/useSmoothScroll.ts`.
- Wheel input uses Locomotive Scroll v5 / Lenis smoothing (`lerp: 0.085`).
- Touch scrolling remains native (`syncTouch: false`).
- `prefers-reduced-motion` is respected by the library.
- Route navigation and FLIP scroll-anchor correction use the same instance's
  `scrollTo(..., { immediate: true, force: true })`; this keeps app-owned
  history restoration deterministic.
- The root window remains the scroll container. No transformed full-page
  wrapper or custom scrollbar is introduced.

### Spatial surfaces

Existing pointer reflections and neumorphic tokens remain the foundation.
Existing content cards gain only a restrained 3D lift on hover, focus, and press.
No permanent tilt, decorative loop, or new accent color is added. Touch devices
do not receive hover depth.

### Local-time light profiles

`src/hooks/usePreferences.ts` derives a non-persistent `data-light-phase`
attribute from the browser's local clock:

| Phase | Local time |
|---|---|
| Morning | 05:00–08:59 |
| Day | 09:00–16:59 |
| Evening | 17:00–20:59 |
| Night | 21:00–04:59 |

The phase changes only shadow direction and softness. It never switches the
user's Light / Dark theme. The existing manual theme preference continues to
persist in localStorage and takes precedence over system theme detection.

### Files

- `src/hooks/useSmoothScroll.ts` — Locomotive Scroll lifecycle and scroll API
- `src/hooks/usePreferences.ts` — theme, layout preference, and local light phase
- `src/App.tsx` — route and layout scroll restoration
- `public/styles.css` — shadow profiles and restrained 3D surface response
- `designRules.md` — visual rules and reduced-motion requirements
- `structureMap.md` — implementation ownership and data flow
- `docs/spatial-3.0.md` — opt-in Spatial 3.0 behavior and validation
- `docs/navbar-one-row.md` — one-row adaptive controls and Search pill behavior


## 41. Spatial 3.0 — Adaptive Atmosphere / Optical Depth / Glass

Dimple Spatial 3.0 is the single optional spatial preset. The original Dimple
interface remains the default. Spatial is off for a fresh visitor and is enabled
only through the inline navbar control. Its preference remains stored under
`dimple-spatial`, preserving an existing visitor's choice when upgrading.

### Fixed profile

| Dimension | Spatial 3.0 |
|---|---|
| Atmosphere | Two-layer monochrome pointer field: broad 720px / 760px halo and a restrained 300px / 320px core |
| Lighting | Adaptive grayscale light, driven by the existing requestAnimationFrame pointer loop |
| Geometry | Maximum ±0.8° card tilt, 3px Z lift and 1.001 scale |
| Route motion | Serial 260ms exit / 420ms entrance, 64px travel, 48px depth and 0.8° rotation |
| Surface | Existing elevated surfaces only, 18px glass blur and 1.08 saturation |

### Runtime behavior

- A broad monochrome field and a smaller core share the live pointer position.
  Their intensity is deliberately low; there is no colored spotlight or
  permanent background animation.
- Cards acknowledge the cursor with a maximum ±0.8° tilt, 3px lift and 1.001
  scale. The effect stays on the existing card element and never changes layout.
- Route transitions remain serial and directional. The Spatial 3.0 preset is
  separate from the baseline `MOTION` values.
- Glass applies only to existing Grid, featured Magazine, newsletter,
  related-card and navbar surfaces. List mode remains an editorial list.
- The implementation uses CSS, the existing pointer loop and Web Animations
  API. It adds no WebGL, canvas, dependency or second motion runtime.

### Compatibility

The `dimple-spatial` storage key and boolean preference are unchanged, so saved
Spatial choices carry forward without a migration prompt. Theme and layout stay
independent. Touch behavior remains native. `prefers-reduced-motion` disables
the moving light field, pointer shimmer and 3D surface motion; route navigation
uses the existing immediate path. Turning Spatial off restores the original
Dimple presentation without reload.

Implementation details and the manual review matrix are in
[`docs/spatial-3.0.md`](docs/spatial-3.0.md).

## 42. Adaptive one-row navbar

All controls now share one fixed-height navbar row: four direct layout selectors,
Theme, Spatial, and an always-visible Search pill. Search grows on focus and
flexes with available width; it never opens a detached panel or changes the
navbar height. Responsive rules reduce button size, hide helper text, and hide
the brand wordmark only on very narrow screens when needed to preserve the row.

See [`docs/navbar-one-row.md`](docs/navbar-one-row.md) for the interaction and
responsive contract.
