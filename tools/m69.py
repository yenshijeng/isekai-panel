# m69: 納爾事件：買賣類整筆不收；超過上限時下一回合告訴 AI 以手帳為準
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep(" case'points':{var n=clamp(parseInt(ev.n,10)||0,-300,300);G.pts=Math.max(0,G.pts+n);return(n>=0?'+':'')+n+' 納爾'}",
    " case'points':{var raw=parseInt(ev.n,10)||0,why=String(ev.why||'');\n"
    "  if(/賣|售|收購|買|出價|成交/.test(why)){note('上一回合的納爾事件（'+cut(why,20)+'，'+raw+'）沒有入帳：買賣只能由玩家在手帳操作，卡片與素材要在'+LOC[D.CARD_SHOP]+'用手帳賣。正文提到的金額不算數，請照手帳資料的納爾寫，並在劇情裡自然圓回來。');throw new Error('買賣不能用納爾事件，沒有入帳')}\n"
    "  var n=clamp(raw,-D.PTS_EV_MAX,D.PTS_EV_MAX);G.pts=Math.max(0,G.pts+n);\n"
    "  if(n!==raw)note('上一回合的納爾事件寫了 '+raw+'，超過上限，只入帳 '+n+'。正文提到的金額不算數，現在的納爾以手帳資料為準，請在劇情裡自然圓回來（例如一部分是期票、要過幾天才兌現、被扣了手續費）。');\n"
    "  return(n>=0?'+':'')+n+' 納爾'+(n!==raw?'（上限 '+D.PTS_EV_MAX+'）':'')}")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
def drep(a,b):
    global d
    assert d.count(a)==1,a;d=d.replace(a,b)
drep("D.GIFT_ITEM_MAX=3;","D.PTS_EV_MAX=300;             // AI 的納爾事件一次最多 ±多少（買賣類不收）\nD.GIFT_ITEM_MAX=3;")
drep("D.VER='0.9.7';","D.VER='0.9.8';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
