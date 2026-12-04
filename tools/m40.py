# M3-8：自創技能、請 AI 補登、正文比對（python tools/m40.py index.html index.html）
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,('anchor',a[:70],s.count(a))
    s=s.replace(a,b)

# ---------- 簡→繁 常見字（正文比對用） ----------
PAIRS=('剑劍 斩斬 鸣鳴 龙龍 风風 云雲 闪閃 灵靈 枪槍 铠鎧 药藥 剂劑 环環 链鏈 项項 坠墜 宝寶 术術 击擊 斗鬥 战戰 护護 卫衛 圣聖 针針 书書 轴軸 阵陣 冻凍 裂裂 杀殺 绝絕 无無 双雙 连連 缠纏 绕繞 缚縛 疗療 复復 苏甦 体體 气氣 强強 飞飛 跃躍 华華 丽麗 银銀 铁鐵 钢鋼 铜銅 黄黃 红紅 蓝藍 绿綠 兰蘭 叶葉 树樹 门門 东東 国國 骑騎 师師 长長 队隊 员員 们們 为為 这這 个個 么麼 习習 学學 会會 领領 获獲 给給 进進 过過 时時 间間 见見 说說 话話 让讓 从從 对對 将將 与與 现現 还還 发發 动動 释釋 维維 启啟 咏詠 声聲 头頭 脑腦 狱獄 鬼鬼 妖妖 兽獸 鸟鳥 鱼魚 蛇蛇 虫蟲 猎獵 贼賊 弯彎 锤錘 镰鐮 斧斧 盔盔 袍袍 帽帽 鞋鞋 带帶 戒戒 符符 咒咒 爆爆 烧燒 灭滅 灯燈 炼煉 炉爐 锻鍛 铸鑄 晶晶 钻鑽 玛瑪 琉琉 璃璃 珠珠 坛壇 庙廟 馆館 楼樓 桥橋 车車 马馬 驱驅 驰馳 冲衝 杂雜 乱亂 碎碎 断斷 毁毀 坏壞 伤傷 痛痛 愈癒 脉脈 经經 纹紋 线線 织織 丝絲 网網 罗羅 纱紗 绸綢 锦錦 绣繡 缝縫 纽紐 扣扣 钮鈕 铃鈴 钟鐘 镜鏡 刃刃 锋鋒 锐銳 钝鈍 弹彈 炮砲 雾霧 霜霜 冰冰 电電 雷雷 岩岩 尘塵 沙沙 烟煙 焰焰 炽熾 热熱 温溫 凉涼 寒寒 暗暗 阴陰 阳陽 天天 地地 魂魂 魄魄 恶惡 邪邪 诅詛 祝祝 祷禱 愿願 梦夢 眠眠 乐樂 欢歡 喜喜 悲悲 怒怒 惊驚 恐恐 惧懼 忧憂 虑慮 爱愛 恋戀 亲親 友友 敌敵 仇仇 赏賞 罚罰 属屬 讨討 战戰 败敗 胜勝 荣榮 誉譽 贵貴 贱賤 买買 卖賣 钱錢 币幣 纳納 尔爾 级級 阶階 层層 帮幫 递遞 赠贈 归歸 选選 择擇 继繼 续續 获獲 实實 际際 应應 该該 认認 识識 记記 忆憶 阅閱 读讀 写寫 画畫 图圖 像像 样樣 种種 类類 机機 关關 开開 闭閉 锁鎖 钥鑰 匙匙')
TC={}
for p in PAIRS.split():
    if len(p)==2 and p[0]!=p[1]: TC[p[0]]=p[1]
tcjs='{'+','.join("'%s':'%s'"%(k,v) for k,v in TC.items())+'}'

# ---------- 1. 技能清單加入自創技能 ----------
rep("function unitSkills(u){var o=[];jobOf(u).forEach(function(j){(JOB[j]?JOB[j].skills:[]).forEach(function(x){if(jobLv(u,j)>=x[1]&&o.indexOf(x[0])<0)o.push(x[0])})});return o}",
    "function unitSkills(u){var o=[];jobOf(u).forEach(function(j){(JOB[j]?JOB[j].skills:[]).forEach(function(x){if(jobLv(u,j)>=x[1]&&o.indexOf(x[0])<0)o.push(x[0])})});csOf(u).forEach(function(c){var k='cs'+c.id;if(SK[k]&&o.indexOf(k)<0)o.push(k)});return o}")
