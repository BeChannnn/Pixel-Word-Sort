/* =========================================================
   VFX – hạt pixel, sóng vuông, pháo giấy, mưa buồn, chữ bay
   Vẽ trên 1 canvas phủ toàn màn hình (không chặn chuột).
   ========================================================= */

const FX = (() => {
  const cv = document.getElementById('fx');
  const cx = cv.getContext('2d');
  let parts = [], running = false;

  function resize() {
    const d = window.devicePixelRatio || 1;
    cv.width = innerWidth * d; cv.height = innerHeight * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    cx.imageSmoothingEnabled = false;
  }
  addEventListener('resize', resize);
  resize();

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function drawStar(x, y, s) {
    const u = Math.max(2, Math.round(s / 3));
    cx.fillRect(x - u / 2, y - u * 1.5, u, u * 3);
    cx.fillRect(x - u * 1.5, y - u / 2, u * 3, u);
  }

  function loop() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
      p.x += p.vx; p.y += p.vy; p.life--; p.rot += p.vr;
      cx.globalAlpha = Math.min(1, p.life / p.fade);
      cx.fillStyle = p.color; cx.strokeStyle = p.color;
      if (p.type === 'ring') {
        p.r += p.grow; cx.lineWidth = 4;
        cx.strokeRect(Math.round(p.x - p.r), Math.round(p.y - p.r), Math.round(p.r * 2), Math.round(p.r * 2));
      } else if (p.type === 'star') {
        drawStar(Math.round(p.x), Math.round(p.y), p.s);
      } else if (p.type === 'emoji') {
        cx.font = `${p.s}px serif`; cx.textAlign = 'center'; cx.fillText(p.ch, p.x, p.y);
      } else {
        cx.save(); cx.translate(Math.round(p.x), Math.round(p.y)); cx.rotate(p.rot);
        cx.fillRect(-p.s / 2, -p.h / 2, p.s, p.h); cx.restore();
      }
    }
    cx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(loop); else running = false;
  }

  function add(p) {
    p = Object.assign({ vx: 0, vy: 0, g: 0, drag: 1, life: 60, fade: 20, rot: 0, vr: 0, s: 6, type: 'sq' }, p);
    if (p.h === undefined) p.h = p.s;
    parts.push(p);
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  const PALETTE = ['#ffd966', '#ff6b6b', '#4d96ff', '#6bcb77', '#9b5de5', '#ff8c42', '#ffffff'];

  return {
    burst(x, y, colors = PALETTE, n = 40) {
      for (let i = 0; i < n; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(3, 10);
        add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, g: 0.28, drag: 0.96, life: rnd(40, 70), s: rnd(4, 9), vr: rnd(-0.3, 0.3), color: pick(colors) });
      }
      for (let i = 0; i < 10; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(2, 6);
        add({ type: 'star', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.95, life: rnd(40, 60), s: rnd(8, 14), color: '#fff6a8' });
      }
    },
    ring(x, y, color = '#ffd966', delay = 0) {
      setTimeout(() => add({ type: 'ring', x, y, r: 12, grow: 5, life: 24, fade: 24, color }), delay);
    },
    confetti(ms = 2500) {
      const end = Date.now() + ms;
      const iv = setInterval(() => {
        if (Date.now() > end) return clearInterval(iv);
        for (let i = 0; i < 6; i++) add({ x: rnd(0, innerWidth), y: -10, vx: rnd(-1.5, 1.5), vy: rnd(2, 4), g: 0.04, drag: 0.995, life: 220, fade: 40, s: rnd(6, 10), h: rnd(4, 8), vr: rnd(-0.2, 0.2), color: pick(PALETTE) });
      }, 40);
    },
    fireworks(n = 5) {
      for (let i = 0; i < n; i++) setTimeout(() => {
        const x = rnd(innerWidth * 0.15, innerWidth * 0.85), y = rnd(innerHeight * 0.15, innerHeight * 0.5);
        this.burst(x, y, PALETTE, 50); this.ring(x, y, pick(PALETTE));
      }, i * 380);
    },
    sadRain(ms = 2000) {
      const end = Date.now() + ms;
      const iv = setInterval(() => {
        if (Date.now() > end) return clearInterval(iv);
        for (let i = 0; i < 4; i++) add({ x: rnd(0, innerWidth), y: -12, vy: rnd(7, 11), life: 140, fade: 30, s: 3, h: rnd(10, 18), color: pick(['#8aa0b8', '#6d7f94', '#a9bacb']) });
        if (Math.random() < 0.15) add({ type: 'emoji', ch: pick(['💧', '💔', '☁️']), x: rnd(0, innerWidth), y: -20, vy: rnd(2, 3.5), life: 220, fade: 40, s: rnd(20, 30) });
      }, 50);
    },
    fire(x, y, n = 3) {
      const k = Math.min(4, 1 + Math.floor(n / 3));
      for (let i = 0; i < k; i++) add({ x: x + rnd(-6, 6), y: y + rnd(-4, 4), vx: rnd(-0.6, 0.6), vy: rnd(-2.6, -1.2), g: -0.02, drag: 0.98, life: rnd(16, 28), fade: 16, s: rnd(3, 6), color: pick(['#ff4d1a', '#ff8c1a', '#ffd23f', '#fff3a0']) });
    },
    trail(x, y, color = '#ffd966') {
      add({ x: x + rnd(-8, 8), y: y + rnd(-6, 6), vx: rnd(-0.5, 0.5), vy: rnd(0.2, 1), life: 20, fade: 20, s: rnd(3, 6), color: pick([color, '#ffffff', '#ffd966']) });
    },
    floatText(x, y, text, cls = '') {
      const el = document.createElement('div');
      el.className = 'float-text ' + cls;
      el.textContent = text;
      el.style.left = x + 'px'; el.style.top = y + 'px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1300);
    },
    shake(el) {
      if (!el) return;
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      setTimeout(() => el.classList.remove('shake'), 450);
    },
  };
})();
