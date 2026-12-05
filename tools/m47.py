# M4-7 開局名字擷取修正：重新開始後再套一次開局表單；換對話時清掉舊表單
import sys, io
P='index.html'
s=io.open(P,encoding='utf-8').read()
def rep(src,a,b,cnt=1):
    n=src.count(a)
    if n!=cnt: sys.exit('找不到或不唯一(%d)：%s'%(n,a[:80]))
    return src.replace(a,b)
s=rep(s,"var FORM=null;\nfunction formFill(t){if(G.started||!t)return;",
 "var FORM=null,FORMTXT='';\nfunction formFill(t){if(t&&/你的名字[：:]/.test(t))FORMTXT=String(t);if(G.started||!t)return;")
s=rep(s,"function formAgain(){",  "function formAgain(){",0) if False else s
s=rep(s,"function cvRestart(){if(!CVP)return;cvSave();bakNow();var id=CVP.id;CVP=null;adopt(fresh());G.conv=id;persist();",
 "function formAgain(){FORM=null;if(FORMTXT)formFill(FORMTXT)}\nfunction cvRestart(){if(!CVP)return;cvSave();bakNow();var id=CVP.id;CVP=null;adopt(fresh());G.conv=id;formAgain();persist();")
s=rep(s,"doReset:function(){var oc=G.conv;bakNow();G=fresh();fixSave();G.conv=oc;BT=null;CUR=null;FD={};DL=[];closeModal();persist();TAB='story';DGMODE=null;render()}",
 "doReset:function(){var oc=G.conv;bakNow();G=fresh();fixSave();G.conv=oc;BT=null;CUR=null;FD={};DL=[];closeModal();formAgain();persist();TAB='story';DGMODE=null;render()}")
s=rep(s,"function onConv(id,u){if(!id)return;","function onConv(id,u){if(!id)return;if(G.conv&&id!==G.conv){FORMTXT='';FORM=null}")
s=rep(s,"genMap:genMap,","genMap:genMap,formFill:formFill,formAgain:formAgain,FORMTXT:function(){return FORMTXT},")
io.open(P,'w',encoding='utf-8').write(s); print('m47 ok')
