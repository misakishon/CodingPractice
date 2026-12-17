# Motion Primitives Reference — Swiss Kinetic Editorial

All seven signature effects below run cleanly in vanilla ES modules (zero external CDN required) and pair equally well with GSAP/Three.js if used in a bundler setup.

---

## 1. Preloader Counter + Structural Axis Draw-In

- Render a full-viewport `#ffffff` overlay with the `37vw` hairline at `transform: scaleY(0); transform-origin: top center;`.
- On mount, toggle `.is-active` so the hairline draws downward while a `requestAnimationFrame` cubic-out loop interpolates `00% → 100%` over `~1150ms`.
- At `100%`, fade out `.preloader`, unlock `body`, and trigger the immediate hero ink-blot reveal.

---

## 2. Molten SVG Ink-Blot Text Reveals

Gives headings the signature liquid ink coalescing transition without heavy WebGL text shaders:

```xml
<filter id="ink-filter-instance" color-interpolation-filters="sRGB" x="-20%" y="-45%" width="140%" height="190%">
  <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur" />
  <feColorMatrix in="blur" mode="matrix"
    values="1 0 0 0 0
            0 1 0 0 0
            0 0 1 0 0
            0 0 0 28 -11" />
</filter>
```

**Execution Pattern**:
1. Clone a unique `<filter>` per `.ink-reveal` element when its `IntersectionObserver` triggers (`threshold: 0.15`).
2. Animate `stdDeviation` from `14 → 0` alongside `translateY(24px → 0)` and `scaleY(1.1 → 1)` over `~920ms` using cubic ease-out.
3. **Critical Cleanup**: Once `p === 1`, set `el.style.filter = "none"` and remove the temporary `<filter>` node so settled display typography renders with crisp native subpixel antialiasing.

---

## 3. Hero WebGL 3-Layer Water-Erosion Showcase

Never draw a circular brush on the cursor and never stack translucent Canvas 2D circles. Implement the exact 3-layer liquid reveal architecture with a two-pass **WebGL Ping-Pong Water Advection + Erosion Shader** (`280×180` `RGBA/UNSIGNED_BYTE`):

1. **Zero-Circle Velocity-Advected Water Field (`SIM_FRAG_SRC`)**:
   - Store `R = wide pale-grey water wake`, `G = active erosion wave`, `B/A = encoded flow velocity (0.5 = 0)`.
   - Before injecting cursor movement, heavily domain-warp pixel coordinates (`vUv + fbmWarp * 0.21`) and advect existing liquid along stored cursor velocity + curl drift (`vUv - flow`). This creates authentic spreading liquid currents with **zero round cursor circle**.
2. **Three-Layer Composite (`DISPLAY_FRAG_SRC`)**:
   - **Layer 1 (Wide Pale-Grey Water Map)**: Double-domain-warped FBM threshold (`wakeMask = smoothstep(0.14, 0.156, wakeField)`) renders one flat, drifting `#f2f2f0` liquid backdrop across the white canvas.
   - **Layer 2 (Blurred Peripheral Ghost Previews)**: When cursor travel crosses a slide threshold, briefly spawn a soft-focus (`blur(11px)`) feathered thumbnail of the previous project near the cursor quadrant that dissolves smoothly into the water stream.
   - **Layer 3 (Water-Clipped Centerpiece Framed Card)**: A bold black-bezel rectangular project card sits behind/overlapping the hero display name (`Soren Veld`), cycling through 4 distinct high-contrast layouts (Red Swiss Grid, Dark Settings UI, Monochrome Archival Spread, Three-Phone Showcase). **Critical Invariant**: Always strictly clip both the centerpiece card and peripheral ghosts inside `waterMask` (`gl_FragColor = vec4(backCol * waterMask, waterMask)`) using a deeper water threshold (`cardWaterMask = smoothstep(0.30, 0.322, wakeField)`) so **only pixels covered by active organic water** can ever reveal the back layer — zero full rectangle ever leaks over dry white space, and as water recedes the card carves wavy cutouts and evaporates cleanly back to pure `#ffffff`.

---

## 4. 3D Fibonacci Orbital Sphere Gallery (`Work 24-26`)

Distribute `N` (14–20) varied-aspect project canvases evenly across a unit sphere:

```js
const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
const theta = Math.PI * (1 + Math.sqrt(5)) * i;
const x0 = Math.sin(phi) * Math.cos(theta);
const y0 = Math.cos(phi);
const z0 = Math.sin(phi) * Math.sin(theta);
```

- Rotate `(x0, y0, z0)` by `(rotY, rotX)`, project with `scale = fov / (fov - pz)`, and sort **back-to-front** by `z2`.
- Apply **atmospheric depth mist**: far-hemisphere cards (`depthNorm < 0.45`) receive lower alpha + a translucent white veil so they recede organically into the white canvas while foreground cards pop with crisp contrast and soft shadow.
- Bind pointer drag to `velY` / `velX` with smooth exponential damping (`0.92`), add subtle scroll-delta torque, and split the flanking `Work` / `24-26` headings outward based on section proximity to viewport center.

---

## 5. Awards Table Hover Clip-Path Preview

- Position an `absolute` preview container inside `.awards-table-wrap` with `pointer-events: none`.
- On row `mouseenter`, compute `targetY` relative to the wrapper, render/swap the row's award badge artwork, set `--preview-y`, and add `.is-visible`.
- Animate `.award-preview__inner` from `clip-path: inset(100% 0 0 0)` to `clip-path: inset(0 0 0 0)` with `0.42s cubic-bezier(0.16, 1, 0.3, 1)`.
- Dim sibling rows (`opacity: 0.42`) while keeping the hovered row at `opacity: 1`.

---

## 6. Split Live Clock + Generative Centerpiece Sculpture

- Render `( HH : [3:4 dark canvas frame] : MM )` centered on a single horizontal flex row.
- Update `HH` and `MM` via `Date` with `font-variant-numeric: tabular-nums` and a calm 2s colon opacity pulse.
- Inside the `#080808` centerpiece frame, run a lightweight contour/shader canvas (or 3D portrait video/WebGL mesh) that gently tilts toward pointer coordinates and pauses automatically when off-screen.

---

## 7. Magnetic Circular Social Buttons

On `pointermove` inside each `60px × 60px` circular outline link:
```js
const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.34;
const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.34;
el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
```
Reset to `translate3d(0, 0, 0)` on `pointerleave` and invert `background: var(--ink); color: var(--bg);` on hover.
