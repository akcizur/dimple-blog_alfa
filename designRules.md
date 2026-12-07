# Dimple · Design Rules

## 1. Product character

Dimple is **The Quiet Journal**: an independent editorial space, not a generic dashboard or a card catalogue.

The interface should feel deliberate, calm, typographic, and human. Its job is to make the writing feel important and the navigation feel almost invisible.

Primary principles:

- Depth over noise.
- Editorial hierarchy over decorative UI.
- Specific language over generic product copy.
- Whitespace as structure, not wasted space.
- Motion as orientation and continuity, never spectacle.

## 2. Visual identity

### Colour

The palette is warm monochrome.

Light theme:
- Paper: #f5f4ef
- Raised paper: #fbfaf6
- Card: #fffefa
- Ink: #1d1e1a
- Muted text: #72746d
- Faint text: #96988f
- Hairline: #deded5

Dark theme:
- Paper: #141512
- Raised paper: #191a16
- Card: #1d1e19
- Ink: #efefe7
- Muted text: #a0a297
- Faint text: #777a70
- Hairline: #30312a

Keep contrast purposeful. Metadata may be quiet, but body copy and interactive controls must remain readable.

### Typography

- **Serif display:** system editorial serif stack, used for large headlines, article titles, and reading copy.
- **Google Sans:** interface, paragraphs in compact contexts, and navigation.
- **Fragment Mono:** issue labels, dates, indexes, category markers, and small metadata.

Display headings use tight tracking and compact line-height. Long-form body text uses a readable measure and generous leading. Do not use the mono face for paragraphs.

### Surfaces

- The page background is the paper surface.
- Archive cards use thin borders and subtle tonal separation.
- Avoid heavy shadows, glossy gradients, large rounded panels, and ornamental badges.
- Buttons are circular or pill-shaped. Cards and editorial surfaces may use restrained rectangular geometry.

## 3. Homepage composition

The masthead contains the DIMPLE. wordmark, a small independent-journal descriptor, and three direct controls: layout, theme, and search.

The journal cover contains:
- publication label and issue marker;
- one strong editorial statement;
- a short explanation of the publication;
- a quiet issue/index detail.

The archive starts below a clear rule. Its heading, count, category filters, and current layout state must read as one navigational unit.

The closing note is a small colophon, not a fake newsletter form.

## 4. Archive modes

The four modes must have distinct information hierarchies.

### List

- Vertical editorial sequence.
- Number, category/date, title, excerpt, and reading time.
- Thin separators.
- Reading flow takes priority over card surfaces.

### Grid

- Two-column discovery layout on desktop, one column on narrow screens.
- Independent card surfaces with category, index, title, excerpt, and metadata.
- Gentle lift on hover, never a large zoom.

### Magazine

- First entry becomes a lead story with a dark, high-contrast feature surface.
- Remaining entries become editorial rows.
- The lead is compositionally different, not merely larger.

### Compact

- Dense index/table-like rows.
- Stable columns for number, category, title, date, and reading time.
- Avoid excerpt blocks and card padding.

## 5. Article reader

The article page is a reading environment, not a detail card.

- Back navigation remains visible and directional.
- Category and publication date precede the title.
- Title and excerpt establish the story before metadata.
- Reading width stays narrow, around 660–700px.
- Headings, paragraphs, blockquotes, and lists have distinct rhythm.
- A subtle progress line reports reading position.
- Copy-link action, related entries, and previous/next navigation sit outside the main prose flow.
- Never invent an author, source, image, comment count, or social metric.

## 6. Interaction

- Search opens from the masthead and supports Ctrl/⌘ + K and Escape.
- Search ignores accents and covers the full article text.
- Arrow Down moves from the search field to the first result; Enter opens it.
- Category filters are real filters and expose their active state with aria-pressed.
- Layout preference and theme persist locally.
- Back/Forward browser navigation must stay in sync with the current article.
- Hover feedback should be visible but restrained.
- Keyboard focus must remain visible.

## 7. Motion

The shared motion director lives in src/motion/index.ts.

- Page navigation is directional and strictly serial.
- The outgoing page completes before the incoming page begins.
- Layout switches use shared identities, with View Transitions where supported and FLIP otherwise.
- Controls use single-flight icon transitions.
- CSS owns hover and surface changes; WAAPI owns route and icon movement.
- Do not animate the same property on the same element from CSS and WAAPI.
- Avoid repeated ambient animation, parallax that distracts from text, or overlapping transitions.
- Honour prefers-reduced-motion.

Default motion should communicate what changed and where the reader went.

## 8. Responsive behaviour

- Desktop uses a wide editorial canvas with clear outer margins.
- Tablet narrows the aside before it removes content.
- Mobile collapses the hero to one column and keeps its issue marker visible.
- Grid becomes one column.
- Magazine lead remains distinct, but its artwork moves below the copy.
- Compact mode removes secondary columns before reducing title readability.
- Article text remains a single readable column.
- Category filters scroll horizontally rather than wrapping into a crowded toolbar.

## 9. Accessibility and performance

- Use semantic header, nav, main, article, section, and footer elements.
- Every icon-only control needs an accessible label.
- Buttons and anchors must be keyboard operable.
- Use aria-live for dynamic result counts.
- Never convey an active state only through colour.
- Keep Markdown rendering in React; raw HTML is not interpreted.
- Keep images and third-party scripts out unless they serve a clear editorial purpose.
- Keep GitHub Pages output static and avoid runtime services.

## 10. Change checklist

- [ ] The writing remains the strongest visual element.
- [ ] All four archive modes have genuinely different composition.
- [ ] Light and dark themes both preserve readable contrast.
- [ ] Search, category filtering, and clear states work together.
- [ ] Article links, Back, Forward, and refresh work.
- [ ] Reading progress and copy-link feedback work.
- [ ] Desktop, tablet, and mobile layouts remain intentional.
- [ ] Reduced motion is respected.
- [ ] Type check and production build pass.
