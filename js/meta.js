/* =========================================================
   META – xu, thành tựu, sổ từ, cửa hàng, mèo phản ứng,
          thanh combo lửa, hit-stop, cảnh lên trình độ
   ---------------------------------------------------------
   Tất cả lưu trong player().meta (sessionStorage → mất khi đóng tab).
   ========================================================= */

/* ---------- Tra cứu từ: từ → trình độ, emoji, nghĩa ---------- */
const WORD_TIER = {};
TIERS.forEach(t => LEVELS[t.id].forEach(d => d.cats.forEach(c => CATS[c].words.forEach(w => {
  if (!WORD_TIER[w.w]) WORD_TIER[w.w] = { tier: t.id, e: w.e, vi: w.vi, cat: c };
}))));

/** Danh sách từ của 1 trình độ. opt.single = chỉ từ đơn chữ cái; min/max = độ dài */
function tierPool(tid, opt = {}) {
  const seen = new Set(), out = [];
  LEVELS[tid].forEach(d => d.cats.forEach(c => CATS[c].words.forEach(w => {
    if (seen.has(w.w)) return;
    seen.add(w.w); out.push({ ...w, cat: c });
  })));
  return out.filter(w => (!opt.single || /^[A-Za-z]+$/.test(w.w)) && (!opt.min || w.w.length >= opt.min) && (!opt.max || w.w.length <= opt.max));
}
const pickOne = a => a[Math.floor(Math.random() * a.length)];

/* ---------- Đồ trong cửa hàng ---------- */
// Mũ vẽ bằng pixel 12 cột, đặt chồng lên mèo (mèo bắt đầu từ hàng 3)
const HAT_COL = { Y: '#ffcc33', R: '#e5484d', P: '#ff6fae', W: '#ffffff', V: '#7b4dd8', G: '#4caf50', B: '#8d5a2b', K: '#3b2a20', C: '#4d96ff', S: '#ffe066' };
const HATS = {
  none:       { name: 'Không đội', price: 0, rows: [] },
  sprout:     { name: 'Mầm non', price: 60, rows: ['............', '...GG..GG...', '..GGGG.GGG..', '.....GGG....', '......B.....', '......B.....'] },
  party:      { name: 'Mũ tiệc', price: 80, rows: ['.....YY.....', '.....PP.....', '....PWWP....', '....PPPP....', '...PWWWWP...', '...PPPPPP...'] },
  cap:        { name: 'Mũ lưỡi trai', price: 100, rows: ['............', '............', '....RRRR....', '...RRWRRR...', '..RRRRRRR...', '..RRRRRRRRRR'] },
  bow:        { name: 'Nơ hồng', price: 100, rows: ['............', '............', '............', '........P.P.', '........PPP.', '........P.P.'] },
  headphones: { name: 'Tai nghe', price: 150, rows: ['............', '............', '...KKKKKK...', '..K......K..', '.K........K.', '.K........K.', 'CC........CC', 'CC........CC', 'CC........CC'] },
  wizard:     { name: 'Mũ phù thủy', price: 200, rows: ['......VV....', '.....VVV....', '....VVSVV...', '....VVVVV...', '...VVVVVVV..', '.VVVVVVVVVV.'] },
  grad:       { name: 'Mũ tốt nghiệp', price: 250, rows: ['............', '............', '..KKKKKKKK..', 'KKKKKKKKKKKK', '...KKKKKK.Y.', '...KKKKKK.Y.'] },
  crown:      { name: 'Vương miện', price: 300, rows: ['............', '............', '...Y.YY.Y...', '...YYYYYY...', '...YRYYRY...', '...YYYYYY...'] },
};
const BACKS = {
  blue:   { name: 'Xanh dương', price: 0, color: '#4f8dff' },
  red:    { name: 'Đỏ cherry', price: 60, color: '#e5484d' },
  green:  { name: 'Xanh lá', price: 60, color: '#2f9e44' },
  purple: { name: 'Tím mộng mơ', price: 90, color: '#7b4dd8' },
  pink:   { name: 'Hồng kẹo', price: 90, color: '#ff6fae' },
  gold:   { name: 'Vàng hoàng gia', price: 200, color: '#d49b00' },
};
const THEMES = {
  cream:  { name: 'Kem sữa', price: 0, bg: '#f6e9d7', dot: '#ead7bc', slot: '#d6bf9f' },
  mint:   { name: 'Bạc hà', price: 80, bg: '#dff5ea', dot: '#c6e9d6', slot: '#a9d8bf' },
  sakura: { name: 'Hoa anh đào', price: 80, bg: '#fde4ec', dot: '#f7cdda', slot: '#e9aec2' },
  sky:    { name: 'Bầu trời', price: 80, bg: '#e1efff', dot: '#c9defa', slot: '#a9c4ea' },
  lemon:  { name: 'Chanh vàng', price: 120, bg: '#fff6cc', dot: '#f5e7a3', slot: '#e6d27a' },
  lilac:  { name: 'Tử đinh hương', price: 150, bg: '#efe6ff', dot: '#ddd0f7', slot: '#c4b2ea' },
};
// Đạt chuẩn trình độ Word Sort → mèo nhận mũ mới (cảnh lên trình độ)
const TIER_HAT = { A1: 'sprout', A2: 'cap', B1: 'wizard', B2: 'headphones', C1: 'crown', C2: 'grad' };

