# M6 修正：探索紀錄、戰鬥結果的「同伴」改寫成「一起下去／一起戰鬥」，避免 AI 寫成同伴在外面等
import sys, io
P='index.html'; s=io.open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit('anchor: '+a[:50])
    s=s.replace(a,b)
rep("if(team)L.push('同伴：'+team);","if(team)L.push('一起下迷宮的同伴（全程同行、一起戰鬥，一起穿過黑牆回來）：'+team);")
rep("(team?'\\n同伴：'+team:'')","(team?'\\n一起戰鬥的同伴：'+team:'')")
rep("return{status:'done',msg:'已處理過'}","return{status:'done',msg:''}")
rep("function compact(pk){var o={'位置':","function compact(pk){var o={'主角':G.name||'',  '位置':".replace('  ',''))
rep("points 和 gift 只記主角與隊伍自己的得失，別人之間的買賣、送禮不要輸出。","points 和 gift 只記主角與隊伍自己的得失，別人之間的買賣、送禮不要輸出。貨幣只有納爾，不要另外發明其他貨幣單位；主角拿到錢就輸出 points。主角的名字以資料的「主角」為準。")
io.open(P,'w',encoding='utf-8').write(s); print('m56 ok')
