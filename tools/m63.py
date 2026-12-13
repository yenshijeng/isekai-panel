# m63: 角色名字清理（表單整串被當成名字：「你的名字：項峰 性別：男」）
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
FN=r"""/* 名字只取表單「你的名字」那一欄：拿掉欄名，遇到下一個欄位（性別、年齡…）、換行或｜就截斷 */
var NMLB=/(?:你的名字|名字|姓名|性別|年齡|來這個世界之前的身份|來這個世界前的身份|身份|你醒來後的第一句話|第一句話|補充（選填）|補充)\s*[：:]/;
function nmClean(t){t=String(t||'').replace(/^[\s　]*(?:你的名字|名字|姓名)[\s　]*[：:][\s　]*/,'');var i=t.search(NMLB);if(i>=0)t=t.slice(0,i);t=t.split(/[\n\r｜|]/)[0];return t.replace(/[\s　]+/g,' ').trim().slice(0,12)}
function formFill(t){"""
rep("function formFill(t){",FN)
rep("var m=String(t).match(/你的名字[：:]\\s*([^\\n]+)/);if(!m)return;var nm=m[1].trim().slice(0,12);","var m=String(t).match(/你的名字[：:]\\s*([^\\n]+)/);if(!m)return;var nm=nmClean(m[1]);")
rep("start:function(){var nm=($('su-name').value||'').trim();","start:function(){var nm=nmClean($('su-name').value);")
rep("function fixSave(){G.rk=G.rk||{id:'',on:true,anon:false};","function fixSave(){if(G.name&&NMLB.test(G.name))G.name=nmClean(G.name);G.rk=G.rk||{id:'',on:true,anon:false};")
rep('<input id="su-name" maxlength="12"','<input id="su-name" maxlength="40"')
rep("tryBak:tryBak,sj:sj,","tryBak:tryBak,sj:sj,nmClean:nmClean,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read();assert "D.VER='0.9.1';" in d
io.open('data.js','w',encoding='utf-8').write(d.replace("D.VER='0.9.1';","D.VER='0.9.2';"))
print('ok')
