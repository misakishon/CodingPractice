---
name: swiss-kinetic-editorial
description: >-
  Design and build Swiss-editorial kinetic web experiences and portfolios inspired by
  Awwwards-caliber monochrome design systems. Use when the user asks for an editorial
  minimalist portfolio, Swiss hairline grid layout, fluid cursor image-reveal hero,
  molten SVG ink-blot typography reveals, 3D orbital/spherical work galleries, stepped
  architectural curtain menus, or interactive hover-preview recognition indices.
---

# Swiss Kinetic Editorial Skill

Build stark, museum-grade Swiss editorial websites that combine extreme typographic restraint with tactile WebGL/Canvas and SVG-filter motion primitives.

## Core Philosophy (Non-Negotiable Rules)

1. **Extreme Monochrome Restraint**: White canvas (`#ffffff`), near-black ink (`#0a0a0a`), whisper-quiet surfaces (`#f3f3f1`, `#dcdcdb`), and `1px` structural hairlines (`#e4e4e0`). Color lives strictly inside showcased artwork, tiny discipline rings, or hover award badges — never as loud page gradients or neon chrome.
2. **Asymmetric Vertical Axis**: Anchor the hero and opening statement to a single `1px` vertical structural hairline at `37vw` (`--axis-x`). Place secondary metadata and silhouette marks to the left of the axis and primary display headlines to the right.
3. **Kinetic Staggered Typography**: Use tight negative letter-spacing (`-0.05em`), compressed leading (`0.93–0.98`), and intentional horizontal line offsets across the axis so typography reads as architecture.
4. **High-Craft Imagery Contrast**: Minimalism collapses if cards look empty. Every revealed project frame (in the hero cursor trail, 3D orbital sphere, and awards preview) must render crisp, high-contrast studio art, device mockups, or real screenshots.
5. **Performance & Accessibility Discipline**:
   - Cap canvas pixel ratio at `Math.min(window.devicePixelRatio || 1, 2)`.
   - Pause every off-screen `requestAnimationFrame` loop with `IntersectionObserver`.
   - Remove SVG blur/goo filters immediately after text reveal completes so final letterforms keep native subpixel crispness.
   - Respect `prefers-reduced-motion: reduce` by disabling fluid trails, orbital auto-spin, and SVG blur morphs cleanly.

## Step-by-Step Build Workflow

### Step 1: Establish Tokens & Structural Grid
Read [Design System Reference](./references/design-system.md) and seed your stylesheet from [Starter Tokens](./examples/starter-tokens.css).
- Add the `3px` top edge sand hairline (`#e3d5b3`) with a black scroll progress bar.
- Pin fixed subtle edge watermarks (`left` and `right` halves of the studio name at `rgba(10,10,10,0.085)`) that fade out via `IntersectionObserver` when the solid black uniting footer wordmark enters view.

### Step 2: Assemble the 5-Act Editorial Narrative
Structure the page into five distinct rhythmic acts with generous vertical breathing room:
1. **Preloader + Hero Water-Erosion Showcase**: `00% → 100%` bottom-left counter + downward-extending `37vw` hairline & sliding role caption → 3-layer WebGL fluid canvas (zero circular cursor brush): wide drifting flat `#f2f2f0` water map, softly blurred peripheral ghost thumbnails, and a black-framed centerpiece project showcase that emerges, carves wavy liquid cutouts/L-brushstrokes, cycles through 4 studio mockups as the cursor moves, and evaporates cleanly when idle.
2. **Capabilities Strip & Split Manifesto**: Muted square tiles (`#f3f3f1`) with minimal colored ring indicators + concise bio block + split headline (`the   best / ideas deserve / execution.`) anchored by `© 'YY`.
3. **3D Orbital Sphere Gallery (`Work YY-YY`)**: Scroll-linked split headline flanking a draggable 3D Fibonacci sphere of project cards with depth-based atmospheric white-mist fading, HUD readout, and click-to-inspect drawer.
4. **Awards & Recognitions Index**: 4-column typographic table (`Year | Project | Platform | Recognition`) with an anchored vertical `clip-path` preview card that smoothly tracks the hovered row.
5. **Live Split Clock, Centerpiece Art & Contact Footer**: `( HH : [generative sculptural frame] : MM )` flanked by ink-revealed statements, click-to-copy email, magnetic circular social buttons that invert solid black on hover, and the uniting footer wordmark.

### Step 3: Wire the Motion Primitives
Implement the verified recipes from [Motion Primitives Reference](./references/motion-primitives.md):
- **Molten Ink-Blot Text Reveals**: Per-element cloned SVG `<feGaussianBlur>` + `<feColorMatrix>` (`0 0 0 28 -11`) animating `stdDeviation` from `14 → 0`, then detaching the filter.
- **Stepped Architectural Curtain Menu**: Fixed top-right black pill (`Menu` / `Close`) dropping three descending light-grey stepped cards (`1`, `2`, `3`) plus a bottom-right `Experiments` tab with kinetic text-scramble hover states.

## Verification Checklist (Mandatory Before Delivery)

Before declaring a page built with this skill complete, verify in a live browser:
- [ ] Zero console errors or uncaught runtime exceptions.
- [ ] Preloader reaches `100%` cleanly and unlocks `body` scrolling.
- [ ] Hero fluid cursor mask reveals crisp artwork without obscuring readability or dropping below 60fps.
- [ ] All `.ink-reveal` headings settle to `filter: none` and `opacity: 1` when scrolled into view.
- [ ] 3D orbital sphere renders with clear Z-depth separation (foreground crisp, background faded), supports drag orbit, and opens project inspection on click.
- [ ] Stepped architectural menu opens/closes cleanly via pill button, backdrop click, and `Escape` key.
- [ ] Mobile viewport (`<= 900px`) collapses cleanly with zero horizontal overflow.