# 存檔
rep("Object.keys(G.guests).forEach(regGuest);",
    "Object.keys(G.guests).forEach(regGuest);G.cskill=G.cskill||{seq:0,list:[]};G.cskill.list=G.cskill.list||[];G.cskill.list.forEach(regCs);G.repair=G.repair||null;")
# 自創的強化技能用自己的名字
rep("case'buff':{u.mp-=s.mp;BT.buff={r:s.dur};blog(nm(u)+' 鼓舞了全隊，傷害提高 25%');return true}",
    "case'buff':{u.mp-=s.mp;BT.buff={r:s.dur};blog(nm(u)+(s.custom?' 施展「'+s.n+'」，全隊':' 鼓舞了全隊，')+'傷害提高 25%');return true}")
# 狀態頁技能列：標出自創、探索類不寫 MP
rep("'<div class=\"row\"><span>'+s2.n+'（MP '+s2.mp+'）</span>",
    "'<div class=\"row\"><span>'+(s2.custom?'✦':'')+s2.n+(s2.kind==='util'?'（劇情用）':'（MP '+s2.mp+'）')+'</span>")

# ---------- 2. M3-8 主體 ----------
BODY=r'''// ===== M3-8 自創技能、請 AI 補登、正文比對 =====
var TC=__TC__;
function tcz(x){return String(x==null?'':x).replace(/[\s「」『』“”"'‘’·・。，、！？!?,.：:（）()\[\]【】]/g,'').replace(/[一-鿿]/g,function(c){return TC[c]||c}).toLowerCase()}
function inBody(name,body){if(!body)return true;var n=tcz(name);return !n||tcz(body).indexOf(n)>=0}
function csKey(u){return u===G?'主角':(u&&u.name)}
function csOf(u){var k=csKey(u);return((G&&G.cskill&&G.cskill.list)||[]).filter(function(c){return c.who===k})}
function csLabel(w){return w==='主角'?(G.name||'主角'):w}
function csElem(x){x=String(x||'');if(D.CS_ELEMS.indexOf(x)>=0)return x;if(/火|炎|焰|熾|燃|炙/.test(x))return'火';if(/水|冰|霜|雪|潮|浪|泉/.test(x))return'水';if(/風|嵐|颶|旋|疾風/.test(x))return'風';if(/土|岩|石|地裂|砂|沙/.test(x))return'土';return''}
function csFxOf(x){x=String(x||'');if(D.CS_FX.indexOf(x)>=0)return x;if(/毒/.test(x))return'毒';if(/麻|痺|電|雷/.test(x))return'麻痺';if(/眠|睡|夢|催/.test(x))return'睡眠';if(/縛|綁|鎖|纏|絆|定身|束/.test(x))return'束縛';return'毒'}
function csGuess(x){x=String(x||'');if(/治|癒|療|回復|恢復|祈|救|再生/.test(x))return'治療';if(/毒|麻|痺|眠|睡|縛|綁|鎖|纏|封|詛|咒縛|定身/.test(x))return'妨礙';if(/鼓舞|祝福|加持|強化|激勵|戰吼|戰歌|士氣|守護/.test(x))return'強化';
 if(/魔|法|術|咒|球|彈|雷|電|炎|焰|冰|霜|風暴|火|閃光|光線|星/.test(x))return'魔法';if(/斬|擊|拳|踢|刺|劍|刀|槍|突|砍|劈|打|斧|錘|槌|射|箭|爪|牙/.test(x))return'物理';return'探索'}
function csTpl(c){var key=c.kind;if((c.kind==='魔法'||c.kind==='治療')&&c.target==='全體')key+='全體';else if(c.kind==='妨礙')key='妨礙'+(c.fx||'毒');
 var T0=D.CUSTOM_SKILL[key]||D.CUSTOM_SKILL['探索'],base=T0.from&&SK[T0.from]?SK[T0.from]:{},o=Object.assign({},base,T0);delete o.from;delete o.names;delete o.elems;
 if(o.kind==='magic'||o.kind==='magicall')o.elem=c.elem||null;
 var FXN={poison:'中毒',para:'麻痺',sleep:'睡眠',bind:'束縛'},d;
 if(o.kind==='phys'&&o.fx)d='單體攻擊，'+(o.fx.p>=.6?'高機率':'有機會')+(FXN[o.fx.k]||'');else if(o.kind==='phys')d='單體 '+o.mult+' 倍傷害';
 else if(o.kind==='magic')d=(o.elem?o.elem+'屬性':'無屬性')+'魔法，單體';else if(o.kind==='magicall')d=(o.elem?o.elem+'屬性':'無屬性')+'魔法，全體';
 else if(o.kind==='heal')d='回復一名隊友的生命';else if(o.kind==='healall')d='回復全隊的生命';else if(o.kind==='buff')d='全隊傷害 +25%，持續 '+o.dur+' 回合';else d='劇情用，沒有戰鬥數值';
 o.n=c.name;o.custom=1;o.d='自創｜'+d+(c.note?'｜'+c.note:'');return o}
function regCs(c){SK['cs'+c.id]=csTpl(c)}
function csTaken(n){return Object.keys(SK).some(function(k){return !SK[k].custom&&SK[k].n===n})||D.BONUS.some(function(b){return b.n===n})}
function csPlan(ev){var n=cut(ev.name,12);if(!n)throw new Error('技能沒有名字');if(csTaken(n))throw new Error('「'+n+'」和現有技能同名');
 var w=cut(ev.who||ev.owner,12),who='主角',raw='';if(w&&w!=='主角'&&w!==G.name&&!/^(我|你|玩家|自己|主人公)$/.test(w)){if(person(w))who=w;else raw=w}
 var hint=n+' '+cut(ev.note,40),kind=cut(ev.kind,2);if(D.CS_KINDS.indexOf(kind)<0)kind=csGuess(hint);
 var p={t:'skill',name:n,who:who,kind:kind,note:cut(ev.note,40)};if(raw)p.whoRaw=raw;
 if(kind==='魔法'){p.elem=csElem(ev.elem)||csElem(n)}
 if(kind==='魔法'||kind==='治療')p.target=(/全/.test(String(ev.target||''))||/全體|全隊|風暴|群|範圍|一帶|所有|雨|陣|爆裂|新星/.test(n))?'全體':'單體';
 if(kind==='妨礙')p.fx=csFxOf(ev.fx||hint);return p}
function csTxt(p){var t=csTpl(p),dt=p.kind+(p.elem?'・'+p.elem:'')+(p.target==='全體'?'・全體':'')+(p.fx?'・'+p.fx:'');
 return'自創技能「'+p.name+'」｜'+csLabel(p.who)+'・'+dt+(t.kind==='util'?'（劇情用）':'｜MP '+t.mp)+(p.whoRaw?'（名冊找不到「'+p.whoRaw+'」，先記在你身上）':'')}
function offerSkill(ev){var p=csPlan(ev),old=G.cskill.list.filter(function(c){return c.who===p.who&&c.name===p.name})[0];
 if(old){if(p.note&&p.note!==old.note){old.note=p.note;regCs(old);return'更新技能說明：'+p.name}return null}
 if(G.offers.some(function(o){return o.t==='skill'&&o.name===p.name&&o.who===p.who}))return null;
 p.id=++G.oid;p.txt=csTxt(p);G.offers.push(p);if(G.offers.length>D.OFFER_MAX)G.offers.shift();tabDot('story');return p.name+'（技能，待你確認）'}
function csCount(who,util){return G.cskill.list.filter(function(c){return c.who===who&&((c.kind==='探索')===!!util)}).length}
function csFull(o){var u=o.kind==='探索';return csCount(o.who,u)>=(u?D.CS_UTIL_MAX:D.CS_MAX)}
function csLearn(o,dropId){if(dropId!=null){var old=G.cskill.list.filter(function(c){return c.id===+dropId})[0];G.cskill.list=G.cskill.list.filter(function(c){return c.id!==+dropId});if(old)delete SK['cs'+old.id]}
 var c={id:++G.cskill.seq,name:o.name,who:o.who,kind:o.kind,day:G.day};['elem','target','fx','note'].forEach(function(k){if(o[k])c[k]=o[k]});G.cskill.list.push(c);regCs(c);note(csLabel(o.who)+' 學會「'+o.name+'」');return csLabel(o.who)+' 學會「'+o.name+'」'}
function csRepMenu(o){var u=o.kind==='探索',L=G.cskill.list.filter(function(c){return c.who===o.who&&((c.kind==='探索')===u)});
 var h='<h3>技能已滿</h3><div class="mut">'+esc(csLabel(o.who))+' 的'+(u?'探索類':'戰鬥類')+'自創技能已經有 '+L.length+' 個。要學「'+esc(o.name)+'」，得先換掉一個：</div>';
 h+=L.map(function(c){return'<button class="btn wide" data-m="csrep" data-a="'+o.id+':'+c.id+'">換掉「'+esc(c.name)+'」（'+esc(c.kind)+'）</button>'}).join('')+'<button class="btn" data-m="close">先不要</button>';modal(h)}
function csReplace(a){var q=String(a).split(':'),i=G.offers.findIndex(function(o){return o.id===+q[0]});if(i<0)return;var o=G.offers[i];G.offers.splice(i,1);var msg=csLearn(o,q[1]);persist();closeModal();toast(msg);render()}
function csHtml(){var L=G.cskill.list;if(!L.length)return'';return'<h4>自創技能</h4>'+L.map(function(c){var t=SK['cs'+c.id]||{};return'<div class="row"><span>✦'+esc(c.name)+'</span><span class="mut">'+esc(csLabel(c.who)+'｜'+c.kind+(c.elem?'・'+c.elem:'')+(c.target==='全體'?'・全體':'')+(c.fx?'・'+c.fx:'')+(t.kind==='util'?'':'｜MP '+t.mp))+'</span></div>'}).join('')}
// 正文寫了卻沒宣告：只抓有明確句型的
var MISS_RX=[['物品',/(?:獲得|获得|得到|收下|拿到|接過|接过|交給你|交给你|遞給你|递给你|送給你|送给你|塞給你|塞给你|塞進你|塞进你|贈予|赠予)[^「『。\n]{0,10}[「『]([^」』\n]{1,12})[」』]/g],
 ['物品',/[把將将][^「『。\n]{0,6}[「『]([^」』\n]{1,12})[」』](?:放到|放進|放进|塞給|塞给|塞進|塞进|交給|交给|遞給|递给|送給|送给|交到|按在|放在)你/g],
 ['技能',/(?:學會|学会|領悟|领悟|習得|习得|掌握了|悟出|學到|学到)[^「『。\n]{0,10}[「『]([^」』\n]{1,12})[」』]/g],
 ['同伴',/([一-鿿]{2,6}?)(?:正式|也|終於|终于)?(?:加入了?(?:你們的|你们的|你的)?(?:隊伍|队伍|小隊|小队)|成[為为]了?(?:你的|你們的|你们的)?(?:同伴|隊友|队友))/g]];
function gearNames(o,a,d){if(!o||typeof o!=='object'||d>3)return;if(typeof o.n==='string')a(o.n);Object.keys(o).forEach(function(k){if(o[k]&&typeof o[k]==='object')gearNames(o[k],a,d+1)})}
function knownSet(){var s={};function a(x){x=tcz(x);if(x)s[x]=1}
 Object.keys(G.lore.npc).forEach(a);Object.keys(G.lore.misc).forEach(a);Object.keys(G.variants).forEach(a);G.keep.forEach(function(x){a(x.name)});G.bag.forEach(function(x){a(x.n)});gearNames(G.gear,a,0);
 G.roster.forEach(function(p){a(p.name)});Object.keys(D.COMP).forEach(a);G.cskill.list.forEach(function(c){a(c.name)});G.offers.forEach(function(o){a(o.name)});
 Object.keys(SK).forEach(function(k){a(SK[k].n)});Object.keys(ITEM).forEach(function(k){a(ITEM[k].n)});Object.keys(EN).forEach(a);Object.keys(D.CARD||{}).forEach(function(k){a(k+'的卡片');a(k+'卡片')});a(G.name);return s}
function findMiss(raw){raw=String(raw||'');if(!raw)return[];var K=knownSet(),out=[],seen={};
 MISS_RX.forEach(function(r){var k=r[0],rx=new RegExp(r[1].source,'g'),m;while((m=rx.exec(raw))){var n=m[1].trim();if(k==='同伴'&&n.lastIndexOf('的')>=0)n=n.slice(n.lastIndexOf('的')+1);if(!n||/[。！？!?，,、…~～\s]/.test(n))continue;
  if(k==='同伴'&&(/^(她|他|你|我|它|這|那|这|对|對|也|就|便|於是|于是|已經|已经)/.test(n)||n.length<2))continue;var z=tcz(n);if(!z||K[z]||seen[z])continue;
  if(Object.keys(K).some(function(x){return x.length>=2&&(z.indexOf(x)>=0&&k==='同伴')}))continue;seen[z]=1;out.push({k:k,n:n})}});return out.slice(0,D.MISS_MAX)}
function missHtml(){var L=ST.miss||[];if(!L.length||G.in||!G.started)return'';
 return'<div class="card" style="border-color:#7a6430"><b style="color:var(--amb)">🔎 可能漏登</b><div>'+L.map(function(x){return esc(x.k+'：'+x.n)}).join('、')+'</div><div class="mut">正文提到了，但 AI 沒有宣告，手帳還沒記下。</div><div class="btns"><button class="btn sm amb" data-m="fix">請 AI 補登</button><button class="btn sm" data-m="missno">不用了</button></div></div>'}
function fixAsk(){if(!G.started){toast('請先啟用探索手帳');return}if(G.in){toast('迷宮中不能和 AI 對話');return}if(ST.busy){toast('AI 還在回覆，請稍等');return}
 post({t:'fill',text:D.FIX_REQ,send:false,keep:false,safe:true});if(!P)toast('（測試模式）已準備補登指令')}
function fixTail(){var ns=[];function a(x){if(x&&ns.indexOf(x)<0)ns.push(x)}
 Object.keys(G.lore.npc).forEach(a);Object.keys(G.lore.misc).forEach(a);Object.keys(G.variants).forEach(a);G.keep.forEach(function(x){a(x.name)});G.bag.forEach(function(x){if(x.by)a(x.n)});Object.keys(G.guests).forEach(a);G.cskill.list.forEach(function(c){a(c.name)});G.offers.forEach(function(o){a(o.name)});
 return'\n（這是【補登】回合：不要寫時空列、正文、行動按鈕或狀態欄，也不要推進劇情或時間。只回頭檢查你上一則回覆的正文，把裡面新出現、但沒有宣告的東西，用 ```isk 區塊補上宣告，格式：'+nwSpec()+'。手帳已經記得：'+(ns.slice(-60).join('、')||'（還沒有）')+'，這些不要重複。沒有可補的，就只回「無需補登」。）'}
function nwSpec(){return'新人物 {"type":"npc","name":"名字","who":"身分","where":"在哪裡"}；地點或傳聞 {"type":"lore","name":"名稱","text":"一句說明"}；送東西 {"type":"gift","name":"物品名","kind":"武器|防具|飾品|回復藥|解毒藥|卡片|納爾|物品","n":數量,"from":"誰給的"}（數值由手帳換算，玩家確認才入帳，正文不要寫數值）；新魔物 {"type":"monster","name":"名字","like":"最像的現有魔物"}；想加入的新同伴 {"type":"ally_join","name":"名字","role":"前衛|斥候|治療|魔法","race":"種族","who":"來歷"}（玩家確認才加入）；新技能 {"type":"skill","name":"技能名","who":"主角或同伴的名字","kind":"物理|魔法|治療|強化|妨礙|探索","elem":"火|水|風|土（可省略）","target":"單體|全體"}（玩家確認才學會，威力由手帳換算，正文不要寫數值；和職業技能同名的不收）'}
var REP_OK=['npc','lore','gift','monster','ally_join','skill'];
'''.replace('__TC__',tcjs)
rep("function apply(ev){var t=ev&&ev.type;", BODY+"function apply(ev){var t=ev&&ev.type;")

