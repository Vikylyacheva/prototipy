(() => {
  "use strict";

  const hero = document.querySelector(".campaign");
  const brand = hero?.querySelector(".campaign-brand");
  const ink = brand?.querySelector(".campaign-brand-ink");
  const canvas = brand?.querySelector(".campaign-brand-dust");
  if (!brand || !ink || !canvas) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const context = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const maskContext = mask.getContext("2d", { willReadFrequently: true });
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const random = seed => {
    const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return value - Math.floor(value);
  };

  let frame = 0;
  let needsMeasure = true;
  let lastProgress = -1;
  let anchor = 0;
  let fadeDistance = 1;
  let blur = 20;
  let particles = [];

  function measure() {
    const style = getComputedStyle(brand);
    const height = brand.offsetHeight;
    anchor = (parseFloat(style.top) || 0) + height;
    fadeDistance = Math.max(1, Math.min(390, (hero.offsetHeight - anchor) * 0.9));
    blur = Math.min(34, parseFloat(style.fontSize) * 0.15);
    if (!context || !maskContext) return;

    const width = canvas.clientWidth;
    const canvasHeight = canvas.clientHeight;
    if (!width || !canvasHeight) return;
    canvas.width = mask.width = width;
    canvas.height = mask.height = canvasHeight;

    maskContext.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const letters = [...ink.textContent.trim()];
    const spacing = parseFloat(style.letterSpacing) || 0;
    const widths = letters.map(letter => maskContext.measureText(letter).width + spacing);
    const metrics = maskContext.measureText(ink.textContent);
    let x = (width - widths.reduce((sum, value) => sum + value, 0)) / 2;
    const ascent = metrics.fontBoundingBoxAscent ?? parseFloat(style.fontSize) * 0.9;
    const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * 0.2;
    const y = 40 + (height + (parseFloat(style.paddingTop) || 0) + ascent - descent) / 2;
    letters.forEach((letter, index) => {
      maskContext.fillText(letter, x, y);
      x += widths[index];
    });

    const { data } = maskContext.getImageData(0, 0, width, canvasHeight);
    const stride = Math.max(4, Math.round(parseFloat(style.fontSize) / 36));
    particles = [];
    for (let row = 0; row < canvasHeight; row += stride) {
      for (let col = 0; col < width; col += stride) {
        const offset = (row * width + col) * 4;
        if (data[offset + 3] < 210) continue;
        const scatter = Math.min(90, width * 0.18);
        particles.push({
          x: col,
          y: row,
          dx: (random(offset) - 0.5) * scatter * 2,
          dy: (random(offset + 1) - 0.1) * 98,
          size: 0.7 + random(offset + 2) * 1.8,
          alpha: 0.35 + random(offset + 3) * 0.65,
        });
      }
    }
  }

  function render() {
    frame = 0;
    if (motion.matches) {
      ink.style.removeProperty("opacity");
      ink.style.removeProperty("filter");
      context?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    if (needsMeasure) {
      measure();
      needsMeasure = false;
      lastProgress = -1;
    }

    // Последние частицы затухают в начале белого блока под обложкой.
    const boundary = hero.getBoundingClientRect().bottom;
    const remaining = boundary - anchor;
    const progress = clamp((fadeDistance - remaining) / (fadeDistance + 32));
    if (progress === lastProgress) return;
    lastProgress = progress;
    ink.style.opacity = 1 - ease(clamp((progress - 0.23) / 0.75));
    const radius = blur * ease(progress);
    ink.style.filter = radius ? `blur(${radius.toFixed(2)}px)` : "none";
    if (!context) return;

    context.clearRect(0, 0, canvas.width, canvas.height);
    if (progress < 0.58 || progress === 1) return;
    const spread = ease(clamp((progress - 0.58) / 0.42));
    const opacity = ease(clamp((progress - 0.58) / 0.19)) * (1 - ease(clamp((progress - 0.8) / 0.2)));
    const edge = boundary - canvas.getBoundingClientRect().top;
    const tint = context.createLinearGradient(0, edge - 4, 0, edge + 28);
    tint.addColorStop(0, "#fff");
    tint.addColorStop(0.28, "#fff");
    tint.addColorStop(0.64, "#a4a8ae66");
    tint.addColorStop(1, "#a4a8ae00");
    context.fillStyle = tint;
    for (const point of particles) {
      context.globalAlpha = opacity * point.alpha;
      context.fillRect(point.x + point.dx * spread, point.y + point.dy * spread, point.size, point.size);
    }
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function refresh() {
    needsMeasure = true;
    queue();
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", refresh);
  window.addEventListener("pageshow", refresh);
  motion.addEventListener("change", refresh);
  queue();
})();