/* ---------- Thành tựu ---------- */
const ACH = [
  { id: 'first_win', icon: '🏁', name: 'Khởi đầu', desc: 'Thắng màn đầu tiên ở bất kỳ chế độ nào', k: 'wins', goal: 1 },
  { id: 'perfect', icon: '⭐', name: 'Hoàn hảo', desc: 'Đạt 3 sao ở một màn', k: 'perfect3', goal: 1 },
  { id: 'perfect10', icon: '🌟', name: 'Ngôi sao sáng', desc: 'Đạt 3 sao ở 10 màn', k: 'perfect3', goal: 10 },
  { id: 'combo10', icon: '🔥', name: 'Bốc lửa', desc: 'Đạt combo 10', k: 'comboBest', goal: 10 },
  { id: 'clutch', icon: '😰', name: 'Nghẹt thở', desc: 'Thắng Word Sort khi còn ≤ 5 giây', k: 'clutch', goal: 1 },
  { id: 'words100', icon: '📗', name: 'Mọt từ', desc: 'Trả lời đúng 100 lần', k: 'words', goal: 100 },
  { id: 'words500', icon: '📚', name: 'Từ điển sống', desc: 'Trả lời đúng 500 lần', k: 'words', goal: 500 },
  { id: 'tense_perfect', icon: '✍️', name: 'Bậc thầy thì', desc: 'Đúng 100% một bài Tense Quest', k: 'tensePerfect', goal: 1 },
  { id: 'senior', icon: '🧙', name: 'Senior thực thụ', desc: 'Qua một bài cấp Senior', k: 'seniorClear', goal: 1 },
  { id: 'boss1', icon: '⚔️', name: 'Diệt quái', desc: 'Hạ quái vật đầu tiên', k: 'bossKills', goal: 1 },
  { id: 'boss10', icon: '🐉', name: 'Thợ săn quái', desc: 'Hạ 10 quái vật', k: 'bossKills', goal: 10 },
  { id: 'crit10', icon: '💥', name: 'Chí mạng', desc: 'Tung 10 đòn chí mạng', k: 'crits', goal: 10 },
  { id: 'connect5', icon: '🔗', name: 'Thợ nối chữ', desc: 'Hoàn thành 5 màn Word Connect', k: 'connectWins', goal: 5 },
  { id: 'crush50', icon: '💣', name: 'Máy nghiền chữ', desc: 'Tìm 50 từ trong Letter Crush', k: 'crushWords', goal: 50 },
  { id: 'rich', icon: '💰', name: 'Đại gia', desc: 'Có 500 xu cùng lúc', k: '__coins', goal: 500 },
  { id: 'shopper', icon: '🛍️', name: 'Fashionista', desc: 'Mua 3 món trong cửa hàng', k: 'bought', goal: 3 },
  { id: 'tierup', icon: '🏅', name: 'Lên trình!', desc: 'Đạt chuẩn một trình độ Word Sort', k: 'tierUps', goal: 1 },
  { id: 'c2', icon: '🏆', name: 'Huyền thoại', desc: 'Đạt chuẩn trình độ C2', k: 'c2', goal: 1 },
  { id: 'review5', icon: '🔁', name: 'Chăm ôn bài', desc: 'Hoàn thành 5 lượt ôn nhanh', k: 'reviews', goal: 5 },
];

