# m61: 雲端存檔（lt-cloud 共用模組）＋等級排行榜（lt-save /v1/rank）；載入器 v1.6 轉存同步碼
import io,os
here=os.path.dirname(os.path.abspath(__file__))
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
blk=io.open(os.path.join(here,'m61_block.js'),encoding='utf-8').read()
rep("// ===== 與載入器溝通 =====",blk+"\n// ===== 與載入器溝通 =====")
rep("""<script>document.write('<script src="data.js?_='+Date.now()+'"><\\/script>')</script>""","""<script>document.write('<script src="vendor/lt-cloud.js?_='+Date.now()+'"><\\/script>')</script>
<script>document.write('<script src="data.js?_='+Date.now()+'"><\\/script>')</script>""")
# persist：記存檔時間、排雲端上傳與排行更新
rep("try{KS.set(KEY,JSON.stringify(G))}catch(e){storeErr({msg:String(e.message||e)})}hostBak();arm()}","if(G.started)G.savedAt=Date.now();try{KS.set(KEY,JSON.stringify(G))}catch(e){storeErr({msg:String(e.message||e)})}hostBak();try{cloudSoon();rkSoon()}catch(e){}arm()}")
rep("function fixSave(){","function fixSave(){G.rk=G.rk||{id:'',on:true,anon:false};G.tn=G.tn|0;")
rep("else if(d.t==='consumed'){G.turns=(G.turns|0)+1;","else if(d.t==='consumed'){G.turns=(G.turns|0)+1;G.tn=(G.tn|0)+1;")
rep("if(d.t==='conv'){if(d.bak){BAKIN=String(d.bak);tryBak()}onConv(String(d.id||''),d.u|0);return}",
"if(d.t==='conv'){var nid=String(d.id||'');if(d.role)CROLE=String(d.role);if(nid&&nid!==CCONV){if(CCONV)cloudSwitch();CCONV=nid}if(d.bak){BAKIN=String(d.bak);tryBak()}cloudHost(d.cloud||'');onConv(nid,d.u|0);if(nid&&!CCHK[nid]){CCHK[nid]=1;setTimeout(clCheck,1500)}rkSoon();return}")
rep("function chips(){if(!G.started){$('chips').innerHTML='<span class=\"chip\">尚未啟用</span>';return}","function chips(){if(!G.started){$('chips').innerHTML='<span class=\"chip\">尚未啟用</span>'+clChip();return}")
rep("if(G.dead)c='<span class=\"chip bad\">本局結束</span>'+c;$('chips').innerHTML=c}","if(G.dead)c='<span class=\"chip bad\">本局結束</span>'+c;$('chips').innerHTML=c+clChip()}")
rep(" convCard()+'<h3>說明</h3>"," cloudCard()+rankCard()+convCard()+'<h3>說明</h3>")
rep("""<button class="btn wide" data-act="guide" style="margin-top:8px">📖 先看看〈新人須知〉</button>'}""","""<button class="btn wide" data-act="guide" style="margin-top:8px">📖 先看看〈新人須知〉</button>'+(window.LTCloud?'<button class="btn wide" data-act="cloudPick" style="margin-top:8px">☁ 從雲端載入進度（換裝置時）</button>':'')}""")
rep(" cheat:function(){G.pts+=500;"," cheat:function(){rkCheat();G.pts+=500;")
rep(" allJoin:function(){if(G.in||BT){toast('請先回到地面');return}"," allJoin:function(){if(G.in||BT){toast('請先回到地面');return}rkCheat();")
rep("var ACT={","""function rkCheat(){if(!G.cheat&&G.rk&&G.rk.id&&G.rk.sig&&CROLE)rkReq('POST',RANK_API,{game:'isekai',role:CROLE,rid:G.rk.id,off:true});G.cheat=1;if(G.rk){G.rk.sig='';G.rk.n=0}}
function copyText(v,okMsg){var ok=function(){toast(okMsg)},old=function(){try{var ta=document.createElement('textarea');ta.value=v;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var r=document.execCommand('copy');ta.remove();if(r)ok();else toast('無法自動複製，請手動抄下')}catch(e){toast('無法自動複製，請手動抄下')}};
 try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(ok,old);return}}catch(e){}old()}
var ACT={
 clChip:function(){if(cs.st==='conflict')openConflict();else setTab('sys')},
 clOn:function(){setCloud(LTCloud.genCode()).then(function(){render();toast('已開啟。請把同步碼複製或抄下來，換裝置時要用');clCheck()})},
 clSet:function(){var el=$('cl-in'),nc=LTCloud.norm(el&&el.value);if(!nc){toast('同步碼格式不對（16 個英數字）');return}var pick=!!document.querySelector('#mbox #cl-in');
  setCloud(nc).then(function(){CL.list().then(function(r){toast(r.ok?'已設定同步碼，這張卡在雲端有 '+(r.body.items||[]).length+' 份存檔':LTCloud.msg(r.err));render();if(pick)cloudPick();else CCHK={},clCheck()})})},
 clCopy:function(){copyText(LTCloud.fmt(CL.code()),'已複製同步碼')},
 clAutoT:function(){clAuto=!clAuto;KS.set('isk.cl.auto',clAuto?'1':'0');render();if(clAuto)cloudSoon(true);else{clearTimeout(cs.t);cs.t=0;if(cs.st==='wait')clMark('')}},
 clUp:function(){cloudUp()},clDown:function(){cloudLoad(ckey())},clListB:function(){cloudList(false)},clLoad:function(a){cloudLoad(a)},
 clDel:function(a){if(!confirm('刪除這份雲端存檔？刪除後不能復原。'))return;CL.del(a).then(function(d){if(!d.ok){toast(LTCloud.msg(d.err));return}if(a===ckey())CL.setVer(a,0);toast('已刪除雲端存檔');cloudList(false)})},
 clOff:function(){if(!confirm('只會移除這台裝置記住的同步碼，雲端上的存檔還在。之後要用，再輸入同一組同步碼就好。確定移除？'))return;setCloud('').then(function(){render();toast('已移除這台裝置的同步碼')})},
 clUseCloud:function(){closeModal();cloudLoad(ckey(),true)},
 clUseMine:function(){var k=ckey();CL.setVer(k,CS_VER).then(function(){cs.remote=null;cs.st='';closeModal();cloudSoon(true);toast('會用這台的進度覆蓋雲端')})},
 cloudPick:function(){cloudPick()},
 rkShow:function(){rkShow()},
 rkOn:function(){if(G.rk.on)rkOff();else{G.rk.on=true;G.rk.sig='';G.rk.err='';persist()}render()},
 rkAnon:function(){G.rk.anon=!G.rk.anon;G.rk.err='';persist();render()},""")
