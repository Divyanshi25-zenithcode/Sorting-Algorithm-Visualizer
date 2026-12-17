(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});

  function createBackgroundController(canvas) {
    if (!canvas || !canvas.getContext) {
      return { setReducedMotion() {}, setTheme() {}, isReducedMotion: () => false, destroy() {} };
    }

    const ctx = canvas.getContext("2d");
    const mql = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reducedMotion = mql ? mql.matches : false;
    let theme =
      document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let lastTime = 0;

    // Light mode: crisp black and very dark charcoal for clear contrast on pastel backgrounds
    const LIGHT_PALETTE = [
      { core: "#111827", glow: "rgba(17, 24, 39, 0.24)" },
      { core: "#1f2937", glow: "rgba(31, 41, 55, 0.22)" },
      { core: "#27272a", glow: "rgba(39, 39, 42, 0.22)" },
      { core: "#0f172a", glow: "rgba(15, 23, 42, 0.24)" }
    ];

    // Dark mode: bright, soft pastel whites, icy blues, and lavender with gentle glow
    const DARK_PALETTE = [
      { core: "#f8fafc", glow: "rgba(248, 250, 252, 0.52)" },
      { core: "#bae6fd", glow: "rgba(147, 197, 253, 0.55)" },
      { core: "#ddd6fe", glow: "rgba(196, 181, 253, 0.55)" },
      { core: "#e0f2fe", glow: "rgba(186, 230, 253, 0.5)" }
    ];

    const stars = [];
    const crystals = [];

    function seedParticles() {
      stars.length = 0;
      crystals.length = 0;
      const area = Math.max(1, width * height);
      const starCount = Math.min(64, Math.max(26, Math.floor(area / 21000)));
      const crystalCount = Math.min(32, Math.max(14, Math.floor(area / 42000)));

      for (let i = 0; i < starCount; i++) {
        // Noticeably larger stars with clear size variation (small accent stars + standout stars)
        const isStandout = i % 5 === 0;
        const radius = isStandout ? 3.8 + Math.random() * 2.2 : 2.0 + Math.random() * 1.9;
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: radius,
          isStandout,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 1.3,
          baseOpacity: isStandout ? 0.62 + Math.random() * 0.26 : 0.44 + Math.random() * 0.28,
          driftX: 2.0 + Math.random() * 5.0,
          driftY: 2.5 + Math.random() * 5.5,
          paletteIndex: i % 4
        });
      }

      for (let i = 0; i < crystalCount; i++) {
        // Larger, clearly visible snow crystals across a natural size range
        const isLarge = i % 4 === 0;
        const size = isLarge ? 13 + Math.random() * 6.5 : 7.5 + Math.random() * 5.5;
        crystals.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.36,
          driftX: 3.5 + Math.random() * 9.5,
          driftY: 7 + Math.random() * 12,
          swayAmp: 4 + Math.random() * 7,
          swayFreq: 0.45 + Math.random() * 0.6,
          swayPhase: Math.random() * Math.PI * 2,
          opacity: isLarge ? 0.48 + Math.random() * 0.22 : 0.36 + Math.random() * 0.22,
          variant: i % 3,
          paletteIndex: (i + 1) % 4
        });
      }
    }

    function resize() {
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      width = global.innerWidth;
      height = global.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
      if (reducedMotion) {
        drawFrame(0, false, 0);
      }
    }

    function getSwatch(paletteIndex) {
      const palette = theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
      return palette[paletteIndex % palette.length];
    }

    function drawCrystal(c, swatch) {
      const isDark = theme === "dark";
      const alpha = isDark ? Math.min(0.82, c.opacity * 1.12) : Math.min(0.52, c.opacity * 0.82);

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = swatch.core;
      ctx.lineWidth = c.size >= 13 ? 1.85 : 1.4;
      ctx.lineCap = "round";

      if (isDark) {
        ctx.shadowColor = swatch.glow;
        ctx.shadowBlur = 8;
      }

      for (let arm = 0; arm < 3; arm++) {
        ctx.save();
        ctx.rotate((arm * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(-c.size, 0);
        ctx.lineTo(c.size, 0);
        ctx.stroke();

        // Outer crystalline branches
        const tip = c.size * 0.58;
        const branch = c.size * 0.3;
        ctx.beginPath();
        ctx.moveTo(tip, 0);
        ctx.lineTo(tip + branch * 0.55, -branch * 0.72);
        ctx.moveTo(tip, 0);
        ctx.lineTo(tip + branch * 0.55, branch * 0.72);
        ctx.moveTo(-tip, 0);
        ctx.lineTo(-tip - branch * 0.55, -branch * 0.72);
        ctx.moveTo(-tip, 0);
        ctx.lineTo(-tip - branch * 0.55, branch * 0.72);
        ctx.stroke();

        // Inner branches on larger/medium variants
        if (c.variant >= 1) {
          const inner = c.size * 0.28;
          const innerBranch = c.size * 0.18;
          ctx.beginPath();
          ctx.moveTo(inner, 0);
          ctx.lineTo(inner + innerBranch * 0.5, -innerBranch * 0.68);
          ctx.moveTo(inner, 0);
          ctx.lineTo(inner + innerBranch * 0.5, innerBranch * 0.68);
          ctx.moveTo(-inner, 0);
          ctx.lineTo(-inner - innerBranch * 0.5, -innerBranch * 0.68);
          ctx.moveTo(-inner, 0);
          ctx.lineTo(-inner - innerBranch * 0.5, innerBranch * 0.68);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Delicate center crystal node
      if (c.variant === 2) {
        ctx.fillStyle = swatch.core;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.5, c.size * 0.12), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function drawStar(s, timeSec, swatch) {
      const wave = 0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase);
      const isDark = theme === "dark";
      const twinkle = s.baseOpacity * (0.38 + 0.62 * wave);
      const finalAlpha = isDark ? Math.min(0.95, twinkle * 1.12) : Math.min(0.56, twinkle * 0.72);

      ctx.save();
      ctx.globalAlpha = finalAlpha;

      // Soft radial aura (stronger gentle glow in dark mode, subtle halo in light mode)
      const haloRadius = s.r * (isDark ? 3.8 : 2.3);
      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, haloRadius);
      grad.addColorStop(0, swatch.glow);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // Crisp 4-point star sparkle + core
      ctx.fillStyle = swatch.core;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 0.62, 0, Math.PI * 2);
      ctx.fill();

      if (s.r >= 2.6) {
        const rayLen = s.r * (s.isStandout ? 2.4 : 1.9);
        ctx.strokeStyle = swatch.core;
        ctx.lineWidth = s.isStandout ? 1.45 : 1.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x - rayLen, s.y);
        ctx.lineTo(s.x + rayLen, s.y);
        ctx.moveTo(s.x, s.y - rayLen);
        ctx.lineTo(s.x, s.y + rayLen);
        ctx.stroke();

        if (s.isStandout) {
          const diag = rayLen * 0.55;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(s.x - diag, s.y - diag);
          ctx.lineTo(s.x + diag, s.y + diag);
          ctx.moveTo(s.x - diag, s.y + diag);
          ctx.lineTo(s.x + diag, s.y - diag);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    function wrapParticle(p, margin) {
      if (p.y > height + margin) p.y = -margin;
      if (p.x > width + margin) p.x = -margin;
      if (p.x < -margin) p.x = width + margin;
    }

    function drawFrame(dt, animate, nowSec) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (animate) {
          s.x += s.driftX * dt;
          s.y += s.driftY * dt;
          wrapParticle(s, 18);
        }
        drawStar(s, nowSec, getSwatch(s.paletteIndex));
      }

      for (let i = 0; i < crystals.length; i++) {
        const c = crystals[i];
        if (animate) {
          c.x += (c.driftX + Math.sin(nowSec * c.swayFreq + c.swayPhase) * c.swayAmp) * dt;
          c.y += c.driftY * dt;
          c.angle += c.spin * dt;
          if (c.y > height + 24) {
            c.y = -24;
            c.x = Math.random() * width;
          }
          if (c.x > width + 24) c.x = -24;
          if (c.x < -24) c.x = width + 24;
        }
        drawCrystal(c, getSwatch(c.paletteIndex));
      }
    }

    function tick(ts) {
      if (reducedMotion) {
        rafId = null;
        return;
      }
      if (!lastTime) lastTime = ts;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;
      drawFrame(dt, true, ts / 1000);
      rafId = global.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (rafId !== null || reducedMotion) return;
      lastTime = 0;
      rafId = global.requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (rafId !== null) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function setReducedMotion(flag) {
      reducedMotion = Boolean(flag);
      if (reducedMotion) {
        stopLoop();
        drawFrame(0, false, 0);
      } else {
        startLoop();
      }
    }

    function setTheme(nextTheme) {
      theme = nextTheme === "dark" ? "dark" : "light";
      if (reducedMotion) {
        drawFrame(0, false, 0);
      }
    }

    function handleSystemMotionChange(e) {
      setReducedMotion(e.matches);
    }

    if (mql && mql.addEventListener) {
      mql.addEventListener("change", handleSystemMotionChange);
    }

    global.addEventListener("resize", resize);
    resize();
    if (reducedMotion) {
      drawFrame(0, false, 0);
    } else {
      startLoop();
    }

    return {
      setReducedMotion,
      setTheme,
      isReducedMotion: () => reducedMotion,
      destroy() {
        stopLoop();
        global.removeEventListener("resize", resize);
        if (mql && mql.removeEventListener) {
          mql.removeEventListener("change", handleSystemMotionChange);
        }
      }
    };
  }

  SortViz.BackgroundCanvas = {
    createBackgroundController
  };
})(window);
