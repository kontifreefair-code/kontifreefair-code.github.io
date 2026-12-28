'use strict';
/* يتأكد أن معرّفات الصناديق والأسرار والزعماء والرسائل والشظايا لم تُحذف: node tests/ids.js <مجلد اللعبة> [--write] */
const fs = require('fs'), path = require('path');
const { open } = require('./env');
(async () => {
  const env = await open(process.argv[2]);
  const ids = await env.page.evaluate(async () => {
    const q = s => document.querySelector(s);
    [...document.querySelectorAll('#ui button')].find(b => b.textContent.includes('لعبة جديدة')).click();
    [...document.querySelectorAll('#ui button')].find(b => b.textContent.includes('ابدأ هنا')).click();
    const w = HRT.world();
    const list = (a, f) => a.map(f).sort();
    return { chests: list(w.chests, c => c.id), secrets: list(w.secrets, s => s.id), notes: list(w.notes, n => n.id), shards: list(w.shards, s => s.reg), bosses: list(w.arenas, a => a.boss), benches: list(w.benches, b => b.reg), altars: list(w.altars, a => a.id || a.reg), npcs: list(w.npcs, n => n.d.id) };
  });
  await env.close();
  const file = path.join(__dirname, 'ids.json');
  if (process.argv.includes('--write')) { fs.writeFileSync(file, JSON.stringify(ids)); console.log('كُتبت', Object.entries(ids).map(([k, v]) => k + ':' + v.length).join(' ')); return; }
  const want = JSON.parse(fs.readFileSync(file)); let bad = 0;
  for (const k in want) { const have = new Set(ids[k].map(String)); const miss = want[k].filter(x => !have.has(String(x))); if (miss.length) { bad++; console.log('✗ مفقود من ' + k + ': ' + miss.join(', ')); } }
  console.log(bad ? '✗ معرّفات مفقودة' : '✓ كل المعرّفات الأصلية موجودة'); process.exit(bad ? 1 : 0);
})();
