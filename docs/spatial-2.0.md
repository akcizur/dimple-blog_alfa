# Dimple Spatial 2.0

## Purpose

Spatial 2.0 is an optional visual mode layered over the existing Dimple
editorial interface. It is not a replacement theme and is not enabled for new
visitors. The original Dimple design remains the default source of truth.

## Locked profile

| Dimension | Selected value | Implemented behavior |
|---|---|---|
| Spatial atmosphere | Ultra Spatial | Global cursor light field, layered ambient gradients and depth separation |
| Geometric depth | Standard | Card tilt capped at ±1.2°, 4px Z lift and 1.001 scale |
| Lighting | Cursor | Broad ambient pointer field plus a local monochrome specular highlight |
| Motion | Cinematic | Serial, directional article exit and entrance at standard route depth |
| Surface | Glass | Layered translucent treatment on existing elevated surfaces |

No alternative Spatial profile selector is needed for this iteration. These
four values form one deliberate preset.

## Enable and disable

Use the inline Spatial control in the navbar row. It remains available on the
listing and article detail.

- Fresh installations default to the original design.
- The preference key is `dimple-spatial`.
- Only the literal value `true` enables Spatial 2.0.
- The selected state survives reloads.
- Switching off restores the original styling and route-motion preset without
  a page reload.
- Theme and post layout remain independent.

## Runtime architecture

### Preference

`src/hooks/usePreferences.ts` adds `spatialMode: boolean` to the existing
preference model. The hook applies
`document.documentElement.dataset.spatial` so CSS can scope every spatial
effect behind `:root[data-spatial='true']`.

### Ultra Spatial atmosphere with standard depth

`src/App.tsx` uses its existing requestAnimationFrame-throttled pointer handler
to update one global light field on `.app` and a local highlight position on
the active surface. The broad atmosphere makes the page feel spatial without
making individual cards geometrically exaggerated.

- The global ambient light has a 560–620px radius and follows the pointer
  across the app.
- The local card reflection uses a 240px highlight.
- X/Y card tilt is clamped to ±1.2°.
- The post surface lifts up to 4px on the Z axis and scales to 1.001.
- The existing anchor translate remains separate, so the 2D magnetic pull
  does not compete with the card transform.
- Pointer leave, target changes, and disabling Spatial clear the inline
  custom properties.
- Keyboard focus uses a stable, non-pointer depth state.

### Cursor lighting

The app-level `--spatial-light-x` / `--spatial-light-y` coordinates drive the
wide ambient field. Existing per-card `--glow-x` / `--glow-y` coordinates drive
the close specular layer. Both are fed by the same pointer handler and RAF
cycle. The palette stays monochrome.

### Cinematic motion

`src/motion/index.ts` exports a separate `SPATIAL_MOTION` route preset:

| Parameter | Value |
|---|---:|
| Travel distance | 72px |
| Depth | 60px |
| Lift | 4px |
| Y rotation | 1.2° |
| Scale | 0.986 |
| Focus blur | 4px |
| Exit | 280ms |
| Entrance | 440ms |

The existing serial route choreography remains unchanged: the outgoing page
finishes before the next page is committed and animated in. Back and Forward
reverse the travel direction. The standard `MOTION` preset remains untouched
and is used whenever Spatial mode is off.

### Glass materials

Glass is applied only to existing elevated surfaces:

- Grid post cards,
- featured Magazine card,
- newsletter surface,
- related-post cards,
- the single-row sticky navbar and its inline Search pill.

List mode stays an editorial list and must not become a stack of cards.
Colors remain monochrome. No WebGL, canvas layer, third-party visual runtime,
or permanent decorative motion is introduced.

## Device and accessibility contract

- Fine-pointer desktop and pen input can use the cursor light and 3D tilt.
- Touch scrolling remains native; touch devices do not receive pointer tilt.
- `prefers-reduced-motion: reduce` disables the moving ambient light field,
  pointer shimmer, and 3D movement.
- Reduced-motion route navigation uses the existing immediate state change.
- Glass may remain as a static material for reduced-motion users.
- Focus indicators remain visible and keyboard operation is unchanged.
- Light/Dark theme and local-time shadow profile remain independent.

## Files

| File | Responsibility |
|---|---|
| `src/hooks/usePreferences.ts` | Opt-in state, localStorage, root data attribute |
| `src/App.tsx` | Settings switch, pointer coordinates, route preset selection |
| `src/motion/index.ts` | Standard and Spatial route motion presets |
| `public/styles.css` | Glass, cursor reflection, tilt, media-query fallbacks |
| `designRules.md` | Visual constraints and accessibility contract |
| `structureMap.md` | State ownership and data flow |
| `README.md` | Project overview and operating behavior |

## Manual validation matrix

| Scenario | Expected result |
|---|---|
| Fresh browser storage | Original Dimple mode |
| Enable Spatial 2.0 | Glass, cursor light, expressive depth, cinematic route |
| Reload after enable | Spatial mode remains enabled |
| Disable Spatial 2.0 | Original Dimple mode restored |
| List layout | Editorial rows, no card-stack conversion |
| Grid / featured Magazine | Existing cards receive glass material |
| Compact layout | Existing row geometry is preserved |
| Light and Dark | Same interaction profile, theme-appropriate reflection |
| Pointer moves across app | Wide ambient field follows the cursor |
| Pointer moves over a post | Smooth card tilt, clamped to ±1.2°, 4px Z lift |
| Pointer leaves a post | Inline tilt variables are cleared |
| Touch device | Native touch behavior, no pointer tilt |
| Keyboard focus | Visible outline and stable depth response |
| Reduced motion | No moving ambient field, cursor shimmer, or 3D transform motion |
| Browser Back / Forward | Directional transitions remain serial |
| 90% / 100% / 110% zoom | No horizontal overflow or clipped controls |

## Verification status

A successful CI type check and production build confirm TypeScript and bundler
compatibility. They do not prove the visual result in a real browser. Desktop,
touch, focus, and reduced-motion behavior must still be checked in-browser
before describing the iteration as visually verified.


## Spatial atmosphere and depth contract

Ultra Spatial is primarily a lighting and material treatment, not a request for
extreme geometry. Keep the environment broad and layered while keeping
individual content surfaces near the standard physical plane.

| Layer | Standard target |
|---|---|
| Ambient pointer field | 560–620px radius, low-contrast, monochrome |
| Local card highlight | 240px radius, stronger specular response |
| Card rotation | Maximum ±1.2° |
| Card Z lift | 4px |
| Card scale | 1.001 |
| Route perspective | 1500px |
| Route depth | 60px |
| Route Y rotation | 1.2° |

Do not increase card tilt or Z lift just to make the ambient scene feel more
spatial. Increase the quality and layering of light, translucency, edge
reflections, and shadow separation instead. The app-wide cursor field is
disabled under reduced motion and fades out when the pointer leaves.


## Navbar contract

The navbar is one 56px row with direct layout controls, Theme, Spatial, and
the Search pill input. There is no detached settings panel and no search
overlay. The input flexes into the remaining width and grows on focus. On
narrow screens, control targets compress and helper labels or the wordmark
can hide, while all functional controls remain accessible.

The complete responsive and keyboard contract is documented in
`docs/navbar-one-row.md`.
