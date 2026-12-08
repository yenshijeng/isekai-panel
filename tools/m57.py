# m57: 上架前把「測試模式」藏起來（版本列點 5 下才出現）
import re,io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a));s=s.replace(a,b)
rep("""'<h3>測試模式</h3><div class="card">""","""(DEVM?'<h3>測試模式</h3><div class="card">""")
rep("""data-act="allJoin">測試：八位同伴全部加入</button></div>'+""","""data-act="allJoin">測試：八位同伴全部加入</button></div>':'')+""")
rep("""<div class="mut">探索手帳版本 '+VER+'""","""<div class="mut" data-act="ver">探索手帳版本 '+VER+'""")
rep("""var D=window.ISK_DATA,VER=D.VER,KEY='isk.save.v1';""","""var D=window.ISK_DATA,VER=D.VER,KEY='isk.save.v1';var DEVM=false,DEVN=0;try{DEVM=localStorage.getItem('isk.dev')==='1'}catch(e){}""")
rep("""var ACT={""","""var ACT={
 ver:function(){if(++DEVN<5)return;DEVN=0;DEVM=!DEVM;try{localStorage.setItem('isk.dev',DEVM?'1':'0')}catch(e){}render();toast(DEVM?'已打開測試模式':'已關閉測試模式')},""")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
assert d.count("D.VER='0.8.0';")==1
d=d.replace("D.VER='0.8.0';","D.VER='0.8.1';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
