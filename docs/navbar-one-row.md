# Dimple — One-row adaptive navbar

## Objective

Every visible control stays inside one 56px sticky navbar row. The row is
intentionally limited to navigation, layout, theme and Search. Spatial 3.0 is
the permanent visual foundation, not a user-facing setting.

## Row anatomy

From left to right:

1. Dimple wordmark; article detail also includes Back to posts.
2. Layout selector capsule with four direct icon buttons: List, Grid,
   Magazine, Compact.
3. Theme toggle: Light / Dark.
4. Search pill input with a leading search icon and inline clear action.

Layout buttons expose their mode with aria-pressed, aria-label and title.
Theme exposes its current state via accessible labels.

On article detail, only the listing layout group is hidden. Back, wordmark,
Theme and Search remain in the row.

## Search pill behavior

Search is always visible as an input, not a collapsed icon button.

- The frame is a pill (border-radius: 999px).
- It is a flex item with a 76px minimum width and a 252px desktop maximum.
- Focus expands its flex share and allows a maximum width of 320px.
- The navbar remains 56px high; the page below never moves.
- The leading search icon and clear action remain inside the pill.
- Results continue to filter the existing content client-side.
- Ctrl/Cmd+K focuses and selects the current query.
- Escape clears the query and blurs the input.
- The clear action keeps focus in the input after clearing.

Removing the Spatial button gives Search more room in the same row. The navbar
does not add a placeholder or empty slot where the old button lived.

## Responsive sizing

| Viewport | Behavior |
|---|---|
| Above 640px | Full four-icon layout capsule, theme and flexible Search |
| 640px and below | Smaller layout and theme targets; Search takes the released width |
| 380px and below | Dimple wordmark hidden if needed; all functional controls remain |
| Article detail | Layout capsule hidden; Theme and Search stay visible |

The minimum document width remains 320px. The row must not create horizontal
overflow at 320px, 360px, 390px, 640px, 768px or desktop widths.

## Spatial 3.0 behavior

Spatial 3.0 is always enabled from the initial HTML document paint. It is not
a navbar control, preference or localStorage value. The runtime keeps the
existing requestAnimationFrame pointer handler, two-layer monochrome light,
±0.8° maximum card tilt and serial Spatial route motion.

The visual response continues to respect touch and
`prefers-reduced-motion`. Native touch scrolling remains unchanged.

## Interaction and performance

- All remaining actions are directly available with a single click or keyboard activation.
- Hover is feedback only and does not change application state.
- Layout switches retain the existing shared-element / FLIP behavior and scroll
  anchor restoration.
- Search focus uses the pill frame as the focus treatment.
- Search resizing uses CSS flex transitions, not JavaScript measurements.
- Spatial pointer movement keeps using the existing requestAnimationFrame
  handler; the navbar does not introduce another event loop.
- Reduced-motion preferences remove non-essential transitions and pointer-driven movement.

## Implementation ownership

| File | Responsibility |
|---|---|
| src/App.tsx | Inline navigation/layout/theme controls, Search state, permanent Spatial pointer response |
| public/styles.css | Single-row flex layout, pill sizing, breakpoints, focus and reduced-motion behavior |
| src/hooks/usePreferences.ts | Persisted theme and layout preferences; local light phase |
| src/motion/index.ts | Serial Spatial 3.0 route preset |
| docs/spatial-3.0.md | Permanent Spatial profile and accessibility behavior |
| designRules.md | Visual and responsive rules |
| structureMap.md | Actual component and state ownership |

## Manual verification

- [ ] 320px width: no horizontal overflow; brand can hide.
- [ ] 360px and 390px: all remaining controls stay in one row.
- [ ] 640px and 768px: Search flexes without overlapping controls.
- [ ] Desktop: Search expands on focus and contracts on blur.
- [ ] Ctrl/Cmd+K focuses and selects Search.
- [ ] Escape clears and blurs Search.
- [ ] Clear action empties query and restores input focus.
- [ ] Search filters article body and metadata.
- [ ] All four layout buttons select their modes directly.
- [ ] Light and Dark both keep Spatial 3.0 active.
- [ ] Reduced motion disables non-essential pointer-driven movement.
- [ ] Navbar always stays 56px and never pushes page content.
