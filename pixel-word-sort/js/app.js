/* =========================================================
   APP – các màn hình, gameplay kéo-thả, lưu tiến trình, bảng xếp hạng
   ---------------------------------------------------------
   Lưu trữ:
   - Tiến trình người chơi: sessionStorage → còn khi tải lại trang (F5),
     mất khi đóng tab.
   - Bảng xếp hạng + danh sách tên: localStorage → giữ lại trên máy này
     để nhiều người chơi lần lượt so tài.
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const dur = ms => { const s = ms / 1000; return s < 60 ? s.toFixed(1) + 's' : Math.floor(s / 60) + 'p ' + String(Math.floor(s % 60)).padStart(2, '0') + 's'; };
const tierOf = id => TIERS.find(t => t.id === id);
const nextTier = id => { const i = TIERS.findIndex(t => t.id === id); return TIERS[i + 1] || null; };

/* ---------------- Lưu trữ ---------------- */
const Store = {
  get(area, key, def) { try { const v = window[area].getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(area, key, val) { try { window[area].setItem(key, JSON.stringify(val)); } catch (e) {} },
};
const SKEY = 'pws_session_v1', LBKEY = 'pws_leaderboard_v1', PKEY = 'pws_players_v1';
let session = Store.get('sessionStorage', SKEY, { current: null, players: {} });
const saveSession = () => Store.set('sessionStorage', SKEY, session);
const player = () => session.players[session.current] || null;

function ensurePlayer(name) {
  if (!session.players[name]) session.players[name] = { name, levels: {}, startedAt: Date.now(), lastTier: 'A1' };
  session.current = name;
  saveSession();
  const list = Store.get('localStorage', PKEY, []);
  if (!list.includes(name)) { list.push(name); Store.set('localStorage', PKEY, list); }
}

function tierStats(tid) {
  const p = player();
  let stars = 0, cleared = 0, stars19 = 0;
  for (let n = 1; n <= 10; n++) {
    const r = p && p.levels[`${tid}-${n}`];
    if (r) { stars += r.stars; cleared++; if (n < 10) stars19 += r.stars; }
  }
  const boss = !!(p && p.levels[`${tid}-10`]);
  return { stars, cleared, stars19, boss, mastered: boss && stars >= 24 };
}
function levelUnlocked(tid, n) {
  if (n === 1) return true;
  const p = player();
  if (!p || !p.levels[`${tid}-${n - 1}`]) return false;
  if (n === 10) return tierStats(tid).stars19 >= 18;
  return true;
}
function upgradePct(tid) {
  const s = tierStats(tid);
  if (s.mastered) return 100;
  return Math.min(99, Math.round((s.cleared / 10) * 50 + (Math.min(s.stars, 24) / 24) * 50));
}

/* ---------------- Bảng xếp hạng ---------------- */
const lbAll = () => Store.get('localStorage', LBKEY, []);
function lbAdd(rec) { const a = lbAll(); a.push(rec); Store.set('localStorage', LBKEY, a.slice(-3000)); }
function lbLevel(lv) {
  const best = {};
  for (const r of lbAll()) if (r.lv === lv && (!best[r.name] || r.t < best[r.name].t)) best[r.name] = r;
  return Object.values(best).sort((a, b) => a.t - b.t);
}
function lbOverall() {
  const by = {};
  for (const r of lbAll()) {
    if (!/^[ABC][12]-\d+$/.test(r.lv)) continue;
    const p = by[r.name] || (by[r.name] = { name: r.name, lv: {} });
    const cur = p.lv[r.lv] || { t: Infinity, stars: 0 };
    p.lv[r.lv] = { t: Math.min(cur.t, r.t), stars: Math.max(cur.stars, r.stars) };
  }
  return Object.values(by).map(p => {
    const v = Object.values(p.lv);
    return { name: p.name, cleared: v.length, stars: v.reduce((s, x) => s + x.stars, 0), total: v.reduce((s, x) => s + x.t, 0) };
  }).sort((a, b) => b.cleared - a.cleared || a.total - b.total);
}

/* ---------------- Mascot pixel ---------------- */
const MASCOT = {
  happy: ['.KK......KK.', 'KOOK....KOOK', 'KOPOKKKKOPOK', 'KOOOOOOOOOOK', 'KOOOOOOOOOOK', 'KOOKWOOKWOOK', 'KOOKKOOKKOOK', 'KRROOOOOORRK', 'KOOOKOOKOOOK', 'KOOOOKKOOOOK', '.KOOOOOOOOK.', '..KKKKKKKK..'],
  scared: ['.KK......KK.', 'KOOK....KOOK', 'KOPOKKKKOPOK', 'KOOOOOOOOOTK', 'KOOOOOOOOTTK', 'KOWKOOOOWKOK', 'KOKKOOOOKKOK', 'KRROOOOOORRK', 'KOOOOKKOOOOK', 'KOOOOKKOOOOK', '.KOOOOOOOOK.', '..KKKKKKKK..'],
  sad: ['.KK......KK.', 'KOOK....KOOK', 'KOPOKKKKOPOK', 'KOOOOOOOOOOK', 'KOOOOOOOOOOK', 'KOKKOOOOKKOK', 'KOOOOOOOOOOK', 'KRTOOOOOORRK', 'KOTOOKKOOOOK', 'KOOOKOOKOOOK', '.KOOOOOOOOK.', '..KKKKKKKK..'],
};
const MCOL = { K: '#3b2a20', O: '#ffb347', P: '#ff8fa3', W: '#ffffff', R: '#ff9fb0', T: '#4d96ff' };
/* Mèo pixel. hat = id mũ trong HATS (meta.js); mặc định = mũ đang đội */
function mascot(mood = 'happy', px = 8, hat) {
  const rows = MASCOT[mood] || MASCOT.happy;
  const h = hat !== undefined ? hat : (typeof Meta !== 'undefined' ? Meta.hat() : 'none');
  const OFF = 3; // chừa 3 hàng phía trên cho mũ
  let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (MCOL[ch]) r += `<rect x="${x}" y="${y + OFF}" width="1.03" height="1.03" fill="${MCOL[ch]}"/>`; }));
  const hr = typeof HATS !== 'undefined' && HATS[h] ? HATS[h].rows : [];
  hr.forEach((row, y) => [...row].forEach((ch, x) => { if (HAT_COL[ch]) r += `<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${HAT_COL[ch]}"/>`; }));
  return `<svg class="mascot-svg" viewBox="0 0 12 15" width="${12 * px}" height="${15 * px}" shape-rendering="crispEdges">${r}</svg>`;
}

/* ---------------- Modal & tooltip ---------------- */
function openModal(html, cls = '') {
  closeModal();
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal ${cls}">${html}</div>`;
  document.body.appendChild(bg);
  return bg;
}
function closeModal() { $$('.modal-bg').forEach(m => m.remove()); }

const tipEl = () => $('#tip');
function showTip(el, text) {
  if (!text) return;
  const t = tipEl(), r = el.getBoundingClientRect();
  t.textContent = text; t.classList.add('show');
  const w = t.offsetWidth;
  t.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
  t.style.top = Math.max(6, r.top - t.offsetHeight - 8) + 'px';
}
function hideTip() { tipEl().classList.remove('show'); }
let tipTimer = null;
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const el = e.target.closest('[data-tip]');
  clearTimeout(tipTimer);
  if (!el) return hideTip();
  tipTimer = setTimeout(() => { if (!document.querySelector('.ghost')) showTip(el, el.dataset.tip); }, 250);
});

