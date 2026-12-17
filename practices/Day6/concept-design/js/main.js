/**
 * VELDWERK — Main Orchestrator
 * Coordinates Preloader, Molten SVG Ink-Blot Reveals, Fluid Hero Canvas,
 * Interactive Capability Tiles, 3D Orbital Gallery, Awards Clip-Preview,
 * Live Split Clock, Magnetic Social Circles, Stepped Curtain Menu, & Drawer.
 */

import { PROJECTS, renderProjectArt, renderAwardBadge } from "./artwork-factory.js";
import { initFluidCursor } from "./fluid-cursor.js";
import { initOrbitalGallery } from "./orbital-gallery.js";
import { initSculpturePortrait } from "./sculpture-portrait.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================================
   1. PRELOADER (00% -> 100%)
   ========================================================================== */
function runPreloader(onComplete) {
  const preloader = document.getElementById("preloader");
  const counterEl = document.getElementById("preloaderCounter");
  if (!preloader || !counterEl || reducedMotion) {
    preloader?.classList.add("is-done");
    document.body.classList.remove("is-loading");
    onComplete?.();
    return;
  }

  requestAnimationFrame(() => preloader.classList.add("is-active"));

  const duration = 1150;
  const start = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    // Quintic ease-out for editorial cadence
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(eased * 100);
    counterEl.textContent = `${String(val).padStart(2, "0")}%`;

    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      setTimeout(() => {
        preloader.classList.add("is-done");
        document.body.classList.remove("is-loading");
        onComplete?.();
      }, 200);
    }
  }

  requestAnimationFrame(tick);
}

/* ==========================================================================
   2. MOLTEN SVG INK-BLOT TEXT REVEAL ENGINE
   Each `.ink-reveal` gets a temporary cloned SVG gooey threshold filter
   whose Gaussian blur stdDeviation animates 14 -> 0 so typography coalesces
   from liquid black ink blobs into razor-sharp Swiss letterforms.
   ========================================================================== */
