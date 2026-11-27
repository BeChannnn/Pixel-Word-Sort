/* =========================================================
   PUZZLES – Word Connect, Letter Crush, Boss Battle, Ôn nhanh
   + màn chọn chế độ, bản đồ level chung cho 3 chế độ puzzle
   ---------------------------------------------------------
   Mỗi chế độ puzzle: 6 trình độ (A1→C2) × 10 level, từ lấy từ data.js.
   Id level: WC-A1-3, LC-B2-7, BB-C1-10 …
   ========================================================= */

const PMODES = {
  WC: { name: 'WORD CONNECT', vi: 'Nối chữ cái thành từ để điền ô chữ', icon: '🔗', color: '#ff8c42', screen: 'connect' },
  LC: { name: 'LETTER CRUSH', vi: 'Đổi chỗ chữ cái để ghép thành từ', icon: '💣', color: '#e94f8a', screen: 'crush' },
  BB: { name: 'BOSS BATTLE', vi: 'Trả lời đúng để mèo đánh quái', icon: '⚔️', color: '#9b5de5', screen: 'boss' },
};
const TIER_MULT = [1, 1.2, 1.5, 2, 2.5, 3];

function mStats(mode, tier) {
  const p = player(); let cleared = 0, stars = 0;
  for (let n = 1; n <= 10; n++) { const r = p && p.levels[`${mode}-${tier}-${n}`]; if (r) { cleared++; stars += r.stars; } }
  return { cleared, stars };
}
const mUnlocked = (mode, tier, n) => n === 1 || !!(player() && player().levels[`${mode}-${tier}-${n - 1}`]);

function lbModeOverall(prefix) {
  const by = {};
  for (const r of lbAll()) {
    if (!r.lv.startsWith(prefix + '-')) continue;
    const p = by[r.name] || (by[r.name] = { name: r.name, lv: {} });
    const cur = p.lv[r.lv] || { score: 0, stars: 0 };
    p.lv[r.lv] = { score: Math.max(cur.score, r.score), stars: Math.max(cur.stars, r.stars) };
  }
  return Object.values(by).map(p => {
    const v = Object.values(p.lv);
    return { name: p.name, cleared: v.length, stars: v.reduce((s, x) => s + x.stars, 0), score: v.reduce((s, x) => s + x.score, 0) };
  }).sort((a, b) => b.score - a.score);
}

/* =========================================================
   CHỌN CHẾ ĐỘ (5 chế độ + cửa hàng / thành tựu / sổ từ)
   ========================================================= */