# apply：skill 事件
rep("case'npc':return addNpc(ev);","case'npc':return addNpc(ev);\n case'skill':return offerSkill(ev);")

# 收下：技能分支（滿了先問要換掉哪個）
rep("var o=G.offers[i],msg='';G.offers.splice(i,1);",
    "var o=G.offers[i],msg='';if(o.t==='skill'&&csFull(o)){csRepMenu(o);return}G.offers.splice(i,1);")
rep(" if(o.t==='guest'){if(D.COMP[o.name]&&!G.guests[o.name])",
    " if(o.t==='skill'){msg=csLearn(o)}\n else if(o.t==='guest'){if(D.COMP[o.name]&&!G.guests[o.name])")
# 待確認卡：正文沒提到的警示＋補登按鈕
rep("esc(o.txt)+(o.from?'<br><small class=\"mut\">來自 '+esc(o.from)+'</small>':'')",
    "esc(o.txt)+(o.warn?'<br><small style=\"color:#e0a040\">⚠ 正文沒提到，確認一下再收</small>':'')+(o.from?'<br><small class=\"mut\">來自 '+esc(o.from)+'</small>':'')")
rep("data-m=\"offno\" data-a=\"'+o.id+'\">不要</button></span></div>'}).join('')+'</div>'}",
    "data-m=\"offno\" data-a=\"'+o.id+'\">不要</button></span></div>'}).join('')+'<div class=\"mut\" style=\"margin-top:6px\">正文還有東西沒出現在這裡？<button class=\"btn sm\" data-m=\"fix\">請 AI 補登</button></div></div>'}")
