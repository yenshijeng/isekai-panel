# M4-12 通用頭像加職業類型（72 張，tools/split_sheet.py 切出）
import sys, io
P='index.html'; s=io.open(P,encoding='utf-8').read()
DP='data.js'; d=io.open(DP,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    if s.count(a)!=cnt: sys.exit('找不到或不唯一：'+a[:60]+' ×'+str(s.count(a)))
    s=s.replace(a,b)
a="D.NPC_MOVE_MAX=8;"
if d.count(a)!=1: sys.exit('data anchor')
d=d.replace(a,"""// 通用頭像的職業類型：依序比對身分文字，先中先贏（情報販子要先算盜賊、騎士團長先算貴族、巫女先算神職）
D.GEN_JOB=[['rog',/盜|賊|扒手|地痞|流氓|混混|情報販|黑市|乞丐|騙子|刺客|殺手|斥候|小偷|走私|強盜|山賊|海盜/],
 ['nob',/貴族|領主|伯爵|子爵|男爵|公爵|侯爵|少爺|千金|大小姐|夫人|官員|騎士團長|團長|王子|公主|國王|女王|大臣|城主|鎮長|議員/],
 ['pri',/神官|神父|修女|祭司|牧師|僧|巫女|主教|聖職|修道|治療師|聖女/],
 ['mag',/法師|魔法|魔導|術士|術師|學者|巫婆|女巫|巫師|研究|鍊金|煉金|賢者|教授|咒/],
 ['war',/衛兵|守衛|傭兵|騎士|戰士|劍士|士兵|冒險者|探索者|獵人|弓手|弓兵|拳|槍兵|護衛|保鑣|鏢|隊長|教官|武/],
 ['mer',/商|店|老闆|掌櫃|攤|小販|仲介|旅館|酒館|廚|侍者|服務生|帳房|買賣/]];
D.GEN_JOB_ZH={'戰士':'war','商人':'mer','法師':'mag','盜賊':'rog','神職':'pri','貴族':'nob','平民':'-'};
D.GEN_JOB_DEMI={war:'war',mag:'mag',rog:'rog',pri:'mag',nob:'war'}; // 亞人只有戰士、法術、街頭三類；商人、平民用原本的頭像
"""+a)
# genSet：職業
rep("var ag=ev.age?genAge(ev.age):'';if(ag)o.age=ag;else if(!o.age){ag=genAge(t);if(ag)o.age=ag}}",
    "var ag=ev.age?genAge(ev.age):'';if(ag)o.age=ag;else if(!o.age){ag=genAge(t);if(ag)o.age=ag}\n var jb=ev.job?genJob(ev.job):'';if(jb)o.job=jb;else if(!o.job||ev.who||ev.role){jb=genJob(t);if(jb)o.job=jb}}\n"
    "function genJob(t){t=String(t||'').trim();if(!t)return'';if(D.GEN_JOB_ZH[t])return D.GEN_JOB_ZH[t];if(/^(war|mer|mag|rog|pri|nob)$/.test(t))return t;for(var i=0;i<D.GEN_JOB.length;i++){if(D.GEN_JOB[i][1].test(t))return D.GEN_JOB[i][0]}return''}")
rep("function genCode(o){if(!o)return'unknown';var r=o.race||'hum';if(r==='x'||!o.sex)return'unknown';return r==='hum'?'hum_'+o.sex+'_'+(o.age||'m'):r+'_'+o.sex}",
    "function genCode(o){if(!o)return'unknown';var r=o.race||'hum';if(r==='x'||!o.sex)return'unknown';var j=o.job&&o.job!=='-'?o.job:'';if(r==='hum')return'hum_'+o.sex+'_'+(o.age||'m')+(j?'_'+j:'');j=D.GEN_JOB_DEMI[j]||'';return r+'_'+o.sex+(j?'_'+j:'')}")
rep("return genCode({race:genRace(n)||'hum',sex:sx,age:genAge(n)||'m'})}",
    "return genCode({race:genRace(n)||'hum',sex:sx,age:genAge(n)||'m',job:genJob(n)})}")
# AI 事件格式
rep('"age":"青年|中年|老年","rel"','"age":"青年|中年|老年","job":"戰士|商人|法師|盜賊|神職|貴族|平民","rel"')
rep('（alias、race、sex、age、rel、plan、gone 可省略；race、sex、age 有寫手帳才配得到對的頭像；',
    '（alias、race、sex、age、job、rel、plan、gone 可省略；race、sex、age、job 有寫手帳才配得到對的頭像；')
# 手動新增
rep('<option>老年</option></select></div>\';',
    '<option>老年</option></select><select id="ad-job"><option value="">職業自動</option><option>戰士</option><option>商人</option><option>法師</option><option>盜賊</option><option>神職</option><option>貴族</option><option>平民</option></select></div>\';')
rep("race:val('ad-race'),sex:val('ad-sex'),age:val('ad-age')})||'人物誌已更新';",
    "race:val('ad-race'),sex:val('ad-sex'),age:val('ad-age'),job:val('ad-job')})||'人物誌已更新';")
rep("头像（種族／性別／年齡；".replace('头','頭'),"頭像（種族／性別／年齡／職業；")
rep("faceGuess:faceGuess,","faceGuess:faceGuess,genJob:genJob,")
io.open(P,'w',encoding='utf-8').write(s); io.open(DP,'w',encoding='utf-8').write(d); print('m52 ok')
