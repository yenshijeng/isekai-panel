# m74: 職業名依性別：男性的「巫女」顯示為「神主」。主角性別從開局表單帶入，也可在狀態頁切換
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
rep("function jobLabel(u){return jobOf(u).map(function(j){return JOB[j]?JOB[j].n:j}).join('／')}",
 "function isMale(u){return u===G?G.sex==='男':!!(u&&u.sex==='男')}\n"
 "function jn(j,u){var J=JOB[j];if(!J)return j;return J.nm&&isMale(u||G)?J.nm:J.n}\n"
 "function sexFromForm(t){var m=String(t||'').match(/性別\\s*[：:]\\s*([^\\n｜|]{0,6})/);if(!m)return'';return /男/.test(m[1])?'男':/女/.test(m[1])?'女':''}\n"
 "function jobLabel(u){return jobOf(u).map(function(j){return jn(j,u)}).join('／')}")
rep("jups.push(JOB[j].n+' Lv.'+o.lv)","jups.push(jn(j,u)+' Lv.'+o.lv)")
rep("if(c.t==='job')return JOB[c.job].n+' 達到 Lv.'+c.lv;","if(c.t==='job')return jn(c.job,G)+' 達到 Lv.'+c.lv;")
rep("'職業':G.active.map(function(j){return JOB[j].n+' Lv.'","'性別':G.sex||'未設定','職業':G.active.map(function(j){return jn(j,G)+' Lv.'")
rep("'職業':JOB[p.job].n+' Lv.'","'職業':jn(p.job,p)+' Lv.'")
rep("toast('換成「'+JOB[id].n+'」後","toast('換成「'+jn(id,G)+'」後")
rep("got.push('取得新職業：'+J.n+","got.push('取得新職業：'+jn(j,G)+")
rep("if(o){h+='<div class=\"jobr\"><b>'+J.n+'</b>","if(o){h+='<div class=\"jobr\"><b>'+jn(j,G)+'</b>")
rep("else h+='<div class=\"jobr off\">🔒 <b>'+J.n+'</b>","else h+='<div class=\"jobr off\">🔒 <b>'+jn(j,G)+'</b>")
# 開局表單帶入性別
rep("function formFill(t){if(t&&/你的名字[：:]/.test(t))FORMTXT=String(t);if(G.started||!t)return;",
    "function formFill(t){if(t&&/你的名字[：:]/.test(t))FORMTXT=String(t);if(G.started||!t)return;if(!G.sex){var sx0=sexFromForm(t);if(sx0)G.sex=sx0}")
rep("start:function(){var nm=nmClean($('su-name').value);if(!nm){toast('請填你的名字');return}G.name=nm;",
    "start:function(){var nm=nmClean($('su-name').value);if(!nm){toast('請填你的名字');return}G.name=nm;if(!G.sex)G.sex=sexFromForm(FORMTXT);")
# 狀態頁可切換
rep("h+='<h3>你</h3><div class=\"card\"><div class=\"row\"><span>名字</span><b>'+esc(G.name)+'</b></div>",
    "h+='<h3>你</h3><div class=\"card\"><div class=\"row\"><span>名字</span><b>'+esc(G.name)+'</b></div><div class=\"row\"><span>性別</span><button class=\"btn sm\" data-act=\"sexToggle\">'+(G.sex||'未設定')+'（點一下切換）</button></div>")
rep(" start:function(){"," sexToggle:function(){G.sex=G.sex==='男'?'女':'男';persist();render();toast('性別改為'+G.sex+(G.jobs.shrine?'，'+jn('shrine',G)+' 的名稱跟著改':''))},\n start:function(){")
rep("qOpen:qOpen,questHtml:questHtml,","qOpen:qOpen,questHtml:questHtml,jn:jn,sexFromForm:sexFromForm,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
def drep(a,b):
    global d
    assert d.count(a)==1,a;d=d.replace(a,b)
drep("shrine:    {n:'巫女',","shrine:    {n:'巫女',nm:'神主',")
drep("D.VER='0.9.12';","D.VER='0.9.13';")
drep('再往上還有騎士、巫女、魔道士這些上級職業。','再往上還有騎士、巫女（男性叫神主）、魔道士這些上級職業。')
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