# 人物誌：自創技能、補登按鈕
rep("if(!np.length&&!ms.length&&!vs.length&&!G.keep.length)","if(!np.length&&!ms.length&&!vs.length&&!G.keep.length&&!G.cskill.list.length)")
rep(" if(G.keep.length)h+='<h4>隨身物品</h4>'"," h+=csHtml();\n if(G.keep.length)h+='<h4>隨身物品</h4>'")
rep("return h+'<button class=\"btn wide\" data-m=\"addmenu\">＋ 記進手帳（AI 漏記時手動補）</button></div>'}",
    "return h+'<button class=\"btn wide\" data-m=\"fix\">🔎 請 AI 補登（把正文裡漏記的補上）</button><button class=\"btn wide\" data-m=\"addmenu\">＋ 記進手帳（AI 漏記時手動補）</button></div>'}")
# 手動補登：技能
rep("var K={npc:'人物',item:'物品',mon:'魔物',ally:'同伴'}","var K={npc:'人物',item:'物品',mon:'魔物',ally:'同伴',skill:'技能'}")
rep(" if(kind==='ally')h+='<label>定位</label>",
    " if(kind==='skill')h+='<label>誰的技能</label><select id=\"ad-o\"><option value=\"主角\">'+esc(G.name||'主角')+'（你）</option>'+G.roster.map(function(p){return'<option>'+esc(p.name)+'</option>'}).join('')+'</select><label>類型</label><select id=\"ad-k2\">'+D.CS_KINDS.map(function(x){return'<option>'+x+'</option>'}).join('')+'</select><label>屬性（魔法用）</label><select id=\"ad-e\"><option value=\"\">無</option>'+D.CS_ELEMS.map(function(x){return'<option>'+x+'</option>'}).join('')+'</select><label>範圍（魔法、治療用）</label><select id=\"ad-t\"><option>單體</option><option>全體</option></select><label>效果（妨礙用）</label><select id=\"ad-x\">'+D.CS_FX.map(function(x){return'<option>'+x+'</option>'}).join('')+'</select><label>來歷（選填）</label><input id=\"ad-w\" maxlength=\"40\">';\n if(kind==='ally')h+='<label>定位</label>")
