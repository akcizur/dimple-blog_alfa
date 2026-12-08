# Structure Map

## 1. Účel

Technická mapa aktuální implementace Dimple / KAAP. Popisuje existující soubory a skutečné datové toky; neplánované komponenty se zde neuvádějí jako hotové.

## 2. Root tree

```text
dimple-blog_alfa/
├── .github/workflows/
│   ├── ci.yml
│   └── deploy-pages.yml
├── public/
│   ├── .nojekyll
│   └── styles.css
├── docs/
│   ├── navbar-one-row.md
│   └── spatial-2.0.md
├── src/
│   ├── components/
│   │   ├── PostCard.tsx
│   │   └── PostPage.tsx
│   ├── config/viewModes.ts
│   ├── data/posts.ts
│   ├── hooks/usePreferences.ts
│   ├── hooks/useSmoothScroll.ts
│   ├── motion/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── designRules.md
├── index.html
├── package.json
├── README.md
├── tsconfig.json
└── vite.config.ts
```

## 3. Ownership

| Soubor | Odpovědnost |
|---|---|
| `index.html` | HTML shell, základní metadata a načtení aplikace |
| `src/main.tsx` | fonty a React bootstrap |
| `src/App.tsx` | kompozice stránky, search, výběr článku a navbar controls |
| `src/components/PostCard.tsx` | prezentace položky v jednom ze čtyř layoutů |
| `src/components/PostPage.tsx` | detail a dlouhé čtení článku |
| `src/components/MarkdownContent.tsx` | bezpečné vykreslení Markdown bloku a inline syntaxe |
| `src/content/posts/*.md` | samostatné texty článků |
| `src/config/viewModes.ts` | pořadí, ikony, popisky a CSS třídy layoutů |
| `src/data/posts.ts` | statická data šesti článků a typ Post |
| `src/hooks/usePreferences.ts` | theme, viewMode, spatialMode persistence, and local-clock light phase |
| `src/hooks/useSmoothScroll.ts` | Locomotive Scroll lifecycle and app-owned scroll restoration API |
| `src/motion/index.ts` | sdílené motion presety, exkluzivní kanály, WAAPI a rušení animací |
| `public/styles.css` | globální CSS, tokeny, komponenty a responsive pravidla |
| `vite.config.ts` | React plugin a GitHub Pages base path |
| `.github/workflows/ci.yml` | TypeScript a produkční build na push a pull request |
| `.github/workflows/deploy-pages.yml` | build a deployment na GitHub Pages |

## 4. Dependency flow

```text
index.html
  └── src/main.tsx
       └── src/App.tsx
            ├── src/data/posts.ts
            ├── src/config/viewModes.ts
            ├── src/hooks/usePreferences.ts
            ├── src/hooks/useSmoothScroll.ts
            ├── components/PostCard.tsx
            └── components/PostPage.tsx
```

Globální stylesheet `public/styles.css` se načítá z HTML shellu; není importován jako CSS modul v React stromu.

## 5. App state

`App.tsx` vlastní:
- `searchQuery`
- `selectedPostId`

`usePreferences()` vlastní:
- `theme`
- `viewMode`
- `spatialMode` (opt-in boolean)
- local `lightPhase` document attribute (derived, not persisted)

Odvozené hodnoty:
- `selectedPost` — dohledání postu podle ID
- `filteredPosts` — klientský filtr datasetu

Newsletter nemá stav přihlášení ani submit handler. UI výslovně informuje, že integrace zatím není připojena.

## 6. Preferences a persistence

Storage keys:
- `dimple-theme`
- `dimple-view`
- `dimple-spatial`

Theme se inicializuje z validní hodnoty localStorage, jinak z `prefers-color-scheme`, s fallbackem na light. View mode se načítá pouze tehdy, pokud odpovídá klíči v `VIEW_MODES`; fallback je list.

Zápis do localStorage probíhá v efektu hooku po změně preferences.

## 7. Post data

Aktuální typ:

