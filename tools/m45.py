# M4-5 通用頭像：AI 新創人物依種族×性別（人類再分年齡）套 img/gen/isk_g_*.webp；劇情頁、人物誌、聊天（載入器 1.3）
import sys, io
P='index.html'; DJ='data.js'
s=io.open(P,encoding='utf-8').read(); d=io.open(DJ,encoding='utf-8').read()
def rep(src,a,b,cnt=1):
    n=src.count(a)
    if n!=cnt: sys.exit('找不到或不唯一(%d)：%s'%(n,a[:80]))
    return src.replace(a,b)
d=rep(d,"D.WB_KW=",r"""// 通用頭像（AI 新創人物）：img/gen/isk_g_<種族>_<性別>[_<年齡>].webp；人類分青年 y／中年 m／老年 o
D.GEN_RACE=[['hum',/人類|人类|人族|^人$/],['tig',/虎/],['fox',/狐/],['rab',/兔/],['elf',/精靈|精灵|妖精/],['drg',/龍|龙/],['dwf',/矮人/]];
D.GEN_F=/女|娘|婆|婦|妇|妻|姐|姊|妹|嬸|婶|母|她|夫人|小姐|奶奶|阿姨|修女|巫女|千金|公主|女王/;
D.GEN_M=/男|爺|爷|伯|叔|(?:^|[^夫])夫(?!人)|兄|弟|父|漢|汉|他|先生|老頭|老头|小子|少年|神父|大叔|王子|國王|国王|少爺|少爷|僧/;
D.GEN_OLD=/老|婆婆|爺爺|爷爷|奶奶|白髮|白发|年邁|年迈|祖/;
D.GEN_YOUNG=/少年|少女|年輕|年轻|青年|學徒|学徒|小子|姑娘|新人|見習|见习/;
D.GEN_MID=/中年|大叔|阿姨|老闆娘|老板娘|嬸|婶|大嬸|夫人|掌櫃|掌柜/;
D.GEN_COL='#b39b78';
"""+"D.WB_KW=")
# --- 宣告欄位 ---
s=rep(s,"o.who=cut(ev.who||ev.role||o.who,24);o.where=cut(ev.where||o.where,20);",
 "o.who=cut(ev.who||ev.role||o.who,24);o.where=cut(ev.where||o.where,20);genSet(o,ev,n);")
s=rep(s,"addNpc({name:p.name,who:p.who||p.role});return p.name+' 想加入（待你確認）'}",
 "addNpc({name:p.name,who:p.who||p.role,race:p.race||ev.race,sex:ev.sex,age:ev.age});return p.name+' 想加入（待你確認）'}")
s=rep(s,"function addNpc(ev){",r"""function genRace(t){t=String(t||'');for(var i=0;i<D.GEN_RACE.length;i++){if(D.GEN_RACE[i][1].test(t))return D.GEN_RACE[i][0]}return''}
function genSex(t){t=String(t||'');if(/^(男|male|m)$/i.test(t))return'm';if(/^(女|female|f)$/i.test(t))return'f';var f=D.GEN_F.test(t),m=D.GEN_M.test(t);return f&&!m?'f':m&&!f?'m':''}
function genAge(t){t=String(t||'');if(/^(青年|年輕|年轻|y)$/.test(t))return'y';if(/^(中年|m)$/.test(t))return'm';if(/^(老年|老|o)$/.test(t))return'o';
 var N={'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9},m=/([二三四五六七八九])十|(\d{2})\s*[歲岁]/.exec(t),a=m?(m[1]?N[m[1]]*10:+m[2]):0;
 if(a)return a>=55?'o':a>=35?'m':'y';if(D.GEN_OLD.test(t))return'o';if(D.GEN_YOUNG.test(t))return'y';if(D.GEN_MID.test(t))return'm';return''}
function genSet(o,ev,n){var t=[ev.who,ev.role,ev.note,o.who].filter(Boolean).join(' ');
 if(ev.race){var r=genRace(ev.race);o.race=r||'x'}else if(!o.race){var r2=genRace(t);if(r2)o.race=r2}
 var sx=ev.sex?genSex(ev.sex):'';if(sx)o.sex=sx;else if(!o.sex){sx=genSex(t);if(sx)o.sex=sx}
 var ag=ev.age?genAge(ev.age):'';if(ag)o.age=ag;else if(!o.age){ag=genAge(t);if(ag)o.age=ag}}
function genCode(o){if(!o)return'unknown';var r=o.race||'hum';if(r==='x'||!o.sex)return'unknown';return r==='hum'?'hum_'+o.sex+'_'+(o.age||'m'):r+'_'+o.sex}
function genMap(){var m={};Object.keys(G.lore.npc).forEach(function(n){if(faceOf(n))return;var o=G.lore.npc[n],c=genCode(o);m[n]=c;(o.alias||[]).forEach(function(a){if(a.length>=2&&!faceOf(a)&&!m[a])m[a]=c})});return m}
function addNpc(ev){""")
# --- 劇情頁：名單外改用通用頭像 ---
s=rep(s,"var f=faceOf(m[1]);if(!f)return '';",
 "var f=faceOf(m[1]);if(!f){var gm=genMap()[m[1].replace(/\\u200b/g,'')];if(!gm)return '';f={k:gm,c:D.GEN_COL,gen:1}}")
