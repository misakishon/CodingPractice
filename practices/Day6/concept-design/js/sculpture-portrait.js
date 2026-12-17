/**
 * Generative Iridescent Topographic Portrait Sculpture
 * Renders inside the dark vertical frame flanked by the live split clock
 * ( HH : [sculpture] : MM ), reacting smoothly to cursor angle.
 */

export function initSculpturePortrait(canvas) {
  if (!canvas) return null;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");

  let rafId = null;
  let isVisible = false;
  let time = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let tiltX = 0;
  let tiltY = 0;

  function onPointerMove(e) {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetTiltX = nx * 0.45;
    targetTiltY = ny * 0.35;
  }

  function render() {
    if (!isVisible) {
      rafId = null;
      return;
    }

    if (!reducedMotion) {
      time += 0.018;
    }

    tiltX += (targetTiltX - tiltX) * 0.07;
    tiltY += (targetTiltY - tiltY) * 0.07;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;

    // Sculptural contour rings approximating a stylized cyber-classical bust silhouette
    const slices = 38;
    for (let i = 0; i < slices; i++) {
      const v = i / (slices - 1); // 0 top .. 1 bottom
      const yBase = h * 0.16 + v * h * 0.68;

      // Head / jaw / neck silhouette profile curve
      let profileR = 0;
      if (v < 0.22) {
        profileR = Math.sin((v / 0.22) * (Math.PI * 0.5)) * 46;
      } else if (v < 0.62) {
        profileR = 46 - Math.pow((v - 0.22) / 0.4, 1.5) * 16;
      } else if (v < 0.78) {
        profileR = 30 - ((v - 0.62) / 0.16) * 14;
      } else {
        profileR = 16 + ((v - 0.78) / 0.22) * 10;
      }

      const steps = 42;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const theta = (s / steps) * Math.PI * 2;
        const n =
          Math.sin(theta * 3 + v * 7 + time) * 4.5 +
          Math.cos(theta * 2 - v * 5 - time * 0.8) * 3.2;

        // Subtle brow/cheek facial relief on front hemisphere
        const frontFace = Math.max(0, Math.cos(theta - tiltX));
        const relief = frontFace * Math.sin(v * Math.PI * 3) * 5.5;

        const r = Math.max(4, profileR + n + relief);
        const px = cx + Math.sin(theta + tiltX * 1.4) * r * 1.02;
        const py = yBase + Math.cos(theta) * (r * 0.18 + tiltY * 14);

        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      // Iridescent amber / cobalt / bone contour palette echoing reference frame 00:45-00:46
      const hueMix = Math.sin(v * Math.PI * 2.4 + time * 0.7);
      if (hueMix > 0.35) {
        ctx.strokeStyle = `rgba(218, 148, 72, ${(0.28 + frontGlow(v) * 0.55).toFixed(2)})`;
      } else if (hueMix < -0.25) {
        ctx.strokeStyle = `rgba(74, 134, 232, ${(0.25 + frontGlow(v) * 0.55).toFixed(2)})`;
      } else {
        ctx.strokeStyle = `rgba(236, 234, 226, ${(0.18 + frontGlow(v) * 0.45).toFixed(2)})`;
      }

      ctx.lineWidth = 1.15;
      ctx.stroke();
    }

    // Minimal optical eye highlights matching hero silhouette motif
    const eyeY = cy - h * 0.05 + tiltY * 10;
    const eyeShift = tiltX * 16;
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.ellipse(cx - 14 + eyeShift, eyeY, 5.5, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 14 + eyeShift, eyeY, 5.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    rafId = requestAnimationFrame(render);
  }

  function frontGlow(v) {
    return Math.sin(v * Math.PI);
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    },
    { threshold: 0.05 }
  );
  observer.observe(canvas);

  // Draw one initial frame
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
      window.removeEventListener("pointermove", onPointerMove);
    }
  };
}
