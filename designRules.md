# Design Rules

## 1. Role dokumentu

Toto je vizuální pravidlovník pro Dimple / KAAP.

Designový základ:

**minimal editorial interface + monochrome utility UI + compact navigation + generous whitespace**

Nová UI část nesmí působit jako samostatný dashboard přilepený k existující stránce.

---

## 2. Design DNA

Primární vlastnosti:

1. monochromatický,
2. kompaktní,
3. editorialní,
4. typografický,
5. klidný,
6. funkční,
7. nízký vizuální šum.

Sekundární vlastnosti:

- jemné borders,
- velmi malé ikony,
- omezené radius,
- metadata v Fragment Mono,
- krátké mikroanimace,
- minimum stínů.

---

## 3. Barevná pravidla

Používej existující CSS tokeny.

### Light

- --bg: #fff
- --surface: #fafafa
- --surface-strong: #f5f5f5
- --surface-dark: #fff
- --text: #171717
- --text-muted: #525252
- --text-soft: #737373
- --text-faint: #a3a3a3
- --text-subtle: #d4d4d4
- --border: #ebebeb
- --border-soft: #f5f5f5
- --border-strong: #e5e5e5
- --accent: #000
- --accent-contrast: #fff

### Dark

- --bg: #0a0a0a
- --surface: #0d0d0d
- --surface-strong: #141414
- --surface-dark: #111
- --text: #f5f5f5
- --text-muted: #a3a3a3
- --text-soft: #737373
- --text-faint: #525252
- --text-subtle: #404040
- --border: #1f1f1f
- --border-soft: #1a1a1a
- --border-strong: #262626
- --accent: #fff
- --accent-contrast: #000

### Rule

Nepřidávej novou brand barvu bez vědomého redesignu.

Komunikační hierarchie se řeší:

- kontrastem,
- background shift,
- border,
- opacity,
- typography,
- icon.

---

## 4. Monochrome first

Dimple nemá běžný barevný accent systém.

Preferuj:

transparent → surface-strong → border-strong

Ne:

blue → purple → gradient → glow.

Barva je výjimka. Černá, bílá a neutrální šedé jsou normální stav.

---

## 5. Typografie

### Google Sans

Použití:

- body,
- headings,
- brand,
- nav,
- forms,
- buttons.

### Fragment Mono

Použití:

- date,
- category,
- kicker,
- read time,
- metadata,
- jemná editorial označení.

Fragment Mono nesmí nahradit běžný body text.

---

## 6. Typografická hierarchie

### Hero

Aktuální reference:

- 26–40px clamp,
- weight 800,
- tracking přibližně -0.03em,
- line-height 1.1.

### List title

- 18px,
- weight 700,
- line-height 1.3.

### Grid title

- 15px,
- weight 700,
- line-height 1.35.

### Magazine featured

- 20px,
- weight 700.

### Detail title

- 32–54px clamp,
- weight 700,
- tracking přibližně -0.045em,
- line-height 1.03.

### Standard excerpt

14px / 1.7.

### Hero copy

15px / 1.7.

### Detail excerpt

18px / 1.7.

---

## 7. Metadata

Metadata mají být vizuálně sekundární.

Typický pattern:

11px + Fragment Mono + weight 400.

Datum používá extra-small treatment kolem 9px.

Datum nemá konkurovat title.

---

## 8. Layout width

Hlavní content width = 768px.

To je významný identity anchor.

Nová hlavní sekce nemá svévolně používat:

- 1200px,
- 1440px,
- full dashboard canvas.

Široká plocha je výjimka.

---

## 9. Spacing

Desktop reference:

- header 56px,
- horizontal padding 24px,
- main vertical padding 48px,
- hero bottom 40px,
- list gap 36px,
- newsletter top 64px.

Mobile:

- horizontal 16px,
- main top 36px,
- main bottom 44px.

Whitespace je součást designu.

Nezahušťuj layout pouze kvůli využití prostoru.

---

## 10. Radius and control geometry

There are only two allowed shapes for interactive controls:

- **Circle** for icon-only actions.
- **Pill** for text actions, links, search, and form controls.

A button must never use a rounded-rectangle or squircle radius.

Rounded-rectangle corners are reserved for **content cards and editorial surfaces**. Their radius may express hierarchy:

- standard post cards = 15–17px,
- featured/grid cards = 18–21px,
- newsletter and detail surfaces = 19–22px.

Other geometry:

- icon controls = 50% / true circle,
- pill controls and fields = 999px,
- small chips = pill.

