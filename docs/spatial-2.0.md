# Dimple Spatial 2.0

## Purpose

Spatial 2.0 is an optional visual mode layered over the existing Dimple
editorial interface. It is not a replacement theme and is not enabled for new
visitors. The original Dimple design remains the default source of truth.

## Locked profile

| Dimension | Selected value | Implemented behavior |
|---|---|---|
| 3D intensity | Expressive | Pointer-driven tilt up to ±4.5°, plus shallow Z lift |
| Lighting | Cursor | Monochrome specular reflection tracks the pointer |
| Motion | Cinematic | Serial, directional article exit and entrance |
| Surface | Glass | Translucent treatment on existing elevated surfaces |

No alternative Spatial profile selector is needed for this iteration. These
four values form one deliberate preset.

## Enable and disable

Open the leading Settings control in the navbar. The Spatial 2.0 row contains
the opt-in switch.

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

### Expressive 3D

`src/App.tsx` already receives pointer movement through one
requestAnimationFrame-throttled handler. Spatial mode extends that handler to
calculate local normalized pointer coordinates for the active post link.

- X/Y tilt is clamped to ±4.5°.
- The post surface lifts up to 18px on the Z axis.
- The existing anchor translate remains separate, so the 2D magnetic pull
  does not compete with the card transform.
- Pointer leave, target changes, and disabling Spatial clear the inline
  custom properties.
- Keyboard focus uses a stable, non-pointer depth state.

### Cursor lighting

Existing per-card `--glow-x` and `--glow-y` coordinates remain the only
light-position source. Spatial mode increases the luminance and definition of
the existing monochrome reflection. It does not add a second pointer tracker
or change the brand palette.

### Cinematic motion

`src/motion/index.ts` exports a separate `SPATIAL_MOTION` route preset:

| Parameter | Value |
|---|---:|
| Travel distance | 112px |
| Depth | 148px |
| Lift | 12px |
| Y rotation | 3.1° |
| Scale | 0.946 |
| Focus blur | 10px |
| Exit | 360ms |
| Entrance | 620ms |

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
- existing sticky header and navigation panels.

List mode stays an editorial list and must not become a stack of cards.
Colors remain monochrome. No WebGL, canvas layer, third-party visual runtime,
or permanent decorative motion is introduced.

## Device and accessibility contract

- Fine-pointer desktop and pen input can use the cursor light and 3D tilt.
- Touch scrolling remains native; touch devices do not receive pointer tilt.
- `prefers-reduced-motion: reduce` disables pointer shimmer and 3D movement.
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
| Pointer moves over a post | Smooth tilt, clamped to ±4.5° |
| Pointer leaves a post | Inline tilt variables are cleared |
| Touch device | Native touch behavior, no pointer tilt |
| Keyboard focus | Visible outline and stable depth response |
| Reduced motion | No cursor shimmer or 3D transform motion |
| Browser Back / Forward | Directional transitions remain serial |
| 90% / 100% / 110% zoom | No horizontal overflow or clipped controls |

## Verification status

A successful CI type check and production build confirm TypeScript and bundler
compatibility. They do not prove the visual result in a real browser. Desktop,
touch, focus, and reduced-motion behavior must still be checked in-browser
before describing the iteration as visually verified.