SCREENS.modes = () => {
  const p = player();
  if (!p) return go('name');
  const sortCleared = TIERS.reduce((s, t) => s + tierStats(t.id).cleared, 0);
  const tqCleared = RANKS.reduce((s, r) => s + rankStats(r.id).cleared, 0);
  const tqTotal = RANKS.reduce((s, r) => s + PASSAGES[r.id].length, 0);
  const pm = k => TIERS.reduce((s, t) => s + mStats(k, t.id).cleared, 0);
  const card = (m, color, ill, name, vi, meta, done, total) => `
    <button class="mode-card" data-m="${m}" style="--tc:${color}">
      <div class="mode-ill">${ill}</div>
      <div class="mode-name px">${name}</div>
      <div class="mode-vi">${vi}</div>
      <div class="mode-meta">${meta}</div>
      <div class="pbar thin"><div class="pfill" style="--w:${Math.round(done / total * 100)}%"></div></div>
      <small>Đã qua ${done}/${total}</small>
    </button>`;
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Đổi tên</button><span class="who">👤 ${esc(p.name)}</span>${coinChip()}</div>
    <div class="mascot bob small">${mascot('happy', 5)}</div>
    <h2 class="px h2 title-sm">CHOOSE MODE</h2>
    <div class="hub-row">
      <button class="btn small" data-go="shop">🏪 Cửa hàng</button>
      <button class="btn small" data-go="achievements">🏅 Thành tựu <b>${ACH.filter(a => Meta.m.ach[a.id]).length}/${ACH.length}</b></button>
      <button class="btn small" data-go="wordbook">📖 Sổ từ <b>${Object.keys(Meta.m.words).length}</b></button>
      <button class="btn small" data-go="leaderboard">🏆 Xếp hạng</button>
    </div>
    <div class="mode-grid five">
      ${card('sort', '#6bcb77', '<div class="mini item">🍎<i>apple</i></div><span class="arrow">➜</span><div class="mini cat"><b>2/4</b>FRUITS</div>', 'WORD SORT', 'Ảnh & Từ — kéo thẻ vào đúng chủ đề', '<span>A1 → C2</span><span>60 level</span>', sortCleared, 60)}
      ${card('tense', '#4d96ff', '<div class="tq-mini">Last night, <u>(1) ____</u><br>when the lights went out.</div>', 'TENSE QUEST', 'Điền câu đúng thì vào đoạn văn', `<span>Newbie → Senior</span><span>${tqTotal} bài</span>`, tqCleared, tqTotal)}
      ${card('WC', PMODES.WC.color, '<div class="wc-mini"><span>C</span><span>A</span><span>T</span></div><div class="mini-wheel"><i>T</i><i>C</i><i>A</i></div>', 'WORD CONNECT', PMODES.WC.vi, '<span>Ô chữ + icon gợi ý</span><span>60 level</span>', pm('WC'), 60)}
      ${card('LC', PMODES.LC.color, '<div class="lc-mini"><i>D</i><i class="hl">O</i><i>X</i><i class="hl">G</i><i class="hl">D</i><i>P</i></div>', 'LETTER CRUSH', PMODES.LC.vi, '<span>Match-3 chữ cái</span><span>60 level</span>', pm('LC'), 60)}
      ${card('BB', PMODES.BB.color, `<span class="bb-mini-cat">${mascot('happy', 3)}</span><span class="vs-mini px">VS</span><span class="bb-mini-mon">${monsterSVG(0, '#7ee08a', 3)}</span>`, 'BOSS BATTLE', PMODES.BB.vi, '<span>RPG theo lượt</span><span>60 level</span>', pm('BB'), 60)}
    </div>`);
  onClick(el, '#back', () => go('name'));
  $$('[data-go]', el).forEach(b => b.addEventListener('click', () => { Sound.click(); go(b.dataset.go); }));
  $$('.mode-card', el).forEach(b => b.addEventListener('click', () => {
    Sound.click();
    const m = b.dataset.m;
    if (m === 'sort') go('tiers'); else if (m === 'tense') go('ranks');
    else go('mlevels', { mode: m, tier: (player().lastTier) || 'A1' });
  }));
};

/* ---------- Bản đồ level chung cho 3 chế độ puzzle ---------- */
SCREENS.mlevels = ({ mode, tier }) => {
  const p = player(); if (!p) return go('name');
  const M = PMODES[mode], t = tierOf(tier), s = mStats(mode, tier);
  const chips = TIERS.map(x => `<button class="tier-chip ${x.id === tier ? 'on' : ''}" data-t="${x.id}" style="--tc:${x.color}">${x.icon} ${x.id}<small>${mStats(mode, x.id).cleared}/10</small></button>`).join('');
  const nodes = Array.from({ length: 10 }, (_, i) => {
    const n = i + 1, id = `${mode}-${tier}-${n}`, rec = p.levels[id], open = mUnlocked(mode, tier, n);
    const stars = [1, 2, 3].map(k => `<i class="${rec && rec.stars >= k ? 'on' : ''}">★</i>`).join('');
    return `<button class="lv-node ${open ? '' : 'locked'} ${open && !rec ? 'current' : ''} ${rec ? 'done' : ''}" data-n="${n}">
      ${n === 10 ? '<span class="lv-special">👑</span>' : ''}
      <span class="lv-num px">${open ? n : '🔒'}</span><span class="lv-stars">${stars}</span>
      ${rec ? `<span class="lv-time">${rec.score}đ</span>` : ''}</button>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Chế độ</button><span class="who">👤 ${esc(p.name)}</span>${coinChip()}</div>
    <div class="tier-banner" style="--tc:${M.color}"><span class="px">${M.icon} ${M.name}</span><span class="tb-stats">${t.id}: ✅ ${s.cleared}/10 · ⭐ ${s.stars}/30</span></div>
    <p class="muted small">${M.vi}. Chọn trình độ:</p>
    <div class="tier-chips">${chips}</div>
    <div class="lv-grid">${nodes}</div>`);
  onClick(el, '#back', () => go('modes'));
  $$('.tier-chip', el).forEach(b => b.addEventListener('click', () => { Sound.click(); p.lastTier = b.dataset.t; saveSession(); go('mlevels', { mode, tier: b.dataset.t }); }));
  $$('.lv-node', el).forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('locked')) { Sound.wrong(); FX.shake(b); showTip(b, 'Hãy qua level trước đó!'); setTimeout(hideTip, 1400); return; }
    Sound.click(); go(M.screen, { tier, n: +b.dataset.n });
  }));
};

/* ---------- Kết thúc 1 màn puzzle (dùng chung) ---------- */
function puzzleFinish(o) {
  // o: { mode, tier, n, win, stars, score, timeMs, title, lines:[html], cutscene:fn→Promise }
  const id = `${o.mode}-${o.tier}-${o.n}`, p = player(), prev = p.levels[id], M = PMODES[o.mode];
  let coins = 0, rank = 0, ranking = [];
  if (o.win) {
    p.levels[id] = { stars: Math.max(o.stars, prev ? prev.stars : 0), score: Math.max(o.score, prev ? prev.score : 0), time: prev ? Math.min(prev.time, o.timeMs) : o.timeMs };
    p.lastTier = o.tier; saveSession();
    lbAdd({ name: p.name, lv: id, t: Math.round(o.timeMs), stars: o.stars, score: o.score, at: Date.now() });
    ranking = lbTense(id); rank = ranking.findIndex(r => r.name === p.name) + 1;
    coins = o.stars * 10 * (prev ? 1 : 2) + (o.bonusCoins || 0);
    Meta.stat('wins'); if (o.stars === 3) Meta.stat('perfect3');
    Sound.win(); FX.confetti(2200); Buddy.react('dance');
  } else { Sound.lose(); FX.sadRain(1800); Buddy.react('sad', 'Cố lên!'); }
  const show = () => {
    const m = openModal(`
      <div class="mascot ${o.win ? 'jump' : 'wobble'}">${mascot(o.win ? 'happy' : 'sad', 7)}</div>
      <h2 class="px ${o.win ? 'win-title' : 'lose-title'}">${o.title || (o.win ? 'LEVEL CLEAR!' : 'TRY AGAIN!')}</h2>
      <div class="stars-row">${[1, 2, 3].map(i => `<span class="bigstar ${i <= o.stars ? 'on' : 'off'}" style="animation-delay:${0.2 + i * 0.3}s">⭐</span>`).join('')}</div>
      <div class="stats">
        <div><small>Điểm</small><b class="px">${o.score}</b></div>
        <div><small>Thời gian</small><b class="px">${dur(o.timeMs)}</b></div>
        <div><small>Màn</small><b class="px">${o.tier}·${o.n}</b></div>
      </div>
      ${(o.lines || []).map(l => `<p class="muted">${l}</p>`).join('')}
      ${o.win ? `<div class="rank">🏆 Hạng <b>#${rank}</b> / ${ranking.length} người chơi ở màn này</div><div class="coin-line" id="coinLine">🪙 +${coins} xu</div>` : '<p class="cheer">Đừng nản! Mỗi lần thử là một lần nhớ từ lâu hơn 💪</p>'}
      ${o.words && o.words.length ? `<details class="words"><summary>📚 Từ vựng trong màn — chạm để nghe</summary><div class="word-list">${o.words.map(w => `<button class="wl" data-say="${esc(w.w)}"><span class="wl-e">${w.e}</span><b>${esc(w.w)}</b><small>${esc(w.vi)}</small></button>`).join('')}</div></details>` : ''}
      <div class="row">
        <button class="btn" id="map">🗺 Bản đồ</button>
        <button class="btn" id="rep">↻ Chơi lại</button>
        ${o.win ? `<button class="btn primary px" id="next">NEXT ▶</button>` : ''}
      </div>`, o.win ? 'win' : 'lose');
    [1, 2, 3].forEach(i => { if (i <= o.stars) setTimeout(() => Sound.star(i), 350 + i * 300); });
    if (coins) setTimeout(() => Meta.addCoins(coins, $('#coinLine', m)), 700);
    bindWords(m);
    onClick(m, '#map', () => go('mlevels', { mode: o.mode, tier: o.tier }));
    onClick(m, '#rep', () => go(M.screen, { tier: o.tier, n: o.n }));
    onClick(m, '#next', () => {
      if (o.n < 10) return go(M.screen, { tier: o.tier, n: o.n + 1 });
      const nt = nextTier(o.tier); go('mlevels', { mode: o.mode, tier: nt ? nt.id : o.tier });
    });
  };
  if (o.win && o.cutscene) setTimeout(() => o.cutscene().then(show), 600); else setTimeout(show, 650);
}

/* =========================================================
   WORD CONNECT
   ========================================================= */
SCREENS.connect = arg => { const g = new ConnectGame(arg.tier, arg.n); return { destroy: () => g.destroy(), music: 'game' }; };
const BONUS_WORDS = new Set(Object.keys(WORD_TIER).filter(w => /^[A-Za-z]+$/.test(w)).map(w => w.toUpperCase()));

function unionLetters(words) {
  const need = {};
  words.forEach(w => { const c = {}; [...w].forEach(ch => (c[ch] = (c[ch] || 0) + 1)); Object.entries(c).forEach(([k, v]) => (need[k] = Math.max(need[k] || 0, v))); });
  const out = []; Object.entries(need).forEach(([k, v]) => { for (let i = 0; i < v; i++) out.push(k); });
  return out;
}

/** Sinh ô chữ: các từ giao nhau ở chữ cái chung, từ không giao được xếp hàng riêng */
function crossword(words) {
  const cells = new Map(), placed = [], key = (x, y) => x + ',' + y;
  const fits = (w, x, y, d) => {
    const dx = d ? 0 : 1, dy = d ? 1 : 0;
    if (cells.has(key(x - dx, y - dy)) || cells.has(key(x + dx * w.length, y + dy * w.length))) return -1;
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const cx = x + dx * i, cy = y + dy * i, c = cells.get(key(cx, cy));
      if (c) { if (c.ch !== w[i] || c.dirs.has(d)) return -1; cross++; }
      else if (cells.has(key(cx + dy, cy + dx)) || cells.has(key(cx - dy, cy - dx))) return -1;
    }
    return cross;
  };
  const put = (w, x, y, d, idx) => {
    const dx = d ? 0 : 1, dy = d ? 1 : 0;
    for (let i = 0; i < w.length; i++) {
      const k = key(x + dx * i, y + dy * i);
      const c = cells.get(k) || { ch: w[i], dirs: new Set(), words: [] };
      c.dirs.add(d); c.words.push(idx); cells.set(k, c);
    }
    placed.push({ w, x, y, d, idx });
  };
  const order = words.map((w, i) => ({ w, i })).sort((a, b) => b.w.length - a.w.length);
  order.forEach(({ w, i: idx }) => {
    if (!placed.length) return put(w, 0, 0, 0, idx);
    const opts = [];
    for (const p of placed) for (let i = 0; i < w.length; i++) for (let j = 0; j < p.w.length; j++) {
      if (w[i] !== p.w[j]) continue;
      const d = 1 - p.d, px = p.x + (p.d ? 0 : j), py = p.y + (p.d ? j : 0);
      const x = px - (d ? 0 : i), y = py - (d ? i : 0);
      if (fits(w, x, y, d) > 0) opts.push({ x, y, d });
    }
    if (opts.length) { const o = pickOne(opts); put(w, o.x, o.y, o.d, idx); }
    else {
      let maxY = -1e9, minX = 1e9;
      cells.forEach((_, k) => { const [x, y] = k.split(',').map(Number); maxY = Math.max(maxY, y); minX = Math.min(minX, x); });
      put(w, minX, maxY + 2, 0, idx);
    }
  });
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  cells.forEach((_, k) => { const [x, y] = k.split(',').map(Number); minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
  const list = [];
  cells.forEach((c, k) => { const [x, y] = k.split(',').map(Number); list.push({ x: x - minX, y: y - minY, ch: c.ch, words: c.words, open: false }); });
  return { w: maxX - minX + 1, h: maxY - minY + 1, cells: list };
}

class ConnectGame {
  constructor(tier, n) {
    this.tier = tier; this.n = n; this.ti = TIERS.findIndex(t => t.id === tier); this.t = tierOf(tier);
    this.mistakes = 0; this.hints = 3; this.hintsUsed = 0; this.score = 0; this.combo = 0; this.path = []; this.dead = false;
    window.__wcg = this; // debug
    this.gen();
    this.mount();
    this.t0 = performance.now();
    this.tick = setInterval(() => { const e = $('#wcTime', this.el); if (e) e.textContent = clock(performance.now() - this.t0 + 999); }, 500);
  }
  gen() {
    const count0 = Math.min(5, 3 + Math.floor((this.n - 1) / 4));
    const maxLen = Math.min(8, 5 + Math.floor((this.n - 1) / 3));
    const wheelMax0 = Math.min(10, 7 + Math.floor((this.n - 1) / 4));
    const pool = tierPool(this.tier, { single: true, min: 3, max: maxLen });
    const byCat = {}; pool.forEach(w => (byCat[w.cat] = byCat[w.cat] || []).push(w));
    let best = null;
    for (const [count, wheelMax] of [[count0, wheelMax0], [Math.max(3, count0 - 1), wheelMax0 + 1], [3, 12]]) {
      for (let a = 0; a < 700 && !best; a++) {
        const cats = Object.keys(byCat).filter(c => byCat[c].length >= count);
        const pick = cats.length && a < 450 ? shuffle(byCat[pickOne(cats)].slice()).slice(0, count) : shuffle(pool.slice()).slice(0, count);
        const ws = pick.map(w => w.w.toUpperCase());
        if (new Set(ws).size !== count) continue;
        const letters = unionLetters(ws);
        if (letters.length <= wheelMax) best = { pick, letters };
      }
      if (best) break;
    }
    this.targets = best.pick.map((w, i) => ({ w: w.w.toUpperCase(), raw: w, found: false, i }));
    this.letters = shuffle(best.letters);
    const cats = new Set(best.pick.map(w => w.cat));
    this.topic = cats.size === 1 ? CATS[[...cats][0]] : null;
    this.layout = crossword(this.targets.map(t => t.w));
  }
  mount() {
    this.el = mount(`
      <div class="wc" style="--tc:${PMODES.WC.color}">
        <div class="hud">
          <button class="icon-btn" id="quit">◀</button>
          <div class="lvl-label px">${this.tier}·${this.n}</div>
          <div class="timer px">⏱ <span id="wcTime">00:00</span></div>
          <div class="score px"><span id="score">0</span></div>
        </div>
        <div class="wc-topic">${this.topic ? `Chủ đề: <b>${esc(this.topic.name)}</b> · ${esc(this.topic.vi)}` : 'Chủ đề: <b>Mixed</b> · tổng hợp'}</div>
        <div class="wc-board" id="board"></div>
        <div class="wc-hints" id="hints"></div>
        <div class="wc-current px" id="cur">&nbsp;</div>
        <div class="wc-wheel" id="wheel"><svg class="wc-line" id="line"></svg></div>
        <div class="tools">
          <button class="btn tool" id="hint">💡 Gợi ý <span class="badge" id="hintN">3</span></button>
          <button class="btn tool" id="shuf">🔀 Xáo chữ</button>
        </div>
      </div>`, 'wc-screen');
    this.root = $('.wc', this.el);
    this.cm = new ComboMeter(this.root, $('.hud', this.el));
    Buddy.mount();
    this.renderBoard(); this.renderHints(); this.renderWheel();
    onClick(this.el, '#quit', () => go('mlevels', { mode: 'WC', tier: this.tier }));
    onClick(this.el, '#hint', () => this.hint());
    onClick(this.el, '#shuf', () => { this.letters = shuffle(this.letters); this.renderWheel(); });
    const wh = $('#wheel', this.el);
    wh.addEventListener('pointerdown', e => this.down(e));
    wh.addEventListener('pointermove', e => this.move(e));
    wh.addEventListener('pointerup', () => this.up());
    wh.addEventListener('pointercancel', () => this.up());
    this.onResize = () => this.renderBoard();
    addEventListener('resize', this.onResize);
  }
  renderBoard(popIdx) {
    const L = this.layout, b = $('#board', this.el);
    const maxW = Math.min(innerWidth - 32, 520), maxH = Math.max(120, innerHeight * 0.3);
    const S = Math.floor(Math.max(22, Math.min(46, maxW / L.w, maxH / L.h)));
    b.style.width = L.w * S + 'px'; b.style.height = L.h * S + 'px';
    b.innerHTML = L.cells.map((c, k) => `<div class="wc-cell ${c.open ? 'open' : ''} ${popIdx && popIdx.has(k) ? 'pop' : ''}" style="left:${c.x * S}px;top:${c.y * S}px;width:${S - 3}px;height:${S - 3}px;font-size:${Math.round(S * 0.42)}px;${popIdx && popIdx.has(k) ? `animation-delay:${(popIdx.get(k) || 0) * 0.06}s` : ''}">${c.open ? c.ch : ''}</div>`).join('');
  }
  renderHints() {
    const showWord = false;
    $('#hints', this.el).innerHTML = this.targets.map(t => `<span class="wc-hint ${t.found ? 'found' : ''}" data-tip="${esc(t.raw.vi)}">
      <span class="wl-e">${t.raw.e}</span><span>${t.found ? `<b lang="en">${t.w}</b>` : `<small>${esc(t.raw.vi)}</small>`}<i>${t.w.length} chữ</i></span></span>`).join('');
    $('#hintN', this.el).textContent = this.hints > 0 ? this.hints : '🪙10';
    void showWord;
  }
  renderWheel() {
    const wh = $('#wheel', this.el);
    $$('.wc-l', wh).forEach(e => e.remove());
    const N = this.letters.length, size = wh.clientWidth || 230, R = size / 2 - 30;
    this.letters.forEach((ch, i) => {
      const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
      const b = document.createElement('div');
      b.className = 'wc-l px'; b.dataset.i = i; b.textContent = ch;
      b.style.left = size / 2 + Math.cos(a) * R + 'px'; b.style.top = size / 2 + Math.sin(a) * R + 'px';
      wh.appendChild(b);
    });
  }
  center(i) {
    const wh = $('#wheel', this.el), b = $(`.wc-l[data-i="${i}"]`, wh), r = b.getBoundingClientRect(), w = wh.getBoundingClientRect();
    return [r.left + r.width / 2 - w.left, r.top + r.height / 2 - w.top];
  }
  drawPath(e) {
    const wh = $('#wheel', this.el), w = wh.getBoundingClientRect();
    const pts = this.path.map(i => this.center(i));
    if (e && this.dragging) pts.push([e.clientX - w.left, e.clientY - w.top]);
    $('#line', this.el).innerHTML = pts.length > 1 ? `<polyline points="${pts.map(p => p.join(',')).join(' ')}" />` : '';
    $$('.wc-l', wh).forEach(b => b.classList.toggle('sel', this.path.includes(+b.dataset.i)));
    $('#cur', this.el).innerHTML = this.path.length ? this.path.map(i => this.letters[i]).join('') : '&nbsp;';
  }
  down(e) {
    const b = e.target.closest('.wc-l'); if (!b || this.dead) return;
    e.preventDefault();
    this.dragging = true; this.path = [+b.dataset.i];
    try { $('#wheel', this.el).setPointerCapture(e.pointerId); } catch (er) {}
    Sound.pick(); this.drawPath(e);
  }
  move(e) {
    if (!this.dragging) return;
    const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.wc-l');
    if (b) {
      const i = +b.dataset.i;
      if (!this.path.includes(i)) { this.path.push(i); Sound.place(this.path.length); }
      else if (this.path.length > 1 && this.path[this.path.length - 2] === i) this.path.pop();
    }
    this.drawPath(e);
  }
  up() {
    if (!this.dragging) return;
    this.dragging = false;
    const word = this.path.map(i => this.letters[i]).join('');
    this.path = []; this.drawPath();
    if (word.length < 2) return;
    const cur = $('#cur', this.el);
    const t = this.targets.find(x => x.w === word);
    if (t && !t.found) return this.found(t);
    cur.textContent = word;
    if (t && t.found) { cur.classList.add('dup'); Buddy.say('Tìm rồi mà!'); }
    else if (BONUS_WORDS.has(word)) { this.score += 10; cur.classList.add('bonus'); FX.floatText(innerWidth / 2, cur.getBoundingClientRect().top, 'BONUS +10', 'good'); Sound.bonus(); }
    else { this.mistakes++; this.combo = 0; this.cm.set(0); cur.classList.add('bad'); FX.shake(cur); Sound.wrong(); Buddy.react('sad'); }
    this.updScore();
    setTimeout(() => { cur.className = 'wc-current px'; cur.innerHTML = '&nbsp;'; }, 700);
  }
  found(t, viaHint) {
    t.found = true;
    const pop = new Map(); let k = 0;
    this.layout.cells.forEach((c, i) => { if (c.words.includes(t.i) && !c.open) { c.open = true; pop.set(i, k++); } });
    this.renderBoard(pop); this.renderHints();
    if (!viaHint) {
      this.combo++; this.cm.set(this.combo);
      this.score += t.w.length * 20 + this.combo * 10;
      hitstop(70); Buddy.react('happy'); Sound.complete(); Speech.say(t.raw.w);
      Meta.word(t.raw, true); Meta.stat('words');
      const r = $('#board', this.el).getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, [PMODES.WC.color, '#ffd966', '#ffffff', '#6bcb77'], 40);
      FX.floatText(r.left + r.width / 2, r.top, `${t.w} ✓`, 'gold');
    }
    this.updScore();
    if (this.targets.every(x => x.found)) setTimeout(() => this.win(), 700);
  }
  hint() {
    if (this.dead) return;
    const closed = this.layout.cells.map((c, i) => [c, i]).filter(([c]) => !c.open);
    if (!closed.length) return;
    if (this.hints > 0) this.hints--; else if (!Meta.spend(10)) { Sound.wrong(); Buddy.say('Hết xu rồi!'); return; }
    this.hintsUsed++;
    const [c] = pickOne(closed); c.open = true;
    Sound.bonus();
    // từ nào đã mở hết chữ thì tính là đã tìm (không cộng điểm)
    this.targets.forEach(t => { if (!t.found && this.layout.cells.filter(x => x.words.includes(t.i)).every(x => x.open)) this.found(t, true); });
    this.renderBoard(); this.renderHints();
    if (this.targets.every(x => x.found) && !this.over) setTimeout(() => this.win(), 600);
  }
  updScore() { $('#score', this.el).textContent = this.score; }
  win() {
    if (this.over || this.dead) return; this.over = true;
    const secs = (performance.now() - this.t0) / 1000;
    const stars = this.hintsUsed === 0 && this.mistakes <= 1 ? 3 : this.hintsUsed <= 2 && this.mistakes <= 4 ? 2 : 1;
    const bonus = Math.max(0, Math.round((60 + this.targets.length * 20 - secs) * 2));
    const score = Math.round((this.score + bonus) * TIER_MULT[this.ti]);
    Meta.stat('connectWins');
    puzzleFinish({ mode: 'WC', tier: this.tier, n: this.n, win: true, stars, score, timeMs: secs * 1000,
      lines: [`Gợi ý đã dùng: ${this.hintsUsed} · Nhập sai: ${this.mistakes}`], words: this.targets.map(t => t.raw) });
  }
  destroy() { this.dead = true; clearInterval(this.tick); if (this.cm) this.cm.destroy(); removeEventListener('resize', this.onResize); }
}

/* =========================================================
   LETTER CRUSH
   ========================================================= */
SCREENS.crush = arg => { const g = new CrushGame(arg.tier, arg.n); return { destroy: () => g.destroy(), music: 'game' }; };
const COMMON = 'EEEEAAAIIIOOONNRRSSTTLLDUCMPHGBYKW';

class CrushGame {
  constructor(tier, n) {
    this.tier = tier; this.n = n; this.ti = TIERS.findIndex(t => t.id === tier);
    window.__lcg = this; // debug
    this.N = 7; this.uid = 0; this.busy = false; this.dead = false; this.over = false;
    this.score = 0; this.combo = 0; this.hints = 3; this.wrongSwaps = 0;
    const count = Math.min(6, 3 + Math.floor((n - 1) / 3));
    const maxLen = Math.min(7, 4 + Math.floor((n - 1) / 3));
    const pool = shuffle(tierPool(tier, { single: true, min: 3, max: maxLen }));
    const seen = new Set();
    this.targets = [];
    for (const w of pool) { const W = w.w.toUpperCase(); if (seen.has(W) || /(.)\1\1/.test(W)) continue; seen.add(W); this.targets.push({ w: W, raw: w, found: false }); if (this.targets.length >= count) break; }
    this.T = (50 + this.targets.length * 25 - n * 2) * 1000; this.left = this.T;
    this.showWord = this.ti <= 1;
    this.grid = Array.from({ length: this.N }, () => Array.from({ length: this.N }, () => this.tile()));
    for (let k = 0; k < 60 && this.findMatches().length; k++) this.findMatches().forEach(m => m.cells.forEach(([r, c]) => (this.grid[r][c] = this.tile())));
    this.ensureMove();
    this.mount();
    this.render();
    this.last = performance.now();
    const loop = now => {
      if (this.dead) return;
      if (!this.over) {
        this.left -= Math.min(250, now - this.last);
        $('#lcTime', this.el).textContent = clock(this.left);
        $('#lcTimer', this.el).classList.toggle('danger', this.left <= 10000);
        if (this.left <= 10000 && !this.scared) { this.scared = true; Buddy.react('scared'); }
        if (this.left <= 0) this.end(false);
      }
      this.last = now; this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  tile(ch) { return { id: ++this.uid, ch: ch || this.randLetter() }; }
  randLetter() {
    const rem = this.targets.filter(t => !t.found);
    if (rem.length && Math.random() < 0.6) { const w = pickOne(rem).w; return w[Math.floor(Math.random() * w.length)]; }
    return COMMON[Math.floor(Math.random() * COMMON.length)];
  }
  lines() {
    const N = this.N, out = [];
    for (let r = 0; r < N; r++) out.push({ s: this.grid[r].map(t => t.ch).join(''), at: i => [r, i] });
    for (let c = 0; c < N; c++) out.push({ s: this.grid.map(row => row[c].ch).join(''), at: i => [i, c] });
    return out;
  }
  findMatches() {
    const res = [], ls = this.lines();
    for (const t of this.targets) {
      if (t.found) continue;
      for (const l of ls) { const i = l.s.indexOf(t.w); if (i >= 0) { res.push({ t, cells: [...t.w].map((_, k) => l.at(i + k)) }); break; } }
    }
    return res;
  }
  swapCells(a, b) { const g = this.grid, t = g[a[0]][a[1]]; g[a[0]][a[1]] = g[b[0]][b[1]]; g[b[0]][b[1]] = t; }
  findSwap() {
    const N = this.N;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc; if (r2 >= N || c2 >= N) continue;
      this.swapCells([r, c], [r2, c2]); const ok = this.findMatches().length > 0; this.swapCells([r, c], [r2, c2]);
      if (ok) return [[r, c], [r2, c2]];
    }
    return null;
  }
  plant() {
    const rem = this.targets.filter(t => !t.found); if (!rem.length) return;
    for (let a = 0; a < 200; a++) {
      const w = pickOne(rem).w, L = w.length, horiz = Math.random() < 0.5, N = this.N;
      const r = Math.floor(Math.random() * (horiz ? N : N - L + 1)), c = Math.floor(Math.random() * (horiz ? N - L + 1 : N));
      const ks = []; for (let k = 0; k < L - 1; k++) if (w[k] !== w[k + 1]) ks.push(k);
      if (!ks.length) continue;
      const k = pickOne(ks), chars = [...w]; [chars[k], chars[k + 1]] = [chars[k + 1], chars[k]];
      const backup = [];
      chars.forEach((ch, i) => { const rr = horiz ? r : r + i, cc = horiz ? c + i : c; backup.push([rr, cc, this.grid[rr][cc].ch]); this.grid[rr][cc].ch = ch; });
      if (!this.findMatches().length && this.findSwap()) return;
      backup.forEach(([rr, cc, ch]) => (this.grid[rr][cc].ch = ch));
    }
  }
  ensureMove() { if (this.targets.some(t => !t.found) && !this.findSwap()) this.plant(); }

  mount() {
    this.el = mount(`
      <div class="lc" style="--tc:${PMODES.LC.color}">
        <div class="hud">
          <button class="icon-btn" id="quit">◀</button>
          <div class="lvl-label px">${this.tier}·${this.n}</div>
          <div class="timer px" id="lcTimer">⏱ <span id="lcTime">${clock(this.T)}</span></div>
          <div class="score px"><span id="score">0</span></div>
        </div>
        <div class="lc-targets" id="targets"></div>
        <div class="lc-board" id="board"></div>
        <p class="muted small">Kéo 1 ô chữ sang ô bên cạnh để đổi chỗ. Ghép thành từ theo hàng ngang (trái → phải) hoặc cột dọc (trên → xuống).</p>
        <div class="tools"><button class="btn tool" id="hint">💡 Gợi ý <span class="badge" id="hintN">3</span></button></div>
      </div>`, 'lc-screen');
    this.root = $('.lc', this.el);
    this.cm = new ComboMeter(this.root, $('.hud', this.el));
    Buddy.mount();
    this.size();
    onClick(this.el, '#quit', () => go('mlevels', { mode: 'LC', tier: this.tier }));
    onClick(this.el, '#hint', () => this.hint());
    const b = $('#board', this.el);
    b.addEventListener('pointerdown', e => this.down(e));
    this.mv = e => this.move(e); this.upH = e => this.up(e);
    addEventListener('pointermove', this.mv); addEventListener('pointerup', this.upH);
    this.onResize = () => { this.size(); this.render(); };
    addEventListener('resize', this.onResize);
    this.renderTargets();
  }
  size() {
    this.S = Math.floor(Math.max(38, Math.min(62, (innerWidth - 28) / this.N, (innerHeight - 330) / this.N)));
    const b = $('#board', this.el); b.style.width = b.style.height = this.S * this.N + 'px';
  }
  renderTargets() {
    $('#targets', this.el).innerHTML = this.targets.map(t => `<span class="wc-hint ${t.found ? 'found' : ''}" data-tip="${esc(t.raw.vi)}">
      <span class="wl-e">${t.raw.e}</span><span><b lang="en">${t.found || this.showWord ? t.w : t.w[0] + ' _'.repeat(t.w.length - 1)}</b><small>${esc(t.raw.vi)}</small></span></span>`).join('');
  }
  render(spawn) {
    const b = $('#board', this.el), S = this.S, live = new Set();
    this.grid.forEach((row, r) => row.forEach((t, c) => {
      live.add(t.id);
      let el = b.querySelector(`[data-id="${t.id}"]`);
      if (!el) {
        el = document.createElement('div'); el.className = 'lc-tile px'; el.dataset.id = t.id;
        el.style.width = el.style.height = S - 4 + 'px';
        const from = spawn && spawn.get(t.id);
        el.style.transform = `translate(${c * S}px, ${(from !== undefined ? from : r) * S}px)`;
        b.appendChild(el);
        void el.offsetWidth;
      }
      el.textContent = t.ch; el.dataset.r = r; el.dataset.c = c;
      el.style.width = el.style.height = S - 4 + 'px'; el.style.fontSize = Math.round(S * 0.42) + 'px';
      el.style.transform = `translate(${c * S}px, ${r * S}px)`;
    }));
    $$('.lc-tile', b).forEach(el => { if (!live.has(+el.dataset.id) && !el.classList.contains('boom')) el.remove(); });
  }
  down(e) {
    const t = e.target.closest('.lc-tile'); if (!t || this.busy || this.over) return;
    e.preventDefault();
    this.drag = { r: +t.dataset.r, c: +t.dataset.c, x: e.clientX, y: e.clientY, done: false, el: t };
    t.classList.add('sel'); Sound.pick();
  }
  move(e) {
    const d = this.drag; if (!d || d.done) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < this.S * 0.35) return;
    d.done = true;
    const [r2, c2] = Math.abs(dx) > Math.abs(dy) ? [d.r, d.c + Math.sign(dx)] : [d.r + Math.sign(dy), d.c];
    d.el.classList.remove('sel'); this.drag = null;
    if (r2 < 0 || c2 < 0 || r2 >= this.N || c2 >= this.N) return;
    this.pick = null; $$('.lc-tile.picked', this.el).forEach(x => x.classList.remove('picked'));
    this.trySwap([d.r, d.c], [r2, c2]);
  }
  up() {
    const d = this.drag; if (!d) return;
    d.el.classList.remove('sel'); this.drag = null;
    if (d.done) return;
    // chạm 2 ô cạnh nhau cũng đổi chỗ được
    if (this.pick && Math.abs(this.pick[0] - d.r) + Math.abs(this.pick[1] - d.c) === 1) {
      const p = this.pick; this.pick = null; $$('.lc-tile.picked', this.el).forEach(x => x.classList.remove('picked'));
      return this.trySwap(p, [d.r, d.c]);
    }
    $$('.lc-tile.picked', this.el).forEach(x => x.classList.remove('picked'));
    this.pick = [d.r, d.c]; d.el.classList.add('picked');
  }
  trySwap(a, b) {
    if (this.busy || this.over) return;
    this.busy = true;
    this.swapCells(a, b); this.render(); Sound.park();
    setTimeout(() => {
      if (this.dead) return;
      const m = this.findMatches();
      if (!m.length) {
        this.swapCells(a, b); this.render();
        this.left -= 2000; this.combo = 0; this.cm.set(0); this.wrongSwaps++;
        Sound.wrong(); FX.shake($('#board', this.el)); Buddy.react('sad');
        const r = $('#board', this.el).getBoundingClientRect(); FX.floatText(r.left + r.width / 2, r.top, '−2s', 'bad');
        setTimeout(() => (this.busy = false), 220);
      } else this.resolve(m, 1);
    }, 230);
  }
  resolve(matches, chain) {
    const b = $('#board', this.el), br = b.getBoundingClientRect(), S = this.S;
    const gone = new Set();
    matches.forEach(m => {
      m.t.found = true;
      this.combo++; this.cm.set(this.combo);
      this.score += m.t.w.length * 30 * chain + this.combo * 10;
      Meta.word(m.t.raw, true); Meta.stat('words'); Meta.stat('crushWords');
      Speech.say(m.t.raw.w);
      m.cells.forEach(([r, c]) => {
        const t = this.grid[r][c]; gone.add(t.id);
        const el = b.querySelector(`[data-id="${t.id}"]`); if (el) el.classList.add('boom');
        FX.burst(br.left + c * S + S / 2, br.top + r * S + S / 2, [PMODES.LC.color, '#ffd966', '#ffffff'], 10);
      });
      const [r0, c0] = m.cells[Math.floor(m.cells.length / 2)];
      FX.floatText(br.left + c0 * S + S / 2, br.top + r0 * S, `${m.t.w}${chain > 1 ? ` x${chain}!` : ''}`, 'gold');
    });
    hitstop(chain > 1 ? 120 : 80); Sound.complete(); Buddy.react('happy', chain > 1 ? 'LUCKY CHAIN!' : undefined);
    this.renderTargets(); $('#score', this.el).textContent = this.score;
    setTimeout(() => {
      if (this.dead) return;
      $$('.lc-tile.boom', b).forEach(e => e.remove());
      const spawn = new Map();
      for (let c = 0; c < this.N; c++) {
        const keep = []; for (let r = this.N - 1; r >= 0; r--) if (!gone.has(this.grid[r][c].id)) keep.push(this.grid[r][c]);
        const add = this.N - keep.length;
        for (let k = 0; k < add; k++) { const t = this.tile(); spawn.set(t.id, -1 - k); keep.push(t); }
        for (let r = this.N - 1, i = 0; r >= 0; r--, i++) this.grid[r][c] = keep[i];
      }
      this.render(spawn);
      setTimeout(() => {
        if (this.dead) return;
        if (this.targets.every(t => t.found)) return this.end(true);
        const m2 = this.findMatches();
        if (m2.length) return this.resolve(m2, chain + 1);
        this.ensureMove(); this.render(); this.busy = false;
      }, 330);
    }, 300);
  }
  hint() {
    if (this.over || this.busy || this.hints <= 0) return;
    const s = this.findSwap(); if (!s) return;
    this.hints--; $('#hintN', this.el).textContent = this.hints;
    s.forEach(([r, c]) => { const el = $(`.lc-tile[data-id="${this.grid[r][c].id}"]`, this.el); if (el) { el.classList.remove('hint'); void el.offsetWidth; el.classList.add('hint'); } });
  }
  end(win) {
    if (this.over) return; this.over = true;
    const pct = this.left / this.T;
    const stars = !win ? 0 : pct >= 0.5 ? 3 : pct >= 0.25 ? 2 : 1;
    const score = Math.round((this.score + (win ? Math.floor(this.left / 1000) * 3 : 0)) * TIER_MULT[this.ti]);
    if (!win) { this.root.classList.add('lost'); FX.shake(this.root); }
    puzzleFinish({ mode: 'LC', tier: this.tier, n: this.n, win, stars, score, timeMs: this.T - Math.max(0, this.left),
      title: win ? 'CRUSHED!' : "TIME'S UP!", lines: [`Tìm được ${this.targets.filter(t => t.found).length}/${this.targets.length} từ · Đổi chỗ sai: ${this.wrongSwaps}`], words: this.targets.map(t => t.raw) });
  }
  destroy() {
    this.dead = true; cancelAnimationFrame(this.raf); if (this.cm) this.cm.destroy();
    removeEventListener('pointermove', this.mv); removeEventListener('pointerup', this.upH); removeEventListener('resize', this.onResize);
  }
}

/* =========================================================
   BOSS BATTLE
   ========================================================= */
SCREENS.boss = arg => { const g = new BossGame(arg.tier, arg.n); return { destroy: () => g.destroy(), music: 'game' }; };

const MONSTERS = [
  { name: 'Slime', rows: ['............', '............', '....KKKK....', '...KMMMMK...', '..KMMWMMMK..', '.KMMMMMMMMK.', '.KMWKMMWKMK.', 'KMMKKMMKKMMK', 'KMMMMMMMMMMK', 'KMMMDDDDMMMK', 'KMMMMMMMMMMK', '.KKKKKKKKKK.'] },
  { name: 'Bat', rows: ['K..........K', 'KK........KK', 'KMK.KKKK.KMK', 'KMMKMMMMKMMK', 'KMMMEKKEMMMK', 'KMMMMMMMMMMK', '.KMMMWWMMMK.', '..KMMMMMMK..', '...KKMMKK...', '.....KK.....', '............', '............'] },
  { name: 'Golem', rows: ['....KKKK....', '...KMMMMK...', '...KEMMEK...', '...KMMMMK...', '.KKKMMMMKKK.', 'KMMKMMMMKMMK', 'KMMKMDDMKMMK', 'KMMKMMMMKMMK', '.KKKMMMMKKK.', '...KMKKMK...', '..KMMKKMMK..', '..KKKKKKKK..'] },
  { name: 'Dragon', rows: ['..K.....K...', '.KMK...KMK..', '.KMMKKKMMK..', 'KMMMMMMMMMK.', 'KMEKMMMEKMK.', 'KMMMMMMMMMMK', 'KMMDDDDDMMMK', '.KMMWMWMMK..', '..KMMMMMMK..', '...KKMMKK...', '....KMMK....', '.....KK.....'] },
];
const MON_COLORS = ['#7ee08a', '#6fa8ff', '#a07be0', '#ff9b5c', '#ff6fa3', '#2ec4b6'];
const MON_ADJ = ['Baby', 'Angry', 'Shadow', 'Fire', 'Crystal', 'Ancient'];
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function monsterSVG(type, color, px = 10, crown = false) {
  const COL = { K: '#2a1d16', M: color, D: shade(color, 0.7), W: '#ffffff', E: '#ff3b3b' };
  let r = '';
  const off = crown ? 3 : 0;
  MONSTERS[type].rows.forEach((row, y) => [...row.padEnd(12, '.').slice(0, 12)].forEach((ch, x) => { if (COL[ch]) r += `<rect x="${x}" y="${y + off}" width="1.03" height="1.03" fill="${COL[ch]}"/>`; }));
  if (crown) HATS.crown.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (HAT_COL[ch]) r += `<rect x="${x}" y="${y - 1}" width="1.03" height="1.03" fill="${HAT_COL[ch]}"/>`; }));
  const H = 12 + off;
  return `<svg class="mon-svg" viewBox="0 0 12 ${H}" width="${12 * px}" height="${H * px}" shape-rendering="crispEdges">${r}</svg>`;
}

class BossGame {
  constructor(tier, n) {
    this.tier = tier; this.n = n; this.ti = TIERS.findIndex(t => t.id === tier);
    window.__bbg = this; // debug
    this.boss = n === 10;
    this.type = this.boss ? 3 : (n - 1) % 4;
    this.color = MON_COLORS[this.ti];
    this.name = `${this.boss ? 'KING' : MON_ADJ[this.ti]} ${MONSTERS[this.type].name}`.toUpperCase();
    this.maxHP = Math.round((80 + n * 12) * (this.boss ? 1.3 : 1));
    this.hp = this.maxHP; this.hearts = 5; this.dealt = 0; this.crits = 0; this.correct = 0; this.asked = 0;
    this.limit0 = Math.max(5, 12 - this.ti - Math.floor(n / 5));
    // bỏ các cụm collocation rời ("a party", "the dishes") vì dễ gây khó hiểu khi đứng một mình
    this.pool = tierPool(tier).filter(w => !/^c_/.test(w.cat));
    this.used = new Set(); this.words = new Map();
    this.dead = false; this.over = false; this.t0 = performance.now();
    this.mount();
    setTimeout(() => this.nextQ(), 700);
  }
  mount() {
    this.el = mount(`
      <div class="bb" style="--tc:${PMODES.BB.color};--mc:${this.color}">
        <div class="hud">
          <button class="icon-btn" id="quit">◀</button>
          <div class="lvl-label px">${this.tier}·${this.n}</div>
          <div class="timer px" id="qn">⚔️ 0</div>
          <div class="score px"><span id="score">0</span></div>
        </div>
        <div class="arena" id="arena">
          <div class="fighter cat" id="cat">
            <div class="hearts" id="hearts"></div>
            <div class="sprite" id="catS">${mascot('happy', 7)}</div>
            <div class="f-name px">YOU</div>
          </div>
          <div class="vs px">VS</div>
          <div class="fighter mon ${this.boss ? 'boss' : ''}" id="mon">
            <div class="hpbar"><div class="hpfill" id="hpf"></div><span class="px" id="hpt"></span></div>
            <div class="sprite" id="monS">${monsterSVG(this.type, this.color, this.boss ? 9 : 7, this.boss)}</div>
            <div class="f-name px">${this.name}</div>
          </div>
        </div>
        <div class="qtimer"><div class="qfill" id="qf"></div></div>
        <div class="panel bb-q" id="q"></div>
        <div class="tq-opts" id="opts"></div>
      </div>`, 'bb-screen');
    this.root = $('.bb', this.el);
    onClick(this.el, '#quit', () => go('mlevels', { mode: 'BB', tier: this.tier }));
    this.onKey = e => { if (!this.lock && /^[1-4]$/.test(e.key)) this.answer(+e.key - 1); };
    addEventListener('keydown', this.onKey);
    this.renderBars();
  }
  renderBars() {
    $('#hearts', this.el).innerHTML = Array.from({ length: 5 }, (_, i) => `<span class="${i < this.hearts ? '' : 'lost'}">❤️</span>`).join('');
    $('#hpf', this.el).style.width = (this.hp / this.maxHP) * 100 + '%';
    $('#hpt', this.el).textContent = `${Math.max(0, this.hp)}/${this.maxHP}`;
    $('#score', this.el).textContent = this.dealt;
  }
  others(w, n, key) {
    const out = [], seen = new Set([key(w)]);
    for (const x of shuffle(this.pool.slice())) { const k = key(x); if (seen.has(k) || x.e === w.e) continue; seen.add(k); out.push(x); if (out.length >= n) break; }
    return out;
  }
  genQ() {
    let types = this.ti === 0 ? ['pic', 'pic', 'mean', 'cat'] : ['pic', 'mean', 'rev', 'cat'];
    if (this.ti >= 2) types = types.concat(['tense', 'tense']);
    const type = pickOne(types);
    if (type === 'tense') {
      const rk = { A1: 'newbie', A2: 'fresher', B1: 'junior', B2: 'middle', C1: 'senior', C2: 'senior' }[this.tier];
      const ps = pickOne(PASSAGES[rk]), bi = Math.floor(Math.random() * ps.blanks.length), b = ps.blanks[bi];
      const sentence = ps.text.split(/(?<=[.!?”])\s+/).find(s => s.includes(`{${bi}}`)) || ps.text;
      const txt = esc(sentence).replace(/\{(\d+)\}/g, (_, k) => +k === bi ? '<u>_____</u>' : esc(ps.blanks[+k].o[0]));
      return { html: `<small class="muted">Chọn câu đúng thì</small><p class="bb-sent" lang="en">${txt}</p>`, opts: shuffle(b.o.map((t, i) => ({ t, ok: i === 0 }))), info: `${b.t}` };
    }
    let w; for (let k = 0; k < 30; k++) { w = pickOne(this.pool); if (!this.used.has(w.w)) break; }
    this.used.add(w.w); this.words.set(w.w, w);
    if (type === 'pic') return { w, html: `<div class="bb-emoji">${w.e}</div><small class="muted">Từ nào phù hợp với hình?</small>`, opts: shuffle([{ t: w.w, ok: true }, ...this.others(w, 3, x => x.w).map(x => ({ t: x.w, ok: false }))]) };
    if (type === 'mean') return { w, html: `<div class="bb-word" lang="en">${esc(w.w)}</div><small class="muted">nghĩa là gì?</small>`, opts: shuffle([{ t: w.vi, ok: true }, ...this.others(w, 3, x => x.vi).map(x => ({ t: x.vi, ok: false }))]), vi: true };
    if (type === 'rev') return { w, html: `<div class="bb-word vi">“${esc(w.vi)}”</div><small class="muted">tiếng Anh là gì?</small>`, opts: shuffle([{ t: w.w, ok: true }, ...this.others(w, 3, x => x.w).map(x => ({ t: x.w, ok: false }))]) };
    const C = CATS[w.cat];
    const wrong = this.others(w, 12, x => x.w).filter(x => x.cat !== w.cat).slice(0, 3);
    return { w, html: `<small class="muted">Từ nào thuộc chủ đề</small><div class="bb-word">${esc(C.name)}</div><small class="muted">${esc(C.vi)}</small>`, opts: shuffle([{ t: w.w, ok: true }, ...wrong.map(x => ({ t: x.w, ok: false }))]) };
  }
  nextQ() {
    if (this.dead || this.over) return;
    this.q = this.genQ(); this.asked++; this.lock = false;
    const enraged = this.boss && this.hp < this.maxHP / 2;
    this.root.classList.toggle('enraged', enraged);
    this.limit = (enraged ? 0.8 : 1) * this.limit0 * 1000;
    $('#qn', this.el).textContent = `⚔️ ${this.asked}`;
    $('#q', this.el).innerHTML = this.q.html;
    $('#opts', this.el).innerHTML = this.q.opts.map((o, k) => `<button class="tq-opt" data-k="${k}"><span class="key px">${k + 1}</span><span class="opt-t" ${this.q.vi ? '' : 'lang="en"'}>${esc(o.t)}</span></button>`).join('');
    $$('.tq-opt', this.el).forEach(b => b.addEventListener('click', () => this.answer(+b.dataset.k)));
    const qf = $('#qf', this.el); qf.style.transition = 'none'; qf.style.width = '100%'; void qf.offsetWidth;
    qf.style.transition = `width ${this.limit}ms linear`; qf.style.width = '0%';
    this.qStart = performance.now();
    clearTimeout(this.qTimer);
    this.qTimer = setTimeout(() => this.answer(-1), this.limit);
  }
  answer(k) {
    if (this.lock || this.dead || this.over) return;
    this.lock = true; clearTimeout(this.qTimer);
    const qf = $('#qf', this.el), wNow = qf.getBoundingClientRect().width; qf.style.transition = 'none'; qf.style.width = wNow + 'px';
    const btns = $$('.tq-opt', this.el); btns.forEach(b => (b.disabled = true));
    const ok = k >= 0 && this.q.opts[k].ok;
    const ri = this.q.opts.findIndex(o => o.ok);
    if (this.q.w) Meta.word(this.q.w, ok);
    if (ok) {
      btns[k].classList.add('right');
      const used = performance.now() - this.qStart, crit = used <= this.limit * 0.35;
      this.attack(crit);
    } else {
      if (k >= 0) btns[k].classList.add('wrong');
      setTimeout(() => btns[ri] && btns[ri].classList.add('right', 'reveal'), 200);
      this.hurt(k < 0);
    }
  }
  attack(crit) {
    this.correct++; Meta.stat('words');
    const dmg = crit ? 50 : 25;
    const cat = $('#cat', this.el), mon = $('#mon', this.el);
    cat.classList.remove('dash'); void cat.offsetWidth; cat.classList.add('dash');
    setTimeout(() => {
      if (this.dead) return;
      const r = $('#monS', this.el).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const sl = document.createElement('div'); sl.className = 'slash' + (crit ? ' crit' : ''); mon.appendChild(sl); setTimeout(() => sl.remove(), 400);
      mon.classList.remove('hurt'); void mon.offsetWidth; mon.classList.add('hurt');
      hitstop(crit ? 150 : 80);
      FX.burst(x, y, [this.color, '#ffffff', '#ffd966'], crit ? 50 : 26);
      if (crit) { FX.ring(x, y, '#ffd966'); this.crits++; Meta.stat('crits'); FX.shake(this.root); }
      FX.floatText(x, r.top, crit ? `CRITICAL! −${dmg}` : `−${dmg}`, crit ? 'gold' : 'good');
      crit ? Sound.complete() : Sound.place(4);
      this.hp = Math.max(0, this.hp - dmg); this.dealt += dmg;
      this.renderBars();
      if (this.hp <= 0) return this.victory();
      setTimeout(() => this.nextQ(), 900);
    }, 220);
  }
  hurt(timeout) {
    const cat = $('#cat', this.el), mon = $('#mon', this.el);
    mon.classList.remove('lunge'); void mon.offsetWidth; mon.classList.add('lunge');
    setTimeout(() => {
      if (this.dead) return;
      cat.classList.remove('hurt'); void cat.offsetWidth; cat.classList.add('hurt');
      $('#catS', this.el).innerHTML = mascot('sad', 7);
      FX.shake(this.root); Sound.wrong();
      const r = $('#catS', this.el).getBoundingClientRect();
      FX.floatText(r.left + r.width / 2, r.top, timeout ? 'TOO SLOW! 💔' : '💔 −1', 'bad');
      this.hearts--; this.renderBars();
      setTimeout(() => { if (!this.dead && !this.over) $('#catS', this.el).innerHTML = mascot(this.hearts <= 2 ? 'scared' : 'happy', 7); }, 700);
      if (this.hearts <= 0) return this.defeat();
      setTimeout(() => this.nextQ(), 1300);
    }, 260);
  }
  victory() {
    this.over = true;
    const mon = $('#mon', this.el); mon.classList.add('die');
    const r = $('#monS', this.el).getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, [this.color, shade(this.color, 0.7), '#ffffff', '#ffd966'], 90);
    FX.ring(r.left + r.width / 2, r.top + r.height / 2, this.color);
    $('#catS', this.el).innerHTML = mascot('happy', 7); $('#cat', this.el).classList.add('cheer');
    Meta.stat('bossKills');
    const stars = this.hearts >= 4 ? 3 : this.hearts >= 2 ? 2 : 1;
    const score = Math.round((this.dealt + this.hearts * 50 + this.crits * 30) * TIER_MULT[this.ti]);
    const p = player(), first = !p.levels[`BB-${this.tier}-${this.n}`];
    const slayer = this.boss && first;
    puzzleFinish({ mode: 'BB', tier: this.tier, n: this.n, win: true, stars, score, timeMs: performance.now() - this.t0,
      title: 'VICTORY!', lines: [`Đúng ${this.correct}/${this.asked} câu · Chí mạng: ${this.crits} · Còn ${this.hearts} ❤️`],
      words: [...this.words.values()], bonusCoins: slayer ? 150 : 0,
      cutscene: slayer ? () => levelUpScene({ title: 'BOSS SLAYER!', sub: `${this.name} ✝ ${this.tier}`, color: this.color, reward: '🪙 +150 xu thưởng' }) : null });
  }
  defeat() {
    this.over = true;
    $('#cat', this.el).classList.add('ko'); this.root.classList.add('lost');
    puzzleFinish({ mode: 'BB', tier: this.tier, n: this.n, win: false, stars: 0, score: this.dealt, timeMs: performance.now() - this.t0,
      title: 'DEFEATED!', lines: [`Quái còn ${this.hp}/${this.maxHP} máu · Đúng ${this.correct}/${this.asked} câu`], words: [...this.words.values()] });
  }
  destroy() { this.dead = true; clearTimeout(this.qTimer); removeEventListener('keydown', this.onKey); }
}

/* =========================================================
   ÔN NHANH 60 GIÂY (từ hay sai trong Sổ từ)
   ========================================================= */
SCREENS.review = () => { const g = new ReviewGame(); return { destroy: () => g.destroy(), music: 'game' }; };

class ReviewGame {
  constructor() {
    const book = Object.entries(Meta.m.words).map(([w, e]) => ({ w, e: e.e, vi: e.vi, score: e.w * 2 - e.r }));
    book.sort((a, b) => b.score - a.score);
    this.pool = book.slice(0, 40);
    if (this.pool.length < 12) {
      const extra = shuffle(tierPool(player().lastTier || 'A1')).slice(0, 20 - this.pool.length).map(w => ({ w: w.w, e: w.e, vi: w.vi }));
      this.pool = this.pool.concat(extra);
    }
    this.allVi = [...new Set(Object.values(WORD_TIER).map(x => x.vi))];
    this.T = 60000; this.left = this.T; this.score = 0; this.combo = 0; this.right = 0; this.wrongN = 0; this.dead = false; this.over = false;
    this.el = mount(`
      <div class="tq rv-game" style="--tc:#14b8a6">
        <div class="hud">
          <button class="icon-btn" id="quit">◀</button>
          <div class="lvl-label px">REVIEW</div>
          <div class="timer px" id="rvT">⏱ <span id="rvTime">01:00</span></div>
          <div class="score px"><span id="score">0</span></div>
        </div>
        <div class="panel bb-q" id="q"></div>
        <div class="tq-opts" id="opts"></div>
      </div>`, 'tq-screen');
    this.root = $('.rv-game', this.el);
    this.cm = new ComboMeter(this.root, $('.hud', this.el));
    Buddy.mount();
    onClick(this.el, '#quit', () => go('wordbook'));
    this.last = performance.now();
    const loop = now => {
      if (this.dead) return;
      if (!this.over) {
        this.left -= Math.min(250, now - this.last);
        $('#rvTime', this.el).textContent = clock(this.left);
        $('#rvT', this.el).classList.toggle('danger', this.left <= 10000);
        if (this.left <= 0) this.end();
      }
      this.last = now; this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
    this.next();
  }
  next() {
    if (this.over) return;
    let w; for (let k = 0; k < 10; k++) { w = pickOne(this.pool); if (!this.cur || w.w !== this.cur.w) break; }
    this.cur = w; this.lock = false;
    const wrong = shuffle(this.allVi.filter(v => v !== w.vi)).slice(0, 3);
    this.opts = shuffle([{ t: w.vi, ok: true }, ...wrong.map(t => ({ t, ok: false }))]);
    $('#q', this.el).innerHTML = `<div class="bb-emoji">${w.e}</div><div class="bb-word" lang="en">${esc(w.w)}</div><small class="muted">nghĩa là gì?</small>`;
    $('#opts', this.el).innerHTML = this.opts.map((o, k) => `<button class="tq-opt" data-k="${k}"><span class="key px">${k + 1}</span><span class="opt-t">${esc(o.t)}</span></button>`).join('');
    $$('.tq-opt', this.el).forEach(b => b.addEventListener('click', () => this.answer(+b.dataset.k)));
    Speech.say(w.w);
  }
  answer(k) {
    if (this.lock || this.over) return; this.lock = true;
    const ok = this.opts[k].ok, btns = $$('.tq-opt', this.el);
    btns.forEach(b => (b.disabled = true));
    Meta.word(this.cur, ok);
    if (ok) {
      this.right++; this.combo++; this.score += 10 * Math.min(5, this.combo); this.cm.set(this.combo);
      btns[k].classList.add('right'); Sound.place(this.combo); Buddy.react('happy'); Meta.stat('words');
      const r = btns[k].getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, ['#14b8a6', '#ffd966', '#fff'], 16);
    } else {
      this.wrongN++; this.combo = 0; this.cm.set(0);
      btns[k].classList.add('wrong'); btns[this.opts.findIndex(o => o.ok)].classList.add('right', 'reveal');
      Sound.wrong(); Buddy.react('sad');
    }
    $('#score', this.el).textContent = this.score;
    setTimeout(() => this.next(), ok ? 380 : 900);
  }
  end() {
    if (this.over) return; this.over = true;
    Meta.stat('reviews');
    const coins = Math.floor(this.right / 2);
    const acc = this.right + this.wrongN ? Math.round(this.right / (this.right + this.wrongN) * 100) : 0;
    Sound.win(); FX.confetti(1500); Buddy.react('dance');
    const m = openModal(`
      <div class="mascot jump">${mascot('happy', 7)}</div>
      <h2 class="px win-title">REVIEW DONE!</h2>
      <div class="stats">
        <div><small>Điểm</small><b class="px">${this.score}</b></div>
        <div><small>Đúng</small><b class="px">${this.right}</b></div>
        <div><small>Chính xác</small><b class="px">${acc}%</b></div>
      </div>
      <div class="coin-line" id="coinLine">🪙 +${coins} xu</div>
      <div class="row"><button class="btn" id="wb">📖 Sổ từ</button><button class="btn primary px" id="again">↻ AGAIN</button></div>`, 'win');
    if (coins) setTimeout(() => Meta.addCoins(coins, $('#coinLine', m)), 600);
    onClick(m, '#wb', () => go('wordbook'));
    onClick(m, '#again', () => go('review'));
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); if (this.cm) this.cm.destroy(); }
}