const Meta = {
  get m() {
    const p = player();
    if (!p) return null;
    if (!p.meta) p.meta = { coins: 0, owned: { hats: ['none'], backs: ['blue'], themes: ['cream'] }, equip: { hat: 'none', back: 'blue', theme: 'cream' }, ach: {}, stats: {}, words: {} };
    return p.meta;
  },
  save() { saveSession(); },
  hat() { const m = this.m; return m ? m.equip.hat : 'none'; },
  coins() { const m = this.m; return m ? m.coins : 0; },

  addCoins(n, fromEl) {
    const m = this.m; if (!m || !n) return;
    m.coins += n; this.save();
    const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    for (let i = 0; i < Math.min(8, 2 + Math.floor(n / 10)); i++) {
      const c = document.createElement('div');
      c.className = 'coin-fly'; c.textContent = '🪙';
      c.style.left = r.left + r.width / 2 + (Math.random() - 0.5) * 60 + 'px';
      c.style.top = r.top + r.height / 2 + (Math.random() - 0.5) * 30 + 'px';
      c.style.animationDelay = i * 0.06 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1300);
    }
    $$('.coin-n').forEach(e => (e.textContent = m.coins));
    this.check();
  },
  spend(n) { const m = this.m; if (!m || m.coins < n) return false; m.coins -= n; this.save(); $$('.coin-n').forEach(e => (e.textContent = m.coins)); return true; },

  stat(k, v = 1, mode = 'add') {
    const m = this.m; if (!m) return;
    m.stats[k] = mode === 'max' ? Math.max(m.stats[k] || 0, v) : (m.stats[k] || 0) + v;
    this.save(); this.check();
  },
  statVal(k) { const m = this.m; if (!m) return 0; return k === '__coins' ? m.coins : (m.stats[k] || 0); },

  /** Ghi một từ vào Sổ từ: card = {word|w, emoji|e, vi} */
  word(card, ok) {
    const m = this.m; if (!m || !card) return;
    const w = card.word || card.w;
    const info = WORD_TIER[w] || {};
    const e = m.words[w] || (m.words[w] = { e: card.emoji || card.e || info.e || '📝', vi: card.vi || info.vi || '', t: info.tier || '', r: 0, w: 0, last: 0 });
    if (ok) e.r++; else e.w++;
    e.last = Date.now();
    this.save();
  },

  check() {
    const m = this.m; if (!m) return;
    for (const a of ACH) {
      if (m.ach[a.id]) continue;
      if (this.statVal(a.k) >= a.goal) {
        m.ach[a.id] = Date.now(); this.save();
        this.toast(`<span class="at-icon">${a.icon}</span><div><b>Thành tựu mới!</b><br>${esc(a.name)} <small>+20 xu</small></div>`);
        m.coins += 20; $$('.coin-n').forEach(e => (e.textContent = m.coins));
        setTimeout(() => Sound.star(3), 50);
      }
    }
  },

  toast(html) {
    let box = $('#toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'ach-toast'; t.innerHTML = html;
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2800);
    setTimeout(() => t.remove(), 3300);
  },

  applyLook() {
    const m = this.m;
    const th = THEMES[m ? m.equip.theme : 'cream'] || THEMES.cream;
    const bk = BACKS[m ? m.equip.back : 'blue'] || BACKS.blue;
    const st = document.documentElement.style;
    st.setProperty('--bg', th.bg); st.setProperty('--dot', th.dot); st.setProperty('--slot', th.slot);
    st.setProperty('--blue', bk.color);
  },

  owns(kind, id) { const m = this.m; return !!m && m.owned[kind].includes(id); },
  give(kind, id) { const m = this.m; if (m && !m.owned[kind].includes(id)) { m.owned[kind].push(id); this.save(); } },
  equip(kind, id) { const m = this.m; if (!m) return; m.equip[{ hats: 'hat', backs: 'back', themes: 'theme' }[kind]] = id; this.save(); this.applyLook(); },
};

