# M4-1 記憶補強：人物誌／見聞／魔物改為「被提到才送＋3 回合去重」，可開關
# 用法：python3 tools/m41.py （在 repo 根目錄）
import re, sys, io
P = 'index.html'; DJ = 'data.js'
s = io.open(P, encoding='utf-8').read(); d = io.open(DJ, encoding='utf-8').read()
def rep(src, a, b, cnt=1):
    n = src.count(a)
    if n != cnt: sys.exit('找不到或不唯一(%d)：%s' % (n, a[:80]))
    return src.replace(a, b)

# --- data.js：拿掉固定回塞筆數，加去重與上限 ---
d = rep(d, "D.LORE_AI_NPC=12; D.LORE_AI_MISC=6; D.LORE_AI_MON=6; D.LORE_AI_KEEP=8;         // 每回合附給 AI 的筆數",
        "D.LORE_AI_KEEP=8;   // 隨身物品每回合附給 AI 的筆數（自創技能全附）\n"
        "D.LORE_GAP=3;       // 記憶補強：人物誌、見聞、魔物上次出現在 AI 眼前起算，滿幾回合才再補（實測 LunaTalk 壓縮後至少留最近 2～3 回合原文）\n"
        "D.LORE_AI_MAX=6;    // 記憶補強：每回合最多補幾筆（上一則 AI 回覆提到的、玩家訊息提到的各算一次上限）")

# --- 存檔欄位 ---
s = rep(s, "G.oid=G.oid|0;G.lseq=G.lseq|0;", "G.oid=G.oid|0;G.lseq=G.lseq|0;G.lsee=G.lsee||{};G.lmen=G.lmen||[];")

# --- 宣告時記下「AI 這回合看過」 ---
s = rep(s, "o.day=G.day;o.t=++G.lseq;var isNew=!G.lore.npc[n];",
        "o.day=G.day;o.t=++G.lseq;if(!ev.man)G.lsee['n:'+n]=G.turns|0;var isNew=!G.lore.npc[n];")
s = rep(s, "G.lore.misc[n]={text:cut(ev.text||ev.note,80),day:G.day,t:++G.lseq};",
        "G.lore.misc[n]={text:cut(ev.text||ev.note,80),day:G.day,t:++G.lseq};if(!ev.man)G.lsee['m:'+n]=G.turns|0;")
s = rep(s, "if(ev.note)v.note=cut(ev.note,60);v.t=++G.lseq;G.variants[n]=v;",
        "if(ev.note)v.note=cut(ev.note,60);v.t=++G.lseq;if(!ev.man)G.lsee['v:'+n]=G.turns|0;G.variants[n]=v;")
s = rep(s, "r=addNpc({name:n,who:val('ad-w'),where:val('ad-p')})", "r=addNpc({man:1,name:n,who:val('ad-w'),where:val('ad-p')})")
s = rep(s, "addVariant({name:n,like:val('ad-l'),", "addVariant({man:1,name:n,like:val('ad-l'),")

# --- loreForAI 改寫 ---
a = s.index("function loreForAI(){")
b = s.index("// ===== M3-8 自創技能", a)
s = s[:a] + r"""function loreKeys(c,n){var a=[n];if(c==='m'){var x=n.split(/[的之・]/)[0];if(x&&x!==n)a.push(x)}return a.filter(function(k){return k.length>=2})}
function loreAll(){var a=[];Object.keys(G.lore.npc).forEach(function(n){var x=G.lore.npc[n];a.push({k:'n:'+n,c:'人物誌',a:loreKeys('n',n),l:n+'｜'+[x.who,x.where].filter(Boolean).join('｜'),t:x.t|0})});
 Object.keys(G.lore.misc).forEach(function(n){var x=G.lore.misc[n];a.push({k:'m:'+n,c:'見聞',a:loreKeys('m',n),l:n+'：'+x.text,t:x.t|0})});
 Object.keys(G.variants).forEach(function(n){var v=G.variants[n];a.push({k:'v:'+n,c:'記下的魔物',a:loreKeys('v',n),l:n+'（像'+v.like+'）',t:v.t|0})});return a}
function loreDue(k){var s=G.lsee[k];return s==null||((G.turns|0)+1)-s>=D.LORE_GAP}
function loreMention(txt,list){txt=String(txt||'').replace(/[​\s]/g,'');return list.filter(function(e){return e.a.some(function(x){return txt.indexOf(x)>=0})})}
function lorePick(){if(G.memOff)return{force:[],pool:[]};var due=loreAll().filter(function(e){return loreDue(e.k)}),men=G.lmen||[];
 var force=due.filter(function(e){return men.indexOf(e.k)>=0}).sort(function(a,b){return b.t-a.t}).slice(0,D.LORE_AI_MAX);
 var pool=due.filter(function(e){return force.indexOf(e)<0}).map(function(e){return{k:e.k,c:e.c,a:e.a,l:e.l}});return{force:force,pool:pool}}
function loreSeen(keys){var t=G.turns|0;(keys||[]).forEach(function(k){G.lsee[k]=t});var ks=Object.keys(G.lsee);if(ks.length>150){var ok={};loreAll().forEach(function(e){ok[e.k]=1});ks.forEach(function(k){if(!ok[k])delete G.lsee[k]})}}
function loreReset(){G.lsee={};G.lmen=[];ARMLK=[]}
var ARMLK=[];
function loreForAI(pk){var o={};pk=pk||lorePick();pk.force.forEach(function(e){(o[e.c]=o[e.c]||[]).push(e.l)});
 if(G.cskill.list.length)o['自創技能']=G.cskill.list.map(function(c){return csLabel(c.who)+'：'+c.name+'（'+c.kind+(c.elem?'・'+c.elem:'')+(c.target==='全體'?'・全體':'')+(c.fx?'・'+c.fx:'')+'）'});
 if(G.keep.length)o['隨身物品']=G.keep.slice(-D.LORE_AI_KEEP).map(function(x){return x.name});
 if(G.offers.length)o['等玩家確認']=G.offers.map(function(x){return x.txt});return o}
function zw(n){n=String(n);return n.length>1?n.charAt(0)+'​'+n.slice(1):n}
""" + s[b:]

