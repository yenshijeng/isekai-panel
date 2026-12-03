#!/usr/bin/env python3
# M3-6：存檔改用 lt-store（IndexedDB）、hello 握手、對話綁定、劇情存檔、長對話提醒、防 AI 自己跳日
import sys, os
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
LTS = open(os.path.join(os.path.dirname(__file__), '..', 'vendor', 'lt-store_v1.0.js'), encoding='utf-8').read()
def rep(a, b):
    global s
    n = s.count(a)
    assert n == 1, ('找不到或不唯一(%d)：' % n) + a[:90]
    s = s.replace(a, b)

# --- 內嵌 lt-store，建立存檔物件 ---
rep("<script>\n(function(){\n'use strict';\nvar D=window.ISK_DATA,VER=D.VER,KEY='isk.save.v1';",
    "<script>\n(function(){\n'use strict';\n" + LTS.replace('\r', '') + "\nvar D=window.ISK_DATA,VER=D.VER,KEY='isk.save.v1';\nvar KS=LTStore.create('isekai',{migrate:['isk.']}),BOOTED=false,QUEUE=[],CVP=null;")

# --- 讀檔／存檔走 KS ---
rep("function load(){try{var t=localStorage.getItem(KEY);", "function load(){try{var t=KS.get(KEY);")
rep("G=load()||fresh();fixSave();", "G=fresh();fixSave();")
rep("function persist(){try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}arm()}",
    "function persist(){if(!BOOTED)return;if(G.started&&!G.conv&&CVP){G.conv=CVP.id;CVP=null}try{KS.set(KEY,JSON.stringify(G))}catch(e){storeErr({msg:String(e.message||e)})}arm()}")
rep("G.gid=G.gid|0;G.day=G.day||1;", "G.gid=G.gid|0;G.conv=G.conv||'';G.turns=G.turns|0;G.story=G.story||null;G.day=G.day||1;")

# --- 載入器訊息：開機前先排隊；新增 conv ---
rep("addEventListener('message',function(e){var d=e.data;if(!P||e.source!==P||!d||d.lt!==1)return;",
    "addEventListener('message',onHostMsg);\nfunction onHostMsg(e){var d=e.data;if(!P||e.source!==P||!d||d.lt!==1)return;if(!BOOTED){QUEUE.push(e);return}\n if(d.t==='conv'){onConv(String(d.id||''),d.u|0);return}")
rep("if(TAB==='story'){var v=$('view'),k=v.scrollTop;render();v.scrollTop=k}}});", "if(TAB==='story'){var v=$('view'),k=v.scrollTop;render();v.scrollTop=k}}}")
rep("else if(d.t==='consumed'){if(G.notes.length){G.notes=[];persist()}}", "else if(d.t==='consumed'){G.turns=(G.turns|0)+1;G.notes=[];persist()}")
rep("function storyPush(d){", "function storyPush(d){grabStory(d);")

# --- 開機前不畫、不收點擊 ---
rep("function render(){chips();", "function render(){if(!BOOTED){var v0=$('view');if(v0)v0.innerHTML='<div class=\"card mut\">讀取存檔中…</div>';return}chips();")
rep("document.addEventListener('click',function(e){var b=e.target.closest('[data-tab]');", "document.addEventListener('click',function(e){if(!BOOTED)return;var b=e.target.closest('[data-tab]');")

# --- 想睡、明天：改走手帳的「結束這一天」 ---
rep(" if(G.dead){toast('本局已結束');return}if(!G.started){toast('請先啟用探索手帳');return}if(G.in){toast('迷宮中不能和 AI 對話');return}\n ST.evs=[];",
    " if(G.dead){toast('本局已結束');return}if(!G.started){toast('請先啟用探索手帳');return}if(G.in){toast('迷宮中不能和 AI 對話');return}\n if(!BT&&D.SLEEP_RX.test(text)&&!D.SLEEP_NOT.test(text)){nightMenu();toast('過夜要在手帳結束這一天，選今晚和誰度過');return}\n ST.evs=[];")

