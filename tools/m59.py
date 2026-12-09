# m59: 存檔備份到 LunaTalk 頁面（讀不到存檔時讀回）、對話被清空時問要不要重新開始；配合載入器 v1.5
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
# 1. persist 時把存檔備份給載入器（每 2 秒最多一次；沒開局就清掉備份）
rep("""function persist(){if(!BOOTED)return;if(G.started&&!G.conv&&CVP){G.conv=CVP.id;CVP=null}try{KS.set(KEY,JSON.stringify(G))}catch(e){storeErr({msg:String(e.message||e)})}arm()}""",
"""function persist(){if(!BOOTED)return;if(G.started&&!G.conv&&CVP){G.conv=CVP.id;CVP=null}try{KS.set(KEY,JSON.stringify(G))}catch(e){storeErr({msg:String(e.message||e)})}hostBak();arm()}
var HBT=0,HBW=0;function hostBak(){if(!P)return;var now=Date.now();if(now-HBW<2000){if(!HBT)HBT=setTimeout(function(){HBT=0;hostBak()},2000);return}HBW=now;
 try{post({t:'bak',code:G.started?JSON.stringify({conv:G.conv||'',at:now,g:G}):''})}catch(e){}}
var BAKIN='';function tryBak(){if(!BOOTED||!BAKIN)return;var t=BAKIN;BAKIN='';if(G.started)return;
 try{var b=JSON.parse(t);if(!b||!b.g||b.g.v!==1||!b.g.started)return;adopt(b.g);persist();render();toast('這個瀏覽器的手帳存檔讀不到，已從頁面備份讀回進度（建議到 ☰ 系統頁匯出存檔碼）')}catch(e){}}""")
# 2. conv 訊息帶備份；對話被清空（同一個對話編號、玩家訊息變 0、但已經玩過）時詢問
rep("""if(d.t==='conv'){onConv(String(d.id||''),d.u|0);return}""","""if(d.t==='conv'){if(d.bak){BAKIN=String(d.bak);tryBak()}onConv(String(d.id||''),d.u|0);return}""")
rep("""if(G.conv===id){CVP=null;return}""","""if(G.conv===id){CVP=null;if(!u&&(G.turns|0)>0)modal('<h3>💬 這個對話已經清空</h3><div class="mut">聊天紀錄只剩開場白，但手帳上還是之前的進度（'+cvBrief(G)+'）。要重新開始嗎？</div><button class="btn amb wide" data-m="cvclr">重新開始（舊進度先備份）</button><button class="btn wide" data-m="cvkeep">保留目前的進度</button>');return}""")
rep("""if(m==='cvlater'){CVP=null;closeModal();return}""","""if(m==='cvlater'){CVP=null;closeModal();return}if(m==='cvclr'){var oc=G.conv;bakNow();adopt(fresh());G.conv=oc;formAgain();persist();closeModal();render();toast('已重新開始，舊進度可以在 ☰ 系統頁還原');return}if(m==='cvkeep'){G.turns=0;persist();closeModal();return}""")
# 3. 開機後也試一次備份
rep("""function boot(){if(BOOTED)return;BOOTED=true;var o=load();G=o||fresh();fixSave();""","""function boot(){if(BOOTED)return;BOOTED=true;var o=load();G=o||fresh();fixSave();setTimeout(tryBak,0);""")
rep("window.__t={npcHere:npcHere,","window.__t={tryBak:tryBak,onConv:onConv,setBak:function(t){BAKIN=t},npcHere:npcHere,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
assert d.count("D.VER='0.8.2';")==1
d=d.replace("D.VER='0.8.2';","D.VER='0.8.3';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
