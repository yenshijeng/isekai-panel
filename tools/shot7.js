// M3-6：⚙ 劇情存檔與對話、新對話跳窗、長對話提醒
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 430, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__t && window.__t.booted());
  await p.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; T.fixSave(); G.day = 6; G.conv = 'a1b2c3d4-0000-0000-0000-000000000000';
    T.grabStory({ raw: '[[ISS:story]]【局勢】替葛蕾妲還清債務後，殘火工坊成了據點。赫爾嘉第一次走進首領房，伊瑟琳夜裡在抄一份樓層紀錄。【人物與關係】……[[ISS:story-end]]' }); G.turns = 86; G.turnsAtStory = 0; T.ui('sys'); });
  await p.screenshot({ path: '/tmp/s7_sys.png', fullPage: true });
  await p.evaluate(() => window.__t.ui('story')); await p.screenshot({ path: '/tmp/s7_long.png' });
  await p.evaluate(() => window.__t.onConv('ffff0000-0000-0000-0000-000000000000', 0)); await p.screenshot({ path: '/tmp/s7_conv.png' });
  console.log('errors', errs); await b.close();
})();
