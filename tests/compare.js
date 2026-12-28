'use strict';
/* الاستعمال: node tests/compare.js baseline.json new.json  — يفشل عند أول اختلاف في السلوك أو الصورة */
const fs = require('fs');
const [a, b] = process.argv.slice(2, 4).map(f => JSON.parse(fs.readFileSync(f)));
let bad = 0, n = 0;
for (const name of Object.keys(a)) {
  if (!b[name]) continue;
  const x = a[name], y = b[name], len = Math.max(x.log.length, y.log.length);
  let diff = null;
  for (let i = 0; i < len; i++) {
    const p = x.log[i] || {}, q = y.log[i] || {};
    const keys = ['label', 's', 'c', 'd', 'm'].filter(k => p[k] !== q[k]);
    if (keys.length) { diff = { i, keys, was: p, now: q }; break; }
    n++;
  }
  if (!diff && y.errors.length !== x.errors.length) diff = { errors: y.errors.slice(0, 3) };
  if (diff) { bad++; const short = o => o && JSON.stringify(o, (k, v) => typeof v === 'string' && v.length > 160 ? v.slice(0, 160) + '…' : v); console.log(`✗ ${name}: ${short(diff)}`); }
}
console.log(`${bad ? '✗' : '✓'} ${Object.keys(b).length} سيناريو، ${n} بصمة متطابقة، ${bad} مختلف`);
process.exit(bad ? 1 : 0);
