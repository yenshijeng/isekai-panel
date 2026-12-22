# m70: 職業與技能平衡（戰士、劍士、暗殺者、巫女、騎士、冒險者、鍛冶師）＋新技能效果
import io
d=io.open('data.js',encoding='utf-8').read()
def drep(a,b):
    global d
    assert d.count(a)==1,a[:60];d=d.replace(a,b)
drep(" str:   {n:'強擊',mp:3,kind:'phys',mult:1.8,d:'單體 1.8 倍傷害'},\n slash: {n:'斬擊',mp:3,kind:'phys',mult:1.5,d:'單體 1.5 倍傷害'},\n combo: {n:'連擊',mp:4,kind:'phys',mult:.9,hits:2,d:'打兩次，各 0.9 倍傷害'},\n pierce:{n:'破甲',mp:4,kind:'phys',mult:1.2,pierce:1,d:'單體 1.2 倍傷害，無視防禦'},",
     " str:   {n:'強擊',mp:3,kind:'phys',mult:1.5,d:'單體 1.5 倍傷害'},\n slash: {n:'斬擊',mp:3,kind:'phys',mult:1.8,d:'單體 1.8 倍傷害'},\n pierce:{n:'破甲',mp:4,kind:'phys',mult:1.4,pierce:1,d:'單體 1.4 倍傷害，無視防禦'},\n cleave:{n:'橫掃',mp:4,kind:'cleave',mult:.9,d:'打最前面兩個敵人，各 0.9 倍傷害'},\n exec:  {n:'斬殺',mp:5,kind:'phys',mult:1,execAt:.3,execMult:3,d:'單體攻擊；敵人生命低於 30% 時 3 倍傷害'},\n // 暗殺者\n combo: {n:'連擊',mp:4,kind:'phys',mult:.9,hits:2,fx:{k:'poison',p:.4},d:'打兩次，各 0.9 倍傷害，每一下有機會中毒'},\n // 巫女\n revive:{n:'蘇生',mp:12,kind:'revive',pct:.3,d:'讓一名倒地的隊友以 30% 生命站起來'},\n // 騎士\n iron:  {n:'鐵壁',mp:8,kind:'iron',dur:3,cut:.25,d:'三回合內，全隊受到的物理傷害減少 25%'},")
drep(" hammer:{n:'重槌',mp:3,kind:'phys',mult:1.7,d:'單體 1.7 倍傷害'},"," hammer:{n:'重槌',mp:4,kind:'phys',mult:1.6,d:'單體 1.6 倍傷害'},")
drep("skills:[['str',1],['taunt',5],['combo',10]]","skills:[['str',1],['taunt',5],['cleave',10]]")
drep("skills:[['slash',1],['pierce',5]]","skills:[['slash',1],['pierce',5],['exec',10]]")
drep("skills:[['venom',1],['needle',3],['backstab',5]]","skills:[['venom',1],['needle',3],['backstab',5],['combo',10]]")
drep("skills:[['taunt',1],['bash',3],['guard',5]]","skills:[['bash',1],['guard',3],['iron',8]]")
drep("shrine:    {n:'巫女',fx:{mnd:.2,mp:.2},skills:[['mend',1],['mendall',3],['purify',5]]","shrine:    {n:'巫女',fx:{mnd:.2,mp:.2},skills:[['mendall',1],['purify',3],['revive',8]]")
drep("adventurer:{n:'冒險者',fx:{vit:.2,hp:.2},skills:[['cheer',5]],cond:{t:'job',job:'explorer',lv:25},d:'體力中上昇。'}",
     "adventurer:{n:'冒險者',fx:{vit:.2,hp:.2},skills:[['cheer',1]],cond:{t:'job',job:'explorer',lv:25},d:'體力中上昇。',passive:'隊伍裡有人啟用時，戰鬥與寶箱得到的納爾 +20%'}")
drep("D.VER='0.9.8';","D.VER='0.9.9';")
drep("// 戰士「強擊」：單體 1.8 倍","// 戰士「強擊」：單體 1.5 倍")
io.open('data.js','w',encoding='utf-8').write(d)

p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep("var AIPRI=['cure','heal','healall','cover','wall','taunt','expose','magicall','phys','magic','coin','buff'];",
    "var AIPRI=['revive','cure','heal','healall','cover','wall','iron','taunt','expose','magicall','cleave','phys','magic','coin','buff'];\nfunction advMul(){return partyHas('adventurer')?1.2:1}")
# 斬殺：每一下依目標生命決定倍率
rep("dealPhys(u,t2,s.mult,' 用'+s.n+'打向 ',{pierce:s.pierce});",
    "dealPhys(u,t2,s.execAt&&t2.hp<=t2.max*s.execAt?s.execMult:s.mult,(s.execAt&&t2.hp<=t2.max*s.execAt?' 抓住破綻，用'+s.n+'砍向 ':' 用'+s.n+'打向 '),{pierce:s.pierce});")
