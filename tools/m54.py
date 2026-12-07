# M6 修正：串流中途讀到不完整的 isk 區塊時不顯示「看不懂」；同一則回覆的同一組事件只收一次（區塊改版面後空白不同也算同一組）
import sys, io
P='index.html'; s=io.open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit('anchor: '+a[:50])
    s=s.replace(a,b)
rep("function ingest(text,body){","function ingest(text,body,mid){")
rep(" var evs=Array.isArray(o)?o:(o.events||(o.type?[o]:[]));var done=[],bad=[];",
    " var evs=Array.isArray(o)?o:(o.events||(o.type?[o]:[]));var done=[],bad=[];\n var hn=mid?'n'+djb(JSON.stringify(evs))+':'+mid:'';if(hn&&G.processed.indexOf(hn)>=0){G.processed.push(h);return{status:'done',msg:''}}")
rep(" G.processed.push(h);if(G.processed.length>200)G.processed.shift();persist();render();",
    " G.processed.push(h);if(hn)G.processed.push(hn);while(G.processed.length>200)G.processed.shift();persist();render();")
rep(" if(d.t==='events'){var r=ingest(d.text,d.body);if(r.status!=='nosave'&&r.msg){",
    " if(d.t==='events'){var r=ingest(d.text,d.body,String(d.id||'').split(':')[2]||'');if(r.status==='error'&&ST.busy){post({t:'ingested',id:d.id,status:'partial',msg:''});return}if(r.status==='done')ST.evs=ST.evs.filter(function(x){return x!=='看不懂這段資料'});if(r.status!=='nosave'&&r.msg){")
rep("if(el)el.click();post({t:'tres',ok:!!el,q:q})}","if(el){if(el.dataset&&el.dataset.a&&!el.dataset.m)el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));else el.click()}post({t:'tres',ok:!!el,q:q})}")
io.open(P,'w',encoding='utf-8').write(s); print('m54 ok')
