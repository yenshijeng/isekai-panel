# m72: 委託報酬上限跟著進度成長，並且每回合告訴 AI
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep("function advMul(){","function rewardCap(){return Math.min(D.REWARD_MAX,D.REWARD_BASE+rkInfo().deep*D.REWARD_PER)}\nfunction advMul(){")
rep("  var n=clamp(raw,-D.PTS_EV_MAX,D.PTS_EV_MAX);G.pts=Math.max(0,G.pts+n);\n"
    "  if(n!==raw)note('上一回合的納爾事件寫了 '+raw+'，超過上限，只入帳 '+n+'。",
    "  var cap=raw>0?rewardCap():D.PTS_EV_MAX,n=clamp(raw,-D.PTS_EV_MAX,cap);G.pts=Math.max(0,G.pts+n);\n"
    "  if(n!==raw)note('上一回合的納爾事件寫了 '+raw+'，超過上限，只入帳 '+n+'。")
rep("  return(n>=0?'+':'')+n+' 納爾'+(n!==raw?'（上限 '+D.PTS_EV_MAX+'）':'')}","  return(n>=0?'+':'')+n+' 納爾'+(n!==raw?'（上限 '+cap+'）':'')}")
rep(" o['主線進度（揭露不可超過這一步）']=zwk(plotStage());",
    " o['委託報酬、賞金']='一次最多 '+rewardCap()+' 納爾（打通更深的樓層會提高）；大筆的分次給或改給物品。收購素材、賣卡片不是委託，不用納爾事件';\n o['主線進度（揭露不可超過這一步）']=zwk(plotStage());")
rep("tryBak:tryBak,sj:sj,","tryBak:tryBak,sj:sj,rewardCap:rewardCap,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
def drep(a,b):
    global d
    assert d.count(a)==1,a;d=d.replace(a,b)
drep("D.PTS_EV_MAX=300;             // AI 的納爾事件一次最多 ±多少（買賣類不收）",
     "D.PTS_EV_MAX=300;             // AI 的納爾事件一次最多扣多少（買賣、還債類不收）\nD.REWARD_BASE=150; D.REWARD_PER=50; D.REWARD_MAX=1000;   // 委託報酬一次最多＝150＋最深已打通樓層等級×50，最多 1000")
drep("D.VER='0.9.10';","D.VER='0.9.11';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