/* ---------------- Router ---------------- */
let current = null;
const SCREENS = {};
const IN_GAME = ['game', 'tense', 'connect', 'crush', 'boss', 'review'];
function go(name, arg) {
  closeModal(); hideTip();
  if (typeof onScreenChange === 'function') onScreenChange(name);
  if (current && current.destroy) current.destroy();
  const root = $('#screen');
  const fresh = root.cloneNode(false);
  root.replaceWith(fresh);
  document.body.classList.toggle('in-game', IN_GAME.includes(name));
  current = SCREENS[name](arg) || {};
  Sound.music(current.music || 'menu');
}
function mount(html, cls = '') {
  const root = $('#screen');
  root.className = 'screen ' + cls;
  root.innerHTML = html;
  return root;
}
function onClick(el, sel, fn) { const b = $(sel, el); if (b) b.addEventListener('click', e => { Sound.click(); fn(e); }); }

/* =========================================================
   MÀN HÌNH CHÍNH
   ========================================================= */
const wave = (txt, off = 0) => [...txt].map((c, i) => c === ' ' ? '<span class="sp"> </span>' : `<span class="wv" style="animation-delay:${(i + off) * 0.08}s">${c}</span>`).join('');

SCREENS.home = () => {
  const p = player();
  const emojis = ['🐱', '🍎', '🚌', '⚽', '🎸', '🌈', '🧠', '📚', '🍰', '🐘', '✈️', '💡', '🎨', '🦊'];
  const floaties = emojis.map((e, i) => `<div class="floaty" style="left:${(i * 7.3) % 96}%;animation-duration:${12 + (i % 5) * 3}s;animation-delay:-${i * 1.7}s"><span>${e}</span></div>`).join('');
  const el = mount(`
    <div class="floaties">${floaties}</div>
    <div class="clouds"><div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div></div>
    <div class="home">
      <div class="mascot bob">${mascot('happy', 9)}</div>
      <h1 class="title px">${wave('PIXEL')}<br>${wave('WORD SORT', 5)}</h1>
      <p class="tag">2 chế độ: <b>Word Sort</b> (ảnh & từ, A1 → C2) · <b>Tense Quest</b> (điền thì, Newbie → Senior)</p>
      ${p ? `<p class="welcome">Chào lại, <b>${esc(p.name)}</b> 👋</p>` : ''}
      <button class="btn play-btn px" id="play">▶ PLAY</button>
      <div class="row">
        <button class="btn" id="lb">🏆 Bảng xếp hạng</button>
        <button class="btn" id="how">❓ Cách chơi</button>
      </div>
      <p class="sound-hint ${Sound.unlocked ? 'hide' : ''}">🔊 Chạm bất kỳ đâu để bật nhạc</p>
    </div>`, 'home-screen');
  onClick(el, '#play', () => go('name'));
  onClick(el, '#lb', () => go('leaderboard'));
  onClick(el, '#how', () => go('howto'));
  return { music: 'menu' };
};

/* =========================================================
   NHẬP TÊN
   ========================================================= */