function initInkReveals() {
  const elements = Array.from(document.querySelectorAll("[data-ink-reveal]"));
  const svgDefs = document.querySelector(".svg-defs defs");
  if (!elements.length) return { triggerImmediate() {} };

  function animateInkIn(el) {
    if (el.dataset.inkDone === "1") return;
    el.dataset.inkDone = "1";

    if (reducedMotion || !svgDefs) {
      el.classList.add("is-revealed");
      return;
    }

    const filterId = `ink-filter-${Math.random().toString(36).slice(2, 9)}`;
    const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
    filter.setAttribute("id", filterId);
    filter.setAttribute("color-interpolation-filters", "sRGB");
    filter.setAttribute("x", "-20%");
    filter.setAttribute("y", "-45%");
    filter.setAttribute("width", "140%");
    filter.setAttribute("height", "190%");

    const blur = document.createElementNS("http://www.w3.org/2000/svg", "feGaussianBlur");
    blur.setAttribute("in", "SourceGraphic");
    blur.setAttribute("stdDeviation", "14");
    blur.setAttribute("result", "blur");

    const matrix = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
    matrix.setAttribute("in", "blur");
    matrix.setAttribute("mode", "matrix");
    matrix.setAttribute(
      "values",
      "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"
    );

    filter.appendChild(blur);
    filter.appendChild(matrix);
    svgDefs.appendChild(filter);

    el.style.filter = `url(#${filterId})`;
    el.style.opacity = "1";

    const duration = 920;
    const start = performance.now();

    function frame(now) {
      const p = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - p, 3);
      const std = Math.max(0, 14 * (1 - ease));
      const ty = 24 * (1 - ease);
      const sy = 1 + 0.1 * (1 - ease);

      blur.setAttribute("stdDeviation", std.toFixed(2));
      el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scaleY(${sy.toFixed(3)})`;

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        // Clean up filter so final Swiss typography renders with native subpixel crispness
        el.style.filter = "none";
        el.style.transform = "";
        el.classList.add("is-revealed");
        filter.remove();
      }
    }

    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateInkIn(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
  );

  elements.forEach((el) => {
    if (el.dataset.inkReveal !== "immediate") {
      observer.observe(el);
    }
  });

  return {
    triggerImmediate() {
      elements
        .filter((el) => el.dataset.inkReveal === "immediate")
        .forEach((el) => animateInkIn(el));
    }
  };
}

/* ==========================================================================
   3. STEPPED ARCHITECTURAL CURTAIN MENU + TEXT SCRAMBLE
   ========================================================================== */
function initSteppedMenu() {
  const toggleBtn = document.getElementById("menuToggle");
  const labelSpan = toggleBtn?.querySelector(".menu-pill__label");
  const menu = document.getElementById("steppedMenu");
  const backdrop = document.getElementById("menuBackdrop");
  const navLinks = document.querySelectorAll("[data-nav-link]");
  if (!toggleBtn || !menu) return;

  let isOpen = false;

  function setMenu(open) {
    isOpen = open;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    toggleBtn.setAttribute("aria-expanded", String(open));
    if (labelSpan) {
      labelSpan.textContent = open
        ? labelSpan.dataset.closeText
        : labelSpan.dataset.openText;
    }
  }

  toggleBtn.addEventListener("click", () => setMenu(!isOpen));
  backdrop?.addEventListener("click", () => setMenu(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) setMenu(false);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenu(false));

    // Kinetic monospace scramble micro-effect on stepped card hover
    const titleEl = link.querySelector("[data-scramble]");
    if (titleEl && !reducedMotion) {
      const targetText = titleEl.dataset.scramble;
      const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ·+01";
      let timer = null;

      link.addEventListener("mouseenter", () => {
        let iter = 0;
        clearInterval(timer);
        timer = setInterval(() => {
          titleEl.textContent = targetText
            .split("")
            .map((char, idx) =>
              idx < iter
                ? targetText[idx]
                : glyphs[Math.floor(Math.random() * glyphs.length)]
            )
            .join("");
          iter += 0.45;
          if (iter >= targetText.length) {
            titleEl.textContent = targetText;
            clearInterval(timer);
          }
        }, 28);
      });
    }
  });
}

/* ==========================================================================
   4. INTERACTIVE CAPABILITY TILES
   ========================================================================== */
function initCapabilityTiles() {
  const tiles = Array.from(document.querySelectorAll(".cap-tile"));
  const readout = document.getElementById("activeCapability");
  if (!tiles.length || !readout) return;

  tiles.forEach((tile, idx) => {
    const activate = () => {
      tiles.forEach((t) => t.classList.remove("is-active"));
      tile.classList.add("is-active");
      const num = String(idx + 1).padStart(2, "0");
      readout.textContent = `${num} / ${tile.dataset.cap}`;
    };
    tile.addEventListener("mouseenter", activate);
    tile.addEventListener("focus", activate);
    tile.addEventListener("click", activate);
  });
}

/* ==========================================================================
   5. AWARDS & RECOGNITIONS HOVER CLIP-PREVIEW
   ========================================================================== */
function initAwardsPreview() {
  const wrap = document.getElementById("awardsTableWrap");
  const list = document.getElementById("awardsList");
  const preview = document.getElementById("awardPreview");
  const canvas = document.getElementById("awardPreviewCanvas");
  if (!wrap || !list || !preview || !canvas) return;

  const ctx = canvas.getContext("2d");
  const rows = Array.from(list.querySelectorAll(".award-row"));

  rows.forEach((row) => {
    row.addEventListener("mouseenter", () => {
      const wrapRect = wrap.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const targetY = Math.max(
        -24,
        Math.min(wrapRect.height - 205, rowRect.top - wrapRect.top - 78)
      );

      renderAwardBadge(ctx, canvas.width, canvas.height, {
        year: row.dataset.year || "26",
        project: row.dataset.project || "veldwerk",
        org: row.dataset.org || "Awwwards",
        title: row.dataset.title || "Site of the Day",
        palette: row.dataset.palette || "#141414,#ffffff,#e6d7b0"
      });

      preview.style.setProperty("--preview-y", `${targetY.toFixed(1)}px`);
      preview.classList.add("is-visible");
    });
  });

  list.addEventListener("mouseleave", () => {
    preview.classList.remove("is-visible");
  });
}

/* ==========================================================================
   6. LIVE SPLIT CLOCK, COPY EMAIL & MAGNETIC CIRCLES
   ========================================================================== */
function initLiveClock() {
  const hEl = document.getElementById("clockHours");
  const mEl = document.getElementById("clockMinutes");
  if (!hEl || !mEl) return;

  function update() {
    const now = new Date();
    hEl.textContent = String(now.getHours()).padStart(2, "0");
    mEl.textContent = String(now.getMinutes()).padStart(2, "0");
  }

  update();
  setInterval(update, 10000);
}

function initCopyEmail() {
  const btn = document.getElementById("copyEmailBtn");
  const toast = document.getElementById("copyToast");
  if (!btn || !toast) return;

  btn.addEventListener("click", async () => {
    const email = btn.dataset.email || btn.textContent.trim();
    try {
      await navigator.clipboard?.writeText(email);
    } catch {
      // Fallback silently if clipboard API blocked in non-HTTPS context
    }
    toast.classList.add("is-shown");
    setTimeout(() => toast.classList.remove("is-shown"), 1800);
  });
}

function initMagneticButtons() {
  if (reducedMotion) return;
  const targets = document.querySelectorAll("[data-magnetic]");

  targets.forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.34;
      const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.34;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "translate3d(0, 0, 0)";
    });
  });
}

/* ==========================================================================
   7. SCROLL PROGRESS & WATERMARK UNITING TRANSITION
   ========================================================================== */
function initScrollChrome() {
  const progressBar = document.getElementById("scrollProgress");
  const watermarks = document.getElementById("edgeWatermarks");
  const footer = document.getElementById("siteFooter");

  function onScroll() {
    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, (window.scrollY / maxScroll) * 100);
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (watermarks && footer) {
    const footerObs = new IntersectionObserver(
      (entries) => {
        watermarks.classList.toggle("is-hidden", entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.2 }
    );
    footerObs.observe(footer);
  }
}

/* ==========================================================================
   8. PROJECT QUICK-VIEW DRAWER
   ========================================================================== */
function initProjectDrawer() {
  const drawer = document.getElementById("projectDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const closeBtn = document.getElementById("drawerClose");
  const metaEl = document.getElementById("drawerMeta");
  const titleEl = document.getElementById("drawerTitle");
  const descEl = document.getElementById("drawerDesc");
  const tagsEl = document.getElementById("drawerTags");
  const canvas = document.getElementById("drawerCanvas");
  const openArchiveBtn = document.getElementById("openArchiveBtn");

  if (!drawer || !canvas) return { open() {} };

  const ctx = canvas.getContext("2d");

  function open(project) {
    if (!project) return;
    metaEl.textContent = `${String(project.id).padStart(2, "0")} / ${project.year} — ${project.category}`;
    titleEl.textContent = project.title;
    descEl.textContent = project.desc;
    tagsEl.innerHTML = project.tags
      .map((tag) => `<span class="project-tag">${tag}</span>`)
      .join("");

    renderProjectArt(ctx, canvas.width, canvas.height, project, project.id);
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function close() {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
  }

  backdrop?.addEventListener("click", close);
  closeBtn?.addEventListener("click", close);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) close();
  });

  openArchiveBtn?.addEventListener("click", () => open(PROJECTS[0]));

  return { open, close };
}

/* ==========================================================================
   BOOTSTRAP
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const inkController = initInkReveals();
  const drawerController = initProjectDrawer();

  initSteppedMenu();
  initCapabilityTiles();
  initAwardsPreview();
  initLiveClock();
  initCopyEmail();
  initMagneticButtons();
  initScrollChrome();

  initFluidCursor(
    document.getElementById("heroFluidCanvas"),
    document.getElementById("hero")
  );

  initOrbitalGallery({
    canvas: document.getElementById("orbitalCanvas"),
    stage: document.getElementById("workStage"),
    headline: document.getElementById("workHeadline"),
    hud: document.getElementById("orbitalHud"),
    onSelectProject: (project) => drawerController.open(project)
  });

  initSculpturePortrait(document.getElementById("sculptureCanvas"));

  runPreloader(() => {
    inkController.triggerImmediate();
  });
});