Do not let a card radius leak into a button, navigation control, or form action.

---

## 11. Header

Header je:

- sticky,
- 56px,
- blur,
- translucent,
- thin border.

Není to hero panel.

Má poskytovat navigaci, ne soupeřit s obsahem.

---

## 12. Navigation controls

Desktop:

36 × 36px.

Mobile:

32 × 32px.

Icon:

15px, stroke 2.

Default:

- transparent,
- soft text.

Hover/focus/active:

- surface-strong,
- border-strong,
- text.

Aktivace nemá způsobit velký layout shift.

---

## 13. One-row adaptive navbar

The navbar is the single control surface. There is no detached Settings menu,
no search overlay, and no second row.

One 56px row contains:

- Dimple identity and contextual Back link,
- four direct layout icons (List, Grid, Magazine, Compact),
- Light / Dark toggle,
- Spatial 3.0 toggle,
- always-visible Search pill input.

### Layout controls

Each layout is selected directly by its own circular icon. The selected state
uses a restrained surface and remains exposed through aria-pressed, title, and
an accessible label. The layout selector is hidden on article detail because
the listing layout has no effect there.

### Search pill

Search lives inside the same flex row as every other control. It has a true
pill frame, a flexible basis, and a minimum width. Focus increases its flex
share without changing navbar height, opening another panel, or moving page
content. Ctrl/Cmd+K focuses and selects its value. Escape clears and blurs it.

### Responsive behavior

- Desktop: Search uses the remaining row width, capped at its comfortable
  maximum.
- Tablet: the Search pill and gaps contract before controls are removed.
- Mobile: layout icons and action targets shrink; the Spatial word label hides,
  but its icon and toggle stay available.
- Very narrow screens: the Dimple wordmark can hide to preserve one-row fit.
- Article detail: Back, Theme, Spatial, and Search remain in the row.

### Removed patterns

- detached Settings panel,
- detached Search panel,
- second navbar row,
- Language button,
- Scale button.

Hover is feedback only. Click or keyboard activation changes state.

## 14. Hover

Hover je mikrointerakce.

Preferuj:

- opacity,
- background,
- border,
- color,
- malý translate.

Post hover aktuálně používá opacity.

Nepřidávej:

- glow,
- heavy shadow,
- scale 1.05,
- permanent motion,
- hover jako mechanismus pro přepínání navigačního obsahu.

---

## 15. Focus

Focus musí být viditelný.

Standard:

outline 2px currentColor + offset.

Focus nesmí být odstraněn jen proto, že „kazí čistý design“.

---

## 16. Shadows

Shadow je řízená výjimka.

Používá se primárně pro modal elevation.

Běžný post card shadow nemá být standard.

---

## 17. Borders

Borders jsou primární separator.

Používej:

- --border,
- --border-soft,
- --border-strong.

Preferuj 1px.

Nepoužívej border na každém řádku, pokud již existuje jiný jasný separator.

---

## 18. Surface hierarchy

Používej:

bg
  ↓
surface
  ↓
surface-strong
  ↓
accent active

To vytváří hloubku bez barev a heavy shadow.

---

## 19. List mode

Základní editorialní forma:

TITLE
EXCERPT
----------------
CATEGORY       DATE · READ TIME

Nemá být card.

Nemá mít thumbnail.

Nemá mít CTA button.

---

## 20. Grid mode

Grid card může mít:

- 1px border,
- 16px radius,
- 20px padding,
- subtle surface.

Nemá se měnit na dashboard widget.

---

## 21. Magazine mode

The first post is featured; following posts use compact editorial rows.

Featured:
- 26px vertical / 28px horizontal padding on desktop,
- 20px padding on mobile,
- border and subtle glass surface,
- larger title and excerpt,
- 12px separation before the following rows.

Other posts:
- 15px vertical / 4px horizontal padding on desktop,
- 13px vertical / 2px horizontal padding on mobile,
- no individual glass card, border, or shadow,
- one quiet bottom separator,
- compact kicker/title spacing.

Magazine must read as one featured story followed by an editorial sequence, not a stack of equally weighted cards.

---

## 22. Compact mode

Model:

CATEGORY   TITLE....................... DATE

Vlastnosti:

- nowrap title,
- ellipsis,
- malé řádkové padding,
- bottom border.

Compact musí být skutečně compact.

---

## 23. Newsletter

Newsletter je jeden z největších surface blocks.

Desktop reference:

- margin-top 64px,
- padding 40px,
- radius 20px,
- border.