/* =========================================================
   HIỆU ỨNG DÙNG CHUNG
   ========================================================= */

/** Hit-stop: khựng mọi animation trong chốc lát + chớp trắng */
function hitstop(ms = 80) {
  let anims = [];
  try { anims = document.getAnimations().filter(a => a.playState === 'running'); anims.forEach(a => a.pause()); } catch (e) {}
  const f = document.createElement('div');
  f.className = 'flash-white';
  document.body.appendChild(f);
  setTimeout(() => { anims.forEach(a => { try { a.play(); } catch (e) {} }); f.remove(); }, ms);
}

/** Thanh combo bốc lửa */
class ComboMeter {
  constructor(parent, after) {
    this.el = document.createElement('div');
    this.el.className = 'combo-meter';
    this.el.innerHTML = '<span class="cm-fire">🔥</span><div class="cm-bar"><div class="cm-fill"></div></div><span class="cm-n px">x0</span>';
    if (after && after.nextSibling) parent.insertBefore(this.el, after.nextSibling); else parent.appendChild(this.el);
    this.n = 0; this.timer = null;
  }
  set(n) {
    this.n = n;
    $('.cm-fill', this.el).style.width = Math.min(100, n * 10) + '%';
    $('.cm-n', this.el).textContent = 'x' + n;
    this.el.classList.toggle('hot', n >= 3);
    this.el.classList.toggle('blaze', n >= 6);
    if (n >= 3 && !this.timer) {
      this.timer = setInterval(() => {
        const r = $('.cm-fill', this.el).getBoundingClientRect();
        if (r.width) FX.fire(r.right, r.top + r.height / 2, this.n);
      }, 70);
    } else if (n < 3 && this.timer) { clearInterval(this.timer); this.timer = null; }
    if (n > 0) Meta.stat('comboBest', n, 'max');
    if (n === 0) { this.el.classList.remove('bump'); }
    else { this.el.classList.remove('bump'); void this.el.offsetWidth; this.el.classList.add('bump'); }
  }
  destroy() { clearInterval(this.timer); this.el.remove(); }
}