s=rep(s,"<img src=\"'+IMG_BASE+'face/isk_f_'+f.k+'.webp\"","<img src=\"'+IMG_BASE+(f.gen?'gen/isk_g_':'face/isk_f_')+f.k+'.webp\"")
# --- 人物誌：小頭像＋手動種族性別年齡 ---
s=rep(s,"return'<div class=\"row\"><span>'+esc(n)+'</span><span class=\"mut\">'+esc([o.who,o.where,o.alias&&o.alias.length?'又稱'+o.alias.join('、'):''].filter(Boolean).join('｜'))+'</span></div>'",
 "var fc=faceOf(n),src=IMG_BASE+(fc?'face/isk_f_'+fc.k:'gen/isk_g_'+genCode(o))+'.webp';return'<div class=\"row\"><span style=\"display:flex;align-items:center;gap:6px\"><img src=\"'+src+'\" alt=\"\" onerror=\"this.remove()\" style=\"width:28px;height:28px;border-radius:50%;object-fit:cover\">'+esc(n)+'</span><span class=\"mut\">'+esc([o.who,o.where,o.alias&&o.alias.length?'又稱'+o.alias.join('、'):''].filter(Boolean).join('｜'))+'</span></div>'")
s=rep(s,"<label>別稱（用、分開，例：跛腳、老歐；提到別稱也會提醒 AI）</label><input id=\"ad-al\" maxlength=\"30\">';",
 "<label>別稱（用、分開，例：跛腳、老歐；提到別稱也會提醒 AI）</label><input id=\"ad-al\" maxlength=\"30\"><label>頭像（種族／性別／年齡；已記下的人重新填一次就會改）</label><div class=\"row\" style=\"gap:6px\"><select id=\"ad-race\"><option value=\"\">種族自動</option><option>人類</option><option>虎人</option><option>狐人</option><option>兔人</option><option>精靈</option><option>龍人</option><option>矮人</option><option value=\"其他\">其他（剪影）</option></select><select id=\"ad-sex\"><option value=\"\">性別自動</option><option>男</option><option>女</option></select><select id=\"ad-age\"><option value=\"\">年齡自動</option><option>青年</option><option>中年</option><option>老年</option></select></div>';")
s=rep(s,"r=addNpc({man:1,name:n,who:val('ad-w'),where:val('ad-p'),alias:val('ad-al')})",
 "r=addNpc({man:1,name:n,who:val('ad-w'),where:val('ad-p'),alias:val('ad-al'),race:val('ad-race'),sex:val('ad-sex'),age:val('ad-age')})")
# --- 給載入器的名單 ---
s=rep(s,"post({t:'arm',obj:compact(pk),tail:tailFor(),pool:pk.pool,lk:ARMLK,mx:D.LORE_AI_MAX});",
 "post({t:'arm',obj:compact(pk),tail:tailFor(),pool:pk.pool,lk:ARMLK,mx:D.LORE_AI_MAX,fm:genMap()});")
# --- 宣告規格 ---
s=rep(s,"\"alias\":[\"別人對他的稱呼，2～4 字，例：跛腳\"]}（alias 可省略）；",
 "\"alias\":[\"別人對他的稱呼，2～4 字，例：跛腳\"],\"race\":\"人類|虎人|狐人|兔人|精靈|龍人|矮人\",\"sex\":\"男|女\",\"age\":\"青年|中年|老年\"}（alias、race、sex、age 可省略；有寫手帳才配得到對的頭像）；")
s=rep(s,"\"race\":\"種族\",\"who\":\"來歷\"}（玩家確認才加入）","\"race\":\"種族\",\"sex\":\"男|女\",\"who\":\"來歷\"}（玩家確認才加入）")
s=rep(s,"faceD:faceD,faceOf:faceOf,","faceD:faceD,faceOf:faceOf,genMap:genMap,genCode:genCode,genSet:genSet,")
io.open(P,'w',encoding='utf-8',newline='').write(s); io.open(DJ,'w',encoding='utf-8',newline='').write(d)
print('ok',len(s.encode()),len(d.encode()))