Mobile:

- smaller padding.

Input:

- 10px radius,
- border,
- surface-dark.

Submit:

- 36px circle,
- accent background.

Newsletter nemá převzít vizuální prvenství nad hero a posty.

---

## 24. Footer links

Web, Mail a GitHub nejsou součástí hlavního navbaru.

Ve footeru používají:

- 32 × 32px icon control,
- kruhový hit area,
- 15px icon,
- transparent default,
- surface-strong + border-strong on hover/focus.

Footer links jsou čistě navigační. Nemají vlastní contextual panel.

---

## 25. Iconography

Primární sada:

Lucide React.

Standard:

15px, stroke 2.

Ikony mají být malé a opticky konzistentní.

Nepřidávej náhodné ikonové styly z jiných sad bez důvodu.

---

## 26. Brand

Dimple header brand:

- 16px,
- weight 800,
- uppercase,
- tracking přibližně .08em.

Bez gradientu.

Bez velké logomark ilustrace.

---

## 27. Animace

Timing a easing se řídí společným frameworkem v src/motion/index.ts a CSS tokeny v public/styles.css.

- press: 120ms,
- hover: 180ms,
- icon: 240ms,
- panel: 300ms,
- theme: 420ms,
- route exit: 250ms,
- route enter: 380ms.

Používej opacity, color, background-color, border-color a malé transformace. Layout změna používá shared-element View Transitions; starší prohlížeče mají měřený FLIP fallback. Zachovej scroll anchor a zabraň překryvu interakcí během přesunu. Trvalé dekorativní smyčky nejsou povolené.

## 28. Responsive rules

Breakpoint 980px:

Navbar controls remain in one line and Search flexes into the available width.

Breakpoint 640px:

- horizontal padding contracts,
- layout and action buttons shrink,
- Spatial helper label hides before its icon,
- Search keeps a readable minimum width,
- below 380px the brand wordmark may hide,
- smaller newsletter and responsive title.

Mobile nesmí získat horizontální overflow kvůli desktop spacing.

---

## 29. UI scale

Aplikace musí fungovat při:

- 90%,
- 100%,
- 110%.

Nový komponent nesmí při scale:

- překrývat obsah,
- vyčnívat,
- rozbíjet focus ring,
- vytvářet nechtěný horizontal overflow.

---

## 30. Copy

UI text má být:

- krátký,
- přímý,
- klidný,
- utilitární.

Preferuj jasné labels.

Vyhýbej se marketingovým claimům a dekorativnímu textu bez funkce.

---

## 31. Density

Stránka má být vzdušná.

Základní pořadí:

hero
→ posts header
→ posts
→ newsletter
→ footer

Nepřidávej panely jen proto, že je volné místo.

---

## 32. Anti-patterns

Bez vědomého redesignu nepřidávat:

- gradient backgrounds,
- neon accent,
- glassmorphism,
- heavy shadows,
- giant icon cards,
- dashboard sidebar,
- excessive pills,
- badge soup,
- card-on-card nesting,
- floating CTA clusters,
- permanent decorative animations.

---

## 33. Design tokens rule

Rozhodovací pořadí:

1. existující token,
2. existující spacing,
3. existující component pattern,
4. malá lokální odchylka,
5. nový token až při opakovaném použití.

Nevytvářej druhý paralelní design systém uvnitř projektu.

---

## 34. Component review

Každá nová komponenta musí mít jasnou odpověď na:

- jakou barvu/token používá,
- jakou typografii používá,
- jaký spacing pattern používá,
- proč má daný radius,
- zda skutečně potřebuje shadow,
- jak reaguje na hover/focus,
- co se stane na mobile,
- co se stane v dark theme,
- co se stane při 90/100/110%.

---

## 35. Priority

Při konfliktu:

1. clarity,
2. consistency,
3. accessibility,
4. density,
5. decoration.

---

## 36. Final visual test

    [ ] monochrome
    [ ] 768px discipline
    [ ] Google Sans role
    [ ] Fragment Mono metadata
    [ ] 1px borders
    [ ] small icons
    [ ] visible focus
    [ ] no unnecessary shadow
    [ ] no unnecessary color
    [ ] dark works
    [ ] mobile works
    [ ] 90/100/110 works


## 37. Motion framework

Runtime je v src/motion/index.ts. Exportuje MOTION presety, motionDirector, MotionHandle a MotionChannel.

