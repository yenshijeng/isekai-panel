# m66: 灰榆之心太早被打倒（主線還沒揭露真相）時，迷宮沒有死；真相揭露後要再打一次才是「封閉」
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
# 主線階段編號
rep("function plotStage(){var I=person('伊瑟琳'),b=I?(I.bond|0):-1;\n if(b>=1)return D.PLOT[3];if(I&&G.base)return D.PLOT[2];if(G.guard[4])return D.PLOT[1];return D.PLOT[0]}",
    "function plotIdx(){var I=person('伊瑟琳'),b=I?(I.bond|0):-1;if(b>=1)return 3;if(I&&G.base)return 2;if(G.guard[4])return 1;return 0}\n"
    "function plotStage(){return D.PLOT[plotIdx()]}\n"
    "/* 灰榆之心：主線揭露真相前打倒只是打退，真相揭露後回到首領房再打一次才算真正倒下 */\n"
    "function isHeart(f){return FL[f]&&FL[f].boss==='灰榆之心'}\n"
    "function heartBack(f){return isHeart(f)&&!!G.heart&&!!G.heart.early&&!G.heart.sealed&&plotIdx()>=3}\n"
    "function heartNote(){var h=G.heart;if(!h)return'';if(h.sealed)return'灰榆之心已經真正倒下，灰榆迷宮正在死去：可以照劇情與玩家的選擇寫「封閉」結局的後續（鎮子保住、生計沒了）；結局之後遊戲不鎖。';"
    "return plotIdx()>=3?'灰榆之心之前只是被打退，它還在灰榆迷宮第 7 層最深處。現在真相已經揭露，要讓迷宮真正死去，得回首領房再打倒它一次。':'灰榆之心曾被打退，但迷宮沒有死：它縮回更深處，地鳴停了幾天又會回來。不要寫成迷宮已死、地鳴消失或任何結局，也不要說出原因。'}")
# 地圖、精靈、碰撞：灰榆之心回來時首領房重新出現
rep("if(!FL[f].boss||G.guard[f])g[d.boss.y][d.boss.x]='>';return g}","if(!FL[f].boss||G.guard[f]&&!heartBack(f))g[d.boss.y][d.boss.x]='>';return g}")
rep("if(ft.type==='boss')return !G.guard[f];","if(ft.type==='boss')return !G.guard[f]||heartBack(f);")
rep("if(!FL[f].boss||G.guard[f])o.push({x:d.boss.x,y:d.boss.y,img:spr('stairs'),sc:SCALE.stairs});return o}","if(!FL[f].boss||G.guard[f]&&!heartBack(f))o.push({x:d.boss.x,y:d.boss.y,img:spr('stairs'),sc:SCALE.stairs});return o}")
# 打倒時記下
rep("  if(c.type==='boss'){G.guard[G.f]=true;",
    "  if(c.type==='boss'&&isHeart(G.f)){if(heartBack(G.f)){G.heart.sealed=true;G.heart.sday=G.day;r.heart='灰榆之心這一次真正倒下了：迷宮深處傳來很長的一聲崩落，之後再也沒有聲音。'}else if(!G.heart){if(plotIdx()>=3){G.heart={day:G.day,early:false,sealed:true,sday:G.day};r.heart='灰榆之心倒下了：迷宮深處傳來很長的一聲崩落，之後再也沒有聲音。'}else{G.heart={day:G.day,early:true};r.heart='灰榆之心被打退了，卻沒有消失：它縮回更深的地方，首領房的牆還在微微起伏。迷宮沒有死。'}}}\n"
    "  if(c.type==='boss'){G.guard[G.f]=true;")
rep(" if(r.boss.length)L.push('首領：'+r.boss.join('、')+'（已擊敗）');"," if(r.boss.length)L.push('首領：'+r.boss.join('、')+'（已擊敗）');if(r.heart)L.push(r.heart);")
# 每回合送給 AI
rep(" o['主線進度（揭露不可超過這一步）']=zwk(plotStage());"," o['主線進度（揭露不可超過這一步）']=zwk(plotStage());if(G.heart)o['灰榆之心']=zwk(heartNote());")
rep("function goalNow(){var top=0;for(var i=1;i<=7;i++)if(G.guard[i])top=i;\n","function goalNow(){var top=0;for(var i=1;i<=7;i++)if(G.guard[i])top=i;\n if(heartBack(7))return'回灰榆迷宮最深的首領房，把那裡的東西真正打倒';\n")
rep("tryBak:tryBak,sj:sj,","tryBak:tryBak,sj:sj,heartBack:heartBack,heartNote:heartNote,plotIdx:plotIdx,isHeart:isHeart,")
# 舊存檔：已經打倒第 7 層首領卻沒有紀錄的，補記
rep("function fixSave(){if(G.name&&NMLB.test(G.name))G.name=nmClean(G.name);","function fixSave(){if(G.name&&NMLB.test(G.name))G.name=nmClean(G.name);if(G.guard&&G.guard[7]&&!G.heart&&G.roster)G.heart=plotIdx()>=3?{day:G.day,early:false,sealed:true,sday:G.day}:{day:G.day,early:true};")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read();assert "D.VER='0.9.4';" in d
io.open('data.js','w',encoding='utf-8').write(d.replace("D.VER='0.9.4';","D.VER='0.9.5';"))
print('ok')