```ts
type Post = {
  id: number
  title: string
  excerpt: string
  category: string
  date: string
  readTime: string
}
```

Metadata šesti položek jsou v `src/data/posts.ts`. Každý text je v samostatném Markdown souboru pod `src/content/posts/`; importuje se pomocí Vite `?raw`. Model zahrnuje slug, tagy, related IDs, počet slov a vypočtený čas čtení.

## 8. View modes

`src/config/viewModes.ts` definuje pořadí:
1. list
2. grid
3. magazine
4. compact

Konfigurace poskytuje ikonu, label, wrapper class a className karty. `App.tsx` nyní používá `VIEW_MODES[viewMode].containerClass` přímo na wrapperu seznamu; wrapper a prezentační režim karty tak sdílejí stejný zdroj konfigurace.

## 9. Search

Search je synchronní klientský filtr nad title, excerpt, category, date, tagy a celým Markdown tělem. Query se trimuje, převádí na lowercase a normalizuje diakritiku.

## 10. Routing

Detail používá query parametr:

```text
/kaap/?post=1
```

Při inicializaci aplikace se ID načte z `window.location.search`. Karty jsou běžné anchor odkazy a back link vede na listing. `App.tsx` poslouchá `popstate` a při browser history změně synchronizuje vybrané ID.

Nejde o clean-slug routing ani o staticky generované HTML jednotlivých článků.

## 11. Newsletter

Newsletter provider ani backend nejsou nakonfigurovány. Formulář a simulovaný success stav byly odstraněny. Aktuální sekce pouze transparentně oznamuje, že email subscription není připojeno.

## 12. CSS

Jediný globální stylesheet je `public/styles.css`. Obsahuje:
- light/dark CSS variables,
- base styles,
- single-row header, direct layout/theme/spatial controls, inline adaptive search pill,
- hero a post listing,
- čtyři layouty,
- newsletter a footer,
- detail článku,
- responsive pravidla.

## 13. Build a deployment

`vite.config.ts` vybírá base path v pořadí:
1. `VITE_BASE_PATH`
2. `GITHUB_ACTIONS` + název repozitáře
3. lokální `/`

GitHub Actions workflow reaguje na push do `main` a ruční spuštění. Používá Node 22, `npm install`, `npm run build`, upload `dist` a deploy GitHub Pages.

## 14. Aktuální limity

- Obsah je statický TypeScript dataset.
- Texty článků jsou v Markdownu a renderer podporuje nadpisy, odstavce, zvýraznění, odkazy, citace, seznamy a code bloky.
- Routing používá `?post=id`.
- Newsletter není připojen ke službě.
- CSS zůstává globální.
- Tailwind balíčky jsou v dependencies, ale nejsou aktivovány ve Vite konfiguraci.
- Automatické testy a samostatný typecheck script zatím nejsou součástí package scripts.

## 15. Bezpečná místa pro změny

| Potřeba | Místo |
|---|---|
| přidání článku | `src/data/posts.ts` |
| změna datového modelu | `src/data/posts.ts` + consumers |
| nový layout | `src/config/viewModes.ts`, `PostCard.tsx`, CSS |
| theme token | `public/styles.css` |
| navbar/search | `src/App.tsx` |
| persistent preference | `src/hooks/usePreferences.ts` |
| detail článku | `src/components/PostPage.tsx` |
| base path | `vite.config.ts` |
| deployment | `.github/workflows/deploy-pages.yml` |

## 16. Dokumentační source of truth

- `README.md` — účel, stack a provoz projektu
- `designRules.md` — vizuální pravidla
- `structureMap.md` — skutečná technická struktura a datové toky

## 17. Motion framework

src/motion/index.ts je jediným runtime vlastníkem WAAPI animací.

- MOTION obsahuje route exit/enter a control icon timing.
- motionDirector spravuje exkluzivní route a single-flight control kanál.
- beginRoute() ruší aktivní motion a blokuje další control animace.
- endRoute() uklidí zbylé efekty a uvolní zámek.
- play() vrací cancellable MotionHandle.
- prefersReducedMotion() poskytuje společné rozhodnutí pro okamžitou variantu.

