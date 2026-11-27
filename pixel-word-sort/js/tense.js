/* =========================================================
   CHỌN CHẾ ĐỘ + TENSE QUEST (điền câu đúng thì vào đoạn văn)
   ---------------------------------------------------------
   Điểm mỗi chỗ trống: đúng +100, chuỗi đúng liên tiếp +20/lần,
   trả lời nhanh (< 10 giây) thêm tối đa +50. Nhân hệ số theo cấp.
   Sao: 100% đúng = 3⭐, ≥ 75% = 2⭐, ≥ 50% = 1⭐ (mở bài tiếp theo).
   ========================================================= */

const RANK_MULT = { newbie: 1, fresher: 1.2, junior: 1.5, middle: 2, senior: 2.5 };
const rankOf = id => RANKS.find(r => r.id === id);
const passageById = id => { const [, rk, n] = id.split('-'); return PASSAGES[rk][+n - 1]; };

function rankStats(rk) {
  const p = player(), list = PASSAGES[rk];
  let cleared = 0, stars = 0;
  list.forEach((_, i) => { const r = p && p.levels[`T-${rk}-${i + 1}`]; if (r) { cleared++; stars += r.stars; } });
  return { cleared, stars, total: list.length, pct: Math.round((cleared / list.length) * 100) };
}
const passageUnlocked = (rk, n) => n === 1 || !!(player() && player().levels[`T-${rk}-${n - 1}`]);

/* ---------- Bảng xếp hạng Tense Quest ---------- */
function lbTense(lv) {
  const best = {};
  for (const r of lbAll()) if (r.lv === lv) {
    const b = best[r.name];
    if (!b || r.score > b.score || (r.score === b.score && r.t < b.t)) best[r.name] = r;
  }
  return Object.values(best).sort((a, b) => b.score - a.score || a.t - b.t);
}
function lbTenseOverall() {
  const by = {};
  for (const r of lbAll()) {
    if (!r.lv.startsWith('T-')) continue;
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
   CHỌN CẤP TENSE QUEST
   ========================================================= */
SCREENS.ranks = () => {
  const p = player();
  if (!p) return go('name');
  const cards = RANKS.map((r, i) => {
    const s = rankStats(r.id);
    return `<button class="tier-card" data-r="${r.id}" style="--tc:${r.color};animation-delay:${i * 0.08}s">
      <div class="tier-head"><span class="tier-id px rank-id">${r.name}</span><span class="tier-icon">${r.icon}</span></div>
      <div class="tier-body">
        <div class="tier-vi">Cấp ${i + 1} · ${r.vi} · x${RANK_MULT[r.id]} điểm</div>
        <p class="tier-desc">${r.desc}</p>
        <div class="pbar"><div class="pfill" style="--w:${s.pct}%"></div></div>
        <div class="tier-stats"><span>✅ ${s.cleared}/${s.total} bài</span><span>⭐ ${s.stars}/${s.total * 3}</span></div>
        ${s.cleared === s.total ? '<div class="badge-ok">🏅 HOÀN THÀNH</div>' : ''}
      </div>
    </button>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Chế độ</button><span class="who">👤 ${esc(p.name)}</span></div>
    <h2 class="px h2 title-sm">TENSE QUEST</h2>
    <p class="muted">Chọn cấp độ. Cấp càng cao, câu càng dài và đáp án sai càng dễ đánh lừa!</p>
    <div class="tier-grid">${cards}</div>`);
  onClick(el, '#back', () => go('modes'));
  $$('.tier-card', el).forEach(b => b.addEventListener('click', () => { Sound.click(); go('tlevels', b.dataset.r); }));
};

/* =========================================================
   DANH SÁCH BÀI CỦA 1 CẤP
   ========================================================= */
SCREENS.tlevels = (rk) => {
  const p = player();
  if (!p) return go('name');
  const r = rankOf(rk), s = rankStats(rk);
  const items = PASSAGES[rk].map((ps, i) => {
    const id = `T-${rk}-${i + 1}`, rec = p.levels[id], open = passageUnlocked(rk, i + 1);
    const stars = [1, 2, 3].map(k => `<i class="${rec && rec.stars >= k ? 'on' : ''}">★</i>`).join('');
    return `<button class="ps-item ${open ? '' : 'locked'} ${open && !rec ? 'current' : ''} ${rec ? 'done' : ''}" data-id="${id}">
      <span class="ps-num px">${open ? i + 1 : '🔒'}</span>
      <span class="ps-info"><b>${esc(ps.title)}</b><small>${esc(ps.vi)} · ${ps.blanks.length} chỗ trống</small></span>
      <span class="ps-right"><span class="lv-stars">${stars}</span>${rec ? `<small>${rec.score} điểm</small>` : ''}</span>
    </button>`;
  }).join('');
  const el = mount(`
    <div class="topnav"><button class="btn small" id="back">◀ Cấp độ</button><span class="who">👤 ${esc(p.name)}</span></div>
    <div class="tier-banner" style="--tc:${r.color}">
      <span class="px">${r.icon} ${r.name}</span><span class="tb-stats">✅ ${s.cleared}/${s.total} · ⭐ ${s.stars}/${s.total * 3}</span>
    </div>
    <div class="pbar wide"><div class="pfill" style="--w:${s.pct}%;--tc:${r.color}"></div></div>
    <p class="muted small">${r.desc} · Đúng ≥ 50% để mở bài tiếp theo</p>
    <div class="ps-list">${items}</div>`);
  onClick(el, '#back', () => go('ranks'));
  $$('.ps-item', el).forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('locked')) { Sound.wrong(); FX.shake(b); showTip(b, 'Hãy hoàn thành bài trước đó (đúng ≥ 50%)!'); setTimeout(hideTip, 1600); return; }
    Sound.click(); go('tense', b.dataset.id);
  }));
};

