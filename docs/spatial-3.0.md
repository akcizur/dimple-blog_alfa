# Dimple Spatial 3.0

## Purpose

Spatial 3.0 is the permanent visual foundation of Dimple. It is not an
optional mode, theme switch or settings panel. Every visitor receives the
same spatial design from the first HTML paint. Light/Dark and article layout
remain user preferences, but Spatial itself is not configurable.

The established Dimple identity remains intact: monochrome palette, existing
typography, editorial column, compact navigation and restrained surfaces.
Spatial enriches the presentation without replacing the content design.

## Always-on contract

- The root HTML element declares `data-spatial="true"` before CSS is rendered.
- The mode is not stored in localStorage and has no runtime toggle.
- The former `dimple-spatial` preference is ignored.
- No Spatial button, indicator, empty navbar slot or version selector is shown.
- Light/Dark and the four article layouts remain independent preferences.
- `prefers-reduced-motion` still limits dynamic effects for accessibility.

## Fixed Spatial 3.0 profile

| Dimension | Value | Purpose |
|---|---:|---|
| Atmosphere, light theme | 720px halo + 300px core | Broad, soft pointer field |
| Atmosphere, dark theme | 760px halo + 320px core | Slightly wider field on the dark surface |
| Halo opacity | 0.042 | Low-contrast ambient response |
| Core opacity | 0.018 | Quiet local focus |
| Card tilt | ±0.8° maximum | Optical response without visible wobble |
| Card Z lift | 3px | Small separation from the page plane |
| Card scale | 1.001 | Near-imperceptible focus response |
| Route travel | 64px | Directional movement |
| Route depth | 48px | Shallow depth separation |
| Route rotation | 0.8° | Restrained perspective |
| Route lift | 3px | Consistent route/card depth scale |
| Route blur | 3px | Short focus pull |
| Route exit / entrance | 260ms / 420ms | Serial transition rhythm |
| Glass blur | 18px | Legible translucent surfaces |
| Glass saturation | 1.08 | Subtle material separation |

The light field is monochrome and exists only inside the application. It does
not add an accent color, neon lighting, WebGL, canvas, a shader or an idle
animation. The pointer loop is throttled with the existing
`requestAnimationFrame` handler.

## Runtime architecture

### Activation

`index.html` sets `data-spatial="true"` directly on the root HTML element.
This ensures that Spatial styling is active before React starts. The preference
hook does not manage, read or write a Spatial setting.

### Adaptive light

`src/App.tsx` updates the pointer position once per animation frame and sets
`--spatial-light-x`, `--spatial-light-y`, `--spatial-light-alpha` and
`--spatial-light-core-alpha` on the application surface. The two CSS radial
gradients use the same coordinates but different radii and strengths. Pointer
leave clears the active light state.

### Optical depth

The existing post surface receives a maximum ±0.8° tilt, 3px lift and 1.001
scale on fine-pointer devices. The effect is composed on the card, not the
anchor or page wrapper, so it does not compete with route motion or the
magnetic cursor translation. Focus has a stable, non-pointer depth response.
Press returns the card toward the base plane.

### Route motion

`src/motion/index.ts` exports `SPATIAL_MOTION`. It is the only route preset
used by the application. Spatial navigation remains serial and directional.
The outgoing page completes its exit before the destination is committed and
animated in. Back and Forward reverse the direction. The baseline non-spatial
route preset is not used by the app.

### Glass and reflections

`public/styles.css` applies restrained glass only to existing elevated
surfaces:

- Grid post cards,
- the featured Magazine card,
- newsletter surface,
- related-post cards,
- the one-row navbar and Search pill.

List mode stays an editorial list. The local card reflection follows the same
pointer data as the ambient field. No additional content containers are added.

## Device and accessibility contract

- Fine-pointer desktop and pen input can use the light field and card tilt.
- Touch scrolling remains native; touch devices do not receive pointer tilt.
- `prefers-reduced-motion: reduce` disables the ambient field, pointer
  shimmer, tilt and spatial surface movement.
- Reduced-motion route navigation uses the existing immediate state change.
- Static glass may remain visible for reduced-motion users.
- Keyboard controls and focus indicators remain unchanged.
- Light/Dark theme and the local-time shadow profile remain independent.
- Spatial remains visually active regardless of theme, layout or browser storage.

## Files

| File | Responsibility |
|---|---|
| `index.html` | Always-on root Spatial attribute |
| `src/App.tsx` | Permanent pointer coordinates and card depth |
| `src/hooks/usePreferences.ts` | Theme, layout and local-time preferences only |
| `src/motion/index.ts` | Spatial 3.0 serial route preset |
| `public/styles.css` | Ambient light, materials, reflections, depth and media queries |
| `README.md` | Project behavior and operating contract |
| `designRules.md` | Visual constraints and accessibility contract |
| `structureMap.md` | Runtime ownership and data flow |

## Manual validation matrix

| Scenario | Expected result |
|---|---|
| Fresh browser storage | Spatial 3.0 is active immediately |
| Old `dimple-spatial=false` value | Ignored; Spatial 3.0 remains active |
| Navbar | No Spatial switch, label, badge or empty slot |
| List layout | Editorial rows, no card-stack conversion |
| Grid / featured Magazine | Existing surfaces receive restrained glass |
| Compact layout | Existing row geometry is preserved |
| Light and Dark | Same Spatial response, theme-appropriate monochrome light |
| Pointer across app | Soft two-layer field follows cursor |
| Pointer over a post | Tilt never exceeds ±0.8°, lift stays at 3px |
| Pointer leaves a post | Inline tilt and cursor variables are cleared |
| Touch device | Native touch behavior, no pointer tilt |
| Keyboard focus | Visible outline and stable depth response |
| Reduced motion | No moving light, shimmer or 3D transform motion |
| Browser Back / Forward | Directional transitions remain serial |
| 90% / 100% / 110% zoom | No horizontal overflow or clipped controls |

## Verification status

A successful CI type check and production build confirm TypeScript and bundler
compatibility. They do not prove the visual result in a real browser. Desktop,
touch, focus, reduced-motion and zoom behavior must still be checked in-browser
before describing the iteration as visually verified.
