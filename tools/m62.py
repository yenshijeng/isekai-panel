# m62: 存檔簽章（改過的存檔碼／雲端存檔不能上排行榜）
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
SEAL=r"""var SGK='isk·gr'+'ey-elm·'+'v1';
function h53(t,sd){var a=0xdeadbeef^sd,b=0x41c6ce57^sd;for(var i=0,c;i<t.length;i++){c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
function sgOf(j){return h53(SGK+j,7)+'.'+h53(j+SGK,13)}
/* 存檔字串：最後一欄 sg 是前面內容的檢查碼 */
function sj(o){delete o.sg;var j=JSON.stringify(o);return j.slice(0,-1)+',"sg":"'+sgOf(j)+'"}'}
/* 回傳 ok／none（沒有檢查碼，舊版）／bad（內容被改過）；會拿掉 o.sg */
function sgChk(o){if(!o||typeof o!=='object')return'bad';if(o.sg==null)return'none';var t=o.sg;delete o.sg;return sgOf(JSON.stringify(o))===t?'ok':'bad'}
function sgBad(o){o.cheat=1;o.tamp=1;if(o.rk){o.rk.sig='';o.rk.n=0}}
function load(){"""
rep("function load(){",SEAL)
rep("var t=KS.get(KEY);if(t){var o=JSON.parse(t);if(o&&o.v===1){","var t=KS.get(KEY);if(t){var o=JSON.parse(t);if(o&&o.v===1){if(sgChk(o)==='bad')sgBad(o);")
rep("try{KS.set(KEY,JSON.stringify(G))}catch(e){storeErr(","try{KS.set(KEY,sj(G))}catch(e){storeErr(")
rep("post({t:'bak',code:G.started?JSON.stringify({conv:G.conv||'',at:now,g:G}):''})","post({t:'bak',code:G.started?JSON.stringify({conv:G.conv||'',at:now}).slice(0,-1)+',\"g\":'+sj(G)+'}':''})")
rep("adopt(b.g);persist();render();toast('這個瀏覽器","adopt(b.g,1);persist();render();toast('這個瀏覽器")
rep("function bakNow(){if(G.started)try{KS.set('isk.bak',JSON.stringify(G))}","function bakNow(){if(G.started)try{KS.set('isk.bak',sj(G))}")
rep("function adopt(o){G=o;","function adopt(o,ext){var c=sgChk(o);if(c==='bad'||c==='none'&&ext)sgBad(o);G=o;")
rep("KS.set('isk.c.'+G.conv,JSON.stringify(G));","KS.set('isk.c.'+G.conv,sj(G));")
rep("function zExp(o){var j=JSON.stringify(o);","function zExp(o){var j=sj(o);")
rep("bakNow();clearTimeout(cs.t);cs.t=0;cs.pre=null;var cv=G.conv||CCONV,same=k===('conv:'+cv);\n   adopt(o);","bakNow();clearTimeout(cs.t);cs.t=0;cs.pre=null;var cv=G.conv||CCONV,same=k===('conv:'+cv);\n   adopt(o,1);")
rep("exp:function(){$('io').value=btoa(unescape(encodeURIComponent(JSON.stringify(G))));","exp:function(){$('io').value=btoa(unescape(encodeURIComponent(sj(G))));")
rep("imp:function(){try{var o=JSON.parse(decodeURIComponent(escape(atob($('io').value.trim()))));if(!o||o.v!==1)throw 0;G=o;BT=null;persist();if(G.in){CUR=makeCur(G.f);snapView()}render();toast('匯入完成')}",
    "imp:function(){try{var o=JSON.parse(decodeURIComponent(escape(atob($('io').value.trim()))));if(!o||o.v!==1)throw 0;var c=sgChk(o);if(c!=='ok')sgBad(o);G=o;BT=null;persist();if(G.in){CUR=makeCur(G.f);snapView()}render();toast(c==='ok'?'匯入完成':'匯入完成。這份存檔碼是舊版或被修改過，這個角色不會上排行榜')}")
rep("if(G.cheat)return'這個角色用過測試模式，不會上榜'","if(G.tamp)return'這份存檔被修改過，這個角色不會上榜';if(G.cheat)return'這個角色用過測試模式，不會上榜'")
rep("tryBak:tryBak,","tryBak:tryBak,sj:sj,sgChk:sgChk,")
rep("G.rk.err=r.err==='bad_name'?'名字不能上榜（含網址、聯絡方式或不雅字），可以改用匿名':","G.rk.err=r.err==='implausible'?'等級和最深樓層對不上，排行榜沒有收下這筆':r.err==='bad_name'?'名字不能上榜（含網址、聯絡方式或不雅字），可以改用匿名':")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read();assert "D.VER='0.9.0';" in d
io.open('data.js','w',encoding='utf-8').write(d.replace("D.VER='0.9.0';","D.VER='0.9.1';"))
print('ok')
