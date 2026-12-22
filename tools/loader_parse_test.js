const { chromium } = require('playwright');
const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();
const src=fs.readFileSync(require('path').join(__dirname,'..','loader','loader.js')+'','utf8');
const grab=(name)=>{const i=src.indexOf('function '+name+'(');let d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]=='{')d++;else if(src[k]=='}'){d--;if(!d)return src.slice(i,k+1)}}};
const code=src.slice(src.indexOf('function blkTxt('),src.indexOf('function storyScan('));
await p.setContent(`<div id=a class="message-item"><div class="message-bubble"><p class="hc-st">第 5 天｜黃昏｜灰榆鎮・旅館｜晴</p>娜塔迅速從廚房裡端出一大鍋。她說：「看來昨晚睡得不錯啊。」<br><br><p class="hc-p">你端起溫熱的瓷碗。</p>葛蕾妲頓住。<p class="hc-d">【葛蕾妲】「一起洗？」</p><hc-btn send="確認">1. 確認</hc-btn><hc-collapse title="現況">在場：葛蕾妲</hc-collapse><pre><code>{"x":1}</code></pre></div></div>
<div id=b class="message-item"><div class="message-bubble"><p class="hc-st">第 1 天</p><p>甲</p><p>【葛蕾妲】「乙」</p><hc-btn send="去">去</hc-btn></div></div>
<div id=c class="message-item"><div class="message-bubble">只有純文字第一段<br><br>第二段</div></div>`);
const r=await p.evaluate('(()=>{'+code+';return ["a","b","c"].map(function(i){return parseMsg(document.getElementById(i))})})()');
console.log(JSON.stringify(r,null,0));await b.close()})();
