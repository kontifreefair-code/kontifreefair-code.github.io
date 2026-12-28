'use strict';
/* بيئة اختبار حتمية: خادم محلي + متصفح 844×390 بعشوائية ووقت ثابتين */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };

function serve(root) {
  root = path.resolve(root);
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() })));
}

function determinism({ storage, audio }) {
  let seed = 1234567;
  Math.random = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let now = 1790000000000, pnow = 1000;
  const RD = Date;
  window.Date = class extends RD { constructor(...a) { if (a.length === 0) super(now); else super(...a); } static now() { return now; } };
  performance.now = () => pnow;
  window.__advance = ms => { now += ms; pnow += ms; };
  /* حلقة اللعبة لا تعمل وحدها: يشغّلها الاختبار إطاراً إطاراً */
  const raf = [], timers = [];
  window.requestAnimationFrame = f => { raf.push(f); return raf.length; };
  window.cancelAnimationFrame = () => {};
  window.setInterval = f => { timers.push(f); return timers.length; };
  let frames = 0;
  window.__frame = () => { window.__advance(16.667); raf.splice(0).forEach(f => f(pnow)); if (++frames % 30 === 0) timers.forEach(f => f()); };
  window.AudioContext = undefined; window.webkitAudioContext = undefined;
  if (audio) {
    /* صوت وهمي يسجّل كل نغمة مجدولة ليُقارَن بين النسختين */
    let h = 0x811c9dc5, count = 0;
    const log = (...a) => { count++; const s = a.map(v => typeof v === 'number' ? v.toFixed(5) : String(v)).join(','); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } };
    window.__audio = () => ({ h: (h >>> 0).toString(16), n: count });
    const param = name => { const o = { _v: 0 }; Object.defineProperty(o, 'value', { get: () => o._v, set: v => { o._v = v; log(name, 'val', v); } }); for (const m of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues']) o[m] = (...a) => log(name, m, ...a); return o; };
    const node = kind => { const n = { kind, connect: d => log(kind, 'to', d && d.kind), disconnect: () => log(kind, 'off'), start: (...a) => log(kind, 'start', ...a), stop: (...a) => log(kind, 'stop', ...a), gain: param(kind + '.g'), frequency: param(kind + '.f'), Q: param(kind + '.q') }; Object.defineProperty(n, 'type', { set: v => log(kind, 'type', v) }); return n; };
    window.AudioContext = class { constructor() { this.state = 'running'; this.sampleRate = 4000; this.destination = { kind: 'out' }; } get currentTime() { return pnow / 1000; } createGain() { return node('gain'); } createOscillator() { return node('osc'); } createBiquadFilter() { return node('flt'); } createBufferSource() { return node('src'); } createDynamicsCompressor() { return node('cmp'); } createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d }; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } };
  }
  Element.prototype.requestFullscreen = undefined;
  const RI = window.Image; window.__imgs = [];
  window.Image = function (w, h) { const im = new RI(w, h); window.__imgs.push(im); return im; };
  window.Image.prototype = RI.prototype;
  if (storage && !sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); for (const k in storage) localStorage.setItem(k, storage[k]); }
}

async function open(gameDir, { storage = null, scale = 1, seeded = true, audio = false } = {}) {
  const server = await serve(gameDir);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: scale, hasTouch: true, isMobile: true, serviceWorkers: 'block', locale: 'ar' });
  await context.route('**/*', r => r.request().url().startsWith(server.url) || r.request().url().startsWith('data:') ? r.continue() : r.abort());
  if (seeded) await context.addInitScript(determinism, { storage, audio });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.stack || e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(server.url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.HRT, null, { timeout: 30000 });
  /* النسخة الجديدة تحمّل الصور عند الحاجة: نطلبها كلها قبل المقارنة */
  await page.evaluate(() => window.HRT.preload ? window.HRT.preload() : null);
  /* طبقات الخلفية تُنشأ عند الرسم: نسخنها في النسختين معاً كي تتساوى شروط المقارنة */
  await page.evaluate(() => { if (window.BGD) { window.__keep = window.BGD.flat().map(u => { const m = new Image(); m.src = u; return m; }); return Promise.all(window.__keep.map(m => m.decode())); } });
  await page.waitForFunction(() => (window.__imgs || []).every(i => !i.src || (i.complete && i.naturalWidth)), null, { timeout: 60000 });
  return { page, context, browser, errors, close: async () => { await browser.close(); server.close(); } };
}

module.exports = { open, serve };