const RANDOM_NAMES = ['PixelCat', 'WordNinja', 'BlueBird', 'MangoPop', 'LuckyDuck', 'TinyTiger', 'StarBean', 'CoolPanda', 'HappyFox', 'SuperKoala'];
SCREENS.name = () => {
  const others = Object.keys(session.players);
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Về</button></div>
    <div class="panel name-panel pop">
      <div class="mascot bob small">${mascot('happy', 6)}</div>
      <h2 class="px h2">YOUR NAME?</h2>
      <p class="muted">Tên sẽ hiện trên bảng xếp hạng. Không cần đăng nhập!</p>
      <div class="name-row">
        <input id="nm" class="pixel-input" maxlength="14" placeholder="Nhập tên của bạn" value="${esc(session.current || '')}" autocomplete="off">
        <button class="btn icon" id="dice" title="Tên ngẫu nhiên">🎲</button>
      </div>
      <p class="err" id="err"></p>
      ${others.length ? `<p class="muted small">Người chơi trong tab này:</p><div class="chips">${others.map(n => `<button class="chip" data-n="${esc(n)}">👤 ${esc(n)}</button>`).join('')}</div>` : ''}
      <button class="btn primary px big" id="ok">NEXT ▶</button>
    </div>`, 'center');
  const inp = $('#nm', el);
  setTimeout(() => inp.focus(), 100);
  const submit = () => {
    const v = inp.value.trim().replace(/\s+/g, ' ');
    if (!v) { $('#err', el).textContent = 'Hãy nhập tên nhé!'; FX.shake(inp); Sound.wrong(); return; }
    ensurePlayer(v);
    go('modes');
  };
  onClick(el, '#back', () => go('home'));
  onClick(el, '#dice', () => { inp.value = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)] + Math.floor(10 + Math.random() * 90); });
  onClick(el, '#ok', submit);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  $$('.chip', el).forEach(c => c.addEventListener('click', () => { Sound.click(); inp.value = c.dataset.n; }));
};

/* =========================================================
   CHỌN TRÌNH ĐỘ
   ========================================================= */
SCREENS.tiers = () => {
  const p = player();
  if (!p) return go('name');
  const cards = TIERS.map((t, i) => {
    const s = tierStats(t.id);
    return `<button class="tier-card" data-t="${t.id}" style="--tc:${t.color};animation-delay:${i * 0.08}s">
      <div class="tier-head"><span class="tier-id px">${t.id}</span><span class="tier-icon">${t.icon}</span></div>
      <div class="tier-body">
        <div class="tier-name px">${t.name}</div>
        <div class="tier-vi">${t.vi}</div>
        <p class="tier-desc">${t.desc}</p>
        <div class="pbar"><div class="pfill" style="--w:${upgradePct(t.id)}%"></div></div>
        <div class="tier-stats"><span>✅ ${s.cleared}/10 level</span><span>⭐ ${s.stars}/30</span></div>
        ${s.mastered ? '<div class="badge-ok">🏅 ĐÃ ĐẠT CHUẨN</div>' : ''}
      </div>
    </button>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Chế độ</button><span class="who">👤 ${esc(p.name)}</span></div>
    <h2 class="px h2 title-sm">WORD SORT</h2>
    <p class="muted">Chọn trình độ để bắt đầu. Qua Level 10 và đạt ≥ 24⭐ để đạt chuẩn & lên trình độ kế tiếp.</p>
    <div class="tier-grid">${cards}</div>`);
  onClick(el, '#back', () => go('modes'));
  $$('.tier-card', el).forEach(b => b.addEventListener('click', () => { Sound.click(); p.lastTier = b.dataset.t; saveSession(); go('levels', b.dataset.t); }));
};

/* =========================================================
   BẢN ĐỒ LEVEL CỦA 1 TRÌNH ĐỘ
   ========================================================= */
SCREENS.levels = (tid) => {
  const p = player();
  if (!p) return go('name');
  const t = tierOf(tid), s = tierStats(tid);
  const nodes = LEVELS[tid].map(d => {
    const rec = p.levels[d.id], open = levelUnlocked(tid, d.n);
    const isCurrent = open && !rec;
    const special = d.n === 10 ? '👑' : d.n === 5 ? '🎁' : '';
    const stars = [1, 2, 3].map(i => `<i class="${rec && rec.stars >= i ? 'on' : ''}">★</i>`).join('');
    return `<button class="lv-node ${open ? '' : 'locked'} ${isCurrent ? 'current' : ''} ${rec ? 'done' : ''}" data-id="${d.id}" ${open ? '' : 'aria-disabled="true"'}>
      ${special ? `<span class="lv-special">${special}</span>` : ''}
      <span class="lv-num px">${open ? d.n : '🔒'}</span>
      <span class="lv-stars">${stars}</span>
      ${rec ? `<span class="lv-time">${dur(rec.time)}</span>` : ''}
    </button>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Trình độ</button><span class="who">👤 ${esc(p.name)}</span></div>
    <div class="tier-banner" style="--tc:${t.color}">
      <span class="px">${t.icon} ${t.id} · ${t.name}</span>
      <span class="tb-stats">⭐ ${s.stars}/30 · ✅ ${s.cleared}/10</span>
    </div>
    <div class="pbar wide"><div class="pfill" style="--w:${upgradePct(tid)}%;--tc:${t.color}"></div></div>
    <p class="muted small">${s.mastered ? `🏅 Bạn đã đạt chuẩn ${tid}!` : `Tiến độ lên trình độ kế tiếp: <b>${upgradePct(tid)}%</b> · Level 10 cần ≥ 18⭐ từ Level 1–9`}</p>
    <div class="lv-grid">${nodes}</div>`);
  onClick(el, '#back', () => go('tiers'));
  $$('.lv-node', el).forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('locked')) {
      Sound.wrong(); FX.shake(b);
      const d = levelById(b.dataset.id);
      showTip(b, d.n === 10 && p.levels[`${tid}-9`] ? 'Cần ≥ 18⭐ từ Level 1–9' : 'Hãy qua level trước đó!');
      setTimeout(hideTip, 1600);
      return;
    }
    Sound.click(); levelIntro(b.dataset.id);
  }));
};

function levelIntro(id) {
  const d = levelById(id), t = tierOf(d.tier), rec = player().levels[id];
  const topics = d.cats.map(c => `<span class="topic-chip" data-tip="${esc(CATS[c].vi)}"><b>${esc(CATS[c].name)}</b><small>${esc(CATS[c].vi)}</small></span>`).join('');
  const m = openModal(`
    <div class="intro-head" style="--tc:${t.color}"><span class="px">${d.tier} · LEVEL ${d.n}</span>${d.n === 10 ? ' 👑 BOSS' : d.n === 5 ? ' 🎁' : ''}</div>
    <p class="muted">Kéo mỗi thẻ từ vào đúng chủ đề:</p>
    <div class="topics">${topics}</div>
    <div class="intro-stats">
      <span>⏱ ${d.time}s</span><span>🃏 ${d.cats.length * d.need} thẻ</span><span>❓ ${d.hidden} thẻ úp</span>
      ${d.stacks ? `<span>📚 ${d.stacks} chồng bài</span>` : ''}${d.tierIdx >= 2 ? '<span>❤️ 5 tim</span>' : ''}
    </div>
    <p class="muted small">⭐⭐⭐ = không sai, còn ≥ 40% thời gian, không dùng +30s</p>
    ${rec ? `<p class="best">🏅 Kỷ lục của bạn: ${dur(rec.time)} · ${'⭐'.repeat(rec.stars)}</p>` : ''}
    <div class="row"><button class="btn" id="x">Đóng</button><button class="btn primary px" id="go">START ▶</button></div>`, 'intro');
  onClick(m, '#x', closeModal);
  onClick(m, '#go', () => go('game', id));
}

/* =========================================================
   GAMEPLAY
   ========================================================= */
SCREENS.game = (id) => { const g = new Play(id); return { destroy: () => g.destroy(), music: 'game' }; };

class Play {
  constructor(id) {
    this.id = id;
    this.def = levelById(id);
    this.tid = this.def.tier; this.n = this.def.n; this.tierIdx = this.def.tierIdx;
    this.state = Engine.build(this.def);
    this.T = this.def.time * 1000; this.left = this.T; this.used = 0;
    this.mistakes = 0; this.score = 0; this.combo = 0; this.hints = 3; this.hintsUsed = 0;
    this.plusUsed = false; this.parked = false; this.wrong = new Set(); this.placed = 0;
    this.totalItems = this.def.cats.length * this.def.need;
    this.maxHearts = this.tierIdx >= 2 ? 5 : 0;
    this.running = false; this.over = false; this.busy = false; this.dead = false;
    window.__game = this; // tiện debug trong DevTools
    this.mountUI();
    this.cm = new ComboMeter(this.root, $('.hud', this.el));
    Buddy.mount();
    this.render();
    this.start();
    if (this.id === 'A1-1' || this.id === 'A1-2') setTimeout(() => this.coach(), 600);
    this.onVis = () => { if (document.hidden && this.running) this.pause(); };
    document.addEventListener('visibilitychange', this.onVis);
    this.onResize = () => this.sizeCards();
    addEventListener('resize', this.onResize);
  }

  mountUI() {
    const t = tierOf(this.tid);
    this.el = mount(`
      <div class="game ${this.tierIdx >= 2 ? 'tier-b' : ''}" style="--tc:${t.color}">
        <div class="hud">
          <button class="icon-btn" id="pause" title="Tạm dừng">⏸</button>
          <div class="lvl-label px">${this.tid}·${this.n}</div>
          <div class="timer px" id="timer">⏱ <span id="time">${clock(this.T)}</span></div>
          <div class="score px"><span id="score">0</span><small id="combo"></small></div>
        </div>
        <div class="hearts" id="hearts"></div>
        <div class="board" id="board">
          <div class="stacks" id="stacks"></div>
          <div class="grid" id="grid"></div>
        </div>
        <div class="buffer-wrap"><span class="buffer-label">Ô CHỜ</span><div class="buffer" id="buffer"></div></div>
        <div class="tools">
          <button class="btn tool" id="hint">💡 Gợi ý <span class="badge" id="hintN">3</span></button>
          <button class="btn tool" id="plus">⏱ +30s</button>
        </div>
      </div>`, 'game-screen');
    this.root = $('.game', this.el);
    this.sizeCards();
    this.root.addEventListener('pointerdown', e => this.down(e));
    this.mv = e => this.move(e);
    this.upH = e => this.up(e);
    onClick(this.el, '#pause', () => this.pause());
    onClick(this.el, '#hint', () => this.hint());
    onClick(this.el, '#plus', () => this.plus());
  }

  sizeCards() {
    const s = this.state;
    const rowsTotal = s.rows + (this.def.stacks ? 0.65 : 0) + 0.92;
    const avail = innerHeight - (this.maxHearts ? 250 : 222) - s.rows * 6;
    const cw = Math.max(46, Math.min(innerWidth * 0.172, 96, avail / (rowsTotal * 1.22 + 0.35)));
    this.root.style.setProperty('--cw', cw + 'px');
  }

  /* ---------- Vẽ bàn chơi ---------- */
  render(fx = { revealed: [], dropped: [] }) {
    const s = this.state;
    const st = $('#stacks', this.el);
    if (this.def.stacks) {
      st.innerHTML = s.stacks.map(x => `<div class="stack">${x.length ? `<div class="pile" style="--n:${Math.min(x.length, 4)}"><span class="px">${x.length}</span></div>` : ''}</div>`).join('');
    } else st.style.display = 'none';
    $('#grid', this.el).innerHTML = s.cells.map((c, i) => `<div class="cell">${c ? this.cardHTML(c, i, fx) : ''}</div>`).join('');
    $('#buffer', this.el).innerHTML = s.buffer.map((id, b) => `<div class="slot" data-drop="buf" data-b="${b}">${id ? this.itemHTML(s.cards[id], `buf:${b}`) : ''}</div>`).join('');
    this.renderHearts();
    if (fx.revealed.length || fx.dropped.length) Sound.flip();
    this.hud();
  }
  renderHearts() {
    if (this.maxHearts) $('#hearts', this.el).innerHTML = Array.from({ length: this.maxHearts }, (_, i) => `<span class="${i < this.maxHearts - this.mistakes ? '' : 'lost'}">❤️</span>`).join('');
  }
  cardHTML(c, i, fx) {
    const k = this.state.cards[c.id];
    const anim = fx.revealed.includes(i) ? ' flip' : fx.dropped.includes(i) ? ' drop' : '';
    if (!c.up) return `<div class="card hidden"><span class="px">?</span></div>`;
    if (k.kind === 'cat') {
      const p = this.state.progress[k.cat], last = this.state.last[k.cat];
      return `<div class="card cat${anim}" data-drop="cat" data-i="${i}" data-tip="${esc(k.vi)}">
        <div class="cnt px">${p}/${this.state.need}</div>
        <div class="emo">${last || '📂'}</div>
        <div class="cname">${esc(k.name)}</div></div>`;
    }
    return this.itemHTML(k, `cell:${i}`, anim);
  }
  itemHTML(k, src, anim = '') {
    const L = k.word.length, T = Math.max(...k.word.split(/[\s-]/).map(w => w.length));
    const cls = L > 18 || T > 11 ? ' xxlong' : L > 12 || T > 9 ? ' xlong' : L > 8 || T > 7 ? ' long' : '';
    return `<div class="card item${anim}" data-src="${src}" data-id="${k.id}" data-tip="${esc(k.vi)}">
      <div class="emo">${k.emoji}</div><div class="word${cls}" lang="en">${esc(k.word)}</div></div>`;
  }
  hud() {
    $('#time', this.el).textContent = clock(this.left);
    $('#timer', this.el).classList.toggle('danger', this.left <= 10000);
    $('#score', this.el).textContent = this.score;
    const mult = this.mult();
    $('#combo', this.el).textContent = mult > 1 ? ` x${mult}` : '';
    $('#hintN', this.el).textContent = this.hints;
    $('#hint', this.el).disabled = this.hints <= 0;
    $('#plus', this.el).disabled = this.plusUsed;
  }
  mult() { return this.combo >= 10 ? 4 : this.combo >= 6 ? 3 : this.combo >= 3 ? 2 : 1; }

  /* ---------- Kéo thả ---------- */
  down(e) {
    if (!this.running || this.busy || this.drag) return;
    const card = e.target.closest('.card.item');
    if (!card) return;
    e.preventDefault();
    hideTip(); this.removeCoach();
    const [t, i] = card.dataset.src.split(':');
    const r = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.classList.add('ghost'); ghost.classList.remove('flip', 'drop');
    Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const tip = document.createElement('div');
    tip.className = 'ghost-tip'; tip.textContent = card.dataset.tip;
    ghost.appendChild(tip);
    document.body.appendChild(ghost);
    card.classList.add('lifted');
    this.drag = { src: { t, i: +i }, card, ghost, r, id: card.dataset.id, ox: e.clientX - r.left, oy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, moved: false, target: null };
    Sound.pick();
    Speech.say(this.state.cards[card.dataset.id].word);
    addEventListener('pointermove', this.mv);
    addEventListener('pointerup', this.upH);
    addEventListener('pointercancel', this.upH);
  }
  move(e) {
    const d = this.drag;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true;
    d.ghost.style.left = e.clientX - d.ox + 'px';
    d.ghost.style.top = e.clientY - d.oy + 'px';
    if (d.moved && (d.tr = (d.tr || 0) + 1) % 2 === 0) FX.trail(e.clientX, e.clientY + 10, tierOf(this.tid).color);
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const tg = under && under.closest('[data-drop]');
    if (tg !== d.target) {
      if (d.target) d.target.classList.remove('drop-hover');
      d.target = tg;
      if (tg) tg.classList.add('drop-hover');
    }
  }
  up() {
    const d = this.drag;
    if (!d) return;
    removeEventListener('pointermove', this.mv);
    removeEventListener('pointerup', this.upH);
    removeEventListener('pointercancel', this.upH);
    if (d.target) d.target.classList.remove('drop-hover');
    this.drag = null;
    const tg = d.target;
    if (!d.moved || !tg || !this.running) {
      this.returnGhost(d);
      if (!d.moved) { showTip(d.card, d.card.dataset.tip); setTimeout(hideTip, 1400); }
      return;
    }
    if (tg.dataset.drop === 'cat') {
      const catIdx = +tg.dataset.i;
      const catCard = this.state.cards[this.state.cells[catIdx].id];
      const card = this.state.cards[d.id];
      if (card.cat === catCard.cat) this.doPlace(d, catIdx, tg, card.cat);
      else this.doWrong(d, tg, card);
    } else if (tg.dataset.drop === 'buf') {
      const b = +tg.dataset.b;
      if (d.src.t === 'cell' && !this.state.buffer[b]) this.doPark(d, b, tg);
      else this.returnGhost(d);
    } else this.returnGhost(d);
  }
  flyGhost(d, el, cb, shrink) {
    const r = el.getBoundingClientRect(), g = d.ghost;
    g.classList.add('flying');
    g.style.left = r.left + (r.width - d.r.width) / 2 + 'px';
    g.style.top = r.top + (r.height - d.r.height) / 2 + 'px';
    if (shrink) { g.style.transform = 'scale(.35)'; g.style.opacity = '0.3'; } else g.style.transform = 'scale(1)';
    setTimeout(() => { g.remove(); cb(); }, 220);
  }
  returnGhost(d) { this.flyGhost(d, d.card, () => d.card.classList.remove('lifted')); }

  doPlace(d, catIdx, tgEl, catId) {
    this.busy = true;
    this.flyGhost(d, tgEl, () => {
      if (this.dead) return;
      const rect = tgEl.getBoundingClientRect();
      const placedCard = this.state.cards[d.id];
      const ev = Engine.place(this.state, d.src, catIdx);
      this.busy = false;
      this.placed++; this.combo++;
      this.cm.set(this.combo);
      hitstop(ev.completed ? 120 : 60);
      Buddy.react('happy');
      Meta.word(placedCard, true); Meta.stat('words');
      const before = this.mult();
      this.score += 10 * before;
      Sound.place(ev.completed ? this.state.need : this.state.progress[catId]);
      if (this.combo === 3 || this.combo === 6 || this.combo === 10) {
        Sound.combo();
        FX.floatText(rect.left + rect.width / 2, rect.top - 10, `COMBO x${before}!`, 'combo');
      }
      if (ev.completed) { this.score += 50; this.topicFX(rect, catId); }
      this.render(ev);
      if (!ev.completed) {
        const c = $$('#grid .cell', this.el)[catIdx];
        const cc = c && c.querySelector('.card');
        if (cc) cc.classList.add('bump');
      }
      this.check();
    }, true);
  }
  doWrong(d, tgEl, card) {
    this.mistakes++; this.combo = 0;
    this.cm.set(0);
    Buddy.react('sad');
    Meta.word(card, false);
    this.score = Math.max(0, this.score - 5);
    this.left -= 3000;
    this.wrong.add(card.id);
    Sound.wrong();
    tgEl.classList.add('wrong');
    setTimeout(() => tgEl.classList.remove('wrong'), 450);
    const r = tgEl.getBoundingClientRect();
    FX.floatText(r.left + r.width / 2, r.top, '−3s', 'bad');
    FX.shake($('#board', this.el));
    this.returnGhost(d);
    this.renderHearts(); this.hud();
    if (this.maxHearts && this.mistakes >= this.maxHearts) setTimeout(() => this.lose('hearts'), 300);
  }
  doPark(d, b, tgEl) {
    this.busy = true;
    this.flyGhost(d, tgEl, () => {
      if (this.dead) return;
      const ev = Engine.park(this.state, d.src.i, b);
      this.busy = false; this.parked = true;
      Sound.park();
      this.render(ev);
      this.check();
    }, false);
  }

  topicFX(rect, catId) {
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const poof = document.createElement('div');
    poof.className = 'poof';
    poof.innerHTML = `<div class="card cat"><div class="emo">✨</div><div class="cname">${esc(CATS[catId].name)}</div></div>`;
    Object.assign(poof.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
    document.body.appendChild(poof);
    setTimeout(() => poof.remove(), 700);
    FX.burst(x, y, [tierOf(this.tid).color, '#ffd966', '#ff6b6b', '#ffffff', '#4d96ff'], 55);
    FX.ring(x, y, '#ffd966'); FX.ring(x, y, tierOf(this.tid).color, 120);
    FX.floatText(x, y - 30, 'TOPIC COMPLETE! +50', 'gold');
    Sound.complete();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `✨ <b>${esc(CATS[catId].name)}</b> · ${esc(CATS[catId].vi)} — hoàn thành!`;
    this.root.appendChild(toast);
    setTimeout(() => toast.remove(), 1800);
    this.root.classList.remove('flash'); void this.root.offsetWidth; this.root.classList.add('flash');
  }

  check() {
    if (this.over) return;
    if (Engine.isWin(this.state)) setTimeout(() => this.win(), 350);
    else if (!Engine.hasMove(this.state)) setTimeout(() => this.lose('stuck'), 400);
  }

  /* ---------- Gợi ý & hướng dẫn ---------- */
  elFor(src) {
    if (src.t === 'cell') { const c = $$('#grid .cell', this.el)[src.i]; return c && c.querySelector('.card'); }
    const s = $$('#buffer .slot', this.el)[src.i]; return s && s.querySelector('.card');
  }
  findMove() {
    const p = Engine.placements(this.state);
    if (p.length) { const m = p[Math.floor(Math.random() * p.length)]; return { a: this.elFor(m.src), b: this.elFor({ t: 'cell', i: m.catIdx }) }; }
    const b = this.state.buffer.indexOf(null), k = Engine.parkables(this.state);
    if (b >= 0 && k.length) return { a: this.elFor({ t: 'cell', i: k[0] }), b: $$('#buffer .slot', this.el)[b] };
    return null;
  }
  hint() {
    if (!this.running || this.hints <= 0) return;
    const m = this.findMove();
    if (!m) return;
    this.hints--; this.hintsUsed++;
    [m.a, m.b].forEach(el => { if (el) { el.classList.remove('hint'); void el.offsetWidth; el.classList.add('hint'); } });
    setTimeout(() => [m.a, m.b].forEach(el => el && el.classList.remove('hint')), 1800);
    this.hud();
  }
  plus() {
    if (!this.running || this.plusUsed) return;
    this.plusUsed = true; this.left += 30000;
    Sound.bonus();
    const r = $('#timer', this.el).getBoundingClientRect();
    FX.floatText(r.left + r.width / 2, r.bottom + 6, '+30s', 'good');
    this.hud();
  }
  coach() {
    if (this.dead || !this.running || this.placed) return;
    const m = this.findMove();
    if (!m || !m.a || !m.b) return;
    const a = m.a.getBoundingClientRect(), b = m.b.getBoundingClientRect();
    const h = document.createElement('div');
    h.className = 'coach';
    h.innerHTML = '<span class="hand">👆</span><span class="coach-text">Kéo thẻ vào đúng chủ đề!</span>';
    h.style.setProperty('--x1', a.left + a.width / 2 + 'px'); h.style.setProperty('--y1', a.top + a.height / 2 + 'px');
    h.style.setProperty('--x2', b.left + b.width / 2 + 'px'); h.style.setProperty('--y2', b.top + b.height / 2 + 'px');
    document.body.appendChild(h);
    this.coachEl = h;
  }
  removeCoach() { if (this.coachEl) { this.coachEl.remove(); this.coachEl = null; } }

  /* ---------- Thời gian ---------- */
  start() {
    this.running = true;
    this.last = performance.now();
    const tick = now => {
      if (this.dead) return;
      if (this.running) {
        const dt = Math.min(250, now - this.last);
        this.left -= dt; this.used += dt;
        const sec = Math.ceil(this.left / 1000);
        if (this.left <= 10000 && sec !== this.lastSec && sec > 0) Sound.tick();
        if (this.left <= 10000 && !this.scared) { this.scared = true; Buddy.react('scared'); }
        if (this.left > 10000 && this.scared) { this.scared = false; Buddy.calm(); }
        this.lastSec = sec;
        $('#time', this.el).textContent = clock(this.left);
        $('#timer', this.el).classList.toggle('danger', this.left <= 10000);
        if (this.left <= 0) { this.left = 0; this.lose('time'); }
      }
      this.last = now;
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  pause() {
    if (!this.running || this.over) return;
    this.running = false;
    if (this.drag) this.up();
    const m = openModal(`
      <h2 class="px h2">PAUSED</h2>
      <div class="col">
        <button class="btn primary px" id="res">▶ RESUME</button>
        <button class="btn" id="rst">↻ Chơi lại màn này</button>
        <button class="btn" id="map">🗺 Về bản đồ level</button>
        <div class="row">
          <button class="btn small" id="snd">${Sound.muted ? '🔇 Âm thanh: tắt' : '🔊 Âm thanh: bật'}</button>
          <button class="btn small" id="voi">${Speech.on ? '🗣 Đọc từ: bật' : '🤐 Đọc từ: tắt'}</button>
        </div>
      </div>`, 'pause');
    onClick(m, '#res', () => { closeModal(); this.running = true; });
    onClick(m, '#rst', () => go('game', this.id));
    onClick(m, '#map', () => go('levels', this.tid));
    onClick(m, '#snd', e => { const mu = Sound.toggleMute(); e.target.textContent = mu ? '🔇 Âm thanh: tắt' : '🔊 Âm thanh: bật'; syncTopbar(); });
    onClick(m, '#voi', e => { const on = Speech.toggle(); e.target.textContent = on ? '🗣 Đọc từ: bật' : '🤐 Đọc từ: tắt'; syncTopbar(); });
  }

  wordsHTML() {
    return Object.values(this.state.cards).filter(k => k.kind === 'item').map(k =>
      `<button class="wl ${this.wrong.has(k.id) ? 'bad' : ''}" data-say="${esc(k.word)}"><span class="wl-e">${k.emoji}</span><b>${esc(k.word)}</b><small>${esc(k.vi)}</small></button>`).join('');
  }

  /* ---------- Thắng ---------- */
  win() {
    if (this.over) return;
    this.over = true; this.running = false;
    const leftPct = this.left / this.T;
    let stars = 1;
    if (this.mistakes <= 2 && leftPct >= 0.25) stars = 2;
    if (this.mistakes === 0 && leftPct >= 0.4 && !this.plusUsed) stars = 3;
    const timeBonus = Math.floor(this.left / 1000) * 2;
    const noPark = this.parked ? 0 : 50;
    const perfect = this.mistakes === 0 && this.hintsUsed === 0 && !this.plusUsed ? 100 : 0;
    const total = Math.round((this.score + timeBonus + noPark + perfect) * [1, 1.2, 1.5, 2, 2.5, 3][this.tierIdx]);

    const p = player();
    const wasMastered = tierStats(this.tid).mastered;
    const prev = p.levels[this.id];
    const newBest = !prev || this.used < prev.time;
    p.levels[this.id] = {
      stars: Math.max(stars, prev ? prev.stars : 0),
      time: prev ? Math.min(prev.time, this.used) : this.used,
      score: Math.max(total, prev ? prev.score : 0),
    };
    p.lastTier = this.tid;
    saveSession();
    lbAdd({ name: p.name, lv: this.id, t: Math.round(this.used), stars, score: total, at: Date.now() });
    const ranking = lbLevel(this.id);
    const rank = ranking.findIndex(r => r.name === p.name) + 1;
    const tierUp = !wasMastered && tierStats(this.tid).mastered;
    const nt = nextTier(this.tid);
    const coins = [10, 20, 30][stars - 1] * (prev ? 1 : 2) + (tierUp ? 100 : 0);
    Meta.stat('wins');
    if (stars === 3) Meta.stat('perfect3');
    if (this.left <= 5000) Meta.stat('clutch');
    if (tierUp) { Meta.stat('tierUps'); if (this.tid === 'C2') Meta.stat('c2'); }
    Buddy.react('dance');

    Sound.win();
    FX.confetti(2600);
    const show = () => {
      if (this.dead) return;
      const m = openModal(`
        <div class="mascot jump">${mascot('happy', 7)}</div>
        <h2 class="px win-title">LEVEL CLEAR!</h2>
        <div class="stars-row">${[1, 2, 3].map(i => `<span class="bigstar ${i <= stars ? 'on' : 'off'}" style="animation-delay:${0.2 + i * 0.35}s">⭐</span>`).join('')}</div>
        <div class="stats">
          <div><small>Điểm</small><b class="px" id="cnt">0</b></div>
          <div><small>Thời gian</small><b class="px">${dur(this.used)}</b></div>
          <div><small>Lỗi</small><b class="px">${this.mistakes}</b></div>
        </div>
        <div class="rank">🏆 Hạng <b>#${rank}</b> / ${ranking.length} người chơi ở level này ${newBest && prev ? '<span class="new">KỶ LỤC MỚI!</span>' : ''}</div>
        <div class="coin-line" id="coinLine">🪙 +${coins} xu</div>
        ${tierUp ? `<div class="tierup">🎉 <b>LEVEL UP!</b> Bạn đã đạt chuẩn <b>${this.tid}</b>${nt ? ` — sẵn sàng lên <b>${nt.id}</b>!` : ` — bạn đã chinh phục ${this.tid}!`}</div>` : ''}
        <details class="words"><summary>📚 Từ vựng trong màn (${this.totalItems}) — chạm để nghe</summary><div class="word-list">${this.wordsHTML()}</div></details>
        <div class="row">
          <button class="btn" id="map">🗺 Bản đồ</button>
          <button class="btn" id="rep">↻ Chơi lại</button>
          <button class="btn primary px" id="next">${tierUp && nt ? `GO ${nt.id} ▶` : 'NEXT ▶'}</button>
        </div>`, 'win');
      [1, 2, 3].forEach(i => { if (i <= stars) setTimeout(() => Sound.star(i), 200 + i * 350 + 150); });
      const cnt = $('#cnt', m), t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 1000); cnt.textContent = Math.round(total * k); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      setTimeout(() => Meta.addCoins(coins, $('#coinLine', m)), 700);
      bindWords(m);
      onClick(m, '#map', () => go('levels', this.tid));
      onClick(m, '#rep', () => go('game', this.id));
      onClick(m, '#next', () => {
        if (tierUp && nt) return go('levels', nt.id);
        if (this.n >= 10) return go('tiers');
        const nid = `${this.tid}-${this.n + 1}`;
        if (levelUnlocked(this.tid, this.n + 1)) go('game', nid); else go('levels', this.tid);
      });
    };
    if (tierUp) setTimeout(() => levelUpScene({ title: 'LEVEL UP!', sub: `${this.tid} ➜ ${nt ? nt.id : 'MAX'}`, hat: TIER_HAT[this.tid], color: tierOf(this.tid).color, reward: '🪙 +100 xu thưởng' }).then(show), 600);
    else setTimeout(show, 550);
  }

  /* ---------- Thua ---------- */
  lose(reason) {
    if (this.over) return;
    this.over = true; this.running = false;
    if (this.drag) this.up();
    this.root.classList.add('lost');
    Buddy.react('sad', 'Cố lên nhé!');
    FX.shake(this.root);
    Sound.lose();
    FX.sadRain(2200);
    const TITLES = { time: ["TIME'S UP!", 'Hết giờ rồi'], stuck: ['NO MOVES!', 'Ô chờ đã đầy, không còn nước đi'], hearts: ['NO HEARTS!', 'Bạn đã hết 5 tim'] };
    const CHEERS = ['Đừng bỏ cuộc nhé! Mỗi lần thử là một lần nhớ từ lâu hơn 💪', 'Sai là cách não bộ ghi nhớ tốt nhất. Thử lại nào!', 'Chỉ còn một chút nữa thôi, bạn làm được mà! 🌟', 'Mẹo: cất thẻ chưa có chủ đề vào ô chờ thật tiết kiệm nhé!'];
    const [title, sub] = TITLES[reason];
    const pct = upgradePct(this.tid), s = tierStats(this.tid), nt = nextTier(this.tid);
    const lp = Math.round((this.placed / this.totalItems) * 100);
    const missed = Object.values(this.state.cards).filter(k => this.wrong.has(k.id));
    setTimeout(() => {
      if (this.dead) return;
      const m = openModal(`
        <div class="mascot wobble">${mascot('sad', 7)}</div>
        <h2 class="px lose-title">${title}</h2>
        <p class="muted">${sub}</p>
        <p class="cheer">${CHEERS[Math.floor(Math.random() * CHEERS.length)]}</p>
        <div class="prog-card">
          <div>Bạn đã vượt <b class="px big-pct">${pct}%</b> chặng đường để ${nt ? `nâng cấp lên <b>${nt.id}</b>` : `chinh phục trọn <b>${this.tid}</b>`}</div>
          <div class="pbar"><div class="pfill anim" style="--w:${pct}%;--tc:${tierOf(this.tid).color}"></div></div>
          <small>${s.cleared}/10 level · ${s.stars}/30 ⭐ — cần qua Level 10 và ≥ 24⭐</small>
        </div>
        <div class="prog-card light">
          <div>Màn này: xếp đúng <b>${this.placed}/${this.totalItems}</b> thẻ (${lp}%)</div>
          <div class="pbar thin"><div class="pfill anim" style="--w:${lp}%"></div></div>
        </div>
        ${missed.length ? `<details class="words" open><summary>📌 Từ cần ôn lại</summary><div class="word-list">${missed.map(k => `<button class="wl bad" data-say="${esc(k.word)}"><span class="wl-e">${k.emoji}</span><b>${esc(k.word)}</b><small>${esc(k.vi)} → ${esc(CATS[k.cat].name)}</small></button>`).join('')}</div></details>` : ''}
        <div class="row">
          <button class="btn" id="map">🗺 Bản đồ</button>
          <button class="btn primary px" id="retry">↻ RETRY</button>
        </div>`, 'lose');
      bindWords(m);
      onClick(m, '#map', () => go('levels', this.tid));
      onClick(m, '#retry', () => go('game', this.id));
    }, 1000);
  }

  destroy() {
    this.dead = true; this.running = false;
    if (this.cm) this.cm.destroy();
    cancelAnimationFrame(this.raf);
    removeEventListener('pointermove', this.mv);
    removeEventListener('pointerup', this.upH);
    removeEventListener('pointercancel', this.upH);
    removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVis);
    if (this.drag) this.drag.ghost.remove();
    $$('.ghost, .poof, .coach, .float-text').forEach(e => e.remove());
  }
}

function bindWords(m) {
  $$('.wl', m).forEach(b => b.addEventListener('click', () => { Speech.say(b.dataset.say); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }));
}

/* =========================================================
   BẢNG XẾP HẠNG
   ========================================================= */
SCREENS.leaderboard = (opt = {}) => {
  const tab = opt.tab || 'all';
  const p0 = player();
  const lvId = opt.lv || (p0 ? `${p0.lastTier || 'A1'}-1` : 'A1-1');
  const tq = opt.tq || 'all';
  const me = session.current;
  const players = Store.get('localStorage', PKEY, []);
  const medal = i => ['🥇', '🥈', '🥉'][i] || `#${i + 1}`;
  const rowCls = r => (r.name === me ? 'me' : '');
  let table = '', extra = '';
  if (tab === 'all') {
    const rows = lbOverall();
    extra = '<p class="muted small">Word Sort: xếp theo số level đã qua, rồi tổng thời gian ngắn nhất.</p>';
    if (rows.length) table = `<table class="lb"><thead><tr><th>Hạng</th><th>Người chơi</th><th>Level qua</th><th>⭐</th><th>Tổng thời gian</th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr class="${rowCls(r)}"><td>${medal(i)}</td><td>${esc(r.name)}</td><td>${r.cleared}</td><td>${r.stars}</td><td>${dur(r.total)}</td></tr>`).join('')}</tbody></table>`;
  } else if (tab === 'lv') {
    const rows = lbLevel(lvId);
    const options = TIERS.map(t => `<optgroup label="${t.id} · ${t.name}">${LEVELS[t.id].map(d => `<option value="${d.id}" ${d.id === lvId ? 'selected' : ''}>${d.id} — ${d.cats.map(c => CATS[c].name).join(', ')}</option>`).join('')}</optgroup>`).join('');
    extra = `<select id="lvSel" class="pixel-input sel">${options}</select>`;
    if (rows.length) table = `<table class="lb"><thead><tr><th>Hạng</th><th>Người chơi</th><th>Thời gian</th><th>⭐</th><th>Điểm</th></tr></thead><tbody>
      ${rows.slice(0, 20).map((r, i) => `<tr class="${rowCls(r)}"><td>${medal(i)}</td><td>${esc(r.name)}</td><td>${dur(r.t)}</td><td>${'⭐'.repeat(r.stars)}</td><td>${r.score}</td></tr>`).join('')}</tbody></table>`;
  } else if (tab === 'puzzle') {
    const pm = opt.pm || 'WC';
    extra = `<select id="pmSel" class="pixel-input sel">${Object.entries(PMODES).map(([k, v]) => `<option value="${k}" ${k === pm ? 'selected' : ''}>${v.icon} ${v.name}</option>`).join('')}</select>`;
    const rows = lbModeOverall(pm);
    if (rows.length) table = `<table class="lb"><thead><tr><th>Hạng</th><th>Người chơi</th><th>Màn đã qua</th><th>⭐</th><th>Tổng điểm</th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr class="${rowCls(r)}"><td>${medal(i)}</td><td>${esc(r.name)}</td><td>${r.cleared}</td><td>${r.stars}</td><td>${r.score}</td></tr>`).join('')}</tbody></table>`;
  } else {
    const options = `<option value="all">Tổng điểm Tense Quest</option>` + RANKS.map(rk => `<optgroup label="${rk.name}">${PASSAGES[rk.id].map((ps, i) => { const id = `T-${rk.id}-${i + 1}`; return `<option value="${id}" ${id === tq ? 'selected' : ''}>${rk.name} ${i + 1} — ${esc(ps.title)}</option>`; }).join('')}</optgroup>`).join('');
    extra = `<select id="tqSel" class="pixel-input sel">${options}</select>`;
    if (tq === 'all') {
      const rows = lbTenseOverall();
      if (rows.length) table = `<table class="lb"><thead><tr><th>Hạng</th><th>Người chơi</th><th>Bài đã qua</th><th>⭐</th><th>Tổng điểm</th></tr></thead><tbody>
        ${rows.map((r, i) => `<tr class="${rowCls(r)}"><td>${medal(i)}</td><td>${esc(r.name)}</td><td>${r.cleared}</td><td>${r.stars}</td><td>${r.score}</td></tr>`).join('')}</tbody></table>`;
    } else {
      const rows = lbTense(tq);
      if (rows.length) table = `<table class="lb"><thead><tr><th>Hạng</th><th>Người chơi</th><th>Điểm</th><th>Đúng</th><th>Thời gian</th></tr></thead><tbody>
        ${rows.slice(0, 20).map((r, i) => `<tr class="${rowCls(r)}"><td>${medal(i)}</td><td>${esc(r.name)}</td><td>${r.score}</td><td>${r.correct}/${r.total}</td><td>${dur(r.t)}</td></tr>`).join('')}</tbody></table>`;
    }
  }
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Về</button><span class="who">👥 ${players.length} người chơi đã ghi danh</span></div>
    <h2 class="px h2 title-sm">🏆 LEADERBOARD</h2>
    <div class="tabs">
      <button class="tab ${tab === 'all' ? 'on' : ''}" data-t="all">🃏 Word Sort</button>
      <button class="tab ${tab === 'lv' ? 'on' : ''}" data-t="lv">⚡ Nhanh nhất theo level</button>
      <button class="tab ${tab === 'tense' ? 'on' : ''}" data-t="tense">✍️ Tense Quest</button>
      <button class="tab ${tab === 'puzzle' ? 'on' : ''}" data-t="puzzle">🧩 Puzzle</button>
    </div>
    ${extra}
    <div class="panel lb-panel">${table || '<p class="empty">Chưa có ai ghi danh ở đây. Hãy là người đầu tiên! 🚀</p>'}</div>
    <button class="btn small danger" id="clr">🗑 Xóa bảng xếp hạng</button>`);
  onClick(el, '#back', () => go(player() ? 'modes' : 'home'));
  $$('.tab', el).forEach(b => b.addEventListener('click', () => { Sound.click(); go('leaderboard', { tab: b.dataset.t, lv: lvId, tq }); }));
  const sel = $('#lvSel', el);
  if (sel) sel.addEventListener('change', () => go('leaderboard', { tab: 'lv', lv: sel.value }));
  const psel = $('#pmSel', el);
  if (psel) psel.addEventListener('change', () => go('leaderboard', { tab: 'puzzle', pm: psel.value }));
  const tsel = $('#tqSel', el);
  if (tsel) tsel.addEventListener('change', () => go('leaderboard', { tab: 'tense', tq: tsel.value }));
  onClick(el, '#clr', () => {
    const m = openModal(`<h2 class="h2">Xóa toàn bộ bảng xếp hạng?</h2><p class="muted">Không thể hoàn tác. Tiến trình đang chơi trong tab này vẫn giữ nguyên.</p><div class="row"><button class="btn" id="no">Hủy</button><button class="btn danger" id="yes">Xóa</button></div>`);
    onClick(m, '#no', closeModal);
    onClick(m, '#yes', () => { Store.set('localStorage', LBKEY, []); Store.set('localStorage', PKEY, []); go('leaderboard', { tab }); });
  });
};

/* =========================================================
   CÁCH CHƠI
   ========================================================= */
SCREENS.howto = () => {
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Về</button></div>
    <h2 class="px h2 title-sm">HOW TO PLAY</h2>
    <div class="how-list">
      <div class="how pop"><div class="how-ill"><div class="mini item">🍎<i>apple</i></div><span class="arrow">➜</span><div class="mini cat"><b>0/4</b>FRUITS</div></div><p><b>1. Kéo thẻ</b> từ vào đúng thẻ <b>chủ đề</b> màu vàng. Đủ số thẻ (ví dụ 4/4) thì chủ đề nổ tung và biến mất.</p></div>
      <div class="how pop"><div class="how-ill"><div class="mini item">🐱<i>cat</i></div><span class="arrow">➜</span><div class="mini slot"></div></div><p><b>2. Ô chờ:</b> chưa thấy chủ đề phù hợp? Cất tạm thẻ vào 1 trong 3 ô chờ. Đầy ô chờ mà hết nước đi là <b>thua</b>.</p></div>
      <div class="how pop"><div class="how-ill"><div class="mini hidden">?</div><span class="arrow">➜</span><div class="mini item">🧀<i>cheese</i></div></div><p><b>3. Thẻ úp</b> lật lên khi ô bên cạnh trống. <b>Chồng bài</b> phía trên rơi xuống khi ô trên cùng của cột trống.</p></div>
      <div class="how pop"><div class="how-ill"><span class="big">⏱</span><span class="big">⭐⭐⭐</span></div><p><b>4. Nhanh & chính xác:</b> kéo sai bị trừ 3 giây. Không sai + còn ≥ 40% thời gian = 3 sao. Trình độ B1–B2 có 5 tim.</p></div>
      <div class="how pop"><div class="how-ill"><span class="big">👆</span><span class="big">🔊</span></div><p><b>5. Học từ:</b> chạm (không kéo) hoặc rê chuột lên thẻ để xem nghĩa tiếng Việt. Khi nhấc thẻ, game đọc to từ đó.</p></div>
      <div class="how pop"><div class="how-ill"><span class="big">🏅</span></div><p><b>6. Lên trình độ:</b> qua Level 10 (boss) và có ≥ 24/30 ⭐ để đạt chuẩn và mở trình độ kế tiếp.</p></div>
    </div>
    <h2 class="px h2 title-sm">TENSE QUEST</h2>
    <div class="how-list">
      <div class="how pop"><div class="how-ill"><span class="tq-mini">Yesterday, <u>(1) ____</u> late.</span></div><p><b>1. Đọc đoạn văn</b> có 3–4 chỗ trống. Chỗ trống đang hỏi sẽ nhấp nháy.</p></div>
      <div class="how pop"><div class="how-ill"><span class="tq-pill ok">I was</span><span class="tq-pill">I am</span></div><p><b>2. Chọn câu đúng thì.</b> Đúng → câu tô xanh + lời cổ vũ. Sai → hiện đáp án đúng và chuyển sang chỗ trống tiếp theo.</p></div>
      <div class="how pop"><div class="how-ill"><span class="big">🐣➜🧙</span></div><p><b>3. 5 cấp:</b> Newbie, Fresher, Junior, Middle, Senior. Càng lên cao, đáp án sai càng giống đáp án đúng. Trả lời nhanh và liên tiếp đúng được thêm điểm.</p></div>
    </div>
    <button class="btn primary px" id="play">▶ PLAY</button>`);
  onClick(el, '#back', () => go('home'));
  onClick(el, '#play', () => go('name'));
};