/** Mèo bạn đồng hành: phản ứng theo cách chơi */
const Buddy = {
  el: null, mood: 'happy', timer: null, persist: null,
  mount() {
    this.unmount();
    const el = document.createElement('div');
    el.className = 'buddy idle';
    el.innerHTML = `<div class="buddy-bubble"></div><div class="buddy-sprite">${mascot('happy', 5)}</div>`;
    document.body.appendChild(el);
    this.el = el; this.mood = 'happy'; this.persist = null;
  },
  unmount() { clearTimeout(this.timer); if (this.el) this.el.remove(); this.el = null; this.persist = null; },
  setMood(m) { if (!this.el || this.mood === m) return; this.mood = m; $('.buddy-sprite', this.el).innerHTML = mascot(m, 5); },
  say(text) {
    if (!this.el || !text) return;
    const b = $('.buddy-bubble', this.el);
    b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  },
  /** type: happy | sad | scared | dance | idle */
  react(type, text) {
    if (!this.el) return;
    const SAY = { happy: ['Yay!', 'Giỏi quá!', 'Đúng rồi!', 'Hay lắm!', 'Nice!'], sad: ['Oops!', 'Ui da!', 'Không sao!', 'Thử lại nào!'], scared: ['Nhanh lên!!', 'Sắp hết giờ!'], dance: ['Chiến thắng!', 'Yeah!! 🎉'] };
    clearTimeout(this.timer);
    this.el.className = 'buddy ' + type;
    this.setMood(type === 'sad' ? 'sad' : type === 'scared' ? 'scared' : 'happy');
    this.say(text || (SAY[type] ? pickOne(SAY[type]) : ''));
    if (type === 'scared' || type === 'dance') { this.persist = type; return; }
    this.timer = setTimeout(() => {
      if (!this.el) return;
      const back = this.persist || 'idle';
      this.el.className = 'buddy ' + back;
      this.setMood(back === 'scared' ? 'scared' : 'happy');
    }, 900);
  },
  calm() { this.persist = null; if (this.el) { this.el.className = 'buddy idle'; this.setMood('happy'); } },
};

/** Cảnh lên trình độ kiểu RPG. Trả về Promise khi người chơi bấm tiếp tục */
function levelUpScene({ title = 'LEVEL UP!', sub = '', hat = null, color = '#ffd966', reward = '' }) {
  return new Promise(res => {
    const oldHat = Meta.hat();
    const ov = document.createElement('div');
    ov.className = 'lvup';
    ov.style.setProperty('--tc', color);
    ov.innerHTML = `
      <div class="lvup-rays"></div>
      <div class="lvup-glow"></div>
      <div class="lvup-cat" id="lvCat">${mascot('happy', 13, oldHat)}</div>
      <div class="lvup-text">
        <h2 class="px lvup-title">${title}</h2>
        <div class="lvup-sub px">${sub}</div>
        ${hat && HATS[hat] ? `<div class="lvup-reward">🎁 Mở khóa: <b>${HATS[hat].name}</b> cho mèo!</div>` : ''}
        ${reward ? `<div class="lvup-reward">${reward}</div>` : ''}
        <button class="btn primary px" id="lvOk">AWESOME ▶</button>
      </div>`;
    document.body.appendChild(ov);
    Sound.tierup();
    setTimeout(() => {
      const c = $('#lvCat', ov), r = c.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      hitstop(120);
      if (hat && HATS[hat]) { Meta.give('hats', hat); Meta.equip('hats', hat); c.innerHTML = mascot('happy', 13, hat); }
      c.classList.add('changed');
      FX.burst(x, y, [color, '#ffd966', '#ffffff', '#ff6fae'], 80);
      FX.ring(x, y, '#ffffff'); FX.ring(x, y, color, 150); FX.ring(x, y, '#ffd966', 300);
      ov.classList.add('reveal');
      Sound.win();
    }, 1100);
    setTimeout(() => FX.fireworks(6), 1500);
    ov.addEventListener('click', e => {
      if (!e.target.closest('#lvOk') || !ov.classList.contains('reveal')) return;
      Sound.click(); ov.classList.add('bye'); setTimeout(() => { ov.remove(); res(); }, 300);
    });
  });
}

/* Dọn dẹp khi đổi màn hình */
function onScreenChange() { Buddy.unmount(); Meta.applyLook(); }

/* =========================================================
   CỬA HÀNG
   ========================================================= */
const coinChip = () => `<span class="coin-chip">🪙 <b class="coin-n">${Meta.coins()}</b></span>`;

