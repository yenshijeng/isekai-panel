# M4-2 人物別稱＋灰榆鎮小神殿地點
# 用法：python3 tools/m42.py （在 repo 根目錄，接在 m41 之後）
import sys, io
P = 'index.html'; DJ = 'data.js'
s = io.open(P, encoding='utf-8').read(); d = io.open(DJ, encoding='utf-8').read()
def rep(src, a, b, cnt=1):
    n = src.count(a)
    if n != cnt: sys.exit('找不到或不唯一(%d)：%s' % (n, a[:80]))
    return src.replace(a, b)

# --- 地點：灰榆鎮・小神殿 ---
d = rep(d, " smith:'灰榆鎮・殘火工坊',\n hgate:", " smith:'灰榆鎮・殘火工坊',\n htemple:'灰榆鎮・小神殿',\n hgate:")
d = rep(d, " smith:['殘火工坊','工坊'],\n", " smith:['殘火工坊','工坊'],\n htemple:['灰榆鎮・小神殿','小神殿'],\n")
d = rep(d, "D.LORE_AI_MAX=6;", "D.NPC_ALIAS_MAX=3; // 人物別稱最多幾個（記憶補強比對用，每個 2～8 字）\nD.LORE_AI_MAX=6;")

# --- 人物別稱 ---
s = rep(s, "if(ev.note)o.note=cut(ev.note,60);o.day=G.day;o.t=++G.lseq;",
        "if(ev.note)o.note=cut(ev.note,60);var al=npcAlias(ev.alias||ev.aliases,n);if(al.length)o.alias=(o.alias||[]).concat(al).filter(function(x,i,a){return a.indexOf(x)===i}).slice(-D.NPC_ALIAS_MAX);o.day=G.day;o.t=++G.lseq;")
s = rep(s, "function addNpc(ev){",
        "function npcAlias(v,n){if(!v)return[];var a=Array.isArray(v)?v:String(v).split(/[、,，／/;；\\s]+/);return a.map(function(x){return cut(String(x||'').replace(/[「」『』\"']/g,''),8)}).filter(function(x){return x&&x.length>=2&&x!==n}).slice(0,D.NPC_ALIAS_MAX)}\nfunction addNpc(ev){")
s = rep(s, "a.push({k:'n:'+n,c:'人物誌',a:loreKeys('n',n),l:n+'｜'+[x.who,x.where].filter(Boolean).join('｜'),t:x.t|0})",
        "a.push({k:'n:'+n,c:'人物誌',a:loreKeys('n',n).concat((x.alias||[]).filter(function(k){return k.length>=2})),l:n+'｜'+[x.who,x.where,x.alias&&x.alias.length?'又稱'+x.alias.join('、'):''].filter(Boolean).join('｜'),t:x.t|0})")
s = rep(s, "'新人物 {\"type\":\"npc\",\"name\":\"名字\",\"who\":\"身分\",\"where\":\"在哪裡\"}；",
        "'新人物 {\"type\":\"npc\",\"name\":\"名字\",\"who\":\"身分\",\"where\":\"在哪裡\",\"alias\":[\"別人對他的稱呼，2～4 字，例：跛腳\"]}（alias 可省略）；")
s = rep(s, "if(kind==='npc')h+='<label>身分（例：鐵匠鋪學徒）</label><input id=\"ad-w\" maxlength=\"24\"><label>在哪裡</label><input id=\"ad-p\" maxlength=\"20\">';",
        "if(kind==='npc')h+='<label>身分（例：鐵匠鋪學徒）</label><input id=\"ad-w\" maxlength=\"24\"><label>在哪裡</label><input id=\"ad-p\" maxlength=\"20\"><label>別稱（用、分開，例：跛腳、老歐；提到別稱也會提醒 AI）</label><input id=\"ad-al\" maxlength=\"30\">';")
s = rep(s, "r=addNpc({man:1,name:n,who:val('ad-w'),where:val('ad-p')})", "r=addNpc({man:1,name:n,who:val('ad-w'),where:val('ad-p'),alias:val('ad-al')})")
s = rep(s, "return'<div class=\"row\"><span>'+esc(n)+'</span><span class=\"mut\">'+esc([o.who,o.where].filter(Boolean).join('｜'))+'</span></div>'",
        "return'<div class=\"row\"><span>'+esc(n)+'</span><span class=\"mut\">'+esc([o.who,o.where,o.alias&&o.alias.length?'又稱'+o.alias.join('、'):''].filter(Boolean).join('｜'))+'</span></div>'")
s = rep(s, "loreReset:loreReset,", "loreReset:loreReset,npcAlias:npcAlias,")

io.open(P, 'w', encoding='utf-8', newline='').write(s); io.open(DJ, 'w', encoding='utf-8', newline='').write(d)
print('ok', len(s.encode('utf-8')), len(d.encode('utf-8')))
