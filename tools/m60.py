# m60: 實測修正——說話者位置改用時空列的地點、同一則回覆剛宣告過的人不覆蓋；主線第一階段加「別處小鎮的前例」
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
rep("o.day=G.day;o.t=++G.lseq;if(!ev.man)G.lsee['n:'+n]=G.turns|0;","o.day=G.day;o.t=++G.lseq;if(!ev.man){G.lsee['n:'+n]=G.turns|0;o.tr=G.turns|0}")
rep("function npcHere(raw){if(G.in||!raw)return[];var sp={};","function npcHere(raw,place){if(G.in||!raw)return[];var sp={};")
rep("var here=LOC[G.loc],out=[];if(!here)return out;","var here=place||LOC[G.loc],out=[];if(!here)return out;")
rep("if(o.gone||person(n))return;var hit=","if(o.gone||person(n)||o.tr===(G.turns|0))return;var hit=")
rep("  npcHere(String(d.raw||''));G.ls=d.id;","  npcHere(String(d.raw||''),stPlace(st0));G.ls=d.id;")
rep("function planLive(o){","function stPlace(b){if(!b)return'';var a=String(b.t||'').replace(/\\u200b/g,'').split(/[｜|]/).map(function(x){return x.trim()});var x=a[2]||'';return x.length>=2&&x.length<=20&&!/^第/.test(x)?x:''}\nfunction planLive(o){")
rep("window.__t={tryBak:tryBak,","window.__t={stPlace:stPlace,tryBak:tryBak,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
a="'只給零碎異狀（迷宮變深、夜裡地鳴、井水變淺、老人說的舊事）；不要讓任何人說出迷宮會吞掉小鎮、珀蘭的來歷或神殿知情'"
assert d.count(a)==1
d=d.replace(a,"'只給零碎異狀（迷宮變深、夜裡地鳴、井水變淺、老人說的舊事）；不要讓任何人說出迷宮會吞掉或毀掉小鎮（別處小鎮出事的前例也不說破）、珀蘭的來歷或神殿知情；玩家追問時，人物可以不知道、含糊帶過或岔開'")
assert d.count("D.VER='0.8.3';")==1
d=d.replace("D.VER='0.8.3';","D.VER='0.8.4';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
