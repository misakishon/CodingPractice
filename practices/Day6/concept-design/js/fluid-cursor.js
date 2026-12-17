/**
 * Hero WebGL Water-Erosion & Fluid Showcase Engine
 * ---------------------------------------------------------------------------
 * Faithfully implements the 3-layer liquid reveal architecture:
 *  1) Wide continuous organic pale-grey water field (#f2f2f0) drifting across
 *     the white hero canvas in response to cursor velocity (ZERO round cursor
 *     circle — pure domain-warped curl advection).
 *  2) Softly blurred peripheral ghost previews that briefly illuminate areas
 *     where the cursor sweeps (upper-left, top, bottom-left behind Design).
 *  3) Centerpiece rectangular black-framed editorial project showcase
 *     (4 distinct studio cards: Red Swiss Grid, Dark Settings UI, Monochrome
 *     Archival Spread, Three-Phone Profile App) masked by a live organic
 *     water-erosion shader — ONLY where active water covers the card is the
 *     artwork visible, carving wavy white cutouts, ragged ink borders, and
 *     L-shaped brushstrokes as the cursor moves before evaporating cleanly.
 */

export function initFluidCursor(canvas, heroSection) {
  if (!canvas || !heroSection) return null;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl =
    canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }) ||
    canvas.getContext("experimental-webgl", { alpha: true, antialias: true });

  if (!gl) {
    return initCanvas2DFallback(canvas, heroSection, reducedMotion);
  }

  // -------------------------------------------------------------------------
  // 1. Render 4 Signature High-Craft Editorial Project Cards
  // -------------------------------------------------------------------------
  const CARD_W = 920;
  const CARD_H = 660;

  function roundRect(g, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.arcTo(x + w, y, x + w, y + h, rad);
    g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad);
    g.arcTo(x, y, x + w, y, rad);
    g.closePath();
  }

  function buildSlideCanvas(idx) {
    const c = document.createElement("canvas");
    c.width = CARD_W;
    c.height = CARD_H;
    const g = c.getContext("2d");

    // Thick architectural black museum frame on every slide
    g.fillStyle = "#080808";
    g.fillRect(0, 0, CARD_W, CARD_H);

    const pad = 62;
    const ix = pad;
    const iy = pad;
    const iw = CARD_W - pad * 2;
    const ih = CARD_H - pad * 2;

    if (idx === 0) {
      // SLIDE 0: Crisp White Swiss Red-Grid Editorial Layout (ref 00:03-00:04)
      g.fillStyle = "#fafaf8";
      g.fillRect(ix, iy, iw, ih);

      // Razor thin red crosshairs
      g.strokeStyle = "rgba(220, 38, 28, 0.55)";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(ix, iy + ih * 0.14);
      g.lineTo(ix + iw, iy + ih * 0.14);
      g.moveTo(ix, iy + ih * 0.44);
      g.lineTo(ix + iw, iy + ih * 0.44);
      g.moveTo(ix + iw * 0.36, iy);
      g.lineTo(ix + iw * 0.36, iy + ih);
      g.stroke();

      // Tiny red marker dot & system coordinates
      g.fillStyle = "#dc261c";
      g.beginPath();
      g.arc(ix + iw * 0.36, iy + ih * 0.14, 5.5, 0, Math.PI * 2);
      g.fill();

      g.font = `600 13px monospace`;
      g.fillText("SYSTEM GRID / 01", ix + iw * 0.375, iy + ih * 0.39);
      g.fillText("47.3769° N", ix + iw * 0.375, iy + ih * 0.42);
      g.fillText("2026 — EDITION", ix + iw * 0.78, iy + ih * 0.11);

      // Bold Swiss red lower-left typographic wordmark
      g.fillStyle = "#dc261c";
      g.font = `700 108px "Helvetica Neue", Arial, sans-serif`;
      g.textBaseline = "middle";
      g.fillText("veldwerk", ix + 24, iy + ih * 0.76);
      g.textBaseline = "alphabetic";

      // Small dark structural accent slash right side
      g.fillStyle = "#dc261c";
      g.beginPath();
      g.arc(ix + iw * 0.88, iy + ih * 0.76, 26, 0, Math.PI * 1.35);
      g.lineWidth = 12;
      g.strokeStyle = "#dc261c";
      g.stroke();
    } else if (idx === 1) {
      // SLIDE 1: Dark-Mode Software Settings & Widgets Interface (ref 00:05-00:07)
      const bgGrad = g.createRadialGradient(CARD_W * 0.5, CARD_H * 0.4, 20, CARD_W * 0.5, CARD_H * 0.5, CARD_W * 0.6);
      bgGrad.addColorStop(0, "#141416");
      bgGrad.addColorStop(1, "#060607");
      g.fillStyle = bgGrad;
      g.fillRect(0, 0, CARD_W, CARD_H);

      // Left square digital display widget
      g.fillStyle = "#17171a";
      g.strokeStyle = "rgba(255,255,255,0.16)";
      g.lineWidth = 1.5;
      roundRect(g, 92, 130, 140, 140, 22);
      g.fill();
      g.stroke();

      g.fillStyle = "#f5f5f3";
      g.font = `700 34px monospace`;
      g.fillText("18:53", 108, 208);
      g.fillStyle = "rgba(255,255,255,0.45)";
      g.font = `500 11px monospace`;
      g.fillText("ZURICH · LIVE", 112, 238);

      // Main center dark macOS settings window
      const wx = 258;
      const wy = 190;
      const ww = 420;
      const wh = 310;
      g.fillStyle = "#161619";
      g.strokeStyle = "rgba(255,255,255,0.18)";
      roundRect(g, wx, wy, ww, wh, 18);
      g.fill();
      g.stroke();

      // Sidebar
      g.fillStyle = "rgba(255,255,255,0.045)";
      g.fillRect(wx + 1, wy + 1, 118, wh - 2);

      // Traffic lights
      ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((col, i) => {
        g.fillStyle = col;
        g.beginPath();
        g.arc(wx + 24 + i * 18, wy + 24, 5, 0, Math.PI * 2);
        g.fill();
      });

      // Signature bright blue toggle switch (top-right of panel)
      g.fillStyle = "#2b82ff";
      roundRect(g, wx + ww - 66, wy + 52, 42, 22, 11);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(wx + ww - 35, wy + 63, 8.5, 0, Math.PI * 2);
      g.fill();

      // Settings list rows
      for (let r = 0; r < 5; r++) {
        const ry = wy + 60 + r * 46;
        g.fillStyle = r === 0 ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.28)";
        g.fillRect(wx + 142, ry, r === 0 ? 130 : 165 - r * 12, 8);
        g.fillStyle = "rgba(255,255,255,0.1)";
        g.fillRect(wx + 142, ry + 16, 240, 4);
      }

      // Two small dark mobile widget cards bottom-right
      for (let m = 0; m < 2; m++) {
        const mx = 698 + m * 68;
        const my = 396 + m * 16;
        g.fillStyle = "#1a1a1f";
        g.strokeStyle = "rgba(255,255,255,0.2)";
        roundRect(g, mx, my, 82, 138, 14);
        g.fill();
        g.stroke();

        g.fillStyle = m === 0 ? "#2b82ff" : "#e3d5b3";
        roundRect(g, mx + 12, my + 24, 58, 34, 7);
        g.fill();
      }
    } else if (idx === 2) {
      // SLIDE 2: Monochrome Archival Editorial Layout (ref 00:08-00:09)
      g.fillStyle = "#f1f1ee";
      g.fillRect(ix, iy, iw, ih);

      // Sculptural dark ink silhouette running vertically through center
      const grad = g.createLinearGradient(ix + iw * 0.25, iy, ix + iw * 0.56, iy + ih);
      grad.addColorStop(0, "#141414");
      grad.addColorStop(0.52, "#353532");
      grad.addColorStop(1, "#0a0a0a");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(ix + iw * 0.23, iy);
      g.bezierCurveTo(ix + iw * 0.38, iy + ih * 0.28, ix + iw * 0.29, iy + ih * 0.66, ix + iw * 0.46, iy + ih);
      g.lineTo(ix + iw * 0.61, iy + ih);
      g.bezierCurveTo(ix + iw * 0.48, iy + ih * 0.64, ix + iw * 0.55, iy + ih * 0.24, ix + iw * 0.41, iy);
      g.closePath();
      g.fill();

      // Fine serif metadata left
      g.fillStyle = "#111111";
      g.font = `500 18px Georgia, serif`;
      g.fillText("Archival", ix + 56, iy + ih * 0.34);
      g.fillText("Classical", ix + 56, iy + ih * 0.40);
      g.fillText("Library", ix + 56, iy + ih * 0.46);

      g.font = `500 14px monospace`;
      g.fillText("110.32 — 33", ix + iw * 0.46, iy + ih * 0.34);

      // Right column crisp editorial copy
      g.fillStyle = "#181818";
      g.font = `400 15px Georgia, serif`;
      const lines = [
        "Lorem ipsum dolor sit",
        "amet, consectetur",
        "adipiscing elit, sed do",
        "eiusmod tempor",
        "incididunt ut labore.",
        "",
        "Ut enim ad minim",
        "veniam, quis nostrud",
        "exercitation ullamco",
        "laboris nisi ut aliquip."
      ];
      lines.forEach((txt, i) => {
        if (txt) g.fillText(txt, ix + iw * 0.69, iy + ih * 0.30 + i * 24);
      });
    } else {
      // SLIDE 3: Three-Phone Illuminated Showcase (ref 00:11)
      g.fillStyle = "#070708";
      g.fillRect(0, 0, CARD_W, CARD_H);

      const phones = [
        { x: 112, y: 120, w: 205, h: 425, bg: ["#ebe6dc", "#cfc6b4"], dark: false, label: "Explore", btn: "#141414" },
        { x: 357, y: 98, w: 205, h: 445, bg: ["#5e3f28", "#110c09"], dark: true, label: "Featured", btn: "#e8543e" },
        { x: 602, y: 120, w: 205, h: 425, bg: ["#5aa9e6", "#d98952"], dark: true, label: "Like Profiles", btn: "#ef3b2d" }
      ];

      phones.forEach((p, i) => {
        const pg = g.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
        pg.addColorStop(0, p.bg[0]);
        pg.addColorStop(0.58, p.bg[1]);
        pg.addColorStop(1, p.dark ? "#0c0c0e" : "#ddd5c7");

        g.fillStyle = pg;
        roundRect(g, p.x, p.y, p.w, p.h, 30);
        g.fill();

        g.strokeStyle = "rgba(255,255,255,0.28)";
        g.lineWidth = 3;
        g.stroke();

        // Dynamic Island
        g.fillStyle = "#000000";
        roundRect(g, p.x + p.w * 0.31, p.y + 16, p.w * 0.38, 18, 9);
        g.fill();

        // Stylized portrait / card silhouette inside phone
        if (i === 0) {
          g.fillStyle = "#ffffff";
          roundRect(g, p.x + 18, p.y + 72, p.w - 36, 130, 14);
          g.fill();
          roundRect(g, p.x + 18, p.y + 216, p.w - 36, 110, 14);
          g.fill();
          g.fillStyle = "#1a1a1a";
          g.font = `700 18px "Helvetica Neue", sans-serif`;
          g.fillText("Quiet Forms", p.x + 30, p.y + 114);
          g.fillStyle = "rgba(0,0,0,0.45)";
          g.font = `500 12px "Helvetica Neue", sans-serif`;
          g.fillText("Curated Index · 26", p.x + 30, p.y + 138);
        } else {
          // Warm stylized editorial portrait figure
          g.fillStyle = i === 1 ? "rgba(245, 200, 145, 0.85)" : "rgba(242, 198, 152, 0.92)";
          g.beginPath();
          g.arc(p.x + p.w * 0.5, p.y + p.h * 0.36, 36, 0, Math.PI * 2);
          g.fill();

          g.fillStyle = i === 1 ? "#241913" : "#d97a3a";
          g.beginPath();
          g.ellipse(p.x + p.w * 0.5, p.y + p.h * 0.66, 62, 78, 0, Math.PI, Math.PI * 2);
          g.fill();

          g.fillStyle = "#ffffff";
          g.font = `600 16px "Helvetica Neue", sans-serif`;
          g.fillText(p.label, p.x + 22, p.y + 62);
        }

        // Bottom CTA circle / coral heart button
        g.fillStyle = p.btn;
        g.beginPath();
        g.arc(p.x + p.w - 34, p.y + p.h - 38, 18, 0, Math.PI * 2);
        g.fill();

        g.fillStyle = "#ffffff";
        g.font = `700 14px sans-serif`;
        g.textAlign = "center";
        g.fillText(i === 2 ? "♥" : "+", p.x + p.w - 34, p.y + p.h - 33);
        g.textAlign = "left";
      });
    }

    return c;
  }

  function createTexFromCanvas(c) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    return tex;
  }

  const slideCanvases = [0, 1, 2, 3].map((i) => buildSlideCanvas(i));
  const slideTextures = slideCanvases.map((c) => createTexFromCanvas(c));

  // Pre-blurred ghost textures for subtle peripheral cursor previews (ref 00:03, 00:05, 00:10)
  const ghostTextures = slideCanvases.map((src) => {
    const bc = document.createElement("canvas");
    bc.width = 320;
    bc.height = 230;
    const bg = bc.getContext("2d");
    bg.filter = "blur(11px)";
    bg.drawImage(src, 12, 12, 296, 206);
    return createTexFromCanvas(bc);
  });

  // -------------------------------------------------------------------------
  // 2. Shaders: Velocity-Advected Domain-Warped Water Field + Erosion Mask
  // -------------------------------------------------------------------------
  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  // Pass 1: Continuous Water Advection (ZERO circular cursor brush!)
  // R = wide soft pale-grey water wake
  // G = active water energy that opens/erodes the centerpiece framed card
  // B/A = encoded fluid flow velocity (vx, vy)
  const SIM_FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;

    uniform sampler2D uPrev;
    uniform vec2 uTexel;
    uniform vec2 uMouse;
    uniform vec2 uPrevMouse;
    uniform vec2 uMouseVel;
    uniform float uSpeed;
    uniform float uAspect;
    uniform float uTime;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.55;
      for (int i = 0; i < 3; i++) {
        v += amp * noise(p);
        p = p * 2.04 + vec2(7.3, 13.1);
        amp *= 0.5;
      }
      return v;
    }

    float distToSegment(vec2 p, vec2 a, vec2 b, float aspect) {
      vec2 pa = (p - a) * vec2(aspect, 1.0);
      vec2 ba = (b - a) * vec2(aspect, 1.0);
      float denom = max(dot(ba, ba), 0.00001);
      float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
      return length(pa - ba * h);
    }

    void main() {
      vec4 self = texture2D(uPrev, vUv);
      vec2 storedVel = (self.ba - 0.5) * 2.0;

      // Gentle ambient liquid drift + pointer flow advection
      vec2 np = vUv * vec2(uAspect, 1.0) * 3.1;
      float cx = fbm(np + vec2(uTime * 0.19, -uTime * 0.14)) - 0.5;
      float cy = fbm(np + vec2(-uTime * 0.17, uTime * 0.21) + 15.2) - 0.5;
      vec2 flow = storedVel * uTexel * 6.8 + vec2(cx, cy) * uTexel * 2.8;
      vec2 uv = clamp(vUv - flow, vec2(0.002), vec2(0.998));

      // Smooth 5-tap diffusion
      vec4 c = texture2D(uPrev, uv);
      vec4 l = texture2D(uPrev, uv - vec2(uTexel.x, 0.0));
      vec4 r = texture2D(uPrev, uv + vec2(uTexel.x, 0.0));
      vec4 d = texture2D(uPrev, uv - vec2(0.0, uTexel.y));
      vec4 u = texture2D(uPrev, uv + vec2(0.0, uTexel.y));

      // Wide pale-grey water field spreads gently and evaporates cleanly (~1.9s)
      float wake = (c.r * 0.52 + (l.r + r.r + d.r + u.r) * 0.12) * 0.978;
      // Active wave energy for shoreline refraction
      float wave = (c.g * 0.56 + (l.g + r.g + d.g + u.g) * 0.11) * 0.955;
      vec2 vel = ((c.ba - 0.5) * 0.58 + ((l.ba + r.ba + d.ba + u.ba) * 0.105 - 0.21)) * 2.0 * 0.91;

      if (uSpeed > 0.00015) {
        // Heavily domain-warped coordinates completely destroy any circular cursor shape!
        vec2 wp = vUv * vec2(uAspect, 1.0) * 3.8;
        vec2 warp = vec2(
          fbm(wp + vec2(uTime * 0.42, 4.1)) - 0.5,
          fbm(wp + vec2(-3.6, uTime * 0.39)) - 0.5
        ) * 0.22;

        float dist = distToSegment(vUv + warp, uPrevMouse, uMouse, uAspect);
        float energy = clamp(uSpeed * 22.0, 0.25, 1.0);

        float wakeSpread = 0.175 + energy * 0.095;
        float waveSpread = 0.13 + energy * 0.085;

        wake = max(wake, smoothstep(wakeSpread, wakeSpread * 0.05, dist) * (0.62 + energy * 0.38));
        wave = max(wave, smoothstep(waveSpread, waveSpread * 0.06, dist) * (0.65 + energy * 0.35));

        float vInf = smoothstep(wakeSpread * 1.4, 0.0, dist);
        vel = mix(vel, clamp(uMouseVel * 28.0, vec2(-1.0), vec2(1.0)), vInf * 0.72);
      }

      wake = wake < 0.004 ? 0.0 : clamp(wake, 0.0, 1.0);
      wave = wave < 0.004 ? 0.0 : clamp(wave, 0.0, 1.0);
      vec2 encVel = clamp(vel * 0.5 + 0.5, 0.0, 1.0);

      gl_FragColor = vec4(wake, wave, encVel.x, encVel.y);
    }
  `;

  // Pass 2: Composite Pale-Grey Water Map + Blurred Peripheral Ghost + Eroding Centerpiece Card
  const DISPLAY_FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;

    uniform sampler2D uFluid;
    uniform sampler2D uSlideTex;
    uniform sampler2D uGhostTex;
    uniform vec4 uCardRect;      // (x, y, w, h) in UV space
    uniform float uCardPresence; // 0..1 smooth emergence/dissolution of active centerpiece card
    uniform float uCardErode;    // 0..1 water-cutout erosion intensity driven by cursor motion
    uniform vec4 uGhostRect;     // (x, y, w, h) blurred peripheral preview rect
    uniform float uGhostAlpha;   // 0..1 fade for blurred peripheral preview
    uniform vec2 uTexel;
    uniform float uTime;
    uniform float uAspect;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.52;
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p = p * 2.02 + vec2(11.7, 6.4);
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec4 fluid = texture2D(uFluid, vUv);
      float wake = fluid.r;

      if (wake < 0.015) {
        gl_FragColor = vec4(0.0);
        return;
      }

      // Double-domain-warped organic water coastline field
      vec2 p = vUv * vec2(uAspect, 1.0) * 2.35;
      vec2 q = vec2(
        fbm(p + vec2(uTime * 0.11, -uTime * 0.08)),
        fbm(p + vec2(4.7, 1.9) + vec2(-uTime * 0.09, uTime * 0.12))
      );
      float coast = fbm(p + 1.95 * q) - 0.5;

      // SINGLE STRICT WATER MASK:
      // ZERO water -> ZERO image (100% pure white page).
      // ONLY where organic water exists can anything on the back layer be seen!
      float wakeField = wake + coast * 0.46 * smoothstep(0.015, 0.26, wake);
      float waterMask = smoothstep(0.18, 0.196, wakeField);

      if (waterMask < 0.002) {
        gl_FragColor = vec4(0.0);
        return;
      }

      // Subtle water surface refraction along the liquid shoreline
      float wx1 = texture2D(uFluid, vUv + vec2(uTexel.x * 2.5, 0.0)).r;
      float wx0 = texture2D(uFluid, vUv - vec2(uTexel.x * 2.5, 0.0)).r;
      float wy1 = texture2D(uFluid, vUv + vec2(0.0, uTexel.y * 2.5)).r;
      float wy0 = texture2D(uFluid, vUv - vec2(0.0, uTexel.y * 2.5)).r;
      vec2 refractShift = vec2(wx1 - wx0, wy1 - wy0) * 0.028;

      // Base hidden gallery studio backdrop (#f2f2f0) visible wherever water covers open space
      vec3 backCol = vec3(0.949, 0.949, 0.941);

      // 1) Softly blurred peripheral project preview (ONLY visible where water flows over it!)
      if (uGhostAlpha > 0.01) {
        vec2 gUv = (vUv + refractShift - uGhostRect.xy) / uGhostRect.zw;
        if (gUv.x >= 0.0 && gUv.x <= 1.0 && gUv.y >= 0.0 && gUv.y <= 1.0) {
          float edgeX = smoothstep(0.0, 0.14, gUv.x) * smoothstep(1.0, 0.86, gUv.x);
          float edgeY = smoothstep(0.0, 0.14, gUv.y) * smoothstep(1.0, 0.86, gUv.y);
          float gBlend = edgeX * edgeY * uGhostAlpha;
          if (gBlend > 0.004) {
            vec3 gCol = texture2D(uGhostTex, gUv).rgb;
            backCol = mix(backCol, gCol, gBlend);
          }
        }
      }

      // 2) Centerpiece Black-Framed Editorial Card (STRICTLY clipped inside waterMask!)
      //    Plus inner deeper-water erosion so only rich water reveals the card interior,
      //    leaving organic pale-grey water margins around its liquid shoreline.
      vec2 cUv = (vUv + refractShift - uCardRect.xy) / uCardRect.zw;
      if (cUv.x >= 0.0 && cUv.x <= 1.0 && cUv.y >= 0.0 && cUv.y <= 1.0) {
        // Card only appears where the water depth is strong enough to open a clear window
        float cardWaterMask = smoothstep(0.30, 0.322, wakeField);
        if (cardWaterMask > 0.004) {
          vec3 slideCol = texture2D(uSlideTex, cUv).rgb;
          backCol = mix(backCol, slideCol, cardWaterMask);
        }
      }

      // Premultiplied alpha: strictly bounded by waterMask (NEVER leaks outside water!)
      gl_FragColor = vec4(backCol * waterMask, waterMask);
    }
  `;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("Fluid shader error:", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function createProgram(vsSrc, fsSrc) {
    const prog = gl.createProgram();
    const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("Fluid program link error:", gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  const simProg = createProgram(VERT_SRC, SIM_FRAG_SRC);
  const displayProg = createProgram(VERT_SRC, DISPLAY_FRAG_SRC);
  if (!simProg || !displayProg) {
    return initCanvas2DFallback(canvas, heroSection, reducedMotion);
  }

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const SIM_W = 280;
  const SIM_H = 180;

  function createFbo() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIM_W, SIM_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0.5, 0.5);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo, tex };
  }

  let readFbo = createFbo();
  let writeFbo = createFbo();

  const simLoc = {
    aPos: gl.getAttribLocation(simProg, "aPos"),
    uPrev: gl.getUniformLocation(simProg, "uPrev"),
    uTexel: gl.getUniformLocation(simProg, "uTexel"),
    uMouse: gl.getUniformLocation(simProg, "uMouse"),
    uPrevMouse: gl.getUniformLocation(simProg, "uPrevMouse"),
    uMouseVel: gl.getUniformLocation(simProg, "uMouseVel"),
    uSpeed: gl.getUniformLocation(simProg, "uSpeed"),
    uAspect: gl.getUniformLocation(simProg, "uAspect"),
    uTime: gl.getUniformLocation(simProg, "uTime")
  };

  const dispLoc = {
    aPos: gl.getAttribLocation(displayProg, "aPos"),
    uFluid: gl.getUniformLocation(displayProg, "uFluid"),
    uSlideTex: gl.getUniformLocation(displayProg, "uSlideTex"),
    uGhostTex: gl.getUniformLocation(displayProg, "uGhostTex"),
    uCardRect: gl.getUniformLocation(displayProg, "uCardRect"),
    uCardPresence: gl.getUniformLocation(displayProg, "uCardPresence"),
    uCardErode: gl.getUniformLocation(displayProg, "uCardErode"),
    uGhostRect: gl.getUniformLocation(displayProg, "uGhostRect"),
    uGhostAlpha: gl.getUniformLocation(displayProg, "uGhostAlpha"),
    uTexel: gl.getUniformLocation(displayProg, "uTexel"),
    uTime: gl.getUniformLocation(displayProg, "uTime"),
    uAspect: gl.getUniformLocation(displayProg, "uAspect")
  };

  // Layout & Interaction State
  let width = 1;
  let height = 1;
  let aspect = 1.5;
  let rafId = null;
  let isVisible = true;
  const startTime = performance.now();

  const targetMouse = { x: 0.45, y: 0.65 };
  const smoothMouse = { x: 0.45, y: 0.65 };
  const lastSmooth = { x: 0.45, y: 0.65 };
  let hasMoved = false;
  let insideHero = false;

  // Centerpiece card lifecycle: emerges cleanly when cursor moves, erodes & swaps slide smoothly
  let activeSlide = 0;
  let cardPresence = 0;
  let cardErode = 0;
  let idleTimer = 0;
  let travelAccum = 0;
  let cardOffsetX = 0;
  let cardOffsetY = 0;

  // Blurred peripheral ghost preview state
  let ghostSlide = 3;
  let ghostAlpha = 0;
  let ghostRect = [0.07, 0.72, 0.19, 0.16];

  function triggerGhost(nx, ny, slideIdx) {
    ghostSlide = slideIdx;
    ghostAlpha = 0.92;
    const gw = 0.21;
    const gh = 0.155;
    // Place subtly near cursor quadrant (upper-left, top, or lower-left behind Design)
    const gx = Math.max(0.03, Math.min(0.75, nx - gw * 0.5));
    const gy = Math.max(0.32, Math.min(0.82, ny - gh * 0.5));
    ghostRect = [gx, gy, gw, gh];
  }

  function resize() {
    const rect = heroSection.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    aspect = width / height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
  }

  function onPointerMove(e) {
    if (reducedMotion) return;
    const rect = heroSection.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = 1.0 - (e.clientY - rect.top) / Math.max(1, rect.height);

    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
      insideHero = false;
      return;
    }

    if (!hasMoved || !insideHero) {
      smoothMouse.x = nx;
      smoothMouse.y = ny;
      lastSmooth.x = nx;
      lastSmooth.y = ny;
      hasMoved = true;
    }
    insideHero = true;
    targetMouse.x = nx;
    targetMouse.y = ny;
  }

  function onPointerLeave() {
    insideHero = false;
  }

  function render(now) {
    if (!isVisible) {
      rafId = null;
      return;
    }

    const time = (now - startTime) * 0.001;
    let speed = 0;
    let velX = 0;
    let velY = 0;

    if (hasMoved && !reducedMotion) {
      lastSmooth.x = smoothMouse.x;
      lastSmooth.y = smoothMouse.y;
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.16;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.16;
      velX = smoothMouse.x - lastSmooth.x;
      velY = smoothMouse.y - lastSmooth.y;
      speed = Math.hypot(velX * aspect, velY);
    }

    if (speed > 0.0012) {
      idleTimer = 0;
      travelAccum += speed;

      // Smoothly bring the centerpiece card in as water activates
      cardPresence += (1.0 - cardPresence) * 0.14;

      // Subtle erosion ripples as cursor glides across the card
      const targetErode = Math.min(0.85, 0.15 + (travelAccum / 0.95) * 0.65);
      cardErode += (targetErode - cardErode) * 0.1;

      // Gentle magnetic micro-shift following cursor quadrant (keeps centerpiece anchored over Soren Veld)
      const desiredOffX = (smoothMouse.x - 0.5) * 0.08;
      const desiredOffY = (smoothMouse.y - 0.65) * 0.05;
      cardOffsetX += (desiredOffX - cardOffsetX) * 0.05;
      cardOffsetY += (desiredOffY - cardOffsetY) * 0.05;

      // When cursor travels enough distance, erode & swap to next studio project + spawn blurred peripheral ghost!
      if (travelAccum > 1.05) {
        const prevSlide = activeSlide;
        activeSlide = (activeSlide + 1) % slideTextures.length;
        travelAccum = 0;
        cardPresence = 0.28; // Fresh organic water re-emergence
        cardErode = 0.35;
        triggerGhost(smoothMouse.x, smoothMouse.y, prevSlide);
      }
    } else {
      // Cursor stopped: card erodes organically like evaporating water (forming L-brushstroke then vanishing cleanly)
      idleTimer += 0.016;
      if (idleTimer > 0.35) {
        cardErode += (1.0 - cardErode) * 0.06;
        cardPresence *= 0.945;
        if (cardPresence < 0.01) cardPresence = 0;
      }
    }

    // Smoothly fade blurred peripheral ghost preview
    ghostAlpha *= 0.962;
    if (ghostAlpha < 0.005) ghostAlpha = 0;

    // --- PASS 1: Advect & Inject Domain-Warped Water ---
    gl.bindFramebuffer(gl.FRAMEBUFFER, writeFbo.fbo);
    gl.viewport(0, 0, SIM_W, SIM_H);
    gl.useProgram(simProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(simLoc.aPos);
    gl.vertexAttribPointer(simLoc.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, readFbo.tex);
    gl.uniform1i(simLoc.uPrev, 0);
    gl.uniform2f(simLoc.uTexel, 1 / SIM_W, 1 / SIM_H);
    gl.uniform2f(simLoc.uMouse, smoothMouse.x, smoothMouse.y);
    gl.uniform2f(simLoc.uPrevMouse, lastSmooth.x, lastSmooth.y);
    gl.uniform2f(simLoc.uMouseVel, velX, velY);
    gl.uniform1f(simLoc.uSpeed, speed);
    gl.uniform1f(simLoc.uAspect, aspect);
    gl.uniform1f(simLoc.uTime, time);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    const tmp = readFbo;
    readFbo = writeFbo;
    writeFbo = tmp;

    // --- PASS 2: Composite Water Map + Blurred Ghost + Eroding Centerpiece Card ---
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(displayProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(dispLoc.aPos);
    gl.vertexAttribPointer(dispLoc.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, readFbo.tex);
    gl.uniform1i(dispLoc.uFluid, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, slideTextures[activeSlide]);
    gl.uniform1i(dispLoc.uSlideTex, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, ghostTextures[ghostSlide]);
    gl.uniform1i(dispLoc.uGhostTex, 2);

    // Centerpiece card positioned right over/behind Soren Veld (matches ref 00:03-00:11)
    // Note: WebGL UV y=1 is top of hero, y=0 is bottom of hero (hero is ~150vh tall, so top 100vh is y=0.33..1.0)
    const cw = 0.41;
    const ch = 0.34;
    const cx = 0.35 + cardOffsetX;
    const cy = 0.51 + cardOffsetY;

    gl.uniform4f(dispLoc.uCardRect, cx, cy, cw, ch);
    gl.uniform1f(dispLoc.uCardPresence, cardPresence);
    gl.uniform1f(dispLoc.uCardErode, cardErode);
    gl.uniform4f(dispLoc.uGhostRect, ghostRect[0], ghostRect[1], ghostRect[2], ghostRect[3]);
    gl.uniform1f(dispLoc.uGhostAlpha, ghostAlpha);
    gl.uniform2f(dispLoc.uTexel, 1 / SIM_W, 1 / SIM_H);
    gl.uniform1f(dispLoc.uTime, time);
    gl.uniform1f(dispLoc.uAspect, aspect);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    rafId = requestAnimationFrame(render);
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  heroSection.addEventListener("pointerleave", onPointerLeave);

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    },
    { threshold: 0.01 }
  );
  observer.observe(heroSection);

  rafId = requestAnimationFrame(render);

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      heroSection.removeEventListener("pointerleave", onPointerLeave);
    }
  };
}

function initCanvas2DFallback(canvas, heroSection, reducedMotion) {
  const ctx = canvas.getContext("2d");
  if (!ctx || reducedMotion) return null;
  const resize = () => {
    const r = heroSection.getBoundingClientRect();
    canvas.width = Math.max(1, r.width);
    canvas.height = Math.max(1, r.height);
  };
  resize();
  window.addEventListener("resize", resize);
  return { destroy() { window.removeEventListener("resize", resize); } };
}
