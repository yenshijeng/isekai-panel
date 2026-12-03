// 無瀏覽器測試：node tools/test.js
// 用假的 DOM 載入 data.js 與 index.html 內的程式，檢查地圖生成、魔物數值與一趟完整流程。
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');

function el() {
  const e = {
    innerHTML: '', textContent: '', value: '', _h: null, scrollTop: 0, dataset: {}, style: {}, width: 480, height: 300,
    classList: { add() {}, remove() {}, contains() { return false; } },
    addEventListener() {}, querySelector() { return null; }, select() {},
    getContext() { return ctx2d; }, toDataURL() { return 'data:,'; },
    closest() { return null; }, remove() {}
  };
  return e;
}
const ctx2d = new Proxy({}, { get(t, k) {
  if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
  if (k in t) return t[k];
  return () => {};
}, set(t, k, v) { t[k] = v; return true; } });
const els = {};
const timers = [];
const store = {};
const sandbox = {
  console, Math, JSON, Object, Array, String, Number, Date, parseInt, parseFloat, isNaN, Error, Float32Array, RegExp,
  document: { getElementById: id => els[id] || (els[id] = el()), createElement: () => el(), addEventListener() {} },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  setTimeout: fn => { timers.push(fn); return timers.length; }, clearTimeout() {},
  requestAnimationFrame() {}, addEventListener() {},
  btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'),
  unescape, escape, encodeURIComponent, decodeURIComponent
};
sandbox.window = sandbox; sandbox.parent = sandbox;
vm.createContext(sandbox);
function flush() { let n = 0; while (timers.length && n++ < 1000) timers.shift()(); }

vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), sandbox, { filename: 'data.js' });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = html.match(/<script>\n([\s\S]*?)<\/script>/);
if (!m) throw new Error('找不到內嵌程式');
vm.runInContext(m[1], sandbox, { filename: 'index.html<script>' });
const T = sandbox.__t, D = sandbox.ISK_DATA; T.bootNow(); flush();
const setup = process.env.SETUP || '';
if (setup) vm.runInContext(setup, Object.assign(sandbox, { T }));
const text = process.argv[2] || '';
process.stdout.write(text + '\n\n[[ISS]]' + JSON.stringify(T.compact()) + '[[/ISS]]' + T.tail());