rep("window.__t={stPlace:stPlace,","window.__t={persist:persist,setTab:setTab,zExp:zExp,zImp:zImp,rkInfo:rkInfo,rkSig:rkSig,clLabel:clLabel,setRole:function(r){CROLE=r},cs:function(){return cs},stPlace:stPlace,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
assert d.count("D.VER='0.8.4';")==1
d=d.replace("D.VER='0.8.4';","D.VER='0.9.0';")
io.open('data.js','w',encoding='utf-8').write(d)
# 載入器 v1.6：同步碼備份在 LunaTalk 頁面（isk.cloud.code；沒有就讀修仙、萬界的）
lp='loader/loader.js';L=io.open(lp,encoding='utf-8').read()
def lrep(a,b):
    global L
    assert L.count(a)==1,(a[:60],L.count(a));L=L.replace(a,b)
lrep("send({t:'conv',id:id,u:u,role:ROLE,bak:bakGet()})}","send({t:'conv',id:id,u:u,role:ROLE,bak:bakGet(),cloud:lg('isk.cloud.code')||lg('xx.cloud.code')||lg('sim.cloud.code')||''})}")
lrep("else if(d.t==='bak')bakPut(d.code);","else if(d.t==='bak')bakPut(d.code);\nelse if(d.t==='cloud'){if(d.code)ls('isk.cloud.code',d.code);else try{localStorage.removeItem('isk.cloud.code')}catch(e){}}")
lrep("window.ISK={ver:'1.5',dispose:dispose};","window.ISK={ver:'1.6',dispose:dispose};")
lrep("/* 異世界迷宮 探索手帳載入器 v1.5：","/* 異世界迷宮 探索手帳載入器 v1.6：v1.6 雲端存檔：同步碼備份在 LunaTalk 頁面（isk.cloud.code），通報對話時帶給面板（沒有就帶修仙、萬界的）。v1.5：")
io.open(lp,'w',encoding='utf-8').write(L)
print('ok')