rep(" else if(kind==='ally'){offerGuest(",
    " else if(kind==='skill'){var rs;try{rs=offerSkill({name:n,who:val('ad-o'),kind:val('ad-k2'),elem:val('ad-e'),target:val('ad-t'),fx:val('ad-x'),note:val('ad-w')})}catch(x){toast(String(x.message||x));return}var os=G.offers.filter(function(o){return o.t==='skill'&&o.name===n})[0];closeModal();if(os){acceptOffer(os.id);return}persist();toast(rs||'已經會這個技能了');render();return}\n else if(kind==='ally'){offerGuest(")
# 附給 AI
rep(" if(G.keep.length)o['隨身物品']="," if(G.cskill.list.length)o['自創技能']=G.cskill.list.map(function(c){return csLabel(c.who)+'：'+c.name+'（'+c.kind+(c.elem?'・'+c.elem:'')+(c.target==='全體'?'・全體':'')+(c.fx?'・'+c.fx:'')+'）'});\n if(G.keep.length)o['隨身物品']=")
# tail【新東西】整行換掉
lines=s.split('\n');idx=[i for i,l in enumerate(lines) if l.startswith(" t+='【新東西】")]
assert len(idx)==1,idx
lines[idx[0]]=" t+='【新東西】可以自由創造新的人物、地點、物品、魔物、同伴與技能，但出現時要在 ```isk 區塊宣告，手帳才記得住（這一回合正文裡第一次出現的有名字的人、委託或傳聞、交到玩家手上的東西、玩家或同伴新學會的招式，每一樣都要宣告）：'+nwSpec()+'。送東西、新同伴、新技能的名字一定要寫進正文（用「」括起來），手帳會對照正文。資料裡的「人物誌」「見聞」「記下的魔物」「隨身物品」「自創技能」是之前出現過的，請沿用，不要改設定。';"
s='\n'.join(lines)

