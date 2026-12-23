// Ultra-smooth 60 FPS Neon Twinkling Stars & Cursor Trail Sparkles

(function() {
  const canvas = document.createElement('canvas');
  canvas.id = 'magicCanvas';
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:3';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const sparkles = [];
  const stars = [];
  const neonSymbols = ['✨', '⭐', '💖', '🌸', '👑', '💎'];
  const neonColors = ['#ff007f', '#00f3ff', '#bf00ff', '#ffe600', '#00ff88'];

  // Initialize twinkling background stars
  for (let i = 0; i < 55; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.6,
      alpha: Math.random(),
      speed: Math.random() * 0.012 + 0.004,
      direction: Math.random() > 0.5 ? 1 : -1,
      color: neonColors[Math.floor(Math.random() * neonColors.length)]
    });
  }

  // Mouse Move Event (throttled 50ms)
  let lastMove = 0;
  window.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastMove > 50 && sparkles.length < 22) {
      lastMove = now;
      sparkles.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2 - 0.4,
        size: Math.random() * 11 + 9,
        alpha: 1,
        decay: Math.random() * 0.04 + 0.03,
        char: neonSymbols[Math.floor(Math.random() * neonSymbols.length)],
        color: neonColors[Math.floor(Math.random() * neonColors.length)]
      });
    }
  });

  // Touch Move Support
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0 && sparkles.length < 22) {
      const touch = e.touches[0];
      sparkles.push({
        x: touch.clientX,
        y: touch.clientY,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2 - 0.4,
        size: Math.random() * 11 + 9,
        alpha: 1,
        decay: Math.random() * 0.04 + 0.03,
        char: '✨',
        color: neonColors[Math.floor(Math.random() * neonColors.length)]
      });
    }
  });

  // Butter-smooth Animation Loop
  function loop() {
    ctx.clearRect(0, 0, width, height);

    // Stars
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];
      star.alpha += star.speed * star.direction;
      if (star.alpha >= 0.85) star.direction = -1;
      if (star.alpha <= 0.12) star.direction = 1;
      ctx.globalAlpha = star.alpha;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) { sparkles.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.font = `${p.size}px sans-serif`;
      ctx.fillStyle = p.color;
      ctx.fillText(p.char, p.x, p.y);
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }

  loop();
})();