# --- 給 AI 的時間約定 ---
rep(" t+='敵人撲上來時，正文停在開打前，",
    " t+='【時間】手帳目前是第 '+G.day+' 天。日期只在玩家於手帳按「結束這一天」之後推進：除了【夜晚】紀錄，這次回覆都維持在第 '+G.day+' 天之內，可以寫到當天稍晚，但不要寫隔天、第二天早上或「幾天後」。玩家說要睡覺或休息時，寫到入睡前就停，並在按鈕放「結束這一天（在手帳選今晚和誰度過）」。';\n t+='敵人撲上來時，正文停在開打前，")

# --- 長對話提醒（劇情頁最上方） ---
rep("function storyHtml(){var h='<div class=\"sv\">';",
    "function storyHtml(){var h='<div class=\"sv\">';if(!G.in&&(G.turns|0)>=D.LONG_CHAT&&((G.turns|0)-(G.turnsAtStory|0))>=D.LONG_CHAT)h+='<div class=\"card\" style=\"border-color:#7a6430\"><b style=\"color:var(--amb)\">📜 這個對話已經 '+G.turns+' 回合</b><div class=\"mut\">對話太長，AI 容易忘記前面的事。建議先請 AI 整理劇情存檔，再開一個新對話接續。</div><button class=\"btn amb wide\" data-m=\"storyask\">請 AI 整理劇情存檔</button></div>';")

# --- ⚙：存檔方式、劇情存檔、對話 ---
rep("'<h3>說明</h3><div class=\"card\"><button class=\"btn wide\" data-act=\"tour\">", "convCard()+'<h3>說明</h3><div class=\"card\"><button class=\"btn wide\" data-act=\"tour\">")
rep("<div class=\"mut\">探索手帳版本 '+VER+'</div>'}", "<div class=\"mut\">探索手帳版本 '+VER+' · lt-store '+LTStore.version+' · 存檔：'+storeMode()+'</div>'}")
rep("存檔放在這台裝置的這個瀏覽器。換裝置前先匯出存檔碼，到新裝置匯入。", "存檔放在這台裝置的這個瀏覽器（'+storeMode()+'）。換裝置前先匯出存檔碼，到新裝置匯入。")

# --- 清除進度前先備份，對話綁定保留 ---
rep(" doReset:function(){G=fresh();", " doReset:function(){var oc=G.conv;bakNow();G=fresh();fixSave();G.conv=oc;")

# --- 點擊 ---
rep(" if(m==='nightmenu'){nightMenu();return}",
    " if(m==='storyask'){storyAsk();return}if(m==='cvsw'){cvSwitch();return}if(m==='cvat'){cvAttach(a==='1');return}if(m==='cvnew'){cvRestart();return}if(m==='cvlater'){CVP=null;closeModal();return}if(m==='bakload'){bakLoad();return}\n if(m==='nightmenu'){nightMenu();return}")

