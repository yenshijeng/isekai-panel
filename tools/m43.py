# M4-3 系統文字不誤觸世界書：地點代碼表、還沒遇到的同伴說明，關鍵字之間插零寬字元
# 用法：python3 tools/m43.py （接在 m42 之後）
import sys, io, re
P = 'index.html'; DJ = 'data.js'
s = io.open(P, encoding='utf-8').read(); d = io.open(DJ, encoding='utf-8').read()
def rep(src, a, b, cnt=1):
    n = src.count(a)
    if n != cnt: sys.exit('找不到或不唯一(%d)：%s' % (n, a[:80]))
    return src.replace(a, b)
ZW = '​'
# 世界書地點條目的關鍵字（面板附的系統文字裡出現時要打斷）
d = rep(d, "D.NPC_ALIAS_MAX=3;",
  "D.WB_KW=['珀蘭大迷宮','灰榆迷宮','殘火工坊','商人公會','灰榆公會','灰榆鎮','珀蘭城','小神殿','大神殿','騎士團','旅館','土丘','黑牆','工坊','珀蘭']; // 世界書地點條目關鍵字：面板附的地點代碼表、同伴初遇說明裡會插零寬字元，避免每回合觸發\nD.NPC_ALIAS_MAX=3;")
m = re.search(r"function zw\(n\)\{[^}]*\}", s).group(0)
s = s.replace(m, "function zw(n){return String(n).split('').join('" + ZW + "')}\n"
  "function zwk(t){t=String(t);(D.WB_KW||[]).forEach(function(k){t=t.split(k).join(zw(k))});return t}")
s = rep(s, "return zw(n)+'：'+D.RECRUIT[n].d});", "return zw(n)+'：'+zwk(D.RECRUIT[n].d)});")
s = rep(s, "Object.keys(LOC).map(function(k){return k+'＝'+LOC[k]}).join('、')", "Object.keys(LOC).map(function(k){return k+'＝'+zw(LOC[k])}).join('、')")
s = rep(s, "String(st0.t).split", "String(st0.t).replace(/" + ZW + "/g,'').split")
s = rep(s, "function tailFor(){var t='\\n（以上是探索手帳資料", "function tailFor(){var t=tailRaw(),c=LOC[G.loc]||'';t=zwk(t);if(c)t=t.split(zwk(c)).join(c);return t}\nfunction tailRaw(){var t='\\n（以上是探索手帳資料")
s = rep(s, "'尚未取得（住旅館）'", "'尚未取得（住'+zw('旅館')+'）'")
s = rep(s, "npcAlias:npcAlias,", "npcAlias:npcAlias,zwk:zwk,")
io.open(P, 'w', encoding='utf-8', newline='').write(s); io.open(DJ, 'w', encoding='utf-8', newline='').write(d)
print('ok', len(s.encode('utf-8')), len(d.encode('utf-8')))