# ---------- 3. 補登回合 ----------
rep("function ingest(text){","function ingest(text,body){")
rep(" evs.forEach(function(ev){try{var r=apply(ev);if(r)done.push(r)}catch(x){bad.push(String(x.message||x))}});",
    " if(G.repair)evs=evs.filter(function(ev){var t=ev&&ev.type;if(REP_OK.indexOf(t)>=0)return true;bad.push('補登回合不收 '+t);return false});\n var oid0=G.oid|0;evs.forEach(function(ev){try{var r=apply(ev);if(r)done.push(r)}catch(x){bad.push(String(x.message||x))}});\n if(body)G.offers.forEach(function(o){if(o.id>oid0&&!inBody(o.name,body))o.warn=1});")
rep("var r=ingest(d.text);","var r=ingest(d.text,d.body);")
rep(" else if(d.t==='consumed'){"," else if(d.t==='repair'){G.repair={sid:ST.id,at:Date.now()};ST.miss=[];persist();if(TAB==='story')render()}\n else if(d.t==='consumed'){")
rep("post({t:'arm',obj:compact(),tail:tailFor()})}","post({t:'arm',obj:compact(),tail:tailFor()});post({t:'armRepair',tail:fixTail()})}")
# 劇情頁：補登回合的回覆不蓋掉正文；一般回覆找漏登
rep("function storyPush(d){grabStory(d);",
    "function storyPush(d){if(G.repair&&d.id!==G.repair.sid&&!G.in){ST.id=d.id;ST.lastD=d;ST.busy=!!d.busy;if(!d.busy){G.ls=d.id;G.repair=null;var m0=/無需補登|无需补登/.test(String(d.raw||''))?'補登：AI 說沒有要補的':'補登完成';if(ST.evs.indexOf(m0)<0)ST.evs.push(m0);persist()}if(TAB==='story'){var v0=$('view'),k0=v0.scrollTop;render();v0.scrollTop=k0}else tabDot('story');return}\n grabStory(d);")
rep("  G.ls=d.id;persist()}","  G.ls=d.id;ST.miss=findMiss(String(d.raw||''));persist()}")
rep("function storyHtml(){var h='<div class=\"sv\">'+offersHtml();","function storyHtml(){var h='<div class=\"sv\">'+offersHtml()+missHtml();")
rep("if(m==='offok'){acceptOffer(a);return}","if(m==='offok'){acceptOffer(a);return}if(m==='csrep'){csReplace(a);return}if(m==='fix'){closeModal();fixAsk();return}if(m==='missno'){ST.miss=[];render();return}")
# 測試出口
rep("window.__t={offerGift:offerGift,","window.__t={offerSkill:offerSkill,csPlan:csPlan,csReplace:csReplace,csOf:csOf,findMiss:findMiss,missHtml:missHtml,fixTail:fixTail,fixAsk:fixAsk,tcz:tcz,inBody:inBody,ST:function(){return ST},")
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))