/* =========================================================
   CHƠI TENSE QUEST
   ========================================================= */
SCREENS.tense = (id) => { const g = new TensePlay(id); return { destroy: () => g.destroy(), music: 'game' }; };

const CHEERS_OK = ['Tuyệt vời! 🎉', 'Chuẩn không cần chỉnh! ✨', 'Perfect! 🌟', 'Đỉnh quá! 🔥', 'Quá xịn! 💯', 'Giỏi lắm! 👏', 'Excellent! 🏆', 'Bạn hiểu bài rồi đó! 😎'];
const CHEERS_STREAK = ['COMBO! 🔥', 'Không thể cản nổi! ⚡', 'Đang vào phong độ! 🚀'];

class TensePlay {
  constructor(id) {
    window.__tq = this; // tiện debug
    this.id = id;
    const [, rk, n] = id.split('-');
    this.rk = rk; this.n = +n; this.rank = rankOf(rk);
    this.ps = passageById(id);
    this.opts = this.ps.blanks.map(b => shuffle(b.o.map((t, i) => ({ t, ok: i === 0 }))));
    this.idx = 0; this.answers = []; this.score = 0; this.streak = 0; this.locked = false; this.dead = false;
    this.t0 = performance.now(); this.qStart = this.t0;
    this.mountUI();
    this.cm = new ComboMeter(this.root, $('.hud', this.el));
    Buddy.mount();
    this.renderAll();
    this.onKey = e => {
      if (this.dead || $('.modal-bg')) return;
      if (!this.locked && /^[1-4a-dA-D]$/.test(e.key)) { const k = /\d/.test(e.key) ? +e.key - 1 : e.key.toLowerCase().charCodeAt(0) - 97; if (this.opts[this.idx][k]) this.choose(k); }
      else if (this.locked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.next(); }
    };
    addEventListener('keydown', this.onKey);
  }

