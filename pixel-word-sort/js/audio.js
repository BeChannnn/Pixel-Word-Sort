/* =========================================================
   ÂM THANH – nhạc chiptune 8-bit và hiệu ứng, tạo bằng Web Audio
   (không cần file mp3). Đổi giai điệu ở SONGS bên dưới.
   ========================================================= */

const Sound = (() => {
  let ctx = null, master, musicGain, sfxGain, timer = null, step = 0, nextTime = 0, mode = null;
  let muted = false;
  try { muted = localStorage.getItem('pws_muted') === '1'; } catch (e) {}

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // 0 = nghỉ. Mỗi ô là 1 nốt móc đơn.
  const SONGS = {
    menu: {
      bpm: 138, vol: 0.16,
      lead: [72, 0, 76, 79, 84, 0, 79, 76, 77, 0, 81, 84, 81, 0, 77, 0, 76, 0, 79, 83, 86, 0, 83, 79, 79, 81, 79, 77, 76, 0, 72, 0],
      bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 60, 0, 55, 0, 62, 0, 55, 0, 62, 0, 48, 0, 55, 0, 48, 0, 48, 0],
    },
    game: {
      bpm: 124, vol: 0.09,
      lead: [67, 0, 71, 0, 74, 0, 71, 0, 72, 0, 76, 0, 74, 0, 71, 0, 69, 0, 72, 0, 76, 0, 74, 0, 71, 0, 67, 0, 69, 0, 0, 0],
      bass: [43, 0, 0, 0, 50, 0, 0, 0, 48, 0, 0, 0, 52, 0, 0, 0, 45, 0, 0, 0, 52, 0, 0, 0, 50, 0, 0, 0, 43, 0, 0, 0],
    },
  };

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.15; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
    if (mode) startLoop();
  }

  function tone(freq, t, dur, type = 'square', vol = 0.3, dest = sfxGain, slideTo = null) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.03);
  }

  function seq(notes, gap = 0.08, type = 'square', vol = 0.3, dur = null) {
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.01;
    notes.forEach((m, i) => { if (m) tone(mtof(m), t0 + i * gap, dur || gap * 1.4, type, vol); });
  }

  function schedule() {
    const s = SONGS[mode];
    if (!s || !ctx) return;
    const spb = 60 / s.bpm / 2;
    while (nextTime < ctx.currentTime + 0.15) {
      const i = step % s.lead.length;
      if (s.lead[i]) tone(mtof(s.lead[i]), nextTime, spb * 0.9, 'square', 0.22, musicGain);
      if (s.bass[i]) tone(mtof(s.bass[i]), nextTime, spb * 1.7, 'triangle', 0.4, musicGain);
      if (i % 4 === 2) tone(2400, nextTime, 0.03, 'square', 0.04, musicGain); // hi-hat nhẹ
      nextTime += spb; step++;
    }
  }

  function startLoop() {
    clearInterval(timer);
    if (!ctx || !mode) return;
    musicGain.gain.setTargetAtTime(SONGS[mode].vol, ctx.currentTime, 0.1);
    step = 0; nextTime = ctx.currentTime + 0.06;
    timer = setInterval(schedule, 30);
  }

  return {
    init,
    get unlocked() { return !!ctx; },
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem('pws_muted', muted ? '1' : '0'); } catch (e) {}
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.03);
      return muted;
    },
    music(m) { if (m === mode) return; mode = m; if (!m) clearInterval(timer); else startLoop(); },

    click() { seq([84], 0.05, 'square', 0.15); },
    pick() { if (ctx) tone(500, ctx.currentTime, 0.08, 'triangle', 0.35, sfxGain, 900); },
    place(k = 1) { seq([72 + Math.min(k, 8) * 2, 79 + Math.min(k, 8) * 2], 0.06, 'square', 0.25); },
    park() { if (ctx) tone(300, ctx.currentTime, 0.1, 'triangle', 0.35, sfxGain, 220); },
    wrong() { if (ctx) { tone(180, ctx.currentTime, 0.22, 'sawtooth', 0.25, sfxGain, 80); } },
    flip() { seq([96], 0.04, 'square', 0.08); },
    complete() { seq([72, 76, 79, 84, 88], 0.07, 'square', 0.3); seq([0, 0, 0, 0, 0, 91], 0.07, 'triangle', 0.3, 0.3); },
    combo() { seq([88, 91], 0.05, 'square', 0.18); },
    bonus() { seq([79, 84, 88, 91], 0.05, 'triangle', 0.3); },
    tick() { if (ctx) tone(1500, ctx.currentTime, 0.04, 'square', 0.12); },
    star(i) { seq([76 + i * 4, 83 + i * 4], 0.07, 'square', 0.3); },
    win() { seq([67, 72, 76, 79, 0, 76, 79, 84], 0.11, 'square', 0.3); seq([48, 0, 0, 0, 55, 0, 0, 60], 0.11, 'triangle', 0.4, 0.3); },
    tierup() { seq([60, 64, 67, 72, 76, 79, 84, 88, 91, 96], 0.07, 'square', 0.3); },
    lose() {
      if (!ctx) return;
      const t = ctx.currentTime;
      [392, 370, 349].forEach((f, i) => tone(f, t + i * 0.32, 0.3, 'triangle', 0.35));
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = 330;
      lfo.frequency.value = 6; lg.gain.value = 8; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.35, t + 0.96); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
      o.connect(g); g.connect(sfxGain);
      o.start(t + 0.96); lfo.start(t + 0.96); o.stop(t + 2); lfo.stop(t + 2);
    },
  };
})();

/* Phát âm từ tiếng Anh bằng giọng đọc của trình duyệt */
const Speech = {
  on: (() => { try { return localStorage.getItem('pws_voice') !== '0'; } catch (e) { return true; } })(),
  toggle() { this.on = !this.on; try { localStorage.setItem('pws_voice', this.on ? '1' : '0'); } catch (e) {} return this.on; },
  say(text) {
    if (!this.on || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) {}
  },
};
