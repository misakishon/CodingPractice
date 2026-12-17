/**
 * Procedural Swiss & Editorial Artwork Factory
 * Generates crisp, high-contrast studio mockups, posters, UI frames,
 * and award badges onto offscreen canvases (zero external asset failures).
 */

export const PROJECTS = [
  {
    id: 1,
    title: "Veldwerk '26",
    year: "2026",
    category: "Editorial Portfolio",
    tags: ["Swiss Grid", "WebGL", "Motion"],
    desc: "Monochrome kinetic identity system combining fluid cursor masks, molten ink typography, and 3D spatial archive browsing.",
    style: "swiss-red"
  },
  {
    id: 2,
    title: "Formlab OS",
    year: "2026",
    category: "Product Interface",
    tags: ["Design System", "Dark UI", "React"],
    desc: "Modular workspace control panel designed for creative engineering teams with real-time shader telemetry.",
    style: "dark-dashboard"
  },
  {
    id: 3,
    title: "Kinetik Mobile",
    year: "2025",
    category: "iOS Experience",
    tags: ["Mobile UX", "Spatial Audio", "Brand"],
    desc: "Triple-surface adaptive mobile product suite with warm tactile lighting and frictionless gesture navigation.",
    style: "mobile-trio"
  },
  {
    id: 4,
    title: "Monolith Gallery",
    year: "2025",
    category: "Digital Exhibition",
    tags: ["Typography", "Three.js", "Curatorial"],
    desc: "Architectural digital museum showcasing brutalist photography through minimal spatial transitions.",
    style: "brutalist-mono"
  },
  {
    id: 5,
    title: "Aether Synth",
    year: "2025",
    category: "Audio Tooling",
    tags: ["WebAudio", "Canvas", "Hardware UI"],
    desc: "Browser-native granular synthesizer inspired by Dieter Rams industrial hardware ergonomics.",
    style: "grid-matrix"
  },
  {
    id: 6,
    title: "Nordic Type Foundry",
    year: "2025",
    category: "Type Specimen",
    tags: ["Variable Fonts", "Editorial", "Commerce"],
    desc: "Interactive neo-grotesque specimen platform with live optical-size interpolation and print proofs.",
    style: "type-specimen"
  },
  {
    id: 7,
    title: "Solstice Finance",
    year: "2024",
    category: "Fintech Platform",
    tags: ["Product Design", "Data Viz", "Design Ops"],
    desc: "Clarity-first treasury interface reducing dense multi-currency workflows into calm typographic tables.",
    style: "dark-dashboard"
  },
  {
    id: 8,
    title: "Kuro Architecture",
    year: "2024",
    category: "Studio Website",
    tags: ["Art Direction", "GSAP", "Minimalism"],
    desc: "Quiet architectural portfolio built on 1px structural hairlines and generous editorial negative space.",
    style: "swiss-red"
  },
  {
    id: 9,
    title: "Vektor Lab",
    year: "2024",
    category: "Creative Tool",
    tags: ["WebGL", "Shaders", "Shaders"],
    desc: "Parametric curve & fluid displacement playground for interactive brand systems.",
    style: "optical-ring"
  },
  {
    id: 10,
    title: "Onyx Sound",
    year: "2026",
    category: "Brand & Web",
    tags: ["3D", "Interactive", "Identity"],
    desc: "Acoustic brand launch featuring sculptural sound-reactive forms and tactile dark hardware renders.",
    style: "mobile-trio"
  },
  {
    id: 11,
    title: "Atelier Raume",
    year: "2025",
    category: "Editorial Store",
    tags: ["E-Commerce", "Typography", "Motion"],
    desc: "Curated furniture archive pairing calm Swiss indices with fluid hover inspection cards.",
    style: "brutalist-mono"
  },
  {
    id: 12,
    title: "Pulse Metrics",
    year: "2024",
    category: "Analytics Engine",
    tags: ["UI Engineering", "Performance", "Design"],
    desc: "Sub-millisecond observability dashboard engineered for zero visual clutter.",
    style: "grid-matrix"
  },
  {
    id: 13,
    title: "Chrono Index",
    year: "2026",
    category: "Interactive Archive",
    tags: ["Time", "Editorial", "Code"],
    desc: "Living chronological archive connecting Swiss print heritage with realtime browser typography.",
    style: "type-specimen"
  },
  {
    id: 14,
    title: "Sora Studio",
    year: "2025",
    category: "Creative Agency",
    tags: ["Art Direction", "WebGL", "UX"],
    desc: "Bespoke digital flagship for an independent Zurich motion and brand direction practice.",
    style: "optical-ring"
  },
  {
    id: 15,
    title: "Forma Print",
    year: "2024",
    category: "Publication",
    tags: ["Editorial", "Grid", "Web"],
    desc: "Digital companion to a quarterly monograph on contemporary computational typography.",
    style: "swiss-red"
  },
  {
    id: 16,
    title: "Helios Camera",
    year: "2025",
    category: "Hardware Launch",
    tags: ["Product", "Motion", "3D"],
    desc: "Interactive optical engineering story built around crisp monochrome product silhouettes.",
    style: "dark-dashboard"
  },
  {
    id: 17,
    title: "Miras App",
    year: "2026",
    category: "Mobile Companion",
    tags: ["iOS", "Design System", "Prototype"],
    desc: "Calm personal curation app with liquid transitions and high-contrast nocturnal mode.",
    style: "mobile-trio"
  },
  {
    id: 18,
    title: "Null Space",
    year: "2024",
    category: "Experiment",
    tags: ["Shader", "Typography", "Lab"],
    desc: "Series of kinetic ink-threshold experiments exploring physical print artifacts in the browser.",
    style: "brutalist-mono"
  }
];