  mountUI() {
    this.el = mount(`
      <div class="tq" style="--tc:${this.rank.color}">
        <div class="hud">
          <button class="icon-btn" id="quit" title="Thoát">◀</button>
          <div class="lvl-label px">${this.rank.name} ${this.n}</div>
          <div class="timer px" id="prog">1/${this.ps.blanks.length}</div>
          <div class="score px"><span id="score">0</span><small id="streak"></small></div>
        </div>
        <div class="tq-dots" id="dots"></div>
        <div class="panel tq-card">
          <h3 class="tq-title px">${esc(this.ps.title)}</h3>
          <small class="muted">${esc(this.ps.vi)}</small>
          <p class="tq-text" id="text" lang="en"></p>
        </div>
        <div class="tq-ask" id="ask"></div>
        <div class="tq-opts" id="opts"></div>
        <div class="tq-feedback hide" id="fb"></div>
      </div>`, 'tq-screen');
    this.root = $('.tq', this.el);
    onClick(this.el, '#quit', () => {
      if (!this.answers.length) return go('tlevels', this.rk);
      const m = openModal(`<h2 class="h2">Thoát bài này?</h2><p class="muted">Tiến độ của bài đang làm sẽ không được lưu.</p><div class="row"><button class="btn" id="no">Ở lại</button><button class="btn danger" id="yes">Thoát</button></div>`);
      onClick(m, '#no', closeModal);
      onClick(m, '#yes', () => go('tlevels', this.rk));
    });
  }

