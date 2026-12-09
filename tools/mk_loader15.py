# 從 host_v1.4 產生 loader/loader.js（v1.5，放 GitHub Pages，由版面規則小片段載入）
import io
s=io.open('loader/host_v1.4.js',encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
rep("(function(){\nif(window.ISK)return;","(function(){\n/* 異世界迷宮 探索手帳載入器 v1.5：改放 GitHub Pages，由版面規則的小片段載入（之後改載入器只要 push）。v1.5 修正：手機版挑錯對話元件（KeepAlive）、面板載入失敗說明、存檔備份到 LunaTalk 頁面、站內換卡重載。 */\nif(window.ISK)return;")
# 存檔備份
rep("function djb(s){","var BAK='isk.bak.v1';function bakGet(){return lg(BAK)||''}\nfunction bakPut(code){try{if(!code){localStorage.removeItem(BAK);return}localStorage.setItem(BAK,code)}catch(e){}}\nfunction djb(s){")
# 載入失敗 CSS
rep("'@media (max-width:700px){#is-root.is-min","'.is-fail{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);width:min(320px,86vw);background:#2a241b;border:1px solid #f0c66a;border-radius:10px;padding:14px;color:#f3e9d6;font:14px/1.6 sans-serif;text-align:center;z-index:2}.is-fail button{margin:8px 4px 0;background:#352d21;border:1px solid #f0c66a;color:#f0c66a;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}'+\n'@media (max-width:700px){#is-root.is-min")
rep("function setOpen(v){open=v;ls(UIK,v?'open':'min');if(v)pend=0;ui()}","""function setOpen(v){open=v;ls(UIK,v?'open':'min');if(v)pend=0;ui();if(v)watch()}
var wdT=0,failEl=null;function watch(){clearTimeout(wdT);if(ready)return;wdT=setTimeout(function(){if(ready||!open||!root)return;
if(!failEl){failEl=document.createElement('div');failEl.className='is-fail';failEl.innerHTML='探索手帳載入不出來。<br>可能是網路連不到 github.io（手帳放在那裡），或連線較慢。<br>可以改用行動網路，或把 DNS 改成 8.8.8.8 再試。<br><button data-f="retry">重試</button><button data-f="back">回聊天</button>';root.appendChild(failEl)}
failEl.style.display='block'},12000)}
function failHide(){clearTimeout(wdT);if(failEl)failEl.style.display='none'}""")
# 挑對話元件
rep("var v=o.filter(function(x){var el=x.subTree&&x.subTree.el;return el&&el.isConnected&&(!el.getClientRects||el.nodeType!==1||el.getClientRects().length>0)});var id=String((v[v.length-1]||o[o.length-1]).props.conversationId);",
"var ok=function(x){if(x.isDeactivated||x.isUnmounted)return false;var rid=x.props&&x.props.roleId;if(rid&&ROLE&&String(rid)!==ROLE)return false;return true};var seeE=function(x){var el=x.subTree&&x.subTree.el;if(!el||!el.isConnected)return false;var n=el.nodeType===1?el:el.parentElement;return !!n&&n.getClientRects().length>0};var c=o.filter(ok),v=c.filter(seeE);var pick=v[v.length-1]||c[c.length-1];if(!pick)return '';var id=String(pick.props.conversationId);")
rep("send({t:'conv',id:id,u:u})}","send({t:'conv',id:id,u:u,role:ROLE,bak:bakGet()})}")
rep("if(d.t==='hello'){ready=true;","if(d.t==='hello'){ready=true;failHide();")
rep("else if(d.t==='min')setOpen(false);","else if(d.t==='min')setOpen(false);\nelse if(d.t==='bak')bakPut(d.code);")
# 換卡重載
rep("function dispose(){if(gone)return;gone=true;","""function rearm(){var n=0,t=setInterval(function(){if(window.ISK||++n>40){clearInterval(t);return}
var im=[].slice.call(document.querySelectorAll('img[onerror*="IS_LOADER"],img[onerror*="XX_LOADER"],img[onerror*="SIM_MODE"]')).filter(function(i){var p=i.parentElement;return i.isConnected&&p&&p.getClientRects().length>0});
if(!im.length)return;clearInterval(t);var i=im[im.length-1],h=i.getAttribute('onerror');i.removeAttribute('onerror');i.setAttribute('onerror',h);i.src='data:,'+Date.now()},500)}
function dispose(){if(gone)return;gone=true;try{var ld=document.getElementById('is-ld');if(ld)ld.remove()}catch(e){}clearTimeout(wdT);""")
rep("if(r&&ROLE&&r!==ROLE){dispose();return}","if(r&&ROLE&&r!==ROLE){dispose();rearm();return}")
rep("root.addEventListener('click',function(e){var a=e.target.closest('[data-a]');","root.addEventListener('click',function(e){var f=e.target.closest('[data-f]');if(f){failHide();if(f.getAttribute('data-f')==='back')setOpen(false);else{ready=false;frame.src=URL_+(URL_.indexOf('?')<0?'?':'&')+'_='+Date.now();watch()}return}var a=e.target.closest('[data-a]');")
rep("document.body.appendChild(root);if(first)setOpen(true);ui();","document.body.appendChild(root);if(first)setOpen(true);ui();if(open)watch();")
rep("window.ISK={ver:'1.4',dispose:dispose};","window.ISK={ver:'1.5',dispose:dispose};")
io.open('loader/loader.js','w',encoding='utf-8').write(s)
print('ok',len(s))
