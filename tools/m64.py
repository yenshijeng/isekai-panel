# m64: 手動送出也套用到手帳的劇情選項；結束這一天可以重送或撤回
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
# 1) 劇情選項跟著「手動送出」設定
rep("G.postRes=null;ST.evs=[];ST.res='';ST.go=null;ST.busy=true;persist();post({t:'fill',text:text,send:true,keep:true});if(!P){toast('（測試模式）'+text);ST.busy=false}if(TAB==='story')render()}",
    "G.postRes=null;ST.evs=[];ST.res='';ST.go=null;ST.busy=true;persist();post({t:'fill',text:text,send:!!G.auto,keep:true});if(!G.auto){ST.busy=false;if(P)toast('已填進輸入框，確認後按送出')}if(!P){toast('（測試模式）'+text);ST.busy=false}if(TAB==='story')render()}")
rep("'<h3>回地面時</h3><div class=\"card\"><div class=\"mut\">回到地面時，探索紀錄要自動送給 AI，還是只填進輸入框讓你自己送？</div>",
    "'<h3>送給 AI 的方式</h3><div class=\"card\"><div class=\"mut\">探索紀錄、戰鬥結果、夜晚，以及手帳「劇情」頁的選項與輸入，要自動送給 AI，還是只填進輸入框讓你自己按送出？</div>")
# 2) 結束這一天：先存一份撤回用的備份，記下「還沒收到 AI 回覆的夜晚」
rep("function endDay(who){if(G.in||BT||G.dead)return;if(who&&!person(who))return;",
    "function endDay(who){if(G.in||BT||G.dead)return;if(who&&!person(who))return;try{var uc=JSON.parse(JSON.stringify(G));delete uc.pend;KS.set('isk.undo',JSON.stringify({day:G.day,g:sj(uc)}))}catch(e){}")
rep("G.day=nd;G.today={went:0,xp:0,kills:{}};healAll();note('第 '+nd+' 天');persist();closeModal();sendOut(L.join('\\n'))}",
    "G.day=nd;G.today={went:0,xp:0,kills:{}};healAll();note('第 '+nd+' 天');G.pend={day:nd-1,text:L.join('\\n')};persist();closeModal();sendOut(G.pend.text)}\n"
    "function undoInfo(){try{var u=JSON.parse(KS.get('isk.undo')||'null');return u&&u.day===G.day-1&&u.g?u:null}catch(e){return null}}\n"
    "function undoDay(){var u=undoInfo();if(!u)return;var o=JSON.parse(u.g),oc=G.conv;adopt(o);G.conv=oc;G.pend=null;KS.del('isk.undo');persist();closeModal();render();toast('已回到第 '+G.day+' 天結束之前')}\n"
    "function undoAsk(){var u=undoInfo();if(!u)return;modal('<h3>↩ 撤回結束這一天</h3><div class=\"mut\">手帳會回到第 '+u.day+' 天結束之前的狀態：天數、留守產出都退回，之後在手帳做的事（買賣、下迷宮、打造）也會一起退回。<br><br>對話不會跟著變，請自己在對話裡回溯或刪掉那一段夜晚。</div><button class=\"btn amb wide\" data-m=\"nundo\">撤回，回到第 '+u.day+' 天</button><button class=\"btn\" data-m=\"close\">算了</button>')}")
rep("function nightMenu(){if(G.in||BT)return;",
    "function nightMenu(force){if(G.in||BT)return;if(G.pend&&!force){var pd=G.pend.day;modal('<h3>🌙 第 '+pd+' 天的夜晚還沒有回覆</h3><div class=\"mut\">手帳已經把第 '+pd+' 天的結算送出，但還沒收到 AI 的回覆（可能網站卡住、訊息沒送出去）。現在是第 '+G.day+' 天。<br><br>不要再結束一次，不然會多過一天。</div><button class=\"btn amb wide\" data-m=\"nresend\">重新送出第 '+pd+' 天的夜晚（不會再過一天）</button>'+(undoInfo()?'<button class=\"btn wide\" data-m=\"nundo\">撤回，回到第 '+pd+' 天結束之前</button>':'')+'<button class=\"btn wide\" data-m=\"ngo\">AI 其實回覆了，繼續結束第 '+G.day+' 天</button><button class=\"btn\" data-m=\"close\">再等等</button>');return}")
rep("if(m==='nightmenu'){nightMenu();return}",
    "if(m==='nightmenu'){nightMenu();return}if(m==='nresend'){if(G.pend){closeModal();sendOut(G.pend.text)}return}if(m==='nundo'){undoDay();return}if(m==='ngo'){G.pend=null;persist();nightMenu();return}if(m==='undoask'){undoAsk();return}")
# AI 回覆了就清掉
rep("else if(d.t==='consumed'){G.turns=(G.turns|0)+1;","else if(d.t==='consumed'){G.pend=null;G.turns=(G.turns|0)+1;")
# 系統頁：撤回按鈕
rep("'<h3>送給 AI 的方式</h3>","(undoInfo()?'<h3>撤回</h3><div class=\"card\"><div class=\"mut\">按錯了、訊息沒送出去又多按一次，或在對話裡回溯了那一晚，可以讓手帳回到上一天結束之前。</div><button class=\"btn wide\" data-m=\"undoask\">↩ 撤回結束這一天（回到第 '+(G.day-1)+' 天）</button></div>':'')+'<h3>送給 AI 的方式</h3>")
rep("tryBak:tryBak,sj:sj,nmClean:nmClean,","tryBak:tryBak,sj:sj,nmClean:nmClean,undoDay:undoDay,undoInfo:undoInfo,nightMenu:nightMenu,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read();assert "D.VER='0.9.2';" in d
io.open('data.js','w',encoding='utf-8').write(d.replace("D.VER='0.9.2';","D.VER='0.9.3';"))
print('ok')
