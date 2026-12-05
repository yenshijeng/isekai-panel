# M4-9 「Warp」改稱「傳送」（與據點的傳送間一致）
import sys, io
def fix(P, pairs):
    s=io.open(P,encoding='utf-8').read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: sys.exit('%s 找不到或不唯一(%d)：%s'%(P,n,a))
        s=s.replace(a,b)
    if 'Warp' in s: sys.exit(P+' 還有 Warp')
    io.open(P,'w',encoding='utf-8').write(s)
fix('data.js',[("n:'Warp'","n:'傳送'"),("'Warp 的 MP 消耗減半'","'傳送的 MP 消耗減半'")])
fix('index.html',[('進入方式：Warp（','進入方式：傳送（'),('離開方式：Warp，','離開方式：傳送，'),('MP 不足（Warp 需要 ','MP 不足（傳送需要 '),
 ('你在心裡默念 Warp，','你在心裡默念「傳送」，'),('<h3>Warp 回','<h3>傳送回'),('>Warp</button>','>傳送</button>'),('，Warp 也會改回這裡','，傳送也會改回這裡'),
 ('✨ Warp 直接進入迷宮','✨ 直接傳送進入迷宮'),('🌀 Warp 回灰榆鎮','🌀 傳送回灰榆鎮'),('🌀 Warp 進入迷宮','🌀 傳送進入迷宮'),('異界之劍、Warp……','異界之劍、傳送……')])
print('m49 ok')
