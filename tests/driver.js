'use strict';
/* يعمل داخل الصفحة: يقود اللعبة عبر window.HRT ويسجّل بصمة الحالة والصورة */
module.exports = function installDriver() {
  const RW = 4800, RH = 1400, RPOS = [[1, 1], [0, 1], [2, 1], [2, 2], [2, 0], [1, 0], [0, 2], [1, 2], [0, 0]];
  let s = 99;
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const fnv = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };
  const cv = document.getElementById('c'), ui = document.getElementById('ui');
  const pixels = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0x811c9dc5; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | d[i + 1] << 8 | d[i + 2] << 16; h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };
  const json = v => { const seen = new WeakSet(); return JSON.stringify(v, (k, x) => { if (typeof x === 'function') return undefined; if (x && typeof x === 'object') { if (x instanceof Node || x instanceof CanvasRenderingContext2D) return '[dom]'; if (seen.has(x)) return '[c]'; seen.add(x); } return x; }); };
  const dom = () => ui.innerHTML.replace(/data:image\/webp;base64,[A-Za-z0-9+\/=]+/g, 'IMG').replace(/[\w.\/:-]+\.webp/g, 'IMG');

  const T = window.__t = { log: [], n: 0 };
  T.state = () => { const g = HRT.get(); return { state: g.state, ui: g.ui, cur: g.cur, slot: g.slot, err: g.err.map(e => String(e).split('\n')[0]), p: HRT.p(), boss: HRT.boss(), ens: HRT.ens(), sv: HRT.sv(), w: HRT.world() }; };
  T.snap = label => {
    const g = HRT.get(), p = HRT.p();
    const rec = { label, s: fnv(json(T.state())), c: pixels(cv), d: fnv(dom()), info: `${g.state}/${g.ui || '-'} r${g.cur}` + (p ? ` (${Math.round(p.x)},${Math.round(p.y)}) hp${p.hp}` : '') + (HRT.boss() ? ` boss${HRT.boss().id}:${Math.round(HRT.boss().hp)}` : '') };
    const m = ui.querySelector('canvas'); if (m && m.width) rec.m = pixels(m);
    T.log.push(rec); return rec;
  };
  T.dump = () => json(T.state());
  T.render = () => HRT.render();
  T.step = () => { window.__advance(16.667); HRT.step(); if (++T.n % 3 === 0) HRT.render(); };
  T.run = n => { for (let i = 0; i < n; i++) T.step(); };
  T.buttons = () => [...ui.querySelectorAll('button')];
  T.click = (text, nth = 0) => { const b = T.buttons().filter(x => x.textContent.includes(text) && !x.disabled)[nth]; if (!b) return false; b.click(); return true; };
  T.story = () => { let n = 0; while (HRT.get().state === 'STORY' && n++ < 40) { const el = ui.querySelector('.story'); if (!el) break; T.render(); if (n <= 2) T.snap('story' + n); el.click(); } };
  T.keys = () => HRT.kb();
  const KEYS = ['left', 'right', 'up', 'down', 'jump', 'atk', 'heavy', 'dash', 'parry', 'special', 'heal', 'interact', 'item', 'ult'];
  T.release = () => { const k = T.keys(); KEYS.forEach(a => k[a] = 0); };
  /* إدخال عشوائي ثابت البذرة */
  T.fuzz = (frames, o = {}) => {
    let hold = 0, want = {};
    for (let f = 0; f < frames; f++) {
      if (hold-- <= 0) {
        hold = 4 + rnd() * 18 | 0; want = {};
        const dir = rnd(); if (dir < .45) want.right = 1; else if (dir < .75) want.left = 1;
        const p = { jump: .35, atk: .35, heavy: .1, dash: .18, parry: .1, special: .1, heal: .08, down: .1, up: .08, ult: .08, item: .02, interact: o.noInteract ? 0 : .03 };
        for (const a in p) if (rnd() < p[a]) want[a] = 1;
      }
      const k = T.keys(); KEYS.forEach(a => k[a] = want[a] ? 1 : 0);
      if (f % 11 === 10) { k.atk = 0; k.jump = 0; }
      const P = HRT.p(); if (P && o.god && HRT.get().state === 'PLAY') { P.hp = P.mh; if (f % 120 === 0) P.so = 100; }
      if (o.each) o.each(f);
      T.step();
      const g = HRT.get();
      if (g.state === 'STORY') { T.story(); T.release(); }
      else if (g.state === 'PLAY' && g.ui) { T.release(); T.render(); T.snap(o.label + ':ui-' + g.ui + '@' + f); HRT.close(); }
      else if (g.state === 'DEAD' && g.ui === 'dead') { T.release(); T.snap(o.label + ':dead@' + f); T.click('انهض من جديد'); }
      if (o.every && f % o.every === 0) { T.render(); T.snap(o.label + '@' + f); }
    }
    T.release();
  };
  T.tp = (x, y) => { const P = HRT.p(); P.x = x; P.y = y; P.vx = 0; P.vy = 0; P.safeX = x; P.safeY = y; };
  T.tpr = (r, lx, ly) => T.tp(RPOS[r][0] * RW + lx, RPOS[r][1] * RH + ly);
  T.newGame = () => {
    T.snap('menu');
    T.click('لعبة جديدة'); T.snap('slots');
    T.click('ابدأ هنا'); T.story(); T.run(30); T.render(); T.snap('start');
  };
  T.storageDump = () => Object.keys(localStorage).sort().map(k => k + '=' + localStorage.getItem(k)).join('\n');
};