rep(" case'wall':{u.mp-=s.mp;BT.wall={r:s.dur};",
    " case'cleave':{tg=pickFoe(tg);if(!tg)return false;u.mp-=s.mp;var t3=liveF().filter(function(f){return f!==tg})[0];dealPhys(u,tg,s.mult,' 橫掃，砍中 ');if(t3&&t3.hp>0)dealPhys(u,t3,s.mult,' 的刀勢帶到 ');return true}\n"
    " case'revive':{tg=(tg&&tg.side!=='e'&&tg.hp<=0)?tg:BT.party.filter(function(p){return p.hp<=0})[0];if(!tg)return false;u.mp-=s.mp;tg.hp=Math.max(1,Math.round(tg.max*s.pct));tg.fx={};blog(nm(u)+' 用'+s.n+'把 '+nm(tg)+' 從地上拉了回來');return true}\n"
    " case'iron':{u.mp-=s.mp;BT.iron={r:s.dur,cut:s.cut};blog(nm(u)+' 舉盾立定，全隊受到的物理傷害減少');return true}\n"
    " case'wall':{u.mp-=s.mp;BT.wall={r:s.dur};")
rep(" if(d.fx.expose)m*=1+D.FX.expose.bonus;\n var wk=false,"," if(d.fx.expose)m*=1+D.FX.expose.bonus;\n if(a.side==='e'&&d.side!=='e'&&BT.iron)m*=1-BT.iron.cut;\n var wk=false,")
rep(" if(BT.wall&&--BT.wall.r<=0){BT.wall=null;blog('魔法壁消失了')}"," if(BT.wall&&--BT.wall.r<=0){BT.wall=null;blog('魔法壁消失了')}if(BT.iron&&--BT.iron.r<=0){BT.iron=null;blog('鐵壁的守勢鬆開了')}")
# 同伴自動出招
rep("  if(s.kind==='heal'){var t=lowest(.55);",
    "  if(s.kind==='revive'){var dn=BT.party.filter(function(p){return p.hp<=0})[0];if(dn&&useSkill(u,id,dn))return;continue}\n"
    "  if(s.kind==='iron'){if(!BT.iron&&big&&fs.length>=2&&useSkill(u,id))return;continue}\n"
    "  if(s.kind==='cleave'){if(fs.length>=2&&useSkill(u,id))return;continue}\n"
    "  if(s.execAt){var lo=fs.filter(function(f){return f.hp<=f.max*s.execAt})[0];if(lo&&useSkill(u,id,lo))return;continue}\n"
    "  if(s.kind==='heal'){var t=lowest(.55);")
# 主角使用：橫掃要選目標；蘇生選倒地的人
rep("single=k==='atk'||k==='fist'||foeIt||(s&&(s.kind==='phys'||s.kind==='magic'));","single=k==='atk'||k==='fist'||foeIt||(s&&(s.kind==='phys'||s.kind==='magic'||s.kind==='cleave'));")
rep(" else if(s&&s.kind==='heal'){healMenu(k)}"," else if(s&&s.kind==='heal'){healMenu(k)}\n else if(s&&s.kind==='revive'){reviveMenu(k)}")
rep("function healPlayer(i){",
    "function reviveMenu(k){BT.healSk=k;var h='<h3>讓誰站起來？</h3>',any=false;BT.party.forEach(function(p,i){var ok=p.hp<=0;if(ok)any=true;h+='<button class=\"btn\" data-m=\"skr\" data-a=\"'+i+'\" '+(ok?'':'disabled')+'>'+esc(p.name)+'｜'+(p.hp>0?p.hp+'/'+p.max:'倒地')+'</button>'});if(!any)h+='<div class=\"mut\">現在沒有人倒地。</div>';h+='<button class=\"btn\" data-m=\"close\">取消</button>';modal(h)}\n"
    "function revivePlayer(i){var p=BT.party[i],P0=Pl(),k=BT.healSk||'revive';if(!p||p.hp>0||BT.mode==='busy')return;closeModal();P0.def=false;runRound(function(){useSkill(P0,k,p)})}\n"
    "function healPlayer(i){")
rep("if(m==='skh'){closeModal();healPlayer(+a);return}","if(m==='skh'){closeModal();healPlayer(+a);return}if(m==='skr'){revivePlayer(+a);return}")
# 冒險者：納爾 +20%
rep("BT.foes.forEach(function(f){xp+=f.tr.xp;pts+=f.tr.pts;k[f.name]=(k[f.name]||0)+1});","BT.foes.forEach(function(f){xp+=f.tr.xp;pts+=f.tr.pts;k[f.name]=(k[f.name]||0)+1});pts=Math.round(pts*advMul());")
rep("var v=ri(15,35)*lv*(good?2:1);G.pts+=v;","var v=Math.round(ri(15,35)*lv*(good?2:1)*advMul());G.pts+=v;")
rep("tryBak:tryBak,sj:sj,","tryBak:tryBak,sj:sj,advMul:advMul,useSkill:useSkill,")
io.open(p,'w',encoding='utf-8').write(s)
print('ok')
