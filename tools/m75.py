# m75: 戰鬥事件的敵人有巴澤爾就整場不收，下一回合請 AI 圓回來
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep(" case'battle':{if(G.in||G.dead)throw new Error('現在不能開戰');",
    " case'battle':{if(G.in||G.dead)throw new Error('現在不能開戰');"
    "if((Array.isArray(ev.enemies)?ev.enemies:[]).some(function(e){return /巴澤爾|巴泽尔/.test(typeof e==='string'?e:String((e&&(e.name||e.k||e.kind))||''))})){"
    "note('上一回合的戰鬥沒有開始：巴澤爾是放款商人，不是敵人，不會帶人上門、不會在工坊動武，也不會出現在戰鬥裡。工坊底下也沒有地脈之類的秘密。請在劇情裡自然圓回來（例如他只是來催債、說完狠話就走），不要再輸出這場戰鬥。');"
    "throw new Error('巴澤爾不會出現在戰鬥裡，這場戰鬥不收')}")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
a="D.VER='0.9.13';";assert d.count(a)==1;d=d.replace(a,"D.VER='0.9.14';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