SCREENS.shop = (opt = {}) => {
  const p = player(); if (!p) return go('name');
  const tab = opt.tab || 'hats';
  const m = Meta.m;
  const LIST = { hats: HATS, backs: BACKS, themes: THEMES }[tab];
  const cur = m.equip[{ hats: 'hat', backs: 'back', themes: 'theme' }[tab]];
  const items = Object.entries(LIST).map(([id, it]) => {
    const own = Meta.owns(tab, id), on = cur === id;
    const prev = tab === 'hats' ? `<div class="shop-prev">${mascot('happy', 5, id)}</div>`
      : tab === 'backs' ? `<div class="shop-prev"><div class="mini hidden" style="background-color:${it.color}">?</div></div>`
      : `<div class="shop-prev"><div class="theme-sw" style="background:${it.bg};background-image:radial-gradient(${it.dot} 2px,transparent 2px);background-size:10px 10px"><span style="background:${it.slot}"></span><span style="background:${it.slot}"></span></div></div>`;
    const btn = on ? '<button class="btn small" disabled>✔ Đang dùng</button>'
      : own ? `<button class="btn small" data-use="${id}">Dùng</button>`
      : `<button class="btn small primary" data-buy="${id}">🪙 ${it.price}</button>`;
    return `<div class="shop-item ${on ? 'on' : ''}">${prev}<b>${it.name}</b>${btn}</div>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Về</button>${coinChip()}</div>
    <h2 class="px h2 title-sm">🏪 SHOP</h2>
    <p class="muted">Dùng xu kiếm được khi thắng màn để trang trí cho mèo và bàn chơi.</p>
    <div class="tabs">
      <button class="tab ${tab === 'hats' ? 'on' : ''}" data-t="hats">🎩 Mũ cho mèo</button>
      <button class="tab ${tab === 'backs' ? 'on' : ''}" data-t="backs">🃏 Mặt sau thẻ</button>
      <button class="tab ${tab === 'themes' ? 'on' : ''}" data-t="themes">🎨 Màu nền</button>
    </div>
    <div class="shop-grid">${items}</div>
    ${tab === 'hats' ? '<p class="muted small">Đạt chuẩn trình độ trong Word Sort sẽ được tặng mũ miễn phí!</p>' : ''}`);
  onClick(el, '#back', () => go('modes'));
  $$('.tab', el).forEach(b => b.addEventListener('click', () => { Sound.click(); go('shop', { tab: b.dataset.t }); }));
  $$('[data-use]', el).forEach(b => b.addEventListener('click', () => { Sound.click(); Meta.equip(tab, b.dataset.use); go('shop', { tab }); }));
  $$('[data-buy]', el).forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.buy, price = LIST[id].price;
    if (!Meta.spend(price)) { Sound.wrong(); FX.shake(b); showTip(b, `Cần thêm ${price - Meta.coins()} xu`); setTimeout(hideTip, 1400); return; }
    Meta.give(tab, id); Meta.equip(tab, id); Meta.stat('bought');
    const r = b.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, undefined, 40); Sound.bonus();
    setTimeout(() => go('shop', { tab }), 350);
  }));
};

/* =========================================================
   THÀNH TỰU
   ========================================================= */
