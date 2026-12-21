# m65: 迷宮裡打完仗，畫面停在「行動中…」要切分頁才恢復
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep("function finishBt(){G.battle=null;BT=null;DGMODE=null;persist();var e=document.getElementById('en');if(e){e.innerHTML='';e._h=''}}",
    "function finishBt(){G.battle=null;BT=null;DGMODE=null;persist();var e=document.getElementById('en');if(e){e.innerHTML='';e._h=''}var v=$('view');if(TAB==='dg'&&v)renderDg(v)}")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read();assert "D.VER='0.9.3';" in d
io.open('data.js','w',encoding='utf-8').write(d.replace("D.VER='0.9.3';","D.VER='0.9.4';"))
print('ok')