  blankHTML(i) {
    const a = this.answers[i], b = this.ps.blanks[i];
    if (a) {
      if (a.ok) return `<span class="blank ok" data-b="${i}" data-tip="${esc(b.t)}">${esc(b.o[0])}</span>`;
      return `<span class="blank miss" data-b="${i}" data-tip="Bạn chọn: ${esc(a.chosen)}">${esc(b.o[0])}<sup>✗</sup></span>`;
    }
    return `<span class="blank ${i === this.idx ? 'now' : ''}" data-b="${i}">(${i + 1}) ________</span>`;
  }
  renderText() {
    $('#text', this.el).innerHTML = esc(this.ps.text).replace(/\{(\d+)\}/g, (_, k) => this.blankHTML(+k));
  }
  renderAll() {
    this.renderText();
    const n = this.ps.blanks.length;
    $('#dots', this.el).innerHTML = Array.from({ length: n }, (_, i) => {
      const a = this.answers[i];
      return `<span class="${a ? (a.ok ? 'ok' : 'bad') : i === this.idx ? 'now' : ''}"></span>`;
    }).join('');
    $('#prog', this.el).textContent = `${Math.min(this.idx + 1, n)}/${n}`;
    $('#score', this.el).textContent = this.score;
    $('#streak', this.el).textContent = this.streak >= 2 ? ` 🔥${this.streak}` : '';
    if (this.idx < n) {
      $('#ask', this.el).innerHTML = `Chọn câu đúng cho chỗ trống <b class="px">(${this.idx + 1})</b>`;
      $('#opts', this.el).innerHTML = this.opts[this.idx].map((o, k) =>
        `<button class="tq-opt" data-k="${k}"><span class="key px">${'ABCD'[k]}</span><span class="opt-t" lang="en">${esc(o.t)}</span></button>`).join('');
      $$('.tq-opt', this.el).forEach(b => b.addEventListener('click', () => this.choose(+b.dataset.k)));
      const cur = $('.blank.now', this.el);
      if (cur) cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  choose(k) {
    if (this.locked || this.dead) return;
    this.locked = true;
    const o = this.opts[this.idx][k], b = this.ps.blanks[this.idx];
    const secs = (performance.now() - this.qStart) / 1000;
    const btns = $$('.tq-opt', this.el);
    btns.forEach(x => (x.disabled = true));
    let gained = 0;
    if (o.ok) {
      gained = 100 + this.streak * 20 + Math.max(0, Math.round(50 - secs * 5));
      this.streak++;
      this.score += gained;
      btns[k].classList.add('right');
      this.cm.set(this.streak); hitstop(70); Buddy.react('happy'); Meta.stat('words');
    } else {
      this.streak = 0;
      this.cm.set(0); Buddy.react('sad');
      btns[k].classList.add('wrong');
      FX.shake(btns[k]);
      const ri = this.opts[this.idx].findIndex(x => x.ok);
      setTimeout(() => btns[ri] && btns[ri].classList.add('right', 'reveal'), 250);
    }
    this.answers[this.idx] = { ok: o.ok, chosen: o.t, gained };
    this.renderText();
    const blankEl = $(`.blank[data-b="${this.idx}"]`, this.el);
    const r = blankEl.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (o.ok) {
      Sound.complete();
      FX.burst(x, y, [this.rank.color, '#6bcb77', '#ffd966', '#ffffff'], 34);
      FX.ring(x, y, '#6bcb77');
      const cheer = this.streak >= 3 ? CHEERS_STREAK[Math.floor(Math.random() * CHEERS_STREAK.length)] : CHEERS_OK[Math.floor(Math.random() * CHEERS_OK.length)];
      FX.floatText(x, y - 24, `+${gained}`, 'good');
      blankEl.classList.add('pop-in');
      this.feedback(true, cheer, b);
    } else {
      Sound.wrong();
      FX.floatText(x, y - 24, '✗', 'bad');
      this.feedback(false, 'Chưa đúng rồi!', b, o.t);
    }
    $('#score', this.el).textContent = this.score;
    $('#streak', this.el).textContent = this.streak >= 2 ? ` 🔥${this.streak}` : '';
    $$('#dots span', this.el)[this.idx].className = o.ok ? 'ok' : 'bad';
  }

  feedback(ok, head, b, chosen) {
    const last = this.idx === this.ps.blanks.length - 1;
    const fb = $('#fb', this.el);
    fb.className = `tq-feedback ${ok ? 'good' : 'bad'}`;
    fb.innerHTML = `
      <div class="fb-head"><span class="fb-mascot">${mascot(ok ? 'happy' : 'sad', 4)}</span><b>${head}</b></div>
      ${ok ? '' : `<div class="fb-line">Bạn chọn: <s lang="en">${esc(chosen)}</s><br>Đáp án: <b lang="en">${esc(b.o[0])}</b></div>`}
      <div class="fb-line"><span class="tense-chip">${esc(b.t)}</span> ${esc(b.w)}</div>
      <button class="btn primary px" id="nx">${last ? 'RESULT ▶' : 'NEXT ▶'}</button>`;
    onClick(fb, '#nx', () => this.next());
    fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  next() {
    if (!this.locked || this.dead) return;
    this.locked = false;
    $('#fb', this.el).className = 'tq-feedback hide';
    this.idx++;
    this.qStart = performance.now();
    if (this.idx >= this.ps.blanks.length) return this.finish();
    this.renderAll();
  }

  finish() {
    this.renderAll();
    $('#opts', this.el).innerHTML = ''; $('#ask', this.el).innerHTML = '';
    const n = this.ps.blanks.length;
    const correct = this.answers.filter(a => a.ok).length;
    const pct = correct / n;
    const stars = pct === 1 ? 3 : pct >= 0.75 ? 2 : pct >= 0.5 ? 1 : 0;
    const used = performance.now() - this.t0;
    const total = Math.round(this.score * RANK_MULT[this.rk]);
    const p = player();
    const prev = p.levels[this.id];
    let rank = 0, ranking = [];
    if (stars > 0) {
      p.levels[this.id] = { stars: Math.max(stars, prev ? prev.stars : 0), score: Math.max(total, prev ? prev.score : 0), time: prev ? Math.min(prev.time, used) : used };
      saveSession();
      lbAdd({ name: p.name, lv: this.id, t: Math.round(used), stars, score: total, correct, total: n, at: Date.now() });
      ranking = lbTense(this.id);
      rank = ranking.findIndex(r => r.name === p.name) + 1;
    }
    const pass = stars > 0;
    let coins = 0, rankClear = false;
    if (pass) {
      coins = stars * 10 * (prev ? 1 : 2);
      Meta.stat('wins'); if (stars === 3) Meta.stat('perfect3');
      if (pct === 1) Meta.stat('tensePerfect');
      if (this.rk === 'senior') Meta.stat('seniorClear');
      rankClear = !prev && rankStats(this.rk).cleared === PASSAGES[this.rk].length;
      if (rankClear) coins += 100;
      Buddy.react('dance');
      Sound.win(); FX.confetti(pct === 1 ? 3000 : 1800);
    } else { Sound.lose(); FX.sadRain(1800); Buddy.react('sad', 'Cố lên!'); }
    const hasNext = this.n < PASSAGES[this.rk].length;
    const nextRank = RANKS[RANKS.findIndex(r => r.id === this.rk) + 1];
    const rs = rankStats(this.rk);
    const review = this.ps.blanks.map((b, i) => {
      const a = this.answers[i];
      return `<div class="rv ${a.ok ? 'ok' : 'bad'}"><span class="rv-n px">${i + 1}</span><div><b lang="en">${esc(b.o[0])}</b>${a.ok ? '' : `<small>Bạn chọn: <s lang="en">${esc(a.chosen)}</s></small>`}<small class="rv-t">${esc(b.t)}</small></div><span>${a.ok ? '✅' : '❌'}</span></div>`;
    }).join('');
    const ENCOURAGE = ['Đừng nản! Đọc lại giải thích rồi thử lại nhé 💪', 'Mỗi lần sai là một lần nhớ lâu hơn!', 'Bạn sắp làm được rồi, thử lại nào! 🌟'];
    const show = () => {
      if (this.dead) return;
      const m = openModal(`
        <div class="mascot ${pass ? 'jump' : 'wobble'}">${mascot(pass ? 'happy' : 'sad', 7)}</div>
        <h2 class="px ${pass ? 'win-title' : 'lose-title'}">${pct === 1 ? 'PERFECT!' : pass ? 'QUEST CLEAR!' : 'TRY AGAIN!'}</h2>
        <div class="stars-row">${[1, 2, 3].map(i => `<span class="bigstar ${i <= stars ? 'on' : 'off'}" style="animation-delay:${0.2 + i * 0.3}s">⭐</span>`).join('')}</div>
        <div class="stats">
          <div><small>Điểm</small><b class="px" id="cnt">0</b></div>
          <div><small>Đúng</small><b class="px">${correct}/${n}</b></div>
          <div><small>Thời gian</small><b class="px">${dur(used)}</b></div>
        </div>
        ${pass ? `<div class="rank">🏆 Hạng <b>#${rank}</b> / ${ranking.length} người chơi ở bài này</div><div class="coin-line" id="coinLine">🪙 +${coins} xu</div>`
               : `<p class="cheer">${ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)]}<br><small class="muted">Cần đúng ≥ 50% để mở bài tiếp theo.</small></p>`}
        <div class="prog-card light"><div>Tiến độ cấp <b>${this.rank.name}</b>: ${rs.cleared}/${rs.total} bài (${rs.pct}%)</div>
          <div class="pbar thin"><div class="pfill anim" style="--w:${rs.pct}%;--tc:${this.rank.color}"></div></div></div>
        <details class="words" ${pass ? '' : 'open'}><summary>📝 Xem lại đáp án</summary><div class="review">${review}</div></details>
        <div class="row">
          <button class="btn" id="map">🗺 Danh sách bài</button>
          <button class="btn" id="rep">↻ Làm lại</button>
          ${pass && hasNext ? '<button class="btn primary px" id="next">NEXT ▶</button>' : ''}
          ${pass && !hasNext && nextRank ? `<button class="btn primary px" id="nr">${nextRank.name.toUpperCase()} ▶</button>` : ''}
        </div>`, pass ? 'win' : 'lose');
      [1, 2, 3].forEach(i => { if (i <= stars) setTimeout(() => Sound.star(i), 200 + i * 300 + 150); });
      const cnt = $('#cnt', m), t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 900); cnt.textContent = Math.round(total * k); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      onClick(m, '#map', () => go('tlevels', this.rk));
      onClick(m, '#rep', () => go('tense', this.id));
      onClick(m, '#next', () => go('tense', `T-${this.rk}-${this.n + 1}`));
      onClick(m, '#nr', () => go('tlevels', nextRank.id));
      if (coins) setTimeout(() => Meta.addCoins(coins, $('#coinLine', m)), 700);
    };
    if (rankClear) setTimeout(() => levelUpScene({ title: 'RANK CLEAR!', sub: `${this.rank.icon} ${this.rank.name} ✔`, color: this.rank.color, reward: '🪙 +100 xu thưởng' }).then(show), 600);
    else setTimeout(show, 600);
  }

  destroy() {
    this.dead = true;
    if (this.cm) this.cm.destroy();
    removeEventListener('keydown', this.onKey);
    $$('.float-text').forEach(e => e.remove());
  }
}
