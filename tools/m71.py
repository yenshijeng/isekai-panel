# m71: 還債、還款也不能用納爾事件（要在殘火工坊按手帳的「替葛蕾妲還債」）
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep("  if(/賣|售|收購|買|出價|成交/.test(why)){",
    "  if(/還債|還款|償還|清償|債務|抵押|贖回/.test(why)){note('上一回合的納爾事件（'+cut(why,20)+'，'+raw+'）沒有入帳：替葛蕾妲還債要玩家在'+LOC[D.SMITH]+'按手帳的「替葛蕾妲還債」（'+D.DEBT+' 納爾，要先打倒灰榆第 4 層的首領）。正文不要寫成已經還了，請照手帳資料的納爾與據點寫，並在劇情裡自然圓回來。');throw new Error('還債要在殘火工坊用手帳的「替葛蕾妲還債」，沒有入帳')}\n"
    "  if(/賣|售|收購|買|出價|成交/.test(why)){")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read();assert "D.VER='0.9.9';" in d
io.open('data.js','w',encoding='utf-8').write(d.replace("D.VER='0.9.9';","D.VER='0.9.10';"))
print('ok')
