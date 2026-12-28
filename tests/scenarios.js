'use strict';
/* كل سيناريو: صفحة جديدة، ثم دالة تُنفَّذ داخلها وتملأ سجل البصمات */
const S = [];
const add = (name, fn, opt) => S.push(Object.assign({ name, fn }, opt));

add('newgame', () => {
  const T = window.__t; T.newGame();
  T.fuzz(900, { label: 'n', every: 45, god: true });
  T.snap('end'); T.log.push({ label: 'storage', s: T.storageDump() });
});

/* جولة في المناطق التسع، مع القدرات وبدونها */
for (let r = 0; r < 9; r++) for (const ab of [0, 1]) add(`tour-r${r}-${ab ? 'ab' : 'fresh'}`, ({ r, ab }) => {
  const T = window.__t; T.newGame();
  const sv = HRT.sv(); sv.tut = 99;
  if (ab) { for (let i = 0; i < 5; i++) sv.bosses[i] = { dead: 1, kills: 1 }; sv.pl.level = 6; }
  sv.disc[r] = 1; sv.seen['ch' + r] = 1;
  const spots = [[250, 858], [900, 858], [1500, 1290], [1900, 858], [2400, 400], [2800, 858], [3300, 858], [4200, 858], [4500, 300]];
  spots.forEach(([x, y], i) => {
    T.tpr(r, x, y); T.step(); T.story();
    T.fuzz(ab ? 150 : 110, { label: `r${r}.${i}`, every: 37, god: i % 4 !== 3 });
    if (HRT.get().state !== 'PLAY') { HRT.close(); }
  });
  T.snap('end');
}, { arg: { r, ab } });

/* الزعماء الاثنا عشر بكل مراحلهم */
for (let b = 0; b < 12; b++) add(`boss-${b}`, ({ b }) => {
  const T = window.__t; T.newGame();
  const sv = HRT.sv(); sv.tut = 99;
  if (b === 9) sv.pl.level = 8;
  if (b === 10) sv.bosses[1] = { dead: 1 };
  if (b === 11) for (let i = 0; i < 5; i++) sv.shards[i] = 1;
  const a = HRT.world().arenas.find(x => x.boss === b);
  sv.disc[a.reg] = 1; sv.seen['ch' + a.reg] = 1;
  for (const dx of [60, a.trig - a.x + 10, a.w / 2]) {
    if (HRT.boss()) break;
    T.tp(a.x + dx, a.G - 43); T.run(6); T.story(); if (HRT.get().ui) HRT.close();
  }
  T.render(); T.snap('start:' + (HRT.boss() ? HRT.boss().id : 'none'));
  T.fuzz(960, { label: 'b' + b, every: 40, god: true, noInteract: true, each: f => {
    const B = HRT.boss(); if (!B || B.hp <= 0) return;
    if (f === 260 && B.hp > B.mhp * .6) B.hp = Math.ceil(B.mhp * .6);
    if (f === 560 && B.hp > B.mhp * .3) B.hp = Math.ceil(B.mhp * .3);
    if (f === 860) { B.burn = 31; B.burnD = 100000; }
  } });
  for (let k = 0; k < 12; k++) { T.run(30); T.story(); if (HRT.get().ui) { T.render(); T.snap('after:ui-' + HRT.get().ui); HRT.close(); } }
  T.render(); T.snap('end'); T.log.push({ label: 'storage', s: T.storageDump() });
}, { arg: { b } });

/* كل شخصية وصندوق ورسالة ومقعد ومذبح */
for (const kind of ['npcs', 'chests', 'notes', 'benches', 'altars']) add('use-' + kind, ({ kind }) => {
  const T = window.__t; T.newGame();
  const sv = HRT.sv(); sv.tut = 99; sv.coins = 5000; sv.essence = 50;
  for (let r = 0; r < 9; r++) { sv.disc[r] = 1; sv.seen['ch' + r] = 1; }
  if (kind !== 'altars') for (let i = 0; i < 9; i++) sv.bosses[i] = { dead: 1, kills: 1 };
  const n = HRT.world()[kind].length;
  for (let i = 0; i < n; i++) {
    const o = HRT.world()[kind][i];
    T.tp(o.x - 12, o.y - 43); T.run(4); T.story();
    T.release(); const P = HRT.p(); P.hp = P.mh;
    const k = T.keys(); k.interact = 1; T.step(); T.release(); T.step(); T.story();
    T.render(); T.snap(`${kind}${i}:${o.id || (o.d && o.d.id) || ''}`);
    for (let j = 0; j < 8 && HRT.get().ui; j++) {
      const btns = T.buttons().filter(x => !x.disabled);
      if (HRT.get().ui === 'dialog' && btns.length) btns[(i + j) % btns.length].click();
      else { if (HRT.get().ui === 'shop') { T.buttons().filter(x => !x.disabled).slice(1, 9).forEach(x => x.isConnected && x.click()); } HRT.close(); }
      T.story(); T.render(); T.snap(`${kind}${i}.${j}`);
    }
    if (HRT.get().ui) HRT.close();
    if (kind === 'altars') { T.fuzz(500, { label: 'alt' + i, every: 60, god: true, noInteract: true }); }
    T.run(10);
  }
  T.snap('end'); T.log.push({ label: 'storage', s: T.storageDump() });
}, { arg: { kind } });

