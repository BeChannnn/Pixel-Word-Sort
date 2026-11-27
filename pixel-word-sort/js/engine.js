/* =========================================================
   ENGINE – luật bàn chơi, sinh level ngẫu nhiên, bộ giải kiểm tra
   ---------------------------------------------------------
   Bàn chơi: lưới 5 cột. Mỗi ô: null (trống) hoặc { id, up } (up = ngửa mặt).
   - Thẻ úp (?) lật khi 1 ô kề (trên/dưới/trái/phải) trống.
   - Chồng bài: khi ô hàng trên cùng của cột trống → thẻ trên cùng của chồng rơi xuống.
   - 3 ô chờ (buffer) giữ tạm thẻ chưa có chủ đề.
   ========================================================= */

const COLS = 5;
const BUFFER_SLOTS = 3;

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const Engine = {
  neighbors(i, rows) {
    const r = Math.floor(i / COLS), c = i % COLS, out = [];
    if (r > 0) out.push(i - COLS);
    if (r < rows - 1) out.push(i + COLS);
    if (c > 0) out.push(i - 1);
    if (c < COLS - 1) out.push(i + 1);
    return out;
  },

  /* Làm trống 1 ô → lật thẻ kề, kéo thẻ từ chồng bài */
  freeCell(s, i, ev) {
    s.cells[i] = null;
    for (const n of this.neighbors(i, s.rows)) {
      const c = s.cells[n];
      if (c && !c.up) { c.up = true; ev && ev.revealed.push(n); }
    }
    this.pullStacks(s, ev);
  },

  pullStacks(s, ev) {
    for (let col = 0; col < COLS; col++) {
      if (!s.cells[col] && s.stacks[col].length) {
        const id = s.stacks[col].shift();
        s.cells[col] = { id, up: true };
        ev && ev.dropped.push(col);
      }
    }
  },

  visibleCats(s) {
    const vis = {};
    s.cells.forEach((c, i) => {
      if (c && c.up && s.cards[c.id].kind === 'cat') vis[s.cards[c.id].cat] = i;
    });
    return vis;
  },

  cardAt(s, src) { return src.t === 'cell' ? (s.cells[src.i] && s.cells[src.i].id) : s.buffer[src.i]; },

  /* Đặt thẻ (từ ô lưới hoặc ô chờ) vào thẻ chủ đề ở ô catIdx */
  place(s, src, catIdx) {
    const ev = { revealed: [], dropped: [], completed: null, catIdx };
    const id = this.cardAt(s, src);
    const card = s.cards[id];
    const catCard = s.cards[s.cells[catIdx].id];
    if (!card || card.cat !== catCard.cat) return null;
    if (src.t === 'cell') this.freeCell(s, src.i, ev); else s.buffer[src.i] = null;
    s.progress[card.cat]++;
    s.last[card.cat] = card.emoji;
    if (s.progress[card.cat] >= s.need) {
      ev.completed = card.cat;
      this.freeCell(s, catIdx, ev);
    }
    return ev;
  },

  /* Đưa thẻ từ lưới vào ô chờ */
  park(s, cellIdx, bufIdx) {
    const ev = { revealed: [], dropped: [] };
    const id = s.cells[cellIdx].id;
    this.freeCell(s, cellIdx, ev);
    s.buffer[bufIdx] = id;
    return ev;
  },

  placements(s) {
    const out = [], vis = this.visibleCats(s);
    s.cells.forEach((c, i) => {
      if (c && c.up) {
        const k = s.cards[c.id];
        if (k.kind === 'item' && vis[k.cat] !== undefined) out.push({ src: { t: 'cell', i }, catIdx: vis[k.cat] });
      }
    });
    s.buffer.forEach((id, i) => {
      if (id) {
        const k = s.cards[id];
        if (vis[k.cat] !== undefined) out.push({ src: { t: 'buf', i }, catIdx: vis[k.cat] });
      }
    });
    return out;
  },

  parkables(s) {
    const out = [];
    s.cells.forEach((c, i) => { if (c && c.up && s.cards[c.id].kind === 'item') out.push(i); });
    return out;
  },

  hasMove(s) {
    return this.placements(s).length > 0 || (s.buffer.includes(null) && this.parkables(s).length > 0);
  },

  isWin(s) {
    return s.cells.every(c => !c) && s.stacks.every(x => !x.length) && s.buffer.every(b => !b);
  },

  clone(s) {
    return {
      ...s,
      cells: s.cells.map(c => (c ? { id: c.id, up: c.up } : null)),
      stacks: s.stacks.map(x => x.slice()),
      buffer: s.buffer.slice(),
      progress: { ...s.progress },
      last: { ...s.last },
    };
  },

  /* Bộ giải: đặt thẻ đúng luôn an toàn (tham lam); chỉ cần thử các cách cất vào ô chờ */
  solve(s0, limit = 12000) {
    const E = this, seen = new Set();
    let nodes = 0;
    const greedy = s => { let p; while ((p = E.placements(s)).length) E.place(s, p[0].src, p[0].catIdx); };
    const key = s => s.cells.map(c => (c ? c.id + (c.up ? '' : 'h') : '-')).join(',') + '|' +
      s.stacks.map(x => x.length).join('') + '|' + s.buffer.filter(Boolean).sort().join(',');
    const rec = s => {
      if (++nodes > limit) return false;
      greedy(s);
      if (E.isWin(s)) return true;
      const k = key(s);
      if (seen.has(k)) return false;
      seen.add(k);
      const b = s.buffer.indexOf(null);
      if (b < 0) return false;
      for (const i of E.parkables(s)) {
        const c = E.clone(s);
        E.park(c, i, b);
        if (rec(c)) return true;
        if (nodes > limit) return false;
      }
      return false;
    };
    return rec(this.clone(s0));
  },

  tryBuild(def, o) {
    const cards = {}, items = [], cats = [];
    let n = 0;
    def.cats.forEach(cid => {
      const C = CATS[cid];
      const words = shuffle(C.words.slice()).slice(0, def.need);
      const catId = 'c' + n++;
      cards[catId] = { id: catId, kind: 'cat', cat: cid, name: C.name, vi: C.vi };
      cats.push(catId);
      words.forEach(w => {
        const id = 'i' + n++;
        cards[id] = { id, kind: 'item', cat: cid, word: w.w, emoji: w.e, vi: w.vi };
        items.push(id);
      });
    });
    const all = shuffle(items.concat(cats));
    const total = all.length;
    const stacks = [[], [], [], [], []];
    let inStack = new Set();
    if (o.stacks > 0) {
      const want = Math.max(o.stacks * 2, total - 25);
      const per = Math.ceil(want / o.stacks);
      const cols = shuffle([0, 1, 2, 3, 4]).slice(0, o.stacks);
      const pool = shuffle(all.filter(id => o.allowHC || cards[id].kind === 'item'));
      let k = 0;
      for (const col of cols) for (let j = 0; j < per && k < Math.min(want, pool.length); j++) stacks[col].push(pool[k++]);
      inStack = new Set(stacks.flat());
    }
    const board = all.filter(id => !inStack.has(id));
    if (board.length > 25) return null;
    const rows = Math.max(1, Math.ceil(board.length / COLS));
    const cells = new Array(rows * COLS).fill(null);
    board.forEach((id, i) => { cells[i] = { id, up: true }; });

    // chọn thẻ úp: không kề ô trống
    const cand = [];
    cells.forEach((c, i) => {
      if (!c) return;
      if (!o.allowHC && cards[c.id].kind === 'cat') return;
      if (this.neighbors(i, rows).some(nb => !cells[nb])) return;
      cand.push(i);
    });
    shuffle(cand).slice(0, o.hidden).forEach(i => { cells[i].up = false; });

    const s = { def, cards, cells, rows, stacks, buffer: new Array(BUFFER_SLOTS).fill(null), progress: {}, last: {}, need: def.need };
    def.cats.forEach(c => { s.progress[c] = 0; s.last[c] = null; });
    this.pullStacks(s, null);
    if (!cells.some(c => c && c.up && cards[c.id].kind === 'cat')) return null;
    if (!this.placements(s).length) return null; // phải có ít nhất 1 nước đi đúng ngay từ đầu
    return s;
  },

  /* Sinh level đảm bảo giải được */
  build(def) {
    for (let a = 0; a < 90; a++) {
      const s = this.tryBuild(def, {
        allowHC: def.hc && a < 40,
        hidden: a < 60 ? def.hidden : Math.max(0, def.hidden - 3),
        stacks: a < 75 ? def.stacks : 0,
      });
      if (s && this.solve(s)) return s;
    }
    let s = null;
    while (!s) s = this.tryBuild(def, { allowHC: false, hidden: 0, stacks: def.stacks });
    return s;
  },
};

if (typeof module !== 'undefined') module.exports = { Engine, shuffle };