### Kanály a výhradní vlastnictví
- route je exkluzivní transakce stránky. beginRoute() zruší aktivní efekty a zablokuje control motion do endRoute().
- control je single-flight. Nová změna ikony zruší předchozí motion místo vrstvení.
- Jedinou pohybující se stránkovou vrstvou je .page-transition. Během route přechodu jsou CSS animace a přechody potomků i hlavičky vypnuté.
- CSS vlastní hover a surface feedback; WAAPI vlastní pohyb ikony a celé stránky. Jedna vlastnost jednoho elementu nesmí mít dva vlastníky.

### Časování
- press 120ms, hover 180ms, icon 240ms, panel 300ms, theme 420ms, route exit 250ms, route enter 380ms.

### Navigace
Otevření článku posílá seznam doleva a detail vstupuje zprava. Zpět a Forward používají opačný směr. Odchozí animace se dokončí a připne před výměnou obsahu; vstupní začne až po commitu nové stránky. Žádný crossfade ani překryv dvou stránek.

### Layout a scroll
Přepnutí List, Grid, Magazine a Compact používá native shared-element View Transitions bez reloadu. Každý článek má stabilní view-transition-name podle ID, takže se jeho vizuální plocha přesune do nové pozice. V prohlížečích bez API se používá měřený FLIP fallback viditelných karet. První viditelný článek zůstává scroll anchorem a interakce karet je během přesunu dočasně pozastavena.

### Přerušení a přístupnost
Každá WAAPI animace má cancel handle. Route cleanup uklidí aktivní efekty a uvolní zámek. Runtime kontroluje prefers-reduced-motion při každém spuštění a v tomto režimu používá okamžitou variantu. Všechny ovládací prvky zůstávají ovladatelné klávesnicí.

## 38. Search pill in the navbar row

Search is always rendered as a pill input inside the 56px navbar row. The
container uses flex sizing, a minimum width, and a capped comfortable width.
Focus increases its flex share; available space determines its final width.
It never expands the navbar vertically and never pushes the page content.

The input has a leading search icon and an inline clear action. Ctrl/Cmd+K
focuses and selects the query. Escape clears and blurs the field. Focus is
communicated by the pill frame, not by an extra rectangular input outline.


## 39. Refined Editorial UX

- Light theme uses a neutral white canvas; dark theme remains near-black.
- Text is solid and readable: no emboss, text-fill tricks, or decorative gradients.
- Search uses a pill field, accent-insensitive matching, keyboard selection, and restrained match highlighting.
- Interactive icon controls remain true circles; text actions and search use pill geometry.
- Article detail includes archive position, related posts, and previous/next navigation.
- Grid and featured surfaces are the only places where rounded content-card geometry is introduced.
- Hover never changes application state. It gives a small visual response and has an equivalent focus-visible state.
- Route motion: 250ms exit and 380ms enter; route transitions remain serial and direction-aware.
- The six current demo posts contain excerpts only. Do not display a reading progress indicator until full article bodies exist.

## 40. Spatial Foundations: Soft Depth + Light Clock

### Default identity

The existing Dimple design remains the default and visual source of truth.
Preserve the current monochrome palette, typography, content width, navbar,
spacing, card geometry, existing pointer reflections, and serial article
transitions. Spatial effects extend the current interface; they do not replace
it or create a separate theme.

### Neumorphic surfaces

- Continue using the existing `--dimple-neu-*` and `--glass-shadow*` tokens.
- Keep shadows restrained and tied to the existing surface hierarchy.
- Use the raised / pressed distinction for existing interactive surfaces only.
- Do not add a shadow to every row or introduce a new accent color.

### 3D dilatation

- Existing content surfaces may rise by a few CSS pixels in Z on fine-pointer
  hover or focus.
- Press state compresses toward the base plane.
- No permanent card tilt, large scale, or continuous animation.
- Touch devices keep native interaction without hover depth.
- `prefers-reduced-motion: reduce` disables the 3D transform response.

### Smooth scrolling

- The application uses Locomotive Scroll v5.1.2, built on Lenis.
- The root window remains the scroll container; do not transform the full page
  or replace the browser scrollbar.
- Mouse-wheel smoothing is enabled with a restrained interpolation value.
- Touch scrolling stays native.
- Reduced-motion preferences turn smoothing off.
- App-owned history restoration and layout-anchor correction must use the
  shared `useSmoothScroll()` adapter, not direct `window.scrollTo()`.

### Dynamic day / night shadow profiles

The `data-light-phase` attribute is derived from the visitor's local clock.
The phase does not change the Light / Dark theme or persist to localStorage.

