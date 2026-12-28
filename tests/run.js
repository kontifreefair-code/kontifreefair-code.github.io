'use strict';
/* الاستعمال:  node tests/run.js <مجلد اللعبة> <ملف النتائج.json> [--only=regex] [--jobs=4] */
const fs = require('fs'), os = require('os');
const { open } = require('./env');
const install = require('./driver');
const S = require('./scenarios');

async function runOne(dir, sc) {
  const env = await open(dir, { storage: sc.storage || null, audio: !!sc.audio });
  try {
    await env.page.evaluate(install);
    let fail = null;
    try { await env.page.evaluate(sc.fn, sc.arg); } catch (e) { fail = String(e.message).split('\n')[0]; }
    const log = await env.page.evaluate(() => window.__t.log);
    const gameErr = await env.page.evaluate(() => HRT.get().err.map(String));
    return { log, errors: env.errors.concat(gameErr), fail };
  } finally { await env.close(); }
}

(async () => {
  const [dir, out] = process.argv.slice(2);
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  const jobs = +((process.argv.find(a => a.startsWith('--jobs=')) || '').slice(7)) || Math.max(1, Math.min(6, os.cpus().length - 1));
  const list = S.filter(s => !only || new RegExp(only).test(s.name));
  const res = {}; let i = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: jobs }, async () => {
    while (i < list.length) {
      const sc = list[i++];
      res[sc.name] = await runOne(dir, sc);
      const r = res[sc.name];
      console.log(`${sc.name.padEnd(22)} ${String(r.log.length).padStart(4)} بصمة  أخطاء:${r.errors.length}${r.fail ? '  فشل: ' + r.fail : ''}`);
    }
  }));
  fs.writeFileSync(out, JSON.stringify(res));
  console.log(`انتهى في ${((Date.now() - t0) / 1000).toFixed(0)}ث`);
})();
