// M8-1 端對端：百層迷宮開放、入口圖、第 1 層戰鬥、老白楊、第 11 層傳送點、舊城鎮格子清除、新魔物圖（node tools/e2e_m76.js）
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path'),http=require('http');
const root=path.join(__dirname,'..');
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.webp')?'image/webp':'text/javascript; charset=utf-8'});r.end(d)})}).listen(8792);
let fail=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:420,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8792/');await p.waitForFunction(()=>window.__t&&window.__t.booted());
const shot=n=>p.screenshot({path:'/tmp/hy_'+n+'.png'});
await p.evaluate(()=>{const T=window.__t;let G=T.G();G.started=true;G.tourDone=true;G.name='測試';G.sex='男';T.fixSave();G=T.G();G.lv=22;G.guard[T.keeperIdx()]=1;G.roster.push({name:'伊瑟琳',bond:1,lv:20,jobs:{shrine:{lv:5,xp:0}},job:'shrine',gear:{},row:'b',state:'ok'});G.loc='pdeep';});
await p.evaluate(()=>{const T=window.__t;T.act2('autoSend');T.act2('autoSend')});await p.waitForTimeout(300);
await p.click('[data-tab="story"]');await p.waitForTimeout(400);
ok(await p.evaluate(()=>window.__t.hyOpen()),'百層迷宮開放');
ok(await p.evaluate(()=>!!document.querySelector('[data-act="goLoc"][data-a="pdeep"],[data-a="pdeep"]')||/百層迷宮入口/.test(document.body.innerText)),'珀蘭城出現百層迷宮入口');
const locImg=await p.evaluate(async()=>{const i=[...document.images].find(x=>/isk_loc_pdeep/.test(x.src));if(!i)return 'none';await i.decode().catch(()=>{});return i.naturalWidth});
ok(locImg>0,'入口地點圖載入（寬 '+locImg+'）');await shot('1story');
// 進第 1 層
await p.evaluate(()=>{[...document.querySelectorAll('[data-act="enterAsk"]')][0].click()});await p.waitForTimeout(300);await shot('2ask');
await p.evaluate(()=>{document.querySelector('[data-m="enter"]').click()});await p.waitForTimeout(800);
ok(await p.evaluate(()=>{const T=window.__t,G=T.G();return G.in&&T.D?true:G.in}),'進入百層迷宮第 1 層');
const sp=await p.evaluate(async()=>{const i=[...document.images].find(x=>/isk_loc_b1/.test(x.src));return i?i.naturalWidth:'none'});
// 戰鬥：用首領房的設定直接開打
const r=await p.evaluate(async()=>{const T=window.__t,G=T.G(),f=G.f,d=T.fd(f),m=d.feats.find(x=>x.type==='mon');T.startBattle({type:m.type,id:m.id,foes:m.foes,ctx:'dg'});await new Promise(r=>setTimeout(r,600));
 const imgs=[...document.images].filter(x=>/img\/en\//.test(x.src));for(const i of imgs)await i.decode().catch(()=>{});return {foes:m.foes,imgs:imgs.map(i=>i.src.split('/').pop().split('?')[0]+':'+i.naturalWidth)}});
console.log(JSON.stringify(r));ok(r.imgs.length&&r.imgs.every(s=>!/:0$/.test(s)),'戰鬥畫面的魔物圖都有載入');await shot('3battle');
const win=async()=>p.evaluate(async()=>{const T=window.__t;let n=0;while(T.BT()&&!T.BT().over&&n++<40){T.BT().foes.forEach(f=>{if(f.hp>0)f.hp=1});T.BT().party.forEach(u=>{u.hp=99999});const i=T.BT().foes.findIndex(x=>x.hp>0);if(i>=0)T.cmd('atk',i);await new Promise(r=>setTimeout(r,1500))}return T.BT()?T.BT().over:'gone'});
console.log('over',await win());await p.waitForTimeout(800);
ok(await p.evaluate(()=>!window.__t.BT()||window.__t.BT().over),'第 1 層戰鬥打完');await shot('4after');
// 首領：打倒第 1～10 層首領
await shot('4b');const btns=await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.innerText.trim()).filter(Boolean).slice(0,12));console.log(btns);
// 第 10 層首領：老白楊
await p.evaluate(()=>{const T=window.__t,G=T.G();for(let n=1;n<10;n++)G.guard[T.hyIdx(n)]=1;});
const bimg=await p.evaluate(async()=>{const T=window.__t,G=T.G(),f=T.hyIdx(10);T.ef(f,'start');const d=T.fd(f),bo=d.feats.find(x=>x.type==='boss');T.startBattle({type:'boss',id:bo.id,foes:bo.foes,ctx:'dg'});await new Promise(r=>setTimeout(r,700));const i=[...document.images].find(x=>/isk_e_poplar/.test(x.src));if(i)await i.decode().catch(()=>{});return i?i.naturalWidth:'none'});
ok(bimg>0,'老白楊的圖載入');await shot('5boss');console.log('boss over',await win());await p.waitForTimeout(1000);
const g=await p.evaluate(()=>{const T=window.__t,G=T.G();return {g10:!!G.guard[T.hyIdx(10)],lv:G.lv}});ok(g.g10,'老白楊打倒後記錄');
console.log(JSON.stringify(g));
const st=await p.evaluate(()=>{const T=window.__t;return T.startFloors('hy').map(f=>window.ISK_DATA.FL[f].n)});console.log(st);
// 回地面後到入口看傳送清單，進第 11 層
await shot('5b');console.log('modal:',await p.evaluate(()=>document.getElementById('modal').innerText.slice(0,120)));await p.evaluate(()=>{document.getElementById('modal').classList.remove('on');const T=window.__t,G=T.G();G.in=false;G.loc='pdeep';});await p.click('[data-tab="story"]');await p.waitForTimeout(300);
await p.evaluate(()=>{[...document.querySelectorAll('[data-act="enterAsk"]')][0].click()});await p.waitForTimeout(300);await shot('6ask');
const opts=await p.evaluate(()=>[...document.querySelectorAll('[data-m]')].map(b=>b.innerText.trim()));console.log(opts);ok(opts.some(t=>/第11層/.test(t)),'進入視窗有第 11 層');
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-m]')].find(b=>/第11層/.test(b.innerText));b.click()});await p.waitForTimeout(800);
const f11=await p.evaluate(()=>{const T=window.__t,G=T.G();return {in:G.in,n:window.ISK_DATA.FL[G.f].n,seen1:!!G.seen[T.hyIdx(1)]}});console.log(f11);ok(f11.in&&/第11層/.test(f11.n)&&!f11.seen1,'直接進第 11 層，白楊村走過的格子已清掉');
const r2=await p.evaluate(async()=>{const T=window.__t,G=T.G(),d=T.fd(G.f),m=d.feats.find(x=>x.type==='mon');T.startBattle({type:m.type,id:m.id,foes:m.foes,ctx:'dg'});await new Promise(r=>setTimeout(r,700));const imgs=[...document.images].filter(x=>/img\/en\//.test(x.src));for(const i of imgs)await i.decode().catch(()=>{});return imgs.map(i=>i.src.split('/').pop().split('?')[0]+':'+i.naturalWidth)});console.log(r2);ok(r2.length&&r2.every(s=>!/:0$/.test(s)),'鹽井鎮魔物圖載入');await shot('7salt');
ok(st.length===2&&/第11層/.test(st[1]),'打倒老白楊後，第 11 層出現在傳送清單');
console.log('errs',errs);ok(!errs.length,'沒有程式錯誤');
await b.close();srv.close();console.log(fail?'有 '+fail+' 項失敗':'全部通過')})();