| Phase | Local time | Shadow direction |
|---|---|---|
| Morning | 05:00–08:59 | Upper-left light, lower-right cast |
| Day | 09:00–16:59 | Short, mostly vertical shadow |
| Evening | 17:00–20:59 | Upper-right light, lower-left cast |
| Night | 21:00–04:59 | Short, soft ambient depth |

Only shadow vectors and blur are adjusted. Surface colors, contrast, text,
borders, and theme selection remain stable. Phase changes are checked every
five minutes and when the page becomes visible again.

### Implementation

- `src/hooks/useSmoothScroll.ts` owns the Locomotive Scroll instance and cleanup.
- `src/hooks/usePreferences.ts` sets the local light phase.
- `src/App.tsx` routes programmatic history restoration through the scroll hook.
- `public/styles.css` owns directional shadow tokens and 3D surface transforms.

Before extending this layer, test desktop wheel, touch, browser Back / Forward,
layout changes at a non-zero scroll position, Light / Dark, all four local-time
phases, keyboard focus, and reduced motion.


## 41. Spatial 3.0 — Adaptive Atmosphere / Optical Depth / Glass

### Default contract

The original Dimple experience remains the default. `dimple-spatial` is an
opt-in boolean and resolves to `false` when no saved value exists. Keep the
existing key so current visitors retain their selection. Spatial 3.0 is one
fixed preset, not a settings matrix or a second theme.

### Fixed visual profile

- **Atmosphere: Adaptive monochrome.** One broad pointer field (720px light /
  760px dark) and one quiet core (300px / 320px) share the same pointer
  coordinates. The field stays inside the app and never changes the palette.
- **Geometry: Optical depth.** Card tilt is capped at ±0.8°, Z lift at 3px,
  and scale at 1.001. The response is local to the pointer and never distorts
  text or changes layout.
- **Lighting: Cursor.** The pointer field and card reflection are grayscale,
  low intensity and requestAnimationFrame-throttled. No colored spotlight,
  cursor halo outside the app or continuous idle animation.
- **Motion: Serial.** Route exit and entrance use `SPATIAL_MOTION`: 260ms
  exit, 420ms entrance, 64px travel, 48px depth, 0.8° rotation and 3px lift.
  The two pages must never overlap.
- **Surface: Restrained glass.** Existing elevated surfaces use 18px blur and
  1.08 saturation. List mode remains an editorial list; do not add containers
  or glass styling to every row.

### Ownership and boundaries

- `usePreferences.ts` owns the persisted boolean and root
  `data-spatial="true|false"` attribute.
- `App.tsx` owns the one navbar switch, pointer coordinates, ambient light
  variables and per-card tilt variables.
- `src/motion/index.ts` owns `SPATIAL_MOTION`. Baseline `MOTION` remains
  unchanged.
- `public/styles.css` owns the monochrome light field, glass materials,
  reflections, depth transforms and device/reduced-motion media queries.
- `docs/spatial-3.0.md` is the current implementation and validation guide.
  Only the current Spatial 3.0 preset is exposed; there is no version selector.

### Accessibility and device behavior

- Keyboard focus keeps a stable 2px depth response and a visible focus ring.
- Touch devices keep native scrolling and do not receive pointer tilt.
- `prefers-reduced-motion: reduce` disables the ambient pointer field, cursor
  shimmer, tilt and surface movement. Route transitions use the immediate path.
- Light / Dark, local-time shadow phase, layout selection and Spatial remain
  independent preferences.
- With Spatial off, the existing Dimple visual system remains unchanged.

### Review criteria

Verify mode persistence, mode-off parity, all four layouts, Light / Dark,
desktop pointer movement, touch, browser Back / Forward, keyboard focus,
reduced motion and the 90/100/110% zoom range. A successful TypeScript/build
workflow is not a substitute for in-browser visual validation.

## 42. Navbar responsive behavior

All interactive display settings and Search must stay in the same 56px navbar
row. The row contains the four direct layout controls, Theme, Spatial, and an
always-visible Search pill. Do not reintroduce a detached settings/search
panel or let the row wrap.

Search uses flex sizing with a minimum readable width and a capped desktop
width. Focus increases its flex share. On narrower screens, control targets
shrink, the Spatial text label hides, and the brand wordmark may hide below
380px. Functional icons and accessible labels remain available. On article
detail, only the listing layout group is omitted.

Search keyboard behavior: Ctrl/Cmd+K focuses and selects the query; Escape
clears and blurs the input. The pill container carries the focus treatment.
