
// ===== M7 雲端存檔（共用模組 vendor/lt-cloud.js，正本在 sim-panel）與等級排行榜 =====
// 雲端：同步碼一組通用所有卡（和萬界、修仙共用）；紀錄依卡片 roleId 分開。這個對話在雲端的鍵＝conv:<平台對話編號>。
// 存檔後約 10 秒自動上傳，離開頁面時立刻送；別台玩過會跳出並排比較。
var CROLE='',CCONV='',CCHK={};
var CST={get:function(k){return Promise.resolve().then(function(){var t=KS.get('isk.cl.'+k);return t==null?null:JSON.parse(t)})},
 set:function(k,v){try{KS.set('isk.cl.'+k,JSON.stringify(v))}catch(e){}return Promise.resolve()},del:function(k){KS.del('isk.cl.'+k);return Promise.resolve()}};
var CL=window.LTCloud?LTCloud.create({game:'isekai',store:CST,role:function(){return CROLE}}):null;
var ZP='SZ1.';
function zb64(u8){var s='',i,n=0x8000;for(i=0;i<u8.length;i+=n)s+=String.fromCharCode.apply(null,u8.subarray(i,i+n));return btoa(s)}
function zun64(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function zpipe(u8,T){return new Response(new Blob([u8]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function zExp(o){var j=JSON.stringify(o);if(typeof CompressionStream==='undefined')return Promise.resolve(btoa(unescape(encodeURIComponent(j))));
 return zpipe(new TextEncoder().encode(j),CompressionStream).then(function(u){return ZP+zb64(u)}).catch(function(){return btoa(unescape(encodeURIComponent(j)))})}
function zImp(c){c=String(c||'').replace(/\s+/g,'');if(c.indexOf(ZP)!==0)return Promise.resolve().then(function(){return JSON.parse(decodeURIComponent(escape(atob(c))))});
 if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('這個瀏覽器不能讀壓縮存檔'));
 return zpipe(zun64(c.slice(ZP.length)),DecompressionStream).then(function(u){return JSON.parse(new TextDecoder().decode(u))})}
function ckey(){return'conv:'+(G.conv||CCONV)}
function clLabel(o){return(o.name||'？')+'・第 '+(o.day||1)+' 天・Lv.'+(o.lv||1)}
function when(t){try{return new Date(t).toLocaleString('zh-TW',{hour12:false})}catch(e){return''}}
var cs={st:'',t:0,sig:'',sigKey:'',remote:null,busy:false,msg:'',pre:null},clAuto=KS.get('isk.cl.auto')!=='0';
if(CL)CL.load().then(function(){chips()});
function clReady(){return!!(CL&&CL.code()&&G.started&&G.conv&&CROLE)}
function clStText(){if(!CL||!CL.code())return'';return{'':clAuto?'':'（自動上傳已關閉）',wait:'有新進度，稍後上傳',up:'上傳中…',ok:'已同步',err:'上次上傳失敗：'+cs.msg+'（下次存檔會再試）',conflict:'雲端和這台的進度不一樣，自動上傳暫停（按上方 ☁ 選擇）'}[cs.st]||''}
function clChip(){if(!CL||!CL.code())return'';return'<span class="chip'+(cs.st==='conflict'||cs.st==='err'?' bad':'')+'" data-act="clChip" title="雲端存檔：'+esc(clStText()||(clAuto?'自動上傳已開啟':'自動上傳已關閉'))+'" style="cursor:pointer">'+({wait:'☁ …',up:'☁ ↑',ok:'☁ ✓',err:'☁ ✕',conflict:'☁ ⚠'}[cs.st]||'☁')+'</span>'}
function clMark(st,msg){cs.st=st;cs.msg=msg||'';try{chips()}catch(e){}var t=$('cl-st');if(t)t.textContent=clStText()}
function setCloud(c){clearTimeout(cs.t);cs.t=0;cs.pre=null;cs.sig='';cs.sigKey='';cs.remote=null;cs.st='';CCHK={};return CL.setCode(c).then(function(){post({t:'cloud',code:CL.code()});clMark('')})}
/* 載入器每次通報對話時帶來 LunaTalk 頁面那份同步碼（沒有就是修仙、萬界的）：面板沒有就用它；面板有、頁面沒有或不同，就把面板的寫過去 */
function cloudHost(h){if(!CL)return;CL.load().then(function(c){var hc=LTCloud.norm(h);if(!c&&hc){CL.setCode(hc).then(function(){clMark(cs.st);post({t:'cloud',code:hc});clCheck()});return}if(c&&hc!==c)post({t:'cloud',code:c})})}
function atKey(k,role){return'at.'+(role||CROLE)+'.'+k}
function syncAt(k,role,sa){if(sa)CST.set(atKey(k,role),sa)}
function cloudSoon(now){if(!clAuto||!clReady()||cs.st==='conflict')return;clearTimeout(cs.t);if(cs.st!=='up')clMark('wait');cs.t=setTimeout(function(){cloudAuto()},now?50:(window.LT_CLOUD_DELAY||10000));if(!now)cloudPrep()}
/* 先準備好要上傳的內容：離開頁面時來不及壓縮，只能直接送 */
function cloudPrep(){if(!clReady())return;var snap=JSON.parse(JSON.stringify(G)),sa=G.savedAt,k=ckey(),role=CROLE,label=clLabel(G);cs.pre=null;
 zExp(snap).then(function(code){CL.ver(k,role).then(function(base){if(G.savedAt===sa&&k===ckey())cs.pre={k:k,role:role,label:label,sa:sa,code:code,base:base}})})}
function cloudDone(r,k,role,code,sa){if(r.ok){CL.setVer(k,r.body.ver,role);syncAt(k,role,sa);if(k===ckey()){cs.sig=code;cs.sigKey=k;clMark('ok')}return}
 if(k!==ckey())return;if(r.err==='conflict'){cs.remote=r.body.remote;clMark('conflict');return}clMark('err',LTCloud.msg(r.err))}
function cloudAuto(keep){clearTimeout(cs.t);cs.t=0;if(!clReady())return;if(cs.busy){cs.t=setTimeout(function(){cloudAuto()},3000);return}
 var snap=JSON.parse(JSON.stringify(G)),sa=G.savedAt,k=ckey(),role=CROLE,label=clLabel(G);cs.busy=true;cs.pre=null;clMark('up');var fin=function(){cs.busy=false};
 zExp(snap).then(function(code){if(code===cs.sig&&k===cs.sigKey){fin();clMark('ok');return}
  CL.ver(k,role).then(function(base){var go=function(b0){return CL.put(k,{base:b0,label:label,uSeen:0,data:code},{role:role,keep:keep})};
   return go(base).then(function(r){if(!r.ok&&r.err==='conflict'&&r.body&&!r.body.remote)return go(0);return r})})
  .then(function(r){fin();cloudDone(r,k,role,code,sa)},function(){fin();if(k===ckey())clMark('err',LTCloud.msg('net'))})})}
function cloudFlush(){if(!(cs.t&&cs.st==='wait'))return;var p=cs.pre;if(!p||cs.busy||p.sa!==G.savedAt||p.k!==ckey()||!clReady()){cloudAuto(true);return}
 clearTimeout(cs.t);cs.t=0;cs.pre=null;cs.busy=true;clMark('up');var go=function(b0){return CL.put(p.k,{base:b0,label:p.label,uSeen:0,data:p.code},{role:p.role,keep:true})};
 go(p.base).then(function(r){if(!r.ok&&r.err==='conflict'&&r.body&&!r.body.remote)return go(0);return r}).then(function(r){cs.busy=false;cloudDone(r,p.k,p.role,p.code,p.sa)},function(){cs.busy=false;if(p.k===ckey())clMark('err',LTCloud.msg('net'))})}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')cloudFlush()});window.addEventListener('pagehide',cloudFlush);
/* 換對話：上一個對話還有沒送的進度就先送 */
function cloudSwitch(){if(cs.t&&cs.st==='wait'&&clReady())cloudAuto();else clearTimeout(cs.t);cs.t=0;cs.sig='';cs.sigKey='';cs.remote=null;cs.pre=null;clMark('')}
/* 打開對話時：雲端那份和這台上次同步的不同（別的裝置玩過）→ 並排比較；這台沒開局而雲端有 → 問要不要載入 */
function clCheck(){if(!CL||!CL.code()||!CROLE||!(G.conv||CCONV))return;var k=ckey();
 CL.list().then(function(r){if(!r.ok||k!==ckey())return;var x=(r.body.items||[]).filter(function(i){return i.key===k})[0];
  if(!G.started){if(x)modal('<h3>☁ 雲端有這個對話的進度</h3><div class="mut">'+esc(x.label||'')+'（'+esc(when(x.updated))+'）</div><button class="btn amb wide" data-act="clLoad" data-arg="'+esc(k)+'">載入雲端的進度</button><button class="btn wide" data-m="close">先不要</button>');return}
  if(!x){clMark('');if(clAuto)cloudSoon(true);return}
  CL.ver(k).then(function(base){if(k!==ckey())return;
   if(x.ver===base){CST.get(atKey(k)).then(function(a){if(k!==ckey())return;if(clAuto&&G.savedAt&&(a||0)<G.savedAt)cloudSoon(true);else clMark('ok')});return}
   cs.remote=x;clMark('conflict');if(!$('modal').classList.contains('on'))openConflict()})})}
function openConflict(){var rm=cs.remote;if(!rm){setTab('sys');return}var k=ckey();modal('<h3>雲端和這台的進度不一樣</h3><div class="mut">讀取雲端那份來比較…</div>');
 CL.get(k).then(function(r){if(k!==ckey())return;if(!r.ok)return conflictView(rm,null,null);zImp(r.body.data).then(function(o){conflictView(rm,r.body,o&&o.v===1?o:null)},function(){conflictView(rm,r.body,null)})})}
function conflictView(rm,body,cl){if(!$('modal').classList.contains('on'))return;var me=G,tag=function(on,t){return on?' <span class="chip" style="font-size:11px">'+t+'</span>':''};
 var tMe=me.savedAt||0,tCl=(cl&&cl.savedAt)||(body&&body.updated)||rm.updated||0,newer=tMe&&tCl?(tMe>tCl?'me':tCl>tMe?'cl':''):'';
 var pMe=(me.tn|0)*1000+(me.day|0),pCl=cl?(cl.tn|0)*1000+(cl.day|0):-1,more=cl&&pMe!==pCl?(pMe>pCl?'me':'cl'):'';
 var row=function(h,a,b){return'<tr><th style="text-align:left;padding:3px 6px">'+h+'</th><td style="padding:3px 6px">'+a+'</td><td style="padding:3px 6px">'+b+'</td></tr>'};
 var v=function(o,f){return o?esc(f(o)):'—'};
 var tbl='<table style="width:100%;font-size:13px;border-collapse:collapse"><tr><th></th><th>☁ 雲端'+tag(newer==='cl','較新')+tag(more==='cl','進度較多')+'</th><th>💻 這台'+tag(newer==='me','較新')+tag(more==='me','進度較多')+'</th></tr>'+
  row('角色',v(cl,function(o){return(o.name||'？')+' Lv.'+(o.lv||1)}),v(me,function(o){return(o.name||'？')+' Lv.'+(o.lv||1)}))+
  row('最後存檔',tCl?esc(when(tCl)):'—',tMe?esc(when(tMe)):'不明')+
  row('遊戲內',v(cl,function(o){return'第 '+(o.day||1)+' 天・'+(LOC[o.loc]||'')}),v(me,function(o){return'第 '+(o.day||1)+' 天・'+(LOC[o.loc]||'')}))+
  row('送出的回合',v(cl,function(o){return(o.tn|0)+' 回合'}),v(me,function(o){return(o.tn|0)+' 回合'}))+
  row('納爾',v(cl,function(o){return o.pts|0}),v(me,function(o){return o.pts|0}))+
  row('同伴',v(cl,function(o){return(o.roster||[]).length+' 位'}),v(me,function(o){return(o.roster||[]).length+' 位'}))+'</table>';
 var hint=newer?(newer==='cl'?'雲端那份比較新（別的裝置後來又玩過）。':'這台的比較新（雲端那份是比較早上傳的）。'):'分不出哪一份比較新，請看內容決定。';
 if(newer&&more&&newer!==more)hint+='不過<b>'+(more==='cl'?'雲端':'這台')+'</b>那份玩得比較多，可能另一份被回溯過，請確認。';
 var ver=body&&body.ver||rm.ver;CS_VER=ver;
 modal('<h3>雲端和這台的進度不一樣</h3><div class="mut">這個對話在別的裝置玩過。'+hint+'</div>'+tbl+'<button class="btn wide'+(newer!=='me'?' amb':'')+'" data-act="clUseCloud">用雲端的進度</button><button class="btn wide'+(newer==='me'?' amb':'')+'" data-act="clUseMine">用這台的進度（覆蓋雲端）</button><button class="btn wide" data-m="close">先不要決定</button><div class="mut">不決定的話，這個對話暫停自動上傳。用雲端的進度時，這台原本的進度會備份到「還原清除進度前的備份」。</div>')}
var CS_VER=0,clBusy=false;
function cloudUp(){if(!G.started)return toast('還沒啟用探索手帳');if(!G.conv)return toast('讀不到對話編號，不能上傳');if(!CROLE)return toast(LTCloud.msg('no_role'));if(clBusy)return;clBusy=true;
 var k=ckey(),label=clLabel(G),sa=G.savedAt;
 var put=function(code,base){return CL.put(k,{base:base,label:label,data:code}).then(function(r){
  if(r.ok){CL.setVer(k,r.body.ver);syncAt(k,CROLE,sa);cs.sig=code;cs.sigKey=k;cs.remote=null;clearTimeout(cs.t);cs.t=0;clMark('ok');toast('已上傳到雲端：'+label);return}
  if(r.err==='conflict'){var rm=r.body&&r.body.remote;if(!rm)return put(code,0);if(confirm('雲端已經有這個對話比較新的進度：\n'+(rm.label||'')+'（'+when(rm.updated)+'）\n\n要用這台的進度覆蓋它嗎？'))return put(code,rm.ver);toast('沒有上傳。可以先「從雲端載入這個對話」');return}
  toast(LTCloud.msg(r.err))})};
 CL.ver(k).then(function(base){return zExp(JSON.parse(JSON.stringify(G))).then(function(code){return put(code,base)})}).then(function(){clBusy=false},function(){clBusy=false})}
/* 讀一份雲端存檔接到這個對話。k 可以是別的對話的（換裝置開新對話時接續） */
function cloudLoad(k,noAsk){if(clBusy)return;clBusy=true;var done=function(){clBusy=false};
 CL.get(k).then(function(r){if(!r.ok){toast(r.err==='not_found'?'雲端沒有這份存檔':LTCloud.msg(r.err));return done()}var b=r.body;
  zImp(b.data).then(function(o){if(!o||o.v!==1)throw 0;
   if(G.started&&!noAsk&&!confirm('要用雲端的進度取代目前手帳裡的進度嗎？\n雲端：'+(b.label||o.name)+'（'+when(b.updated)+'）'))return done();
   bakNow();clearTimeout(cs.t);cs.t=0;cs.pre=null;var cv=G.conv||CCONV,same=k===('conv:'+cv);
   adopt(o);G.conv=cv;if(!same){G.turns=0;G.turnsAtStory=0;loreReset()}if(G.in){CUR=makeCur(G.f);snapView()}persist();closeModal();render();
   if(same){CL.setVer(k,b.ver);clearTimeout(cs.t);cs.t=0;cs.pre=null;syncAt(k,CROLE,G.savedAt);cs.remote=null;cs.sig='';clMark('ok');toast('已從雲端載入：'+(o.name||''))}
   else toast('已從雲端載入：'+(o.name||'')+'。新對話的 AI 不記得之前的劇情，可以到 ☰ 系統頁按「接續進度」請 AI 交代現況');
   done()}).catch(function(){toast('雲端存檔無法讀取');done()})})}
function cloudListHtml(items,pick){if(!items.length)return'<div class="mut">這張卡在雲端還沒有存檔。</div>';
 return items.map(function(x){return'<div class="row" style="align-items:center"><span>'+esc(x.label||x.key)+(x.key===ckey()?' <small>（這個對話）</small>':'')+'<br><small class="mut">'+esc(when(x.updated))+'</small></span><span style="white-space:nowrap"><button class="btn sm'+(pick?' amb':'')+'" data-act="clLoad" data-arg="'+esc(x.key)+'">載入</button>'+(pick?'':'<button class="btn sm" data-act="clDel" data-arg="'+esc(x.key)+'">刪除</button>')+'</span></div>'}).join('')+'<div class="mut">「載入」會把那份進度接到這個對話。</div>'}
function cloudList(pick){var box=$(pick?'cl-pick':'cl-list');if(!box)return;box.innerHTML='<div class="mut">讀取中…</div>';
 CL.list().then(function(r){var bx=$(pick?'cl-pick':'cl-list');if(!bx)return;bx.innerHTML=r.ok?cloudListHtml(r.body.items||[],pick):'<div class="mut">'+esc(LTCloud.msg(r.err))+'</div>'})}
function clCodeIn(){return'<input id="cl-in" maxlength="24" placeholder="已經有同步碼？貼在這裡"><button class="btn wide" data-act="clSet">使用這組同步碼</button>'}
function cloudPick(){modal('<h3>☁ 從雲端載入</h3>'+(CL&&CL.code()?'<div id="cl-pick"></div>':'<div class="mut">這台裝置還沒有同步碼。在原本的裝置打開 ☰ 系統頁的「雲端存檔」複製同步碼，貼在這裡。</div>'+clCodeIn())+'<button class="btn wide" data-m="close">返回</button>');if(CL&&CL.code())cloudList(true)}
function cloudCard(){if(!CL)return'';var c=CL.code(),h='<h3>☁ 雲端存檔</h3><div class="card">';
 if(!c)return h+'<div class="mut">開啟後會得到一組同步碼。換電腦或手機時輸入同一組同步碼，就能讀回這張卡的進度。修仙、萬界已經有同步碼的話，貼同一組就好。</div><button class="btn amb wide" data-act="clOn">開啟雲端存檔</button>'+clCodeIn()+'</div>';
 return h+'<div class="row"><span>同步碼</span><span><b style="letter-spacing:1px">'+esc(LTCloud.fmt(c))+'</b></span></div><div class="mut">同步碼像鑰匙，不要給別人。只能讀到這張卡的雲端存檔。</div>'+
  '<button class="btn wide" data-act="clCopy">複製同步碼</button><button class="btn wide'+(clAuto?' amb':'')+'" data-act="clAutoT">'+(clAuto?'自動上傳：開（存檔後約 10 秒、離開頁面時）':'自動上傳：關（點一下打開）')+'</button><div class="mut" id="cl-st">'+esc(clStText())+'</div>'+
  '<div class="btns"><button class="btn" data-act="clUp">上傳這個對話</button><button class="btn" data-act="clDown">從雲端載入這個對話</button><button class="btn" data-act="clListB">雲端清單</button></div><div id="cl-list"></div>'+
  '<button class="btn wide" data-act="clOff">在這台裝置移除同步碼</button></div>'}

// ----- 等級排行榜：每個角色一筆（G.rk.id），預設參加，可改匿名或退出 -----
var RANK_API=(window.LTCloud?LTCloud.API:'https://lt-save.chicofy.workers.dev')+'/v1/rank',RK={t:0,busy:false,list:null,at:0};
function rkGen(){if(window.LTCloud)return LTCloud.genCode();var A='0123456789ABCDEFGHJKMNPQRSTVWXYZ',s='';for(var i=0;i<16;i++)s+=A[Math.floor(Math.random()*32)];return s}
function rkInfo(){var dp=0,dn='';for(var f=1;f<FL.length;f++)if(G.guard[f]&&FL[f].elv>=dp){dp=FL[f].elv;dn=FL[f].n}return{lv:G.lv|0,deep:dp,deepName:dn,job:(JOB[G.active[0]]||{}).n||''}}
function rkSig(){var i=rkInfo();return[G.name,G.rk.anon?1:0,i.lv,i.deep,i.job].join('|')}
function rkSoon(){if(!G.started||!G.name||!G.rk||!G.rk.on||G.cheat||!CROLE)return;if(rkSig()===G.rk.sig)return;clearTimeout(RK.t);RK.t=setTimeout(rkPost,window.LT_RANK_DELAY||5000)}
function rkReq(method,url,body){var init={method:method,cache:'no-store'};if(body){init.headers={'Content-Type':'application/json'};init.body=JSON.stringify(body)}
 return fetch(url,init).then(function(r){return r.json().catch(function(){return{}}).then(function(j){return r.ok?{ok:true,body:j}:{ok:false,err:j.error||('http_'+r.status)}})},function(){return{ok:false,err:'net'}})}
function rkPost(){if(RK.busy){RK.t=setTimeout(rkPost,3000);return}if(!G.started||!G.rk.on||G.cheat||!CROLE)return;if(!G.rk.id)G.rk.id=rkGen();var sig=rkSig(),i=rkInfo(),id=G.rk.id;RK.busy=true;
 rkReq('POST',RANK_API,{game:'isekai',role:CROLE,rid:id,name:G.name,anon:G.rk.anon?1:0,lv:i.lv,deep:i.deep,deepName:i.deepName,job:i.job}).then(function(r){RK.busy=false;if(G.rk.id!==id)return;
  if(r.ok){G.rk.sig=sig;G.rk.n=r.body.n|0;G.rk.total=r.body.total|0;G.rk.err='';persist();var b=$('rk-st');if(b)b.textContent=rkStText();return}
  if(r.err==='slow_down'){RK.t=setTimeout(rkPost,12000);return}
  G.rk.err=r.err==='bad_name'?'名字不能上榜（含網址、聯絡方式或不雅字），可以改用匿名':LTCloud?LTCloud.msg(r.err):r.err;G.rk.sig=sig;persist();var c=$('rk-st');if(c)c.textContent=rkStText()})}
function rkOff(){var id=G.rk.id;G.rk.on=false;G.rk.sig='';G.rk.n=0;persist();if(id&&CROLE)rkReq('POST',RANK_API,{game:'isekai',role:CROLE,rid:id,off:true})}
function rkStText(){if(!G.rk)return'';if(G.cheat)return'這個角色用過測試模式，不會上榜';if(!G.rk.on)return'沒有參加排行榜';if(G.rk.err)return G.rk.err;return G.rk.n?'目前第 '+G.rk.n+' 名（共 '+G.rk.total+' 位探索者）':'等級或最深樓層有變化時會自動更新名次'}
function rankCard(){if(!G.started||!G.rk)return'';return'<h3>🏆 等級排行榜</h3><div class="card"><div class="mut">依角色等級排名，同級比打倒首領的最深樓層。每個角色各一筆，只記名字、等級、最深樓層和職業。</div><div class="mut" id="rk-st">'+esc(rkStText())+'</div>'+
 '<button class="btn wide amb" data-act="rkShow">看排行榜</button><button class="btn wide" data-act="rkOn">'+(G.rk.on?'參加排行榜：是（點一下退出）':'參加排行榜：否（點一下參加）')+'</button>'+(G.rk.on?'<button class="btn wide" data-act="rkAnon">'+(G.rk.anon?'名字：匿名探索者（點一下改用角色名字）':'名字：'+esc(G.name)+'（點一下改成匿名）')+'</button>':'')+'</div>'}
function rkShow(){modal('<h3>🏆 等級排行榜</h3><div id="rk-list"><div class="mut">讀取中…</div></div><button class="btn wide" data-m="close">關閉</button>');
 rkReq('GET',RANK_API+'?game=isekai&role='+encodeURIComponent(CROLE)).then(function(r){var box=$('rk-list');if(!box)return;if(!r.ok){box.innerHTML='<div class="mut">'+esc(LTCloud?LTCloud.msg(r.err):r.err)+'</div>';return}
  var it=r.body.items||[],me=G.rk&&G.rk.on?G.rk.n|0:0;if(!it.length){box.innerHTML='<div class="mut">還沒有人上榜。</div>';return}
  box.innerHTML='<table style="width:100%;font-size:13px;border-collapse:collapse"><tr style="color:var(--mut)"><th>名次</th><th style="text-align:left">探索者</th><th>Lv</th><th style="text-align:left">最深樓層</th></tr>'+it.map(function(x){var mine=me&&x.n===me;
   return'<tr style="border-top:1px solid var(--line)'+(mine?';background:rgba(224,185,90,.15)':'')+'"><td style="text-align:center;padding:4px">'+(x.n<=3?['🥇','🥈','🥉'][x.n-1]:x.n)+'</td><td style="padding:4px">'+(x.anon?'<span class="mut">匿名探索者</span>':esc(x.name))+(mine?' <small>（你）</small>':'')+'<br><small class="mut">'+esc(x.job||'')+'</small></td><td style="text-align:center">'+x.lv+'</td><td style="padding:4px"><small>'+esc(x.deepName||'—')+'</small></td></tr>'}).join('')+'</table><div class="mut">共 '+(r.body.total|0)+' 位探索者上榜'+(me&&me>it.length?'；你是第 '+me+' 名':'')+'。名次約每分鐘更新一次。</div>'})}
