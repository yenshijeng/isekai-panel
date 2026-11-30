# M3-3 平衡調整：魔物等級改用 elv（珀蘭整體 +6）、前期首領減輕。讀 m33 的輸出，寫出 index.html。
import sys
src, out = sys.argv[1], sys.argv[2]
T = open(src, encoding='utf-8').read()
def rep(a, b, cnt=1):
    global T
    assert T.count(a) == cnt, (a[:70], T.count(a))
    T = T.replace(a, b)
rep("function lvOf(f){return(f&&FL[f])?FL[f].lv:1}", "function lvOf(f){return(f&&FL[f])?(FL[f].elv||FL[f].lv):1}")
rep(" var cap=D.encounterCap(cfg.lv),nest=null;", " var cap=D.encounterCap(cfg.elv||cfg.lv),nest=null;")
rep("t.hp=Math.round(e.hp*s*m.hp*D.EN_HP);", "t.hp=Math.round(e.hp*s*m.hp*D.EN_HP*(D.BOSS_RAMP?D.BOSS_RAMP(lvOf(f)):1));")
open(out, 'w', encoding='utf-8').write(T)
print('ok', len(T.encode('utf-8')))
