# QeterPanel design system

The panel reads like a topographic survey sheet: projects are surveyed points, state is drawn as survey marks, structure is hairlines, not floating cards.

## Themes and colour

One palette per theme, never mixed (owner's rule). Tints are alphas of these values only.

| Role | Light (palette 1) | Dark (palette 2) |
|---|---|---|
| Ground | `#f2f5f7` | `#08140e` |
| Surface (card, popover) | `#ffffff` | `#0d1b13` |
| Text | `#192a46` | `#f3ebdd` |
| Secondary text | `#39483e` | `#f3ebdd` at 68% |
| Primary action | `#35643b` on `#ffffff` | `#f3ebdd` on `#10251a` |
| Secondary / accent | `#f3ebdd` on `#21472b` | `#122219` on `#f3ebdd` |
| Sidebar (legend frame) | `#21472b`, text `#f3ebdd` | `#0d1b13`, text `#f3ebdd` |
| Hairlines | `#39483e` at 18% | `#f3ebdd` at 10% |
| Focus ring | `#35643b` | `#b5a078` |
| Work in progress, notices | `#b5a078` | `#b5a078` |

Tokens live in `src/globals.css` (the unlayered `:root` and `.dark` blocks). Error red (`--destructive`) is the only colour outside the palettes, kept for failures.

## Type

- One family: Archivo Variable (`@fontsource-variable/archivo/standard.css`, width axis 62–125%).
- Display (`.font-fraunces`, kept as the class name the onboarding uses): Archivo at 88% width, weight 650, -0.025em.
- Map lettering (`.q-label`): 72% width, 600, 11px, capitals, 0.09em tracking. Used for sidebar group labels, metadata rows, version.
- Figures are tabular everywhere (`body { font-variant-numeric: tabular-nums }`).

## Shape and depth

- Radius 4px (`--radius: 0.25rem`).
- Elevation is a 1px hairline, never a soft shadow. Grids of items share hairlines (outline per item inside a bordered, clipped container).
- Sidebar: `.q-legend`, an inner hairline 4px inside the edge, like the neat line of a printed sheet. Full height, not floating.

## Signature elements

- **Survey marks** (`components/shared/survey-mark.tsx`, used by `StatusTooltip`): done = filled triangle, running = gold diamond (pulses, reduced-motion safe), error = struck cross, idle = hollow triangle, cancelled = hollow triangle struck through. State never relies on colour alone.
- **Contour linework** (`components/shared/contours.tsx`): generated concentric contours, every fifth line an index contour. Only on empty grounds: login panel, onboarding rail, empty lists. Never behind working content.

## Language

Every visible string goes through `t()` from `~/lib/i18n`; Spanish lives in `src/locales/es.json`. Dates use the date-fns `es` locale when the language is Spanish.
