# M4-8 世界觀說明：📖 指南（柯芮的新人須知）＋ 目前目標
import sys, io, re, json, os
P='index.html'; DJ='data.js'; SRC=os.path.join(os.path.dirname(__file__),'src','guide.md')
s=io.open(P,encoding='utf-8').read(); d=io.open(DJ,encoding='utf-8').read()
def rep(src,a,b,cnt=1):
    n=src.count(a)
    if n!=cnt: sys.exit('找不到或不唯一(%d)：%s'%(n,a[:80]))
    return src.replace(a,b)
def inl(t):
    t=t.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
    return re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t)
ch=[]
for blk in io.open(SRC,encoding='utf-8').read().split('\n## ')[0:]:
    blk=blk.strip().lstrip('# ').strip()
    if not blk: continue
    lines=blk.split('\n'); title=lines[0].strip(); out=[]; ul=False
    for ln in lines[1:]:
        ln=ln.rstrip()
        if ln.startswith('- '):
            if not ul: out.append('<ul>'); ul=True
            out.append('<li>'+inl(ln[2:])+'</li>'); continue
        if ul: out.append('</ul>'); ul=False
        if not ln: continue
        if ln.startswith('※'): out.append('<div class="gd-note">'+inl(ln)+'</div>')
        else: out.append('<p>'+inl(ln)+'</p>')
    if ul: out.append('</ul>')
    ch.append([title,''.join(out)])
assert len(ch)==9, len(ch)
d=rep(d,"D.DEBT=3000;","D.DEBT=3000;\n// 📖 指南：灰榆探索者公會．新人須知（柯芮執筆；原稿 tools/src/guide.md，由 m48.py 轉入）\nD.GUIDE="+json.dumps(ch,ensure_ascii=False)+";")
s=rep(s,"#mbox h3,#mbox h4{margin:0 0 8px;color:var(--amb)}",
 "#mbox h3,#mbox h4{margin:0 0 8px;color:var(--amb)}"
 ".gd-pre p{margin:4px 0;line-height:1.7}.gd-sign{text-align:right;color:var(--mut,#b3a58a);font-size:13px}"
 ".gd details{border:1px solid var(--line);border-radius:8px;margin:6px 0;background:rgba(0,0,0,.18)}"
 ".gd summary{cursor:pointer;padding:10px 12px;font-weight:bold;color:var(--amb);list-style:none}.gd summary::-webkit-details-marker{display:none}"
 ".gd summary:before{content:'▸ ';}.gd details[open] summary:before{content:'▾ '}"
 ".gd .gd-b{padding:0 12px 10px;line-height:1.75}.gd ul{margin:4px 0;padding-left:20px}.gd li{margin:3px 0}.gd p{margin:4px 0}"
 ".gd-note{margin-top:8px;padding:6px 10px;border-left:3px solid var(--amb);background:rgba(240,198,106,.08);font-size:13px}"
 ".goal{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:rgba(240,198,106,.07);font-size:13px}"
 ".goal b{color:var(--amb);white-space:nowrap}.goal span{flex:1}.goal .btn{flex:none;padding:4px 10px;min-height:0}")
s=rep(s,"function sbarHtml(){",
r"""function goalNow(){var top=0;for(var i=1;i<=7;i++)if(G.guard[i])top=i;
 if(!jcv('entered')&&!top)return'第一次走進灰榆迷宮（到灰榆迷宮入口，按「進入迷宮」）';
 if(!G.guard[1])return'打倒灰榆迷宮第 1 層的首領';
 if(!G.guard[4])return'往下推進，打倒灰榆迷宮第 4 層的首領（目前打到第 '+top+' 層）';
 if(!G.base)return'還清巴澤爾的 '+D.DEBT.toLocaleString()+' 納爾，拿下殘火工坊（目前 '+G.pts+' 納爾）';
 if(!Object.keys(G.proom||{}).length)return'在殘火工坊蓋第一間個人房';
 if(!G.flags.poEnter)return'前往珀蘭城，進入珀蘭大迷宮';
 return'自由探索：往更深的樓層，和同伴加深契約'}
function goalHtml(){return'<div class="goal"><b>🎯 目前目標</b><span>'+esc(goalNow())+'</span><button class="btn" data-act="guide">📖 指南</button></div>'}
function guideOpen(){var g=D.GUIDE||[],h='<h3>📖 灰榆探索者公會．新人須知</h3><div class="gd">';
 if(g.length){var p=g[0][1].replace(/<p>(——[^<]*)<\/p>/,'<p class="gd-sign">$1</p>');h+='<div class="gd-pre">'+p+'</div>';
  g.slice(1).forEach(function(c){h+='<details><summary>'+esc(c[0])+'</summary><div class="gd-b">'+c[1]+'</div></details>'})}
 h+='</div><button class="btn" data-m="close">闔上</button>';modal(h)}
function sbarHtml(){""")
# 目標列：地面時放在地點按鈕上方
s=rep(s," var town=G.loc.charAt(0)==='p'?'p':'h',keys=Object.keys(LOC)",
 " var gl=goalHtml(),town=G.loc.charAt(0)==='p'?'p':'h',keys=Object.keys(LOC)")
i=s.find("function sbarHtml(){"); j=s.find("\n}",i) if False else None
io.open(P,'w',encoding='utf-8').write(s); io.open(DJ,'w',encoding='utf-8').write(d); print('step1 ok')

# ---- step 2 ----
s=io.open(P,encoding='utf-8').read()
s=rep(s," return lo+en+'<div class=\"s-bar\">"," return gl+lo+en+'<div class=\"s-bar\">")
s=rep(s,"tourNext:function(i){showTour(+i)},","tourNext:function(i){showTour(+i)},guide:function(){guideOpen()},")
s=rep(s,"function sysHtml(){return'<h3>存檔</h3>",
 "function sysHtml(){return'<h3>📖 指南</h3><div class=\"card\"><div class=\"mut\">灰榆探索者公會給新人的須知：這個世界、迷宮的規矩、卡片與融合、職業、契約、珀蘭城。</div><button class=\"btn wide\" data-act=\"guide\">打開〈新人須知〉</button></div>'+\n '<h3>存檔</h3>")
s=rep(s,"<button class=\"btn amb wide\" data-act=\"start\">啟用探索手帳</button>'}",
 "<button class=\"btn amb wide\" data-act=\"start\">啟用探索手帳</button><button class=\"btn wide\" data-act=\"guide\" style=\"margin-top:8px\">📖 先看看〈新人須知〉</button>'}")
s=rep(s,"genMap:genMap,","genMap:genMap,goalNow:goalNow,guideOpen:guideOpen,")
io.open(P,'w',encoding='utf-8').write(s); print('m48 ok')