SCREENS.achievements = () => {
  const p = player(); if (!p) return go('name');
  const m = Meta.m;
  const done = ACH.filter(a => m.ach[a.id]).length;
  const cards = ACH.map(a => {
    const got = m.ach[a.id], v = Math.min(a.goal, Meta.statVal(a.k));
    return `<div class="ach ${got ? 'got' : ''}">
      <div class="ach-icon">${a.icon}</div>
      <b>${esc(a.name)}</b><small>${esc(a.desc)}</small>
      ${got ? `<span class="ach-date">✅ ${new Date(got).toLocaleDateString('vi-VN')}</span>` : `<div class="pbar thin"><div class="pfill" style="--w:${Math.round(v / a.goal * 100)}%"></div></div><span class="ach-date">${v}/${a.goal}</span>`}
    </div>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Về</button>${coinChip()}</div>
    <h2 class="px h2 title-sm">🏅 ACHIEVEMENTS</h2>
    <p class="muted">Đã mở <b>${done}/${ACH.length}</b> huy hiệu · mỗi huy hiệu thưởng 20 xu</p>
    <div class="ach-grid">${cards}</div>`);
  onClick(el, '#back', () => go('modes'));
};

/* =========================================================
   SỔ TỪ
   ========================================================= */
SCREENS.wordbook = (opt = {}) => {
  const p = player(); if (!p) return go('name');
  const filter = opt.f || 'all', tier = opt.t || 'all', q = (opt.q || '').toLowerCase();
  // e.r = số lần đúng, e.w = số lần sai, word = từ
  const entries = Object.entries(Meta.m.words).map(([word, e]) => ({ ...e, word }));
  const isMaster = e => e.r >= 3 && e.r >= e.w * 2;
  const isWeak = e => e.w > 0 && !isMaster(e);
  let list = entries.filter(e => (tier === 'all' || e.t === tier) && (!q || e.word.toLowerCase().includes(q) || e.vi.toLowerCase().includes(q)));
  if (filter === 'weak') list = list.filter(isWeak);
  if (filter === 'master') list = list.filter(isMaster);
  list.sort((a, b) => filter === 'weak' ? (b.w - b.r) - (a.w - a.r) : b.last - a.last);
  const cards = list.slice(0, 300).map(e => {
    const tot = e.r + e.w, pct = tot ? Math.round(e.r / tot * 100) : 0;
    return `<button class="wb ${isWeak(e) ? 'weak' : ''} ${isMaster(e) ? 'master' : ''}" data-say="${esc(e.word)}">
      <span class="wb-e">${e.e}</span>
      <span class="wb-w"><b lang="en">${esc(e.word)}</b><small>${esc(e.vi)}</small></span>
      <span class="wb-r">${e.t ? `<i class="wb-t">${e.t}</i>` : ''}<small>✓${e.r} ✗${e.w}</small><span class="wb-bar"><span style="width:${pct}%"></span></span></span>
    </button>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Về</button>${coinChip()}</div>
    <h2 class="px h2 title-sm">📖 WORD BOOK</h2>
    <div class="wb-stats"><span>📚 ${entries.length} từ đã gặp</span><span>🏅 ${entries.filter(isMaster).length} đã thuộc</span><span>📌 ${entries.filter(isWeak).length} cần ôn</span></div>
    <button class="btn primary px" id="rev">⚡ QUICK REVIEW 60s</button>
    <div class="tabs">
      <button class="tab ${filter === 'all' ? 'on' : ''}" data-f="all">Tất cả</button>
      <button class="tab ${filter === 'weak' ? 'on' : ''}" data-f="weak">📌 Hay sai</button>
      <button class="tab ${filter === 'master' ? 'on' : ''}" data-f="master">🏅 Đã thuộc</button>
    </div>
    <div class="wb-tools">
      <input id="q" class="pixel-input" placeholder="🔍 Tìm từ hoặc nghĩa…" value="${esc(opt.q || '')}">
      <select id="tier" class="pixel-input"><option value="all">Mọi trình độ</option>${TIERS.map(t => `<option ${t.id === tier ? 'selected' : ''}>${t.id}</option>`).join('')}</select>
    </div>
    <div class="wb-list">${cards || '<p class="empty">Chưa có từ nào ở đây. Chơi Word Sort, Word Connect, Letter Crush hoặc Boss Battle để lưu từ vào sổ nhé! 📝</p>'}</div>`);
  onClick(el, '#back', () => go('modes'));
  onClick(el, '#rev', () => go('review'));
  $$('.tab', el).forEach(b => b.addEventListener('click', () => { Sound.click(); go('wordbook', { f: b.dataset.f, t: tier, q: opt.q }); }));
  $('#tier', el).addEventListener('change', e => go('wordbook', { f: filter, t: e.target.value, q: opt.q }));
  let tm; $('#q', el).addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => { go('wordbook', { f: filter, t: tier, q: e.target.value }); const i = $('#q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 350); });
  $$('.wb', el).forEach(b => b.addEventListener('click', () => { Speech.say(b.dataset.say); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }));
};
