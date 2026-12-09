/* 產生版面規則 loader/rules.json（v1.5 起）：載入器改放 GitHub Pages，版面規則只放一小段載入片段（每 10 分鐘換一次快取參數）。
 * 之後改載入器只要 push，不必改版面規則。用法：node tools/build-rules.js，再用 role_patch_author_asset 整份存回。 */
var fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..'), out = path.join(root, 'loader/rules.json');
var BASE = 'https://yenshijeng.github.io/isekai-panel/';
var js = "this.onerror=null;window.IS_LOADER=1;if(!window.ISK&&!document.getElementById('is-ld')){var s=document.createElement('script');s.id='is-ld';s.src='" + BASE + "loader/loader.js?v='+Math.floor(Date.now()/600000);s.onload=function(){s.remove()};s.onerror=function(){s.remove()};document.head.appendChild(s)}";
var rules = [
  { id: 'is-panel', name: '探索手帳載入器（小片段，載入 Pages 上的 loader.js）', find: '[[IS_PANEL]]', replace: '<span hidden></span><img src="data:," alt="" style="display:none" onerror="' + js + '">', enabled: true },
  { id: 'is-state', name: '手帳資料摺疊', find: '/\\[\\[ISS\\]\\][\\s\\S]*?\\[\\[\\/ISS\\]\\]/g', replace: '📒 已附探索手帳資料', enabled: true },
  { id: 'is-tail', name: '隱藏手帳提醒句', find: '/（以上是探索手帳資料[\\s\\S]*）\\s*$/', replace: '', enabled: true },
  { id: 'is-fix', name: '補登說明摺疊', find: '/（這是【補登】回合[\\s\\S]*）\\s*$/', replace: '📒 已附補登說明', enabled: true },
  { id: 'is-ev', name: '藏起 AI 的 isk 事件區塊', find: '/```isk\\s*([\\s\\S]*?)```/g', replace: '<div class="is-ev" style="display:none">$1</div>', enabled: true }
];
var FACES = [
  ['greta', '葛蕾妲', '葛蕾妲', 'e0703f'], ['helga', '赫爾嘉', '赫爾嘉|赫尔嘉', 'b7804f'], ['isereen', '伊瑟琳', '伊瑟琳', 'cfd8e6'],
  ['misty', '蜜絲緹', '蜜絲緹|蜜丝缇', 'a46ad0'], ['audela', '奧黛菈', '奧黛菈|奥黛菈', '6b8ae0'], ['marlene', '瑪蓮', '瑪蓮|玛莲', 'c9a24a'],
  ['becky', '蓓姬', '蓓姬', '5aa67a'], ['dolly', '朵莉', '朵莉', '9ccc70'], ['kori', '柯芮', '柯芮', '7fae84'], ['nata', '娜塔', '娜塔', 'e09a5a'],
  ['bazel', '巴澤爾', '巴澤爾|巴泽尔', 'b8965f'], ['priest', '老祭司', '老祭司', 'c2baa8'], ['fanny', '汎妮', '汎妮', '7f97c8'],
  ['roderick', '羅德里克', '羅德里克|罗德里克', 'c4645a'], ['serein', '瑟雷恩', '瑟雷恩', 'e3cf8a'], ['ussa', '烏瑟', '烏瑟|乌瑟', 'a3a9b8']
];
FACES.forEach(function (f) {
  rules.push({ id: 'is-face-' + f[0], name: '對白頭像：' + f[1], find: '/<p class="hc-d"([^>]*)>【(' + f[2] + ')】/g',
    replace: '<p class="hc-d"$1><span style="display:flex;align-items:center;gap:8px;margin:8px 0 2px"><img src="' + BASE + 'img/face/isk_f_' + f[0] + '.webp" alt="" onerror="this.style.display=\'none\'" style="width:40px;height:40px;min-width:40px;border-radius:50%;object-fit:cover;border:2px solid #' + f[3] + '"><b style="color:#' + f[3] + ';letter-spacing:1px"><span style="font-size:0">【</span>$2<span style="font-size:0">】</span></b></span>', enabled: true });
});
fs.writeFileSync(out, JSON.stringify(rules, null, 1));
console.log('寫入 loader/rules.json', rules.length, '條', fs.statSync(out).size, 'bytes');
