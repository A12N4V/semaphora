---
name: semaphora-design
description: Semaphora's visual and interaction rules (neoclassical restraint, Bayer-dither Hermes identity, Simple vs Expert registers, CLI output style). Use before changing index.html, styles.css, local-edition UI, CLI output formatting, or any user-facing copy.
---

# Semaphora design rules

## Principles
- **Firmitas, utilitas, venustas** (Vitruvius): reliable, then useful, then beautiful.
- **Noble simplicity, quiet grandeur** (Winckelmann): few colors, generous space, no gratuitous motion.
- **The crystal goblet** (Warde): the interface never upstages the user's message or data.
- **Overview first, zoom and filter, details on demand** (Shneiderman 1996): Simple mode is the overview and Expert mode the zoom.

## Registers
| | Simple (Studio, default) | Expert (Local) |
|---|---|---|
| Primary actions per view | ≤ 4 (Cowan 2001) | Unlimited, keyboard-first |
| Density | Large type, cards | Tables, sparklines |
| Unbuilt or Local-only features | Locked card: name, one sentence, install command | — |
| Every action | Shows the equivalent CLI command on request | Same |

## Visual tokens
Reuse the existing CSS variables in `styles.css` before adding new ones. When adding new ones, name them from the palette: marble (background), ink (text), laurel (pass), ochre (warning), cinnabar (fail), tyrian (brand and focus), bronze (links). Define light and dark values. Keep JetBrains Mono for data and code. Keep the Bayer-dither banner (`hero-dither.js`) as the only decorative image technique.

## Layout and accessibility
- No horizontal scroll at 360 px. 16 px side gutter on phones.
- Contrast at least WCAG AA. Visible focus rings in tyrian.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Charts: position over color or area (Cleveland & McGill 1984). No pies. Every estimate shows its confidence.

## Copy
Use plain, short, active sentences. Name the limit: "Opens are estimates because Apple Mail preloads images." Avoid hype and fake urgency. The UI must pass Semaphora's own message lint.

## CLI output
- Status words: `PASS`, `WARN`, `FAIL` (colored laurel, ochre, cinnabar), with a fix line under each failure.
- Box-drawing frames only for reports. Fall back to ASCII when `TERM=dumb` or with `--ascii`.
- Every `--help` ends with two or three runnable examples.

## Verify visually
Use the `run` skill to screenshot at 360 px and 1280 px in light and dark. Attach the screenshots to the PR description.
