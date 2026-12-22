(function(){
/* 異世界迷宮 探索手帳載入器 v1.7：v1.7 劇情頁：AI 沒用 <p> 包起來的段落也收進來（之前會整段漏掉）。v1.6 雲端存檔：同步碼備份在 LunaTalk 頁面（isk.cloud.code），通報對話時帶給面板（沒有就帶修仙、萬界的）。v1.5：改放 GitHub Pages，由版面規則的小片段載入（之後改載入器只要 push）。v1.5 修正：手機版挑錯對話元件（KeepAlive）、面板載入失敗說明、存檔備份到 LunaTalk 頁面、站內換卡重載。 */
if(window.ISK)return;
var URL_='https://yenshijeng.github.io/isekai-panel/',SEEN='is.embed.seen.v1',UIK='is.embed.ui.v1',OPN='[['+'ISS]]',CLS='[['+'/ISS]]';
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var BAK='isk.bak.v1';function bakGet(){return lg(BAK)||''}
function bakPut(code){try{if(!code){localStorage.removeItem(BAK);return}localStorage.setItem(BAK,code)}catch(e){}}
function djb(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h}
var waiting=false,wStart=0,gseen=0,ROLE=new window.URL(location.href).searchParams.get('roleId'),L0=window.luna,timer=null,gone=false,away=false,seen={},order=[],open=lg(UIK)==='open',first=lg(UIK)===null,frame=null,root=null,stat='待命',hint='',pend=0,storySig='',userCnt=-1,ready=false,wait={},armed=null,pre=null,REP=null,FM={},formSent='';
try{order=JSON.parse(lg(SEEN)||'[]')}catch(e){order=[]}
order.forEach(function(k){seen[k]=1});
function mark(k){if(seen[k])return;seen[k]=1;order.push(k);if(order.length>300)delete seen[order.shift()];ls(SEEN,JSON.stringify(order))}
var CSS='#is-root{position:fixed;z-index:9999;left:0;top:0;width:100%;height:100%;display:flex;flex-direction:column;background:#1c1914;overflow:hidden;font:14px/1.5 sans-serif}'+
'#is-root:not(.is-min):not(.is-fit){padding-bottom:env(safe-area-inset-bottom,0px)}#is-root:not(.is-fit) .is-hd{padding-top:calc(4px + env(safe-area-inset-top,0px));padding-left:calc(10px + env(safe-area-inset-left,0px));padding-right:calc(10px + env(safe-area-inset-right,0px))}'+
'#is-root *{box-sizing:border-box}#is-root.is-min{width:auto;height:auto;left:auto;right:10px;background:none;border:0;top:auto;bottom:120px;overflow:visible}'+
'.is-hd{display:flex;align-items:center;gap:8px;padding:4px 10px;background:#2a241b;color:#f0c66a;border-bottom:1px solid #4a3f2e}.is-hd b{white-space:nowrap}.is-hd span{flex:1;font-size:12px;color:#b3a58a;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'+
'.is-x{background:#352d21;border:1px solid #5c4d36;color:#f3e9d6;border-radius:6px;min-width:40px;height:32px;padding:0 10px;font-size:14px;cursor:pointer}'+
'#is-root iframe{flex:1;width:100%;border:0;background:#1c1914}'+
'.is-fab{min-width:58px;height:58px;padding:0 6px;border-radius:29px;background:#2a241b;border:2px solid #f0c66a;color:#f0c66a;font-size:22px;cursor:pointer;line-height:1;position:relative}.is-fab small{display:block;font-size:10px;color:#f3e9d6}.is-fab i{position:absolute;right:-4px;top:-4px;min-width:20px;height:20px;border-radius:10px;background:#c8503a;color:#fff;font:bold 12px/20px sans-serif;font-style:normal;text-align:center;padding:0 4px}'+
'.is-fab.is-spin{animation:isp 1.1s ease-in-out infinite}@keyframes isp{0%,100%{box-shadow:0 0 0 0 rgba(240,198,106,.7)}50%{box-shadow:0 0 0 10px rgba(240,198,106,0)}}.is-hd span.is-w{color:#ffd479}'+
'#is-root.is-fit{border-radius:16px;box-shadow:0 0 0 1px #4a3f2e}'+
'.is-fail{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);width:min(320px,86vw);background:#2a241b;border:1px solid #f0c66a;border-radius:10px;padding:14px;color:#f3e9d6;font:14px/1.6 sans-serif;text-align:center;z-index:2}.is-fail button{margin:8px 4px 0;background:#352d21;border:1px solid #f0c66a;color:#f0c66a;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}'+
'@media (max-width:700px){#is-root.is-min{right:10px;bottom:calc(90px + env(safe-area-inset-bottom,0px))}}';
function inputEl(){var a=[].slice.call(document.querySelectorAll('textarea.uni-textarea-textarea'));return a.filter(function(el){return el.offsetParent!==null||el.getClientRects().length>0})[0]||a[0]||null}
function fit(){if(!root)return;var r=null;if(open&&innerWidth>=900){try{var ta=inputEl(),m=document.querySelector('[data-lt="message"],.message-item');if(ta&&m){var a=ta;while(a&&!a.contains(m))a=a.parentElement;if(a&&a!==document.body&&a!==document.documentElement){var q=a.getBoundingClientRect();if(q.width>=480&&q.height>=300&&(q.left>=40||q.width<=innerWidth*0.92))r=q}}}catch(e){}}
var s=root.style;if(r){if(root.className.indexOf('is-fit')<0)root.className+=' is-fit';s.left=Math.round(r.left)+'px';s.top=Math.round(r.top)+'px';s.width=Math.round(r.width)+'px';s.height=Math.round(r.height)+'px'}else{s.left=s.top=s.width=s.height=''}}
function ui(){if(!root)return;root.className=open?'':'is-min';
var hd=root.querySelector('.is-hd'),fab=root.querySelector('.is-fab');
if(hd)hd.style.display=open?'flex':'none';
if(frame)frame.style.display=open?'block':'none';
try{fit()}catch(e){}
var sec=waiting?Math.floor((Date.now()-wStart)/1000):0;
if(fab){fab.style.display=open?'none':'block';fab.className='is-fab'+((waiting||hint)?' is-spin':'');fab.innerHTML=(waiting?'⏳<small>'+sec+'s</small>':'📒<small>'+(hint||'手帳')+'</small>')+(pend?'<i>'+pend+'</i>':'')}
var s=root.querySelector('.is-st');if(s){s.textContent=waiting?'⏳ '+(sec<20?'AI 回覆中… ':sec<60?'回應較慢，仍在等待… ':'等待很久了，可能卡住（可重新整理確認）… ')+sec+' 秒':stat;s.className='is-st'+(waiting?' is-w':'')}}
function wOn(){if(waiting)return;waiting=true;wStart=Date.now();ui();send({t:'busy',on:true})}
function wOff(){if(!waiting)return;waiting=false;ui();send({t:'busy',on:false})}
function setOpen(v){open=v;ls(UIK,v?'open':'min');if(v)pend=0;ui();if(v)watch()}
var wdT=0,failEl=null;function watch(){clearTimeout(wdT);if(ready)return;wdT=setTimeout(function(){if(ready||!open||!root)return;
if(!failEl){failEl=document.createElement('div');failEl.className='is-fail';failEl.innerHTML='探索手帳載入不出來。<br>可能是網路連不到 github.io（手帳放在那裡），或連線較慢。<br>可以改用行動網路，或把 DNS 改成 8.8.8.8 再試。<br><button data-f="retry">重試</button><button data-f="back">回聊天</button>';root.appendChild(failEl)}
failEl.style.display='block'},12000)}
function failHide(){clearTimeout(wdT);if(failEl)failEl.style.display='none'}
function send(m){try{frame.contentWindow.postMessage(Object.assign({lt:1},m),'*')}catch(e){}}
function fill(text,go,keep,safe){var ta=inputEl();
if(ta&&safe&&String(ta.value||'').trim()&&ta.value!==text)return '輸入框已有草稿，請先送出或清掉草稿再試';
if(!ta){try{navigator.clipboard.writeText(text)}catch(e){}return '找不到聊天輸入框，已改為複製到剪貼簿，請自行貼上'}
Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(ta,text);
ta.dispatchEvent(new Event('input',{bubbles:true}));
if(go){var clk=function(){var b=document.querySelector('[data-lt="send"]');if(b)b.click()};setTimeout(function(){clk();setTimeout(function(){try{if(ta.isConnected&&ta.value===text){clk();setTimeout(function(){try{if(ta.isConnected&&ta.value===text)send({t:'fillres',s:'沒有自動送出，內容已在聊天輸入框，請按送出'})}catch(e){}},1200)}}catch(e){}},1200)},150);if(!keep)setOpen(false);return keep?'已送出':'已送出，回到聊天'}
if(!keep)setOpen(false);return '已填入輸入框，請按送出'}
var RX=/"protocol"\s*:\s*"isekai\/v1"/;
function scan(){if(!ready)return;
var nodes=[].slice.call(document.querySelectorAll('pre code,.is-ev')).filter(function(c){return !root.contains(c)});
nodes.forEach(function(c){var t=c.textContent||'';if(t.indexOf(OPN)>=0)return;if(!RX.test(t)&&!((' '+(c.className||'')+' ').indexOf(' language-isk ')>=0&&/"type"\s*:/.test(t)))return;
var mm=c.closest('.message-item,[data-lt="message"]'),hd=mm?(mm.textContent||'').replace(/\s+/g,'').slice(0,160):'',k=djb(t)+':'+t.length+':'+djb(hd);if(seen[k]||wait[k])return;wait[k]=1;send({t:'events',id:k,text:t,body:bodyOf(mm)})})}
function bodyOf(mm){if(!mm)return '';try{var c=mm.cloneNode(true);[].forEach.call(c.querySelectorAll('pre,code,.is-ev,hc-form,.action-buttons,.message-actions,.thinking-panel'),function(x){x.remove()});var t=(c.textContent||'').replace(/\s+/g,' ');return t.length>9000?t.slice(-9000):t}catch(e){return ''}}
function loreAdd(A,t){var keys=(A.lk||[]).slice(),pool=A.pool||[];if(!pool.length)return{obj:A.obj,keys:keys};var x=String(t||'').replace(/[\u200b\s]/g,''),hit=pool.filter(function(e){return (e.a||[]).some(function(k){return k&&k.length>=2&&x.indexOf(k)>=0})}).slice(0,A.mx||6);if(!hit.length)return{obj:A.obj,keys:keys};
var o=JSON.parse(JSON.stringify(A.obj));hit.forEach(function(e){if(!Array.isArray(o[e.c]))o[e.c]=[];o[e.c].push(e.l);keys.push(e.k)});return{obj:o,keys:keys}}
function faceScan(){var ks=Object.keys(FM);if(!ks.length)return;[].forEach.call(document.querySelectorAll('.message-item p.hc-d,[data-lt="message"] p.hc-d'),function(p){if(root.contains(p)||p.querySelector('img'))return;var m=/^\s*【([^】\n]{1,12})】/.exec(p.textContent||'');if(!m)return;var n=m[1].replace(/\u200b/g,''),c=FM[n];if(!c||/[^a-z_]/.test(c))return;var h=p.innerHTML,i=h.indexOf('【'+m[1]+'】');if(i<0||h.slice(0,i).replace(/<[^>]*>/g,'').trim())return;
p.innerHTML=h.slice(0,i)+'<span style="display:flex;align-items:center;gap:8px;margin:8px 0 2px"><img src="'+URL_+'img/gen/isk_g_'+c+'.webp" alt="" onerror="this.style.display=\'none\'" style="width:40px;height:40px;min-width:40px;border-radius:50%;object-fit:cover;border:2px solid #b39b78"><b style="color:#b39b78;letter-spacing:1px"><span style="font-size:0">【</span>'+m[1]+'<span style="font-size:0">】</span></b></span>'+h.slice(i+m[1].length+2)})}
function msgs(sel){var a=[].slice.call(document.querySelectorAll(sel)).filter(function(m){return !root.contains(m)}),vs=function(e){return e.getClientRects().length>0},all=document.querySelectorAll('.message-item,[data-lt="message"]'),on=false;for(var i=0;i<all.length&&!on;i++)if(!root.contains(all[i])&&vs(all[i]))on=true;return on?a.filter(vs):a}
function blkTxt(el){var c=el.cloneNode(true);[].forEach.call(c.querySelectorAll('br'),function(b){b.replaceWith('\n')});return (c.textContent||'').replace(/\n{3,}/g,'\n\n').trim()}
function isDlg(t){var m0=t.match(/^[「『][^」』]*[」』]/);return (!!m0&&m0[0].length===t.length)||/^[^\s：:「」]{1,10}[：:]\s*[「『]/.test(t)}
function parseMsg(item){var rt=item.querySelector('.message-bubble')||item,out=[],buf='';
var SKIP='pre,.is-ev,hc-form,.action-buttons,.message-actions,.thinking-panel,#is-root,style,script';
function flush(){var t=buf.replace(/[ \t\u3000]*\n[ \t\u3000]*/g,'\n').trim();buf='';if(!t)return;t.split(/\n{2,}/).forEach(function(l){l=l.trim();if(l)out.push({k:isDlg(l)?'d':'p',t:l})})}
function one(el){var tg=el.tagName;
if(tg==='HC-BTN'){var t=blkTxt(el);if(t)out.push({k:'btn',s:(el.getAttribute('send')||t),t:t});return}
if(tg==='HC-COLLAPSE'){out.push({k:'col',h:el.getAttribute('title')||'',t:blkTxt(el)});return}
if(el.classList.contains('hc-hr')){out.push({k:'hr'});return}
if(el.classList.contains('hc-h1'))return;
var t2=blkTxt(el);if(!t2)return;
var c=el.classList,k=c.contains('hc-st')?'st':c.contains('hc-d')?'d':c.contains('hc-p')?'p':isDlg(t2)?'d':'p';out.push({k:k,t:t2})}
/* 依畫面順序走一遍：認得的段落照舊處理；沒有包在段落裡的文字（AI 漏了 <p>）也收進來，不再整段漏掉 */
function walk(n){[].forEach.call(n.childNodes,function(c){
if(c.nodeType===3){buf+=c.nodeValue;return}if(c.nodeType!==1)return;
if(c.matches(SKIP))return;
if(c.matches('p,hc-btn,hc-collapse,.hc-hr,li')){flush();one(c);return}
if(c.tagName==='BR'){buf+='\n';return}
var blk=/^(DIV|SECTION|ARTICLE|BLOCKQUOTE|UL|OL|H[1-6]|TABLE|HEADER|FOOTER)$/.test(c.tagName);if(blk)flush();walk(c);if(blk)flush()})}
walk(rt);flush();
return out}
function storyScan(){if(!ready)return;
var items=msgs('.message-item.is-ai.ai-message,[data-lt="message"][data-lt-role="ai"]').filter(function(m){return !m.classList.contains('is-system-only')&&!m.classList.contains('summary-message')});
var m=items[items.length-1];if(!m)return;
var bl=parseMsg(m);if(!bl.length)return;
var raw=(m.textContent||'');if(raw.length>9000)raw=raw.slice(-9000);
var sig=djb(JSON.stringify(bl))+':'+bl.length+':'+items.length;
if(sig!==storySig){storySig=sig;send({t:'story',id:sig,blocks:bl,busy:waiting,raw:raw})}}
function userWatch(){var us=msgs('.message-item.is-user,[data-lt="message"][data-lt-role="user"]'),n=us.length;
if(n&&ready){var ft=(us[0].innerText||'').slice(0,600);if(ft!==formSent&&/你的名字[：:]/.test(ft)){formSent=ft;send({t:'form',text:ft})}}
if(userCnt<0){userCnt=n;return}
if(userCnt===0&&n>0&&!open)setOpen(true);userCnt=n}
function cvWalkV(vn,d,o){if(!vn||d>400||typeof vn!=='object')return;if(vn.component){cvWalkI(vn.component,d+1,o);return}if(vn.suspense&&vn.suspense.activeBranch)cvWalkV(vn.suspense.activeBranch,d+1,o);if(Array.isArray(vn.children))for(var i=0;i<vn.children.length;i++)cvWalkV(vn.children[i],d+1,o)}
function cvWalkI(ins,d,o){if(!ins||d>400)return;var n=ins.type&&(ins.type.name||ins.type.__name);if(n==='rw-chatDetail'&&ins.props&&ins.props.conversationId)o.push(ins);cvWalkV(ins.subTree,d+1,o)}
function convVue(){try{var a=document.querySelector('#app'),r=a&&a.__vue_app__&&a.__vue_app__._instance;if(!r)return '';var o=[];cvWalkI(r,0,o);if(!o.length)return '';var ok=function(x){if(x.isDeactivated||x.isUnmounted)return false;var rid=x.props&&x.props.roleId;if(rid&&ROLE&&String(rid)!==ROLE)return false;return true};var seeE=function(x){var el=x.subTree&&x.subTree.el;if(!el||!el.isConnected)return false;var n=el.nodeType===1?el:el.parentElement;return !!n&&n.getClientRects().length>0};var c=o.filter(ok),v=c.filter(seeE);var pick=v[v.length-1]||c[c.length-1];if(!pick)return '';var id=String(pick.props.conversationId);if(id)window.__iskVueLast=id;return id}catch(e){return ''}}
function netHook(){if(window.__iskNetHook)return;window.__iskNetHook=1;var P=XMLHttpRequest.prototype,O=P.open,S=P.send,re=/conversation[_-]?id["']?\s*[:=]\s*["']?([0-9a-f-]{36})/i;function rec(id){if(id){var cv=convVue()||window.__iskVueLast||'';window.__iskNet={id:id,vue:cv,at:Date.now()}}}P.open=function(m,u){this.__isku=String(u||'');return O.apply(this,arguments)};P.send=function(b){var x=this,u=x.__isku||'';try{if(u.indexOf('/role/loadConversation')>=0){var m=(u+' '+(typeof b==='string'?b:'')).match(re);if(m)rec(m[1])}else if(u.indexOf('/conversation/saveAndStartNew')>=0){x.addEventListener('load',function(){try{var t=String(x.responseText||''),j=JSON.parse(t),d=j&&(j.data||j.result)||{},id=d.conversationId||(t.match(re)||[])[1];rec(id)}catch(e){}})}}catch(e){}return S.apply(this,arguments)}}
function convId(){var v=convVue(),n=window.__iskNet;if(n&&n.id&&n.vue===v)return n.id;return v}
var cvLast=null,cvPrev='',cvN=0;function convWatch(force){if(!ready)return;var ai=msgs('.message-item.is-ai,[data-lt="message"][data-lt-role="ai"]').length;if(!ai)return;var id=convId(),u=msgs('.message-item.is-user,[data-lt="message"][data-lt-role="user"]').length,k=id+'|'+(u>0?1:0);if(k!==cvPrev){cvPrev=k;cvN=0}cvN++;if(cvN<2)return;if(!force&&k===cvLast)return;cvLast=k;send({t:'conv',id:id,u:u,role:ROLE,bak:bakGet(),cloud:lg('isk.cloud.code')||lg('xx.cloud.code')||lg('sim.cloud.code')||''})}
function onMsg(e){var d=e.data;if(!d||d.lt!==1||!frame||e.source!==frame.contentWindow)return;
if(d.t==='hello'){ready=true;failHide();send({t:'stat',s:stat});cvLast=null;storySig='';setTimeout(storyScan,300);setTimeout(function(){convWatch(true)},1200)}
else if(d.t==='min')setOpen(false);
else if(d.t==='bak')bakPut(d.code);
else if(d.t==='cloud'){if(d.code)ls('isk.cloud.code',d.code);else try{localStorage.removeItem('isk.cloud.code')}catch(e){}}
else if(d.t==='hint'){hint=d.s||'';ui()}
else if(d.t==='want'){if(d.open&&!open)setOpen(true)}
else if(d.t==='fill')send({t:'fillres',s:fill(d.text,d.send,d.keep,d.safe)});
else if(d.t==='armRepair'){REP=d.tail?{tail:String(d.tail)}:null}
else if(d.t==='arm'){if(d.fm&&typeof d.fm==='object')FM=d.fm;armed=d.off?null:{obj:d.obj,tail:d.tail,pool:Array.isArray(d.pool)?d.pool:[],lk:Array.isArray(d.lk)?d.lk:[],mx:d.mx|0||6};if(d.off)REP=null}
else if(d.t==='pre'){pre={obj:d.obj,tail:d.tail}}
else if(d.t==='ingested'){delete wait[d.id];
if(d.status==='later')return;
if(d.status==='nosave'){stat='有新的手帳資料，請先在探索手帳完成啟用';ui();return}
mark(d.id);var n=new Date();stat='最近更新 '+('0'+n.getHours()).slice(-2)+':'+('0'+n.getMinutes()).slice(-2)+(d.msg?'｜'+d.msg:'');
send({t:'stat',s:stat});if(!open&&d.notify!==false)pend++;ui()}}
window.addEventListener('message',onMsg);window.addEventListener('resize',function(){try{fit()}catch(e){}});
function rearm(){var n=0,t=setInterval(function(){if(window.ISK||++n>40){clearInterval(t);return}
var im=[].slice.call(document.querySelectorAll('img[onerror*="IS_LOADER"],img[onerror*="XX_LOADER"],img[onerror*="SIM_MODE"]')).filter(function(i){var p=i.parentElement;return i.isConnected&&p&&p.getClientRects().length>0});
if(!im.length)return;clearInterval(t);var i=im[im.length-1],h=i.getAttribute('onerror');i.removeAttribute('onerror');i.setAttribute('onerror',h);i.src='data:,'+Date.now()},500)}
function dispose(){if(gone)return;gone=true;try{var ld=document.getElementById('is-ld');if(ld)ld.remove()}catch(e){}clearTimeout(wdT);clearInterval(timer);window.removeEventListener('message',onMsg);armed=null;REP=null;try{if(L0&&L0.beforeSend)L0.beforeSend(null)}catch(e){}try{root&&root.remove()}catch(e){}if(window.ISK&&window.ISK.dispose===dispose)delete window.ISK}
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
root=document.createElement('div');root.id='is-root';
root.innerHTML='<div class="is-hd"><b>📒 探索手帳</b><span class="is-st"></span><button class="is-x" data-a="min">回聊天</button></div><button class="is-fab" data-a="open"></button>';
frame=document.createElement('iframe');frame.setAttribute('title','isekai-panel');frame.src=URL_+(URL_.indexOf('?')<0?'?':'&')+'_='+Date.now();
root.insertBefore(frame,root.querySelector('.is-fab'));
root.addEventListener('click',function(e){var f=e.target.closest('[data-f]');if(f){failHide();if(f.getAttribute('data-f')==='back')setOpen(false);else{ready=false;frame.src=URL_+(URL_.indexOf('?')<0?'?':'&')+'_='+Date.now();watch()}return}var a=e.target.closest('[data-a]');if(!a)return;setOpen(a.dataset.a==='open')});
document.body.appendChild(root);if(first)setOpen(true);ui();if(open)watch();try{netHook()}catch(e){}
window.ISK={ver:'1.7',dispose:dispose};
try{if(window.luna){
if(typeof luna.beforeSend==='function')luna.beforeSend(function(t){try{
if(typeof t!=='string'||!t.trim()||t.indexOf(OPN)>=0)return t;
if(REP&&armed&&/^\s*【補登】/.test(t)){send({t:'repair'});wOn();return t+'\n'+REP.tail}
var fm=/^\s*你的名字[：:]/.test(t);if(fm)send({t:'form',text:t});var A=armed||(fm?pre:null);if(!A)return t;
var L=loreAdd(A,t),out=t+'\n\n'+OPN+JSON.stringify(L.obj)+CLS+A.tail;send({t:'consumed',lore:L.keys});wOn();return out}catch(e){return t}});
if(typeof luna.on==='function')luna.on('dispose',dispose);
if(typeof luna.on==='function')try{luna.on('conversation:switch',function(){cvLast=null;formSent='';userCnt=-1;setTimeout(function(){convWatch(true)},600)})}catch(e){}
if(typeof luna.on==='function')luna.on('message:done',function(){wOff();setTimeout(function(){try{scan();storyScan()}catch(e){}},300)})}}catch(e){}
function thinking(){try{var L=document.querySelectorAll('uni-text span');for(var i=L.length-1;i>=0;i--){if((L[i].textContent||'').trim()==='思考'+'中')return true}}catch(e){}return false}
timer=setInterval(function(){try{var r=new window.URL(location.href).searchParams.get('roleId');if(r&&ROLE&&r!==ROLE){dispose();rearm();return}
if(!r){if(!away){away=true;if(root)root.style.display='none'}return}
if(away){away=false;cvLast=null;storySig='';userCnt=-1}
if(root)root.style.display=location.pathname.indexOf('historySelect')<0?'':'none';
fit();if(!root.isConnected){dispose();return}
var g=document.body.innerText.indexOf('正在'+'回覆')>=0||thinking()||!!document.querySelector('[data-lt="send"].is-stop');if(g){gseen=Date.now();wOn()}else if(waiting&&Date.now()-gseen>2500&&Date.now()-wStart>3000)wOff();if(waiting)ui();
if(!document.hidden){scan();storyScan();userWatch();convWatch();try{faceScan()}catch(e){}}}catch(e){}},1000);
})();