/* =========================================================
   KHỞI ĐỘNG
   ========================================================= */
function syncTopbar() {
  $('#btnSound').textContent = Sound.muted ? '🔇' : '🔊';
  $('#btnVoice').textContent = Speech.on ? '🗣' : '🤐';
}
$('#btnSound').addEventListener('click', () => { Sound.init(); Sound.toggleMute(); syncTopbar(); });
$('#btnVoice').addEventListener('click', () => { Speech.toggle(); syncTopbar(); if (Speech.on) Speech.say('Hello!'); });
syncTopbar();

// Trình duyệt chỉ cho phát âm thanh sau lần chạm đầu tiên
addEventListener('pointerdown', () => { Sound.init(); $$('.sound-hint').forEach(e => e.classList.add('hide')); }, { capture: true });
addEventListener('keydown', () => Sound.init(), { once: true });

// Chặn menu chuột phải / giữ lâu trên thẻ
addEventListener('contextmenu', e => { if (e.target.closest('.card, .board')) e.preventDefault(); });

// Phím tắt: Esc = tạm dừng, H = gợi ý
addEventListener('keydown', e => {
  if (!(current && document.body.classList.contains('in-game'))) return;
  if (e.key === 'Escape') $('#pause') && $('#pause').click();
  if (e.key.toLowerCase() === 'h') $('#hint') && $('#hint').click();
});