CSS tokeny v public/styles.css odpovídají stejné timing stupnici. Layout switch používá shared-element View Transitions a měřený FLIP fallback; zachovává scroll anchor bez reloadu.

## 18. Smooth scrolling

`src/hooks/useSmoothScroll.ts` initializes Locomotive Scroll 5.1.2 on the
root window. Wheel smoothing is enabled with a restrained Lenis interpolation
value; touch input remains native and reduced-motion preferences disable
smoothing. The hook destroys the instance on unmount.

`App.tsx` uses the hook for article-route scroll restoration and layout-anchor
correction. Do not add direct app-owned `window.scrollTo()` calls alongside
this adapter: two independent scroll owners can drift during browser history
navigation.

## 19. Local-time shadow profile

`usePreferences.ts` derives `document.documentElement.dataset.lightPhase`
from the browser's local clock and refreshes it periodically and when the page
becomes visible. The attribute selects CSS shadow-vector tokens in
`public/styles.css`; it does not change or persist the Light / Dark preference.

The four profiles are morning (05:00–08:59), day (09:00–16:59), evening
(17:00–20:59), and night (21:00–04:59). Theme-specific shadow colors remain
independent from the time-based direction and blur.

## 20. Spatial surfaces

The existing pointer reflection and neumorphic token system remains in place.
A fine-pointer CSS layer adds the restrained default Z-axis lift and press
response to existing post surfaces. It is disabled for touch-only and
reduced-motion contexts. No extra card markup or second animation runtime is
introduced. Spatial 2.0 is a separate opt-in mode documented below.


## 21. Spatial 3.0 opt-in mode

The original interface remains the default. `usePreferences.ts` persists the
`spatialMode` boolean under the compatible `dimple-spatial` localStorage key.
Missing or invalid values resolve to `false`. The hook sets
`document.documentElement.dataset.spatial`; only
`data-spatial="true"` enables Spatial 3.0 styles.

`App.tsx` exposes one Spatial 3 control in the existing navbar row. The same
preference selects the optional route motion preset and enables cursor-derived
card tilt variables. The requestAnimationFrame pointer loop updates a broad
ambient field and a smaller core. Card tilt is capped at ±0.8° and all inline
properties are cleared when the pointer leaves or Spatial is disabled.

`src/motion/index.ts` exports `SPATIAL_MOTION` separately from baseline
`MOTION`. Spatial 3.0 uses 260ms / 420ms serial route timing, 64px travel,
48px depth and 0.8° rotation. Baseline route timings remain unchanged.

`public/styles.css` scopes the two-layer pointer field, restrained glass,
monochrome card reflections and optical-depth transforms beneath
`:root[data-spatial='true']`. The List layout remains editorial. Touch devices
do not receive pointer tilt, and reduced-motion rules remove all animated
spatial response. The implementation and QA matrix live in
`docs/spatial-3.0.md`.

## 22. Single-row navbar and Search

The 56px sticky navbar is one adaptive flex row. `App.tsx` renders four
direct layout selectors, a theme button, a Spatial toggle, and a permanent
Search pill. No detached Settings or Search panel is rendered.

The Search input state remains `searchQuery`; `filteredPosts` continues to
derive results from metadata, tags, and Markdown content. The inline clear
button clears the query. Ctrl/Cmd+K focuses and selects the input; Escape
clears and blurs it.

`public/styles.css` owns the responsive row:
- the identity stays at intrinsic width except at very narrow mobile widths,
- layout icons remain grouped in a compact capsule,
- theme and Spatial actions use fixed circular/pill targets,
- Search uses `flex: 1 1 176px`, a 76px minimum width, and a 252px desktop cap,
- focus expands its flex share up to 320px,
- mobile breakpoints shrink controls, hide only the Spatial label, and hide
  the brand wordmark below 380px when required to preserve one row.

Article detail hides only the four layout selectors; Back, Theme, Spatial, and
Search remain in the row.
