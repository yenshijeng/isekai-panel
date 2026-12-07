# M6 測試掛鉤補充：{t:'twalk',to:'mon'|'stairs'|'exit'} 往最近的目標走一步（BFS），回報位置；只給自動化測試用
import sys, io
P='index.html'; s=io.open(P,encoding='utf-8').read()
a=" else if(d.t==='tdump'){"
if s.count(a)!=1: sys.exit('anchor')
s=s.replace(a,""" else if(d.t==='twalk'){post(Object.assign({t:'tres'},tWalk(String(d.to||'mon'))))}
"""+a,1)
a="function onHostMsg(e){"
s=s.replace(a,"""function tWalk(to){if(!G.in)return{ok:false,why:'不在迷宮'};if(BT)return{ok:false,why:'戰鬥中'};if(moving())snapView();
 var goal=function(x,y){if(to==='stairs')return CUR[y][x]==='>';if(to==='exit')return x===1&&y===1;return !!fd(G.f).feats.find(function(ft){return ft.type==='mon'&&ft.x===x&&ft.y===y&&feAlive(G.f,ft)})};
 var N=CUR.length,prev={},q=[[G.x,G.y]],k0=G.x+','+G.y,found=null;prev[k0]=null;
 while(q.length&&!found){var c=q.shift();for(var k=0;k<4;k++){var nx=c[0]+DX[k],ny=c[1]+DY[k],kk=nx+','+ny;if(prev.hasOwnProperty(kk))continue;var cell=CUR[ny]&&CUR[ny][nx];if(!cell||cell==='#'||(cell==='D'&&!(G.keys>0)))continue;prev[kk]=c[0]+','+c[1];if(goal(nx,ny)){found=kk;break}if(cell!=='H'&&!featAt(nx,ny,['mon','boss','nest']))q.push([nx,ny])}}
 if(!found)return{ok:false,why:'找不到目標',x:G.x,y:G.y};
 var step=found;while(prev[step]!==k0)step=prev[step];var sp=step.split(','),dx=+sp[0]-G.x,dy=+sp[1]-G.y,need=[0,1,2,3].find(function(k){return DX[k]===dx&&DY[k]===dy}),d=dir();
 if(need===d)act('fwd');else if(need===(d+1)%4)act('tr');else act('tl');if(moving())snapView();return{ok:true,x:G.x,y:G.y,d:d,need:need}}
"""+a,1)
s=s.replace("goalNow:goalNow,","goalNow:goalNow,tWalk:tWalk,",1)
io.open(P,'w',encoding='utf-8').write(s); print('m55 ok')