# --- 新函式 ---
NEW = r"""
// ===== M3-6 存檔、對話綁定、劇情存檔 =====
function storeMode(){return({idb:'IndexedDB',local:'瀏覽器 localStorage',memory:'只在記憶體（請匯出）',loading:'讀取中'})[KS.mode]||KS.mode}
function storeErr(e){if(e&&e.where==='open')return;var b=document.getElementById('store-err');if(!b&&document.body){b=document.createElement('div');b.id='store-err';b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99;background:#8a2a22;color:#fff;padding:6px 10px;font-size:13px;text-align:center';document.body.appendChild(b)}
 if(b)b.textContent='⚠ 存檔失敗：'+((e&&e.msg)||'')+'。請到 ⚙ 匯出存檔碼備份。'}
KS.onError=storeErr;
function bakNow(){if(G.started)try{KS.set('isk.bak',JSON.stringify(G))}catch(e){}}
function bakLoad(){var t=KS.get('isk.bak');if(!t)return;try{var o=JSON.parse(t);var oc=G.conv;adopt(o);G.conv=oc;persist();closeModal();toast('已還原清除前的進度')}catch(e){toast('備份讀不出來')}}
function adopt(o){G=o;fixSave();BT=null;CUR=null;FD={};DL=[];DGMODE=null;TAB='story';ST.blocks=[];ST.evs=[];
 if(G.in){CUR=makeCur(G.f);snapView()}if(G.battle&&G.battle.pending){try{initBT()}catch(e){G.battle=null;BT=null}}render()}
function cvIdx(){try{return JSON.parse(KS.get('isk.cidx')||'[]')}catch(e){return[]}}
function cvGet(id){try{var t=KS.get('isk.c.'+id);return t?JSON.parse(t):null}catch(e){return null}}
function cvSave(){if(!G.conv||!G.started)return;KS.set('isk.c.'+G.conv,JSON.stringify(G));var ix=cvIdx().filter(function(x){return x.id!==G.conv});
 ix.unshift({id:G.conv,at:Date.now(),name:G.name,day:G.day,lv:G.lv});while(ix.length>D.CONV_KEEP){var o=ix.pop();KS.del('isk.c.'+o.id)}KS.set('isk.cidx',JSON.stringify(ix))}
function cvBrief(o){return esc(o.name||'？')+'｜第 '+(o.day||1)+' 天｜Lv.'+(o.lv||1)}
function onConv(id,u){if(!id)return;if(!G.started){CVP={id:id,u:u};return}if(!G.conv){G.conv=id;persist();return}if(G.conv===id){CVP=null;return}
 cvSave();CVP={id:id,u:u};var bk=cvGet(id),h;
 if(bk)h='<h3>💬 換到另一個聊天對話</h3><div class="mut">這個對話有它自己的進度：'+cvBrief(bk)+'。目前手帳上的進度（'+cvBrief(G)+'）已經備份。</div><button class="btn amb wide" data-m="cvsw">切換到這個對話的進度</button><button class="btn wide" data-m="cvat" data-a="0">把目前的進度接到這個對話</button>';
 else if(!u)h='<h3>💬 偵測到新的聊天對話</h3><div class="mut">要用目前的進度（'+cvBrief(G)+'）接著玩，還是重新開始？</div><button class="btn amb wide" data-m="cvat" data-a="1">接續進度（請 AI 交代現況後接著寫）</button><button class="btn wide" data-m="cvnew">重新開始（目前進度先備份）</button><button class="btn wide" data-m="cvlater">先不決定</button>';
 else h='<h3>💬 這個聊天對話還沒接到進度</h3><div class="mut">要把目前的進度（'+cvBrief(G)+'）接到這個對話嗎？</div><button class="btn amb wide" data-m="cvat" data-a="0">接到目前進度</button><button class="btn wide" data-m="cvnew">重新開始（目前進度先備份）</button><button class="btn wide" data-m="cvlater">先不決定</button>';
 modal(h)}
function cvSwitch(){if(!CVP)return;var bk=cvGet(CVP.id);if(!bk)return;cvSave();adopt(bk);G.conv=CVP.id;CVP=null;persist();closeModal();toast('已切換到這個對話的進度')}
function cvAttach(resume){if(!CVP)return;var nu=!CVP.u;G.conv=CVP.id;G.turns=0;G.turnsAtStory=0;CVP=null;persist();closeModal();if(resume&&nu&&!G.in&&!BT)sendOut(resumeText());else toast('進度已接到這個對話')}
function cvRestart(){if(!CVP)return;cvSave();bakNow();var id=CVP.id;CVP=null;adopt(fresh());G.conv=id;persist();closeModal();toast('已重新開始，舊進度留在備份裡')}
function resumeText(){return'【接續進度】這是新開的對話。請依附上的探索手帳資料'+(G.story?'與下面的劇情存檔':'')+'，簡短交代我們現在的處境（第 '+G.day+' 天、在哪裡、誰在身邊、最近發生的事），接著目前進度寫下去，不要重演開場或重新建立角色。'+(G.story?'\n【劇情存檔（第 '+G.story.day+' 天整理）】\n'+G.story.text:'')}
function storyAsk(){if(G.in||BT||ST.busy){toast('現在不能整理劇情存檔');return}closeModal();sendOut(D.STORY_REQ)}
function grabStory(d){var t=String(d.raw||'')||(d.blocks||[]).map(function(b){return b.t||''}).join('\n'),A='[['+'ISS:story]]',Z='[['+'ISS:story-end]]',i=t.lastIndexOf(A),j=t.lastIndexOf(Z);
 if(i<0||j<=i)return;var x=t.slice(i+A.length,j).trim();if(x.length<D.STORY_MIN)return;x=x.slice(0,D.STORY_MAX);if(G.story&&G.story.text===x)return;
 G.story={text:x,day:G.day,at:Date.now()};G.turnsAtStory=G.turns|0;note('劇情存檔更新');persist();toast('📜 劇情存檔已更新')}
function convCard(){var ix=cvIdx(),h='<h3>劇情存檔與對話</h3><div class="card">';
 h+=G.story?'<div class="row"><span>劇情存檔</span><span>第 '+G.story.day+' 天整理｜'+G.story.text.length+' 字</span></div><details class="s-col"><summary>看內容</summary><div>'+esc(G.story.text)+'</div></details>':'<div class="mut">還沒有劇情存檔。開新對話接續時，AI 會靠它記得之前的故事。</div>';
 h+='<button class="btn wide" data-m="storyask"'+((G.in||BT)?' disabled':'')+'>請 AI 整理劇情存檔</button>';
 h+='<div class="row"><span>目前對話</span><span>'+(G.conv?esc(G.conv.slice(0,8))+'…':'還沒綁定')+'｜'+(G.turns|0)+' 回合</span></div>';
 if(ix.length)h+='<div class="mut">各對話的進度備份（最多 '+D.CONV_KEEP+' 個）：'+ix.map(function(x){return cvBrief(x)}).join('；')+'</div>';
 if(KS.get('isk.bak'))h+='<button class="btn wide" data-m="bakload">還原「清除進度」前的備份</button>';
 return h+'</div>'}
function boot(){if(BOOTED)return;BOOTED=true;var o=load();G=o||fresh();fixSave();
 if(G.in){CUR=makeCur(G.f);snapView()}
 if(G.battle&&G.battle.pending){try{initBT()}catch(e){G.battle=null;BT=null}}
 if(KS.mode==='memory')storeErr({msg:'這個瀏覽器無法存檔'});
 render();post({t:'hello'});arm();if(!G.started)post({t:'hint',s:'先啟用探索手帳'});if(BT)post({t:'want',open:true});
 if(G.started&&!G.tourDone)showTour();
 var q=QUEUE;QUEUE=[];q.forEach(onHostMsg)}
"""
rep("function apply(ev){", NEW + "function apply(ev){")

# --- 啟動：等存檔讀完 ---
rep("if(G.in){CUR=makeCur(G.f);snapView()}\nif(G.battle&&G.battle.pending){var gb=G.battle;try{initBT()}catch(e){G.battle=null;BT=null}}\nrender();post({t:'hello'});arm();if(!G.started)post({t:'hint',s:'先啟用探索手帳'});if(BT)post({t:'want',open:true});\nif(G.started&&!G.tourDone)showTour();\nrequestAnimationFrame(frame);",
    "render();KS.ready.then(boot,boot);\nrequestAnimationFrame(frame);")

# --- 測試鉤子 ---
rep("window.__t={endDay:endDay,", "window.__t={bootNow:boot,booted:function(){return BOOTED},KS:function(){return KS},onConv:onConv,cvSave:cvSave,cvGet:cvGet,cvIdx:cvIdx,cvSwitch:cvSwitch,cvAttach:cvAttach,cvRestart:cvRestart,grabStory:grabStory,resumeText:resumeText,storyAsk:storyAsk,bakLoad:bakLoad,onHostMsg:onHostMsg,QUEUE:function(){return QUEUE},endDay:endDay,")

open(dst, 'w', encoding='utf-8').write(s)
print('ok', len(s.encode('utf-8')))
