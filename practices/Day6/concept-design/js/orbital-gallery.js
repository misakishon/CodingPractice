/**
 * 3D Fibonacci Orbital Sphere Work Gallery ("Work 24-26")
 * True perspective projection with Golden-Spiral spherical distribution,
 * atmospheric depth fading, inertial drag orbit, scroll-linked headline split,
 * and click-to-inspect project drawer integration.
 */

import { PROJECTS, renderProjectArt } from "./artwork-factory.js";

export function initOrbitalGallery({ canvas, stage, headline, hud, onSelectProject }) {
  if (!canvas || !stage) return null;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");

  const hudIndex = hud?.querySelector("#hudIndex");
  const hudTitle = hud?.querySelector("#hudTitle");
  const hudYear = hud?.querySelector("#hudYear");
  const leftWord = headline?.querySelector(".work-headline__left");
  const rightWord = headline?.querySelector(".work-headline__right");

  // Pre-render each project card at crisp high-DPI canvas texture
  const cards = PROJECTS.map((project, i) => {
    const tex = document.createElement("canvas");
    // Varied editorial aspect ratios (portrait, landscape, square) just like reference 00:31-00:36
    const aspectChoices = [
      [260, 175],
      [185, 250],
      [230, 165],
      [215, 215]
    ];
    const [tw, th] = aspectChoices[i % aspectChoices.length];
    tex.width = tw;
    tex.height = th;
    renderProjectArt(tex.getContext("2d"), tw, th, project, i);

    // Fibonacci sphere coordinates (uniform spherical distribution)
    const count = PROJECTS.length;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    return {
      project,
      tex,
      baseW: tw * 0.52,
      baseH: th * 0.52,
      x0: Math.sin(phi) * Math.cos(theta),
      y0: Math.cos(phi),
      z0: Math.sin(phi) * Math.sin(theta),
      screen: { x: 0, y: 0, w: 0, h: 0, z: 0 }
    };
  });

  let width = 0;
  let height = 0;
  let dpr = 1;
  let radius = 240;
  let rafId = null;
  let isVisible = false;

  // Rotation & physics state
  let rotY = 0.4;
  let rotX = 0.16;
  let velY = reducedMotion ? 0 : 0.0042;
  let velX = 0;
  let isDragging = false;
  let dragMoved = 0;
  let lastPointer = { x: 0, y: 0 };
  let hoveredCard = null;
  let pointerPos = { x: -9999, y: -9999 };
  let lastScrollY = window.scrollY;

  function resize() {
    const rect = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    radius = Math.min(width * 0.25, height * 0.36, 265);
  }

  function updateHeadlineSplit() {
    if (!leftWord || !rightWord) return;
    const rect = stage.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    // Progress 0 when approaching center -> 1 when centered in viewport
    const centerDist = Math.abs(rect.top + rect.height * 0.5 - vh * 0.5);
    const proximity = Math.max(0, 1 - centerDist / (vh * 0.85));
    const spread = Math.min(width * 0.27, 340) * (0.35 + proximity * 0.65);

    leftWord.style.transform = `translate3d(${-spread.toFixed(1)}px, 0, 0)`;
    rightWord.style.transform = `translate3d(${spread.toFixed(1)}px, 0, 0)`;
  }

  function onScroll() {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;
    lastScrollY = currentY;
    if (!reducedMotion && isVisible) {
      velY += delta * 0.00018;
    }
    updateHeadlineSplit();
  }

  function onPointerDown(e) {
    isDragging = true;
    dragMoved = 0;
    lastPointer = { x: e.clientX, y: e.clientY };
    stage.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointerPos.x = e.clientX - rect.left;
    pointerPos.y = e.clientY - rect.top;

    if (isDragging) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      dragMoved += Math.hypot(dx, dy);
      velY = dx * 0.0038;
      velX = dy * 0.0028;
      rotY += velY;
      rotX = Math.max(-1.0, Math.min(1.0, rotX + velX));
      lastPointer = { x: e.clientX, y: e.clientY };
    }
  }

  function onPointerUp(e) {
    if (isDragging && dragMoved < 8 && hoveredCard && onSelectProject) {
      onSelectProject(hoveredCard.project);
    }
    isDragging = false;
    stage.releasePointerCapture?.(e.pointerId);
  }

  function onPointerLeave() {
    pointerPos.x = -9999;
    pointerPos.y = -9999;
    isDragging = false;
  }

  function render() {
    if (!isVisible) {
      rafId = null;
      return;
    }

    // Apply momentum & calm ambient orbit
    if (!isDragging) {
      const baseSpeed = hoveredCard || reducedMotion ? 0.0008 : 0.0036;
      velY += (baseSpeed - velY) * 0.04;
      velX *= 0.92;
      rotY += velY;
      rotX = Math.max(-0.85, Math.min(0.85, rotX + velX));
    }

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const fov = 760;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    // Project all cards into 3D space
    const projected = cards.map((card) => {
      // Rotate around Y
      const x1 = card.x0 * cosY - card.z0 * sinY;
      const z1 = card.z0 * cosY + card.x0 * sinY;
      // Rotate around X
      const y2 = card.y0 * cosX - z1 * sinX;
      const z2 = z1 * cosX + card.y0 * sinX;

      const px = x1 * radius;
      const py = y2 * radius;
      const pz = z2 * radius;

      const scale = fov / (fov - pz);
      const sx = cx + px * scale;
      const sy = cy + py * scale;

      // Subtle foreshortening width based on orbital normal angle (matching reference cards curving along sphere)
      const facing = Math.max(0.28, 0.55 + Math.abs(z2) * 0.45);
      const w = card.baseW * scale * facing;
      const h = card.baseH * scale;

      card.screen = { x: sx, y: sy, w, h, z: z2 };

      return { card, sx, sy, w, h, z2, scale };
    });

    // Sort back-to-front (painter's algorithm)
    projected.sort((a, b) => a.z2 - b.z2);

    // Hit-test topmost foreground card under cursor
    let foundHover = null;
    for (let i = projected.length - 1; i >= 0; i--) {
      const p = projected[i];
      if (
        p.z2 > -0.15 &&
        pointerPos.x >= p.sx - p.w * 0.5 &&
        pointerPos.x <= p.sx + p.w * 0.5 &&
        pointerPos.y >= p.sy - p.h * 0.5 &&
        pointerPos.y <= p.sy + p.h * 0.5
      ) {
        foundHover = p.card;
        break;
      }
    }

    if (foundHover !== hoveredCard) {
      hoveredCard = foundHover;
      stage.style.cursor = hoveredCard ? "pointer" : isDragging ? "grabbing" : "grab";
      if (hoveredCard && hudTitle && hudIndex && hudYear) {
        hudIndex.textContent = `${String(hoveredCard.project.id).padStart(2, "0")} / ${PROJECTS.length}`;
        hudTitle.textContent = `${hoveredCard.project.title} — ${hoveredCard.project.category}`;
        hudYear.textContent = hoveredCard.project.year;
      } else if (hudTitle && hudIndex && hudYear) {
        hudIndex.textContent = `01 / ${PROJECTS.length}`;
        hudTitle.textContent = "Drag sphere to orbit archive";
        hudYear.textContent = "2024–2026";
      }
    }

    // Draw sorted cards with atmospheric depth fog (far cards faded white-mist, near cards crisp)
    for (const p of projected) {
      const depthNorm = (p.z2 + 1) * 0.5; // 0 (far back) .. 1 (front)
      const isHovered = hoveredCard === p.card;
      const alpha = isHovered ? 1 : 0.14 + Math.pow(depthNorm, 1.55) * 0.86;
      const drawW = isHovered ? p.w * 1.12 : p.w;
      const drawH = isHovered ? p.h * 1.12 : p.h;

      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha);

      if (depthNorm > 0.55) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.14)";
        ctx.shadowBlur = isHovered ? 28 : 14;
        ctx.shadowOffsetY = isHovered ? 12 : 6;
      }

      ctx.drawImage(p.card.tex, p.sx - drawW * 0.5, p.sy - drawH * 0.5, drawW, drawH);

      // Subtle misty veil for far hemisphere cards so they blend seamlessly into white canvas
      if (depthNorm < 0.45 && !isHovered) {
        ctx.shadowColor = "transparent";
        ctx.fillStyle = `rgba(255, 255, 255, ${((0.45 - depthNorm) * 1.3).toFixed(3)})`;
        ctx.fillRect(p.sx - drawW * 0.5, p.sy - drawH * 0.5, drawW, drawH);
      }

      if (isHovered) {
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#0a0a0a";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.sx - drawW * 0.5, p.sy - drawH * 0.5, drawW, drawH);
      }

      ctx.restore();
    }

    rafId = requestAnimationFrame(render);
  }

  resize();
  updateHeadlineSplit();
  window.addEventListener("resize", () => {
    resize();
    updateHeadlineSplit();
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointerleave", onPointerLeave);

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    },
    { threshold: 0.02 }
  );
  observer.observe(stage);

  // Render one crisp initial frame even before scrolling into view
  isVisible = true;
  render();
  isVisible = false;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    }
  };
}
