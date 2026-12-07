# M4-10 data.js 每次都重新抓（GitHub Pages 會快取 10 分鐘，內嵌的 iframe 不吃 Ctrl+F5）
import sys, io
P='index.html'; s=io.open(P,encoding='utf-8').read()
a='<script src="data.js"></script>'
if s.count(a)!=1: sys.exit('找不到 data.js 的 script 標籤')
s=s.replace(a,'<script>document.write(\'<script src="data.js?_=\'+Date.now()+\'"><\\/script>\')</script>')
io.open(P,'w',encoding='utf-8').write(s); print('m50 ok')