# --- compact / arm 帶 pool ---
s = rep(s, "function compact(){var o={'位置':", "function compact(pk){var o={'位置':")
s = rep(s, "var lf=loreForAI();Object.keys(lf)", "var lf=loreForAI(pk);Object.keys(lf)")
s = rep(s, "o['還沒遇到的同伴（照初遇條件登場，不要提前安排在別處）']=um.map(function(n){return n+'：'+D.RECRUIT[n].d});",
        "o['還沒遇到的同伴（照初遇條件登場，不要提前安排在別處）']=um.map(function(n){return zw(n)+'：'+D.RECRUIT[n].d});")
old_arm = re.search(r"function arm\(\)\{.*?\n", s).group(0)
s = s.replace(old_arm,
 "function arm(){if(!G.started){post({t:'arm',off:true});post({t:'pre',obj:compact(),tail:tailFor()});return}if(G.in&&!G.dead){post({t:'arm',off:true});return}"
 "var pk=lorePick();ARMLK=pk.force.map(function(e){return e.k});post({t:'arm',obj:compact(pk),tail:tailFor(),pool:pk.pool,lk:ARMLK,mx:D.LORE_AI_MAX});post({t:'armRepair',tail:fixTail()})}\n")
assert old_arm.count("post({t:'armRepair',tail:fixTail()})") == 1, old_arm

# --- 送出確認：記下這回合補了哪些 ---
s = rep(s, "else if(d.t==='consumed'){G.turns=(G.turns|0)+1;G.notes=[];persist()}",
        "else if(d.t==='consumed'){G.turns=(G.turns|0)+1;G.notes=[];loreSeen(Array.isArray(d.lore)?d.lore:ARMLK);ARMLK=[];G.lmen=[];persist()}")
# --- 上一則 AI 回覆提到誰 ---
s = rep(s, "function storyPush(d){",
        "function storyMen(d){if(typeof d.raw!=='string'||d.busy)return;var mk=loreMention(d.raw,loreAll()).map(function(e){return e.k});if(mk.join('|')!==(G.lmen||[]).join('|')){G.lmen=mk;persist()}}\nfunction storyPush(d){storyMen(d);")

# --- 換對話／接對話／還原：去重紀錄歸零 ---
s = rep(s, "G.conv=CVP.id;G.turns=0;G.turnsAtStory=0;CVP=null;", "G.conv=CVP.id;G.turns=0;G.turnsAtStory=0;loreReset();CVP=null;")
s = rep(s, "cvSave();adopt(bk);G.conv=CVP.id;CVP=null;", "cvSave();adopt(bk);G.conv=CVP.id;loreReset();CVP=null;")
s = rep(s, "var oc=G.conv;adopt(o);G.conv=oc;persist();", "var oc=G.conv;adopt(o);G.conv=oc;loreReset();persist();")

# --- 開關 UI ---
s = rep(s, "h+='<div class=\"mut\">故事裡出現的新人物、地點、傳聞、魔物和收到的東西，會記在這裡，之後每回合提醒 AI。</div>';",
        "h+='<div class=\"mut\">故事裡出現的新人物、地點、傳聞、魔物和收到的東西，會記在這裡。</div>';")
s = rep(s, "function loreHtml(){var h='<h3>人物誌與見聞</h3><div class=\"card\">',",
        "function loreHtml(){var h='<h3>人物誌與見聞</h3><div class=\"card\">'+memHtml(),")
s = rep(s, "var ACT={\n", "var ACT={\n mem:function(){G.memOff=G.memOff?0:1;persist();toast(G.memOff?'記憶補強已關閉':'記憶補強已開啟');render()},\n")
s = rep(s, "function csHtml(){",
 "function memHtml(){var on=!G.memOff;return'<div class=\"row\" style=\"align-items:center;gap:8px\"><span>🧠 記憶補強：<b style=\"color:var(--amb)\">'+(on?'開':'關')+'</b></span><button class=\"btn\" data-act=\"mem\">'+(on?'關閉':'開啟')+'</button></div>'"
 "+'<div class=\"mut\" style=\"margin-bottom:6px\">'+(on?'舊的人物、見聞、魔物在你的訊息或上一則 AI 回覆裡被提到時，補給 AI，減少長對話失憶；被提到的回合會多花一點 token（隨身物品與自創技能不論開關每回合都附）。':'人物、見聞、魔物不再補給 AI，最省 token；對話很長時 AI 可能忘記舊角色的細節。')+'</div>'}\n"
 "function csHtml(){")

# --- 測試鉤子 ---
s = rep(s, "loreForAI:loreForAI,", "loreForAI:loreForAI,lorePick:lorePick,loreAll:loreAll,loreMention:loreMention,loreReset:loreReset,zw:zw,")

io.open(P, 'w', encoding='utf-8', newline='').write(s); io.open(DJ, 'w', encoding='utf-8', newline='').write(d)
print('ok', len(s.encode('utf-8')), len(d.encode('utf-8')))
