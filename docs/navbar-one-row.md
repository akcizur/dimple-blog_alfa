# Dimple — One-row adaptive navbar

## Objective

Every display setting and Search must stay inside one 56px sticky navbar row.
No detached Settings panel, no Search overlay, no content push-down, and no
wrapping to a second row.

## Row anatomy

From left to right:

1. Dimple wordmark; article detail also includes Back to posts.
2. Layout selector capsule with four direct icon buttons: List, Grid,
   Magazine, Compact.
3. Theme toggle: Light / Dark.
4. Spatial toggle: Ultra Spatial on / off.
5. Search pill input with a leading search icon and inline clear action.

Layout buttons expose their mode with aria-pressed, aria-label, and title.
Theme and Spatial expose their current state via accessible labels and
aria-pressed. The Spatial icon remains present on small screens even when
its visible text label is hidden.

On article detail, only the listing layout group is hidden. Back, wordmark,
Theme, Spatial, and Search remain in the row.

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

## Responsive sizing

| Viewport | Behavior |
|---|---|
| Above 640px | Full four-icon layout capsule, theme, Spatial icon and label, flexible Search |
| 640px and below | Smaller targets; Spatial label hidden, Spatial icon remains |
| 380px and below | Dimple wordmark hidden if needed; all functional controls remain |
| Article detail | Layout capsule hidden; all other controls stay visible |

The minimum document width remains 320px. The row must not create horizontal
overflow at 320px, 360px, 390px, 640px, 768px, or desktop widths.

## Interaction and performance

- All actions are directly available with a single click or keyboard activation.
- Hover is feedback only and does not change application state.
- Layout switches retain the existing shared-element / FLIP behavior and scroll
  anchor restoration.
- Search focus uses the pill frame as the focus treatment.
- Search resizing uses CSS flex transitions, not JavaScript measurements.
- Spatial pointer movement keeps using the existing requestAnimationFrame
  handler; the navbar does not introduce another event loop.
- Reduced-motion preferences remove non-essential transitions.

## Implementation ownership

| File | Responsibility |
|---|---|
| src/App.tsx | Inline control markup, direct layout selection, theme/spatial toggles, search state and keyboard shortcuts |
| public/styles.css | Single-row flex layout, pill sizing, breakpoints, focus and reduced-motion behavior |
| src/hooks/usePreferences.ts | Persisted theme, layout, and Spatial preferences |
| src/config/viewModes.ts | Layout labels and icons |
| designRules.md | Visual and responsive rules |
| structureMap.md | Actual component and state ownership |

## Manual verification

- [ ] 320px width: no horizontal overflow; brand can hide.
- [ ] 360px and 390px: all controls remain in one row.
- [ ] 640px and 768px: Search flexes without overlapping controls.
- [ ] Desktop: Search expands on focus and contracts on blur.
- [ ] Ctrl/Cmd+K focuses and selects Search.
- [ ] Escape clears and blurs Search.
- [ ] Clear action empties query and restores input focus.
- [ ] Search filters article body and metadata.
- [ ] All four layout buttons select their modes directly.
- [ ] Theme and Spatial remain available on article detail.
- [ ] Reduced motion disables non-essential navbar transitions.
- [ ] Navbar always stays 56px and never pushes page content.
