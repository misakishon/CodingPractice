# Design System Reference — Swiss Kinetic Editorial

## 1. Color & Surface Tokens

| Token | Value | Role |
|---|---|---|
| `--bg` | `#ffffff` | Primary canvas (pure high-contrast Swiss paper) |
| `--surface` | `#f3f3f1` | Muted editorial capability tiles |
| `--surface-step` | `#dcdcdb` | Stepped architectural navigation curtain cards |
| `--ink` | `#0a0a0a` | Primary display type, pills, solid hover inversions |
| `--ink-muted` | `#5a5a57` | Secondary indices, years, subtle hints |
| `--ink-ghost` | `rgba(10, 10, 10, 0.085)` | Fixed bottom-left & bottom-right split watermarks |
| `--hairline` | `#e4e4e0` | `1px` vertical structural axis & table dividers |
| `--top-sand` | `#e3d5b3` | `3px` warm editorial top-edge accent bar |

**Color Discipline**: Never apply gradients or drop shadows to layout typography or navigation chrome. Reserve saturated accents strictly for:
- Showcased portfolio artwork inside the hero fluid mask and 3D orbital sphere.
- Thin `1px` colored indicator rings inside the capability tiles.
- Floating award preview badges on table hover.

## 2. Structural Axis Grid (`--axis-x: 37vw`)

The signature architectural tension comes from placing a continuous `1px` vertical hairline (`var(--hairline)`) at **`37vw`** on desktop (`10vw` on mobile):
- **Left of axis (`calc(var(--axis-x) - 11.5vw)`)**: Organic brand silhouette emblem, small role meta (`Designer & Developer`), opening manifesto lines (`Design / Digital / Products,`), and split headline left anchor (`the`).
- **Right of axis (`calc(var(--axis-x) + 1.1vw)`)**: Location meta (`Based in ...`), main display name, continuation manifesto lines (`UX/UI / & Creative / Front-`), concise bio paragraph (`max-width: 270px`), and `© 'YY` anchor.
- **Deep indent (`calc(var(--axis-x) + 9.2vw)`)**: Terminal punch word (`end.`).

## 3. Typography Hierarchy

Use a neo-grotesque sans (`Helvetica Neue`, `Neue Haas Grotesk Display Pro`, `Inter`, `Arial`) with strict negative tracking and tight line heights:

| Class | Size | Weight | Letter Spacing | Line Height |
|---|---|---|---|---|
| `.display-xl` | `clamp(50px, 6.2vw, 98px)` | `600` | `-0.052em` | `0.93` |
| `.display-lg` | `clamp(46px, 5.6vw, 88px)` | `600` | `-0.050em` | `0.96` |
| `.display-md` | `clamp(40px, 4.6vw, 72px)` | `600` | `-0.048em` | `0.98` |
| Micro Meta | `11px–12.5px` | `400–500` | `-0.01em` | `1.35` |
| Monospace HUD | `10.5px–11px` | `500` | `0.02em` | `1.2` |

Always enable `font-variant-numeric: tabular-nums` on the preloader counter, live split clock (`HH : MM`), and awards year column so digits never jitter.

## 4. Split-to-Unite Edge Watermarks

Split a two-syllable studio/brand wordmark (e.g., `veld` + `werk`) across the fixed bottom corners at `rgba(10, 10, 10, 0.085)` (`pointer-events: none`).
When the `<footer>` enters the viewport (`IntersectionObserver` threshold `0.2`), transition the fixed corner watermarks to `opacity: 0` while revealing the full solid-black centered `veldwerk` wordmark in the footer.

## 5. Stepped Architectural Menu Proportions

When triggered from the top-right pill button (`Menu` ↔ `Close`), three adjacent vertical cards drop from `translateY(-105%)` to `0%` with `60ms` stagger and `cubic-bezier(0.16, 1, 0.3, 1)`:
- Card 1 (`Home`): `height: min(56vh, 460px)` — solid black circular index `1`
- Card 2 (`Work`): `height: min(43vh, 355px)` — outlined circular index `2`
- Card 3 (`Contact`): `height: min(31vh, 255px)` — outlined circular index `3`
- Bottom auxiliary card (`Experiments`): rises from the bottom edge aligned beneath Column 2.
