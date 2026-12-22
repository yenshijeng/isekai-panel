# m67: 珀蘭城・旅館。在珀蘭結束一天：住旅館（收住宿費）或有傳送能力時傳送回據點過夜
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep("function nightPlace(n){if(!n)return G.base?'據點的大廳':'旅館的房間';",
    "var NIGHTAT='';\n"
    "function inPolan(){return String(G.loc||'').charAt(0)==='p'}\n"
    "function innFee(){return D.INN_FEE*(1+G.party.length)}\n"
    "function canWarpHome(){return bpv('warp')>0&&G.mp>=warpCost()}\n"
    "/* 今晚住哪：在珀蘭預設住珀蘭城・旅館，有傳送能力可以選回據點；在灰榆一律回住處 */\n"
    "function nightAt(){return inPolan()?(NIGHTAT==='home'&&canWarpHome()?'home':'pinn'):'home'}\n"
    "function nightPlace(n){if(nightAt()==='pinn')return'珀蘭城・旅館的房間';if(!n)return G.base?'據點的大廳':'旅館的房間';")
rep("function endDay(who){if(G.in||BT||G.dead)return;if(who&&!person(who))return;",
    "function endDay(who){if(G.in||BT||G.dead)return;if(who&&!person(who))return;var at=nightAt(),pol=inPolan(),fee=at==='pinn'?innFee():0;if(fee>G.pts){toast('納爾不夠付珀蘭旅館的住宿費（'+fee+'）');return}")
rep(" G.loc=sleepLoc();\n",
    " if(at==='pinn'){G.pts-=fee;G.loc='pinn';L.push('住宿：珀蘭城・旅館，付了 '+fee+' 納爾。隔天早上在珀蘭醒來。')}else{if(pol){G.mp-=warpCost();L.push('回去的方式：主角用傳送，從珀蘭直接回到'+LOC[sleepLoc()]+'（外人看不見，同伴只覺得一眨眼就到了）。')}G.loc=sleepLoc()}\n")
rep("  if(G.base&&G.rooms.bath){","  if(G.base&&G.rooms.bath&&at!=='pinn'){")
rep("今晚要和誰一起度過？選了之後會把這一天的結算交給 AI，寫夜晚的場面。</div>';",
    "今晚要和誰一起度過？選了之後會把這一天的結算交給 AI，寫夜晚的場面。</div>';\n"
    " if(inPolan()){var na=nightAt(),fe=innFee();h+='<div class=\"card\"><div class=\"mut\">今晚住哪裡？</div><div class=\"btns\"><button class=\"btn'+(na==='pinn'?' amb':'')+'\" data-m=\"nat\" data-a=\"pinn\">🏨 '+LOC.pinn+'（'+fe+' 納爾）</button>'+(bpv('warp')?'<button class=\"btn'+(na==='home'?' amb':'')+'\" data-m=\"nat\" data-a=\"home\"'+(canWarpHome()?'':' disabled')+'>🌀 傳送回'+LOC[sleepLoc()]+'（MP '+warpCost()+'）</button>':'')+'</div>'+(na==='pinn'?'<div class=\"mut\">住宿費每人 '+D.INN_FEE+' 納爾'+(fe>G.pts?'，<b>納爾不夠</b>':'')+'。留守的同伴在據點照常有產出；浴室只有回據點才泡得到。</div>':'')+'</div>'}")
rep("if(m==='night'){endDay(a);return}","if(m==='night'){endDay(a);return}if(m==='nat'){NIGHTAT=a;nightMenu();return}")
rep("<div class=\"row\"><span>住處</span><span>'+LOC[sleepLoc()]+(G.base?'（據點）':'')+'</span></div>'",
    "<div class=\"row\"><span>住處</span><span>'+(inPolan()?LOC.pinn+'（每人 '+D.INN_FEE+' 納爾）':LOC[sleepLoc()]+(G.base?'（據點）':''))+'</span></div>'")
rep("tryBak:tryBak,sj:sj,","tryBak:tryBak,sj:sj,nightAt:nightAt,innFee:innFee,setNightAt:function(v){NIGHTAT=v},")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
def drep(a,b):
    global d
    assert d.count(a)==1,a;d=d.replace(a,b)
drep(" ptemple:'珀蘭城・大神殿',\n"," ptemple:'珀蘭城・大神殿',\n pinn:'珀蘭城・旅館',\n")
drep(" ptemple:['大神殿'],\n"," ptemple:['大神殿'],\n pinn:['珀蘭城・旅館','珀蘭旅館','珀蘭的旅館'],\n")
drep("D.SMITH='smith';","D.SMITH='smith';\nD.INN_FEE=10;                   // 珀蘭城・旅館：每人每晚的住宿費（納爾）")
drep("D.VER='0.9.5';","D.VER='0.9.6';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
