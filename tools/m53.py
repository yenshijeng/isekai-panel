# M6 真站測試用掛鉤：父頁送 {t:'tclick'} {t:'tval'} {t:'tdump'}，面板回 {t:'tres'}
# 只接受來自父頁（LunaTalk 頁面）的訊息；用途是自動化測試時點面板按鈕、讀面板文字。
import sys, io
P='index.html'; s=io.open(P,encoding='utf-8').read()
a=" else if(d.t==='form')formFill(d.text);"
if s.count(a)!=1: sys.exit('anchor')
s=s.replace(a,a+"""
 else if(d.t==='tclick'){var q=String(d.q||''),el=[].slice.call(document.querySelectorAll('button,summary,a,label,[data-act],[data-m],[data-send],[data-a],.btn')).filter(function(x){return x.getClientRects().length&&(x.textContent||'').indexOf(q)>=0})[d.i|0];if(el)el.click();post({t:'tres',ok:!!el,q:q})}
 else if(d.t==='tval'){var iv=document.querySelector(String(d.sel||''));if(iv){iv.value=String(d.v||'');iv.dispatchEvent(new Event('input',{bubbles:true}));iv.dispatchEvent(new Event('change',{bubbles:true}))}post({t:'tres',ok:!!iv})}
 else if(d.t==='tdump'){var tx=(document.body.innerText||'');post({t:'tres',text:tx.slice(0,d.n||6000),imgs:[].slice.call(document.images).filter(function(x){return x.getClientRects().length}).map(function(x){return x.src.replace(/^.*\\/img\\//,'')+(x.naturalWidth?'':'(未載入)')}).slice(0,40)})}""")
io.open(P,'w',encoding='utf-8').write(s); print('m53 ok')
