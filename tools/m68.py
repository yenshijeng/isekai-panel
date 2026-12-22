# m68: 迷宮裡戰鬥外也能補血：回復藥、手當／應急包紮等治療技能
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
FN=r"""/* 戰鬥外補血（迷宮裡沒有戰鬥時）。數值與戰鬥中相同 */
function fMax(u){return u===G?mhp():st(u).hp}
function fHurt(){return members().filter(function(u){return u.hp>0&&u.hp<fMax(u)})}
function fHeals(){var o=[];members().forEach(function(u,ui){if(u.hp<=0)return;unitSkills(u).forEach(function(id){var s=SK[id];if(s&&(s.kind==='heal'||s.kind==='healall'))o.push({u:u,ui:ui,id:id,s:s,ok:(u.mp|0)>=(s.mp|0)})})});return o}
function fAmt(u,s,tg){return Math.round(s.pct?fMax(tg)*s.pct:s.base+st(u).mnd*s.scale)}
function fGive(tg,v){var b=tg.hp;tg.hp=Math.min(fMax(tg),tg.hp+v);return tg.hp-b}
function fieldMenu(){if(!G.in||BT)return;var hs=fHeals(),hu=fHurt(),h='<h3>🎒 道具／治療</h3><div class="mut">'+members().map(function(u){return esc(u===G?(G.name||'你'):u.name)+' '+u.hp+'/'+fMax(u)+'｜MP '+(u.mp|0)}).join('<br>')+'</div>';
 if(!hu.length)h+='<div class="mut" style="margin-top:6px">大家都沒有受傷。</div>';
 h+='<div class="btns" style="margin-top:8px"><button class="btn" data-m="fsel" data-a="potion"'+(G.items.potion>0&&hu.length?'':' disabled')+'>🧪 回復藥 ×'+(G.items.potion|0)+'（回復 '+potHeal()+'）</button>';
 hs.forEach(function(x,i){h+='<button class="btn" data-m="fsel" data-a="sk'+i+'"'+(x.ok&&hu.length?'':' disabled')+'>✨ '+esc(x.u===G?(G.name||'你'):x.u.name)+'・'+x.s.n+'（MP '+x.s.mp+(x.s.kind==='healall'?'，全隊':'')+'）</button>'});
 if(!hs.length)h+='<div class="mut">隊伍裡沒有人會治療技能。</div>';
 h+='</div><button class="btn" data-m="close">關閉</button>';modal(h)}
function fieldPick(k){var hu=fHurt();if(!hu.length)return;if(k!=='potion'){var x=fHeals()[+k.slice(2)];if(!x||!x.ok)return;if(x.s.kind==='healall'){fieldUse(k,-1);return}}
 var h='<h3>對誰使用？</h3>';members().forEach(function(u,i){var ok=u.hp>0&&u.hp<fMax(u);h+='<button class="btn" data-m="fuse" data-a="'+k+'" data-t="'+i+'"'+(ok?'':' disabled')+'>'+esc(u===G?(G.name||'你'):u.name)+'｜'+u.hp+'/'+fMax(u)+'</button>'});
 h+='<button class="btn" data-m="fieldmenu">返回</button>';modal(h)}
function fieldUse(k,ti){if(!G.in||BT)return;var ms=members(),nmU=function(u){return u===G?(G.name||'你'):u.name},msg='';
 if(k==='potion'){var tg=ms[ti];if(!tg||!(G.items.potion>0)||tg.hp<=0)return;G.items.potion--;msg='你讓 '+nmU(tg)+' 喝下回復藥，回復 '+fGive(tg,potHeal())+' 生命'}
 else{var x=fHeals()[+k.slice(2)];if(!x||!x.ok)return;x.u.mp-=x.s.mp;
  if(x.s.kind==='healall'){var tot=[];ms.forEach(function(u){if(u.hp>0){var g=fGive(u,fAmt(x.u,x.s,u));if(g)tot.push(nmU(u)+' +'+g)}});msg=nmU(x.u)+' 施展'+x.s.n+'：'+(tot.join('、')||'沒有人需要')}
  else{var t2=ms[ti];if(!t2||t2.hp<=0){x.u.mp+=x.s.mp;return}msg=nmU(x.u)+' 用'+x.s.n+'治療 '+(t2===x.u?'自己':nmU(t2))+'，回復 '+fGive(t2,fAmt(x.u,x.s,t2))+' 生命'}}
 persist();say(msg);if(fHurt().length)fieldMenu();else closeModal()}
function dgUpdate(){"""
rep("function dgUpdate(){",FN)
rep("  if(onSpring())c+='<button class=\"btn amb wide\" data-c=\"spring\">⬛ 入口小房間（休息／回地面）</button>';",
    "  c+='<button class=\"btn wide\" data-m=\"fieldmenu\">🎒 道具／治療</button>';\n  if(onSpring())c+='<button class=\"btn amb wide\" data-c=\"spring\">⬛ 入口小房間（休息／回地面）</button>';")
rep("if(m==='night'){endDay(a);return}","if(m==='night'){endDay(a);return}if(m==='fieldmenu'){fieldMenu();return}if(m==='fsel'){fieldPick(a);return}if(m==='fuse'){fieldUse(a,+b.dataset.t);return}")
rep("tryBak:tryBak,sj:sj,","tryBak:tryBak,sj:sj,fieldMenu:fieldMenu,fieldUse:fieldUse,fHeals:fHeals,fMax:fMax,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read();assert "D.VER='0.9.6';" in d
io.open('data.js','w',encoding='utf-8').write(d.replace("D.VER='0.9.6';","D.VER='0.9.7';"))
print('ok')