/**
 * Draw a crisp studio mockup card onto any 2D canvas context
 */
export function renderProjectArt(ctx, w, h, project, seedOffset = 0) {
  const s = project.style;
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  if (s === "swiss-red") {
    // High-contrast Swiss frame: dark bezel + crisp white editorial sheet with red bold headline
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, w, h);

    const pad = w * 0.085;
    ctx.fillStyle = "#fafaf8";
    ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);

    // Hairline red grid
    ctx.strokeStyle = "rgba(218, 41, 28, 0.35)";
    ctx.lineWidth = Math.max(1, w * 0.003);
    ctx.beginPath();
    ctx.moveTo(w * 0.38, pad);
    ctx.lineTo(w * 0.38, h - pad);
    ctx.moveTo(pad, h * 0.42);
    ctx.lineTo(w - pad, h * 0.42);
    ctx.stroke();

    // Red index dot
    ctx.fillStyle = "#da291c";
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.42, w * 0.015, 0, Math.PI * 2);
    ctx.fill();

    // Giant Swiss Red Wordmark
    ctx.fillStyle = "#da291c";
    ctx.font = `700 ${Math.round(w * 0.145)}px "Helvetica Neue", Arial, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(project.title.toLowerCase().slice(0, 10), pad * 1.45, h * 0.68);

    // Micro caption
    ctx.fillStyle = "#111111";
    ctx.font = `500 ${Math.round(w * 0.032)}px monospace`;
    ctx.fillText(`0${(project.id % 9) + 1} — ${project.year}`, pad * 1.45, pad * 1.9);
  } else if (s === "dark-dashboard") {
    // Sleek dark-mode macOS / system preferences card inspired by reference 00:02-00:03
    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, w, h);

    // Subtle radial spotlight
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, "rgba(255,255,255,0.08)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Inner dark modal window
    const wx = w * 0.14;
    const wy = h * 0.16;
    const ww = w * 0.72;
    const wh = h * 0.68;
    ctx.fillStyle = "#161618";
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = Math.max(1, w * 0.003);
    roundRect(ctx, wx, wy, ww, wh, w * 0.03);
    ctx.fill();
    ctx.stroke();

    // Sidebar + controls
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(wx, wy, ww * 0.28, wh);

    // Window traffic dots
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? "#ff5f56" : i === 1 ? "#ffbd2e" : "#27c93f";
      ctx.beginPath();
      ctx.arc(wx + w * 0.045 + i * w * 0.025, wy + h * 0.055, w * 0.008, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active blue toggle + sleek UI bars
    ctx.fillStyle = "#2b7fff";
    roundRect(ctx, wx + ww * 0.78, wy + wh * 0.22, ww * 0.12, wh * 0.08, wh * 0.04);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(wx + ww * 0.87, wy + wh * 0.26, wh * 0.032, 0, Math.PI * 2);
    ctx.fill();

    // Skeleton UI rows
    for (let r = 0; r < 4; r++) {
      const ry = wy + wh * (0.24 + r * 0.15);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(wx + ww * 0.35, ry, ww * (0.34 - r * 0.03), Math.max(2, h * 0.016));
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(wx + ww * 0.35, ry + h * 0.036, ww * 0.48, Math.max(1, h * 0.008));
    }

    // Floating monochrome glyph badge
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(w * 0.045)}px "Helvetica Neue", sans-serif`;
    ctx.fillText(project.title.toUpperCase().slice(0, 12), wx + ww * 0.05, wy + wh * 0.88);
  } else if (s === "mobile-trio") {
    // Dramatic dark studio showcase with 3 illuminated iPhone mockups (echoing 01:10)
    ctx.fillStyle = "#070708";
    ctx.fillRect(0, 0, w, h);

    const cardW = w * 0.24;
    const cardH = h * 0.72;
    const accents = [
      ["#d4a34a", "#261909"],
      ["#7b52c9", "#140e24"],
      ["#d96b38", "#21100a"]
    ];

    for (let i = 0; i < 3; i++) {
      const cx = w * (0.13 + i * 0.25);
      const cy = h * (i === 1 ? 0.11 : 0.17);
      const [hi, lo] = accents[(i + seedOffset) % 3];

      const g = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
      g.addColorStop(0, hi);
      g.addColorStop(0.55, lo);
      g.addColorStop(1, "#0b0b0c");

      ctx.fillStyle = g;
      roundRect(ctx, cx, cy, cardW, cardH, w * 0.036);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = Math.max(1, w * 0.004);
      ctx.stroke();

      // Dynamic Island notch
      ctx.fillStyle = "#000000";
      roundRect(ctx, cx + cardW * 0.32, cy + cardH * 0.045, cardW * 0.36, cardH * 0.04, cardH * 0.02);
      ctx.fill();

      // Crisp screen typography
      ctx.fillStyle = "#ffffff";
      ctx.font = `600 ${Math.round(w * 0.036)}px "Helvetica Neue", sans-serif`;
      ctx.fillText(i === 0 ? "09:41" : i === 1 ? "PRO" : "LIVE", cx + cardW * 0.14, cy + cardH * 0.32);

      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.fillRect(cx + cardW * 0.14, cy + cardH * 0.76, cardW * 0.72, Math.max(2, h * 0.015));
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fillRect(cx + cardW * 0.14, cy + cardH * 0.83, cardW * 0.45, Math.max(2, h * 0.012));
    }
  } else if (s === "brutalist-mono") {
    // High-contrast monochrome Swiss editorial layout
    ctx.fillStyle = "#0e0e0e";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#f4f4f1";
    ctx.fillRect(w * 0.07, h * 0.09, w * 0.52, h * 0.82);

    // Bold black geometric sculpture inside white card
    ctx.fillStyle = "#0e0e0e";
    ctx.beginPath();
    ctx.arc(w * 0.33, h * 0.46, Math.min(w, h) * 0.19, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4f4f1";
    ctx.fillRect(w * 0.2, h * 0.44, w * 0.26, h * 0.04);

    // Right column stark white typography
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(w * 0.085)}px "Helvetica Neue", sans-serif`;
    ctx.fillText("N°", w * 0.65, h * 0.28);
    ctx.fillText(String(project.id).padStart(2, "0"), w * 0.65, h * 0.44);

    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = `500 ${Math.round(w * 0.032)}px monospace`;
    ctx.fillText(project.year, w * 0.65, h * 0.85);
  } else if (s === "grid-matrix") {
    // Technical hardware / Swiss grid matrix
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, w, h);

    const cols = 6;
    const rows = 4;
    const padX = w * 0.1;
    const padY = h * 0.14;
    const cellW = (w - padX * 2) / cols;
    const cellH = (h - padY * 2) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const active = (r * cols + c + project.id) % 5 === 0;
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 1;
        ctx.strokeRect(padX + c * cellW, padY + r * cellH, cellW, cellH);
        if (active) {
          ctx.fillStyle = r === 1 ? "#ff4d30" : "#ffffff";
          ctx.beginPath();
          ctx.arc(
            padX + c * cellW + cellW * 0.5,
            padY + r * cellH + cellH * 0.5,
            Math.min(cellW, cellH) * 0.26,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }
  } else if (s === "type-specimen") {
    // Editorial white specimen with razor black grotesque letters
    ctx.fillStyle = "#f2f2ef";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = Math.max(1.5, w * 0.008);
    ctx.strokeRect(w * 0.04, h * 0.05, w * 0.92, h * 0.9);

    ctx.fillStyle = "#0a0a0a";
    ctx.font = `700 ${Math.round(w * 0.36)}px "Helvetica Neue", sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText("Aa", w * 0.12, h * 0.53);

    ctx.font = `600 ${Math.round(w * 0.04)}px monospace`;
    ctx.fillText(project.title.toUpperCase(), w * 0.12, h * 0.84);
  } else {
    // optical-ring
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, w, h);

    for (let i = 1; i <= 6; i++) {
      ctx.strokeStyle = i === 3 ? "#e3d5b3" : `rgba(255,255,255,${0.12 + i * 0.12})`;
      ctx.lineWidth = Math.max(1, w * 0.005);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * (0.07 * i), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = `600 ${Math.round(w * 0.05)}px "Helvetica Neue", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(project.title, w * 0.5, h * 0.52);
    ctx.textAlign = "left";
  }

  ctx.restore();
}

/**
 * Draw a tailored award badge preview card (for Awards & Recognitions row hover)
 */
export function renderAwardBadge(ctx, w, h, { year, project, org, title, palette }) {
  const [bg, fg, accent] = palette.split(",");
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, bg);
  grad.addColorStop(1, "#0b0b0c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle geometric ring motif
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.85, h * 0.22, w * 0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.15, h * 0.88, w * 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Top label
  ctx.fillStyle = accent;
  ctx.font = `700 13px monospace`;
  ctx.fillText(`${org.toUpperCase()} — '2${year.slice(-1)}`, 22, 38);

  // Divider
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(22, 52, w - 44, 1);

  // Big award title
  ctx.fillStyle = fg;
  ctx.font = `700 28px "Helvetica Neue", Arial, sans-serif`;
  const words = title.split(" ");
  words.forEach((word, i) => {
    ctx.fillText(word, 22, 118 + i * 32);
  });

  // Project Pill
  ctx.fillStyle = accent;
  roundRect(ctx, 22, h - 86, w - 44, 56, 8);
  ctx.fill();

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `700 16px "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText(project, 36, h - 59);
  ctx.font = `500 11px monospace`;
  ctx.fillText("HONORED RECOGNITION", 36, h - 41);

  ctx.restore();
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