/* القوائم */
add('screens', () => {
  const T = window.__t; T.newGame();
  const sv = HRT.sv(); sv.tut = 99; sv.coins = 3000; sv.essence = 40; sv.pl.sp = 10; sv.pl.level = 12;
  for (let r = 0; r < 9; r++) sv.disc[r] = 1;
  for (let i = 0; i < 4; i++) sv.bosses[i] = { dead: 1, kills: 1 };
  T.run(120);
  const open = (n, a) => { HRT.ui(n, a); T.render(); T.snap('ui:' + n + (a !== undefined ? ':' + a : '')); };
  for (const n of ['pause', 'inventory', 'skills', 'quests', 'challenges', 'ach', 'stats', 'codex', 'settings', 'levels', 'layout', 'bench', 'slots', 'menu', 'ending']) { open(n); HRT.close(); }
  for (let i = 0; i < 60; i++) { try { open('codex', i); } catch (e) { T.log.push({ label: 'codex-end', s: String(i) }); break; } HRT.close(); }
  HRT.close();
  const shops = [...new Set(HRT.world().npcs.map(n => n.d.shop).filter(Boolean))];
  for (const s of shops) { open('shop', s); for (const t of ['بيع', 'ترقية الأسلحة', 'ترقيات الوعاء', 'شراء']) if (T.click(t)) T.snap('shop:' + s + ':' + t); HRT.close(); }
  for (const n of ['inventory', 'skills', 'quests', 'codex', 'ach', 'settings']) {
    open(n); for (let i = 0; i < 14; i++) { const b = T.buttons().filter(x => !x.disabled)[i + 1]; if (!b) break; b.click(); T.render(); T.snap(`${n}:btn${i}`); if (HRT.get().ui !== n) { HRT.close(); open(n); } } HRT.close();
  }
  T.snap('end'); T.log.push({ label: 'storage', s: T.storageDump() });
});

add('map', async () => {
  const T = window.__t; T.newGame();
  const sv = HRT.sv(); sv.tut = 99;
  for (let r = 0; r < 9; r++) { sv.disc[r] = 1; sv.cells[r] = '1'.repeat(80) + '0'.repeat(80); }
  T.run(60);
  HRT.ui('map'); await new Promise(r => setTimeout(r, 80)); T.snap('map');
  for (const b of ['+', '+', '−', 'المملكة', 'منطقتي', '📌 علامة']) { T.click(b); T.snap('map:' + b); }
  HRT.close(); T.run(30); T.render(); T.snap('back');
  sv.marks.push({ x: 5000, y: 2000, c: 1 }); T.run(30); T.render(); T.snap('mark');
});

add('rush-and-endings', () => {
  const T = window.__t; T.newGame();
  const sv = HRT.sv(); sv.tut = 99;
  for (let i = 0; i < 9; i++) { sv.bosses[i] = { dead: 1, kills: 1 }; sv.disc[i] = 1; sv.seen['ch' + i] = 1; }
  for (let i = 0; i < 9; i++) sv.shards[i] = 1; sv.flags.truth = 1; sv.flags.names3 = 1;
  HRT.ui('levels'); T.snap('levels'); T.click('ابدأ السباق'); T.run(10);
  for (let k = 0; k < 10; k++) {
    T.fuzz(150, { label: 'rush' + k, every: 50, god: true, noInteract: true });
    const B = HRT.boss(); if (!B) break; B.burn = 31; B.burnD = 100000; T.run(200); T.story(); if (HRT.get().ui) { T.snap('rush-ui-' + HRT.get().ui); HRT.close(); }
  }
  T.snap('rush-end');
  for (const k of ['ارفع التاج', 'اكسر التاج', 'انطق اسمه']) {
    HRT.ui('ending'); T.snap('ending'); const card = T.buttons().filter(x => !x.disabled && x.textContent === 'اختر');
    card[['ارفع التاج', 'اكسر التاج', 'انطق اسمه'].indexOf(k)].click(); T.story(); T.run(20); T.render(); T.snap('ended:' + k); HRT.close();
  }
  HRT.close(); HRT.ui('menu'); T.snap('menu'); if (T.click('New Game+')) { T.click('نعم'); T.story(); T.run(40); T.render(); T.snap('ng+'); }
  T.log.push({ label: 'storage', s: T.storageDump() });
});

add('death-respawn-quit', () => {
  const T = window.__t; T.newGame();
  HRT.sv().tut = 0;
  T.fuzz(500, { label: 'tut', every: 50 });
  const P = HRT.p(); HRT.sv().tut = 99;
  for (let k = 0; k < 3; k++) { HRT.p().hp = 1; HRT.p().iv = 0; T.tpr(0, 2900, 1200); T.run(200); T.render(); T.snap('die' + k); if (HRT.get().ui === 'dead') T.click('انهض من جديد'); T.run(30); }
  HRT.ui('dead'); T.click('القائمة'); T.snap('quit'); T.click('متابعة'); T.run(30); T.render(); T.snap('continued');
  T.log.push({ label: 'storage', s: T.storageDump() });
});

/* ترقية الحفظ: مفاتيح اللعبة الأصلية (v1) */
const LEGACY = { hr_lv: '3', hr_up: '{"h":1,"j":1,"d":2}', hr_best: '4200', hr_ach: '{"first":1}', hr_shd: '[1,1,0,1]', hr_seen: '1', hr_combo: '12', hr_bt: '{"0":41}', hr_df: '2', hr_mute: '1' };
add('legacy-v1', () => {
  const T = window.__t; T.log.push({ label: 'storage0', s: T.storageDump() }); T.render(); T.snap('menu');
  T.click('متابعة'); T.story(); T.run(120); T.render(); T.snap('played');
  T.log.push({ label: 'storage1', s: T.storageDump() });
}, { storage: LEGACY });

/* حفظ v2 و v3 ناقص الحقول */
const OLD = {
  hr3_slot_1: JSON.stringify({ ver: 2, pl: { x: 320, y: 0, region: 2, bench: 2, hp: 4, so: 20, level: 9, xp: 10, sp: 2 }, coins: 777, bosses: { 0: { dead: 1 }, 1: { dead: 1 } }, chests: { '0c': 1, '0a': 1 }, secrets: { cave0: 1 }, shards: [1, 0, 0, 0, 0, 0, 0, 0, 0], disc: { 0: 1, 1: 1, 2: 1 }, benches: { 0: 1, 2: 1 }, equip: { weapon: 'w_great', ring1: 'nope' }, inv: { w_great: 1 } }),
  hr3_last: '1', hr3_migrated: '1'
};
add('old-v2', () => {
  const T = window.__t; T.render(); T.snap('menu'); T.click('متابعة'); T.story(); T.run(150); T.render(); T.snap('played');
  HRT.ui('slots', 'load'); T.snap('slots'); HRT.close(); HRT.ui('pause'); T.snap('pause');
  T.log.push({ label: 'storage1', s: T.storageDump() });
}, { storage: OLD });
add('corrupt-and-newer', () => {
  const T = window.__t; T.render(); T.snap('menu'); HRT.ui('slots', 'load'); T.snap('slots');
}, { storage: { hr3_slot_0: '{bad', hr3_slot_1: '{"ver":99}', hr3_slot_2: '{bad', 'hr3_slot_2_bak': JSON.stringify({ ver: 3, pl: { region: 1, level: 4 } }) } });

/* الصوت والحلقة الرئيسية: تُقاد الإطارات عبر requestAnimationFrame */
for (const [name, b] of [['explore', -1], ['boss0', 0], ['boss7', 7], ['boss8', 8]]) add('audio-' + name, ({ b }) => {
  const T = window.__t; T.newGame();
  const sv = HRT.sv(); sv.tut = 99;
  if (b >= 0) { const a = HRT.world().arenas.find(x => x.boss === b); sv.disc[a.reg] = 1; sv.seen['ch' + a.reg] = 1; T.tp(a.x + a.trig - a.x + 10, a.G - 43); }
  else { for (let i = 0; i < 4; i++) sv.bosses[i] = { dead: 1 }; }
  const mark = l => { T.log.push({ label: l, s: window.__audio().h + ':' + window.__audio().n }); T.render(); T.snap(l); };
  mark('start');
  const step = T.step;
  T.step = () => { window.__frame(); };
  const regions = b < 0 ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [null];
  for (const r of regions) {
    if (r !== null) { sv.disc[r] = 1; sv.seen['ch' + r] = 1; T.tpr(r, 1800, 800); }
    T.fuzz(b < 0 ? 200 : 900, { label: 'au' + r, god: true, noInteract: true, each: f => { const B = HRT.boss(); if (!B || B.hp <= 0) return; if (f === 250) B.hp = Math.ceil(B.mhp * .6); if (f === 500) B.hp = Math.ceil(B.mhp * .3); if (f === 780) { B.burn = 31; B.burnD = 100000; } } });
    mark('r' + r);
  }
  HRT.ui('settings'); T.click('مكتوم'); T.click('مفعّل'); [...document.querySelectorAll('#ui input[type=range]')].forEach(i => { i.value = .5; i.oninput(); }); mark('volume'); HRT.close();
  HRT.ui('pause'); for (let i = 0; i < 60; i++) window.__frame(); mark('paused'); HRT.close();
  T.step = step;
}, { arg: { b }, audio: true });

module.exports = S;
