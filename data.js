// 異世界迷宮・探索手帳 資料表
// 所有數值都是首輪測試值；調整平衡只改這個檔案，不必動 index.html。
(function(){
'use strict';
var D={};
D.VER='0.10.0';

// ===== 地點 =====
// 鍵名以 p 開頭的是珀蘭城，其餘是灰榆鎮。
D.LOC={
 inn:'灰榆鎮・旅館',
 hguild:'灰榆鎮・探索者公會',
 smith:'灰榆鎮・殘火工坊',
 htemple:'灰榆鎮・小神殿',
 hgate:'灰榆迷宮入口',
 pguild:'珀蘭城・探索者公會',
 pmarket:'珀蘭城・商人公會',
 ptemple:'珀蘭城・大神殿',
 pinn:'珀蘭城・旅館',
 pgate:'珀蘭大迷宮入口',
 pdeep:'百層迷宮入口'   // 結局後才開放（見 D.HY）
};
// AI 時空列出現這些字時，手帳會自動換到對應地點。
D.LOC_ALIAS={
 inn:['旅館'],
 hguild:['灰榆鎮・探索者公會','灰榆公會'],
 smith:['殘火工坊','工坊'],
 htemple:['灰榆鎮・小神殿','小神殿'],
 hgate:['灰榆迷宮入口','灰榆迷宮','鎮外土丘'],
 pguild:['珀蘭城・探索者公會','珀蘭公會'],
 pmarket:['商人公會'],
 ptemple:['大神殿'],
 pinn:['珀蘭城・旅館','珀蘭旅館','珀蘭的旅館'],
 pgate:['珀蘭大迷宮入口','珀蘭大迷宮','大迷宮入口'],
 pdeep:['百層迷宮入口','百層迷宮','名單之門']
};
D.SHOPS=['hguild','pmarket'];   // 可以買補給的地點
D.SMITH='smith';
D.INN_FEE=10;                   // 珀蘭城・旅館：每人每晚的住宿費（納爾）                // 可以強化裝備的地點

// ===== 迷宮 =====
D.DUNGEON={
 hui:{n:'灰榆迷宮',gate:'hgate',fee:0,intro:'鎮外森林的土丘上，有一面純黑的牆。穿過去就是迷宮。'},
 po:{n:'珀蘭大迷宮',gate:'pgate',fee:20,lvOff:6,intro:'城中心的石造入口，公會的人在門口收入場費。'},
 hy:{n:'百層迷宮',gate:'pdeep',fee:0,intro:'珀蘭大迷宮第 12 層，守門者身後的石門。門上刻滿細小的紋路，像一份很長的名單。每 10 層是一座被迷宮吞掉的城鎮。'}
};

// ===== 道具 =====
D.ITEM={
 potion:{n:'回復藥',c:25,note:'回復 45 生命'},
 fire:{n:'火焰瓶',c:35,note:'對全體敵人造成 22 傷害'},
 revive:{n:'甦醒藥',c:60,note:'救起倒地的人（生命 40%）'},
 antidote:{n:'解毒藥',c:20,note:'解除一人的中毒與麻痺'},
 scroll:{n:'火之卷軸',c:40,note:'對一個敵人放出火球（18＋傷害）'},
 venom:{n:'毒藥瓶',c:30,note:'丟向一個敵人，使牠中毒'},
 stone:{n:'歸途石',c:30,note:'在迷宮任何位置使用，立刻回到地面'}
};

// ===== 魔物（一級基準值）=====
// 實際數值 = 基準 ×（1 + 0.3 ×（樓層 − 1））。
// 強度主要由樓層決定，種類之間的基礎數值刻意收斂在相近範圍（生命 14～30、傷害 5～9），差異靠特性表現。
// arm：物理減傷；weak：弱點屬性；agi：敏捷（決定行動順序，沒寫是 7）。
// 特性：hit＝攻擊命中時附加異常；pack＝必定滿編出現；cast＝詠唱一回合後放魔法，可打後衛；
//       drain＝吸血比例；aoe＝每隔幾回合全體攻擊；charge＝蓄力一回合後重擊；sluggish＝兩回合才動一次。
D.SCALE=0.42;     // 每深一層，魔物數值增加的比例
D.EN_HP=3.2;       // 全部魔物的生命倍率（依六人隊與獎勵點數調整）
D.EN_DMG=3.0;      // 全部魔物的傷害倍率
D.EN={
 '苔菇':    {hp:18,d:5, xp:3,pts:5, shape:'blob', col:'#6a9a4a',img:'mush',    weak:['火'],agi:5, hit:{k:'sleep',p:.2}},
 '絨角兔':  {hp:16,d:6, xp:3,pts:5, shape:'quad', col:'#c8b89a',img:'rabbit',  weak:['風'],agi:16},
 '鏽牙鼬':  {hp:15,d:5.5, xp:4,pts:6, shape:'quad', col:'#8a5a3a',img:'weasel',  weak:['火'],agi:11,pack:1},
 '纏根木':  {hp:24,d:5, xp:5,pts:7, shape:'blob', col:'#6a5230',img:'root',    weak:['火'],agi:4, hit:{k:'bind',p:.25}},
 '泥殼蟹':  {hp:20,d:6, xp:5,pts:7, shape:'bug',  col:'#7a6a52',img:'crab',    weak:['風','水'],arm:2,agi:5},
 '灰羽梟':  {hp:16,d:6.5, xp:5,pts:8, shape:'ghost',col:'#9a9aa8',img:'owl',     weak:['土'],agi:12,cast:{elem:'風',mult:1.3,n:'風刃'}},
 '水道蛭':  {hp:20,d:5.5, xp:4,pts:6, shape:'blob', col:'#7a3a4a',img:'leech',   weak:['火'],agi:6, drain:.5},
 '珊瑚傀':  {hp:22,d:6, xp:6,pts:8, shape:'human',col:'#d88a8a',img:'coral',   weak:['風'],agi:6, hit:{k:'stone',p:.12}},
 '燐火蛾':  {hp:14,d:6, xp:5,pts:8, shape:'bug',  col:'#e08a3a',img:'moth',    weak:['水'],agi:12,aoe:{every:3,mult:.6,elem:'火',n:'鱗粉火雨'}},
 '鏡鱗魚人':{hp:19,d:6.5, xp:6,pts:9, shape:'human',col:'#4aa8a8',img:'merman',  weak:['土'],agi:8, cast:{elem:'水',mult:1.3,n:'水槍'}},
 '毒棘蠍':  {hp:19,d:6.5, xp:6,pts:9, shape:'bug',  col:'#8a4aa8',img:'scorpion',weak:['水'],agi:9, hit:{k:'poison',p:.35}},
 '絲繭蟲':  {hp:17,d:5.5, xp:4,pts:6, shape:'bug',  col:'#e0e0d0',img:'cocoon',  weak:['火'],agi:7, hit:{k:'slow',p:.4}},
 '鐵角牛':  {hp:24,d:7, xp:8,pts:11,shape:'quad', col:'#4a4a52',img:'bull',    weak:['水'],agi:7, charge:{every:3,mult:2.0}},
 '獨眼岩偶':{hp:26,d:8,xp:9,pts:12,shape:'giant',col:'#8a8a82',img:'golem',   weak:['風'],agi:3, sluggish:1},
 // 百層迷宮：白楊村（1–10 層）
 '荊棘稻草人':{hp:22,d:6, xp:6,pts:8, shape:'human',col:'#b89a4a',img:'scarecrow',weak:['火'],agi:6, hit:{k:'bind',p:.2}},
 '苔背野豬':  {hp:25,d:7, xp:7,pts:9, shape:'quad', col:'#5a6a3a',img:'boar',     weak:['風'],agi:8, charge:{every:3,mult:1.8}},
 '螢藤精':    {hp:16,d:6, xp:6,pts:8, shape:'ghost',col:'#a8c84a',img:'vinewisp', weak:['火'],agi:12,cast:{elem:'土',mult:1.3,n:'藤鞭'}},
 // 百層迷宮：鹽井鎮（11–20 層）
 '鹽晶蜥':    {hp:22,d:6.5, xp:7,pts:9, shape:'quad', col:'#d8d8d0',img:'saltlizard',weak:['水'],arm:2,agi:9},
 '礦坑蝙蝠':  {hp:16,d:6, xp:6,pts:8, shape:'bug',  col:'#6a5a4a',img:'minebat',  weak:['土'],agi:15,drain:.4},
 '鹽偶礦工':  {hp:27,d:7, xp:8,pts:10,shape:'human',col:'#e0dcd0',img:'saltminer',weak:['水'],agi:5, hit:{k:'stone',p:.1}},
 // 百層迷宮：鐘塔城（21–30 層）
 '發條獵犬':  {hp:20,d:7, xp:7,pts:9, shape:'quad', col:'#c8a04a',img:'clockhound',weak:['水'],agi:15,pack:1},
 '石像鬼':    {hp:26,d:7, xp:8,pts:10,shape:'ghost',col:'#8a8a92',img:'gargoyle', weak:['風'],arm:3,agi:7},
 '鐘樓人偶':  {hp:20,d:6.5, xp:8,pts:10,shape:'human',col:'#6a4a7a',img:'bellpuppet',weak:['土'],agi:9, aoe:{every:3,mult:.6,elem:'風',n:'鐘聲'}},
 // 地面戰鬥用
 '地痞':    {hp:18,d:6, xp:4,pts:6, shape:'human',col:'#7a6a4a',img:'thug'},
 '小偷':    {hp:14,d:5, xp:3,pts:5, shape:'human',col:'#4a4a5a',img:'thug'}
};

// ===== 首領 =====
// 一般首領：該層魔物的大型個體，圖片共用。生命 ×6、傷害 ×1.5。
// 專屬首領（uniq）：另有圖片。生命 ×8、傷害 ×1.7。
// 前幾層的首領生命打折，避免一兩個人的隊伍卡關（魔物等級 3 起恢復原值）
D.BOSS_RAMP=function(lv){return Math.min(1,.55+.15*lv)};
D.BOSS_MULT={normal:{hp:10,d:1.5,xp:8,pts:10},uniq:{hp:11,d:1.5,xp:14,pts:20}};
D.BOSS={
 '大苔菇':  {base:'苔菇'},
 '大絨角兔':{base:'絨角兔'},
 '鼬王':    {base:'鏽牙鼬'},
 '空樹守':  {base:'纏根木',uniq:1,img:'hollow',shape:'giant',col:'#5a4a2a'},
 '大泥殼蟹':{base:'泥殼蟹'},
 '梟主':    {base:'灰羽梟'},
 '灰榆之心':{base:'絲繭蟲',uniq:1,img:'heart',shape:'giant',col:'#9a8a6a'},
 '大水道蛭':{base:'水道蛭'},
 '石化女像':{base:'珊瑚傀',uniq:1,img:'statue',shape:'giant',col:'#c8a8a8'},
 '大燐火蛾':{base:'燐火蛾'},
 '大纏根木':{base:'纏根木'},
 '水道祭司':{base:'鏡鱗魚人',uniq:1,img:'priest',shape:'giant',col:'#3a8a9a'},
 '大毒棘蠍':{base:'毒棘蠍'},
 '大鐵角牛':{base:'鐵角牛'},
 '歷代名單的守門者':{base:'獨眼岩偶',uniq:1,img:'keeper',shape:'giant',col:'#6a6a7a'},
 // 百層迷宮：每段前 9 層是該段魔物的大型個體，第 10 層是守門首領
 '大荊棘稻草人':{base:'荊棘稻草人'},'大苔背野豬':{base:'苔背野豬'},'大螢藤精':{base:'螢藤精'},
 '老白楊':{base:'荊棘稻草人',uniq:1,img:'poplar',shape:'giant',col:'#d8d8c8'},
 '大鹽晶蜥':{base:'鹽晶蜥'},'大礦坑蝙蝠':{base:'礦坑蝙蝠'},'大鹽偶礦工':{base:'鹽偶礦工'},
 '大鹽蚓':{base:'鹽晶蜥',uniq:1,img:'saltworm',shape:'giant',col:'#e8dcd8'},
 '大發條獵犬':{base:'發條獵犬'},'大石像鬼':{base:'石像鬼'},'大鐘樓人偶':{base:'鐘樓人偶'},
 '大鐘機兵':{base:'石像鬼',uniq:1,img:'bellgolem',shape:'giant',col:'#b8903a'}
};

// ===== 異常狀態 =====
// dur：持續回合（0＝直到解除或戰鬥結束）。戰鬥結束時全部解除。
D.FX={
 poison:{n:'中毒',icon:'☠',dur:0,foeDur:4,rate:.06,bossRate:.03},
 para:  {n:'麻痺',icon:'⚡',dur:3,skip:.5,bossSkip:.25},
 sleep: {n:'睡眠',icon:'💤',dur:2},
 bind:  {n:'束縛',icon:'⛓',dur:1},
 slow:  {n:'遲緩',icon:'🕸',dur:3},
 stone: {n:'石化',icon:'🗿',dur:0},
 expose:{n:'破綻',icon:'🎯',dur:3,bonus:.25},
 taunt: {n:'挑釁',icon:'📣',dur:3},
 cover: {n:'掩護',icon:'🛡',dur:2}
};
D.BOSS_IMMUNE=['stone','sleep','bind'];   // 專屬首領免疫
D.BACK_MELEE=0.6;                        // 後衛用近戰攻擊的傷害倍率
D.WEAK=1.5;                              // 打到弱點的倍率

// ===== 主角 =====
// 能力 = base + grow ×（等級 − 1）。wpn 武器值、arm 護甲值。
D.HERO={row:'f',wpn:8,arm:2,
 base:{hp:100,mp:20,str:4,vit:3,int:3,mnd:3,agi:8},
 grow:{hp:14,mp:3,str:2,vit:1,int:1,mnd:1,agi:.3}};
// 主角的技能全部來自啟用中的職業（見 D.JOB）。

// ===== 同伴 =====
// lv 是加入時的角色等級；job 是啟用中的職業，jobs 是擁有的職業與職業等級。
// ranged＝普通攻擊是遠程（站後衛不扣傷害）；ai 是自動行動時優先考慮的技能（沒學會的會略過）。
D.COMP={
 '葛蕾妲':{job:'smith',jobs:{smith:12,warrior:3},race:'人類',lv:4,row:'f',wpn:10,arm:3,col:'#e0703a',
  base:{hp:85,mp:16,str:6,vit:5,int:2,mnd:3,agi:6},grow:{hp:12,mp:3,str:1.8,vit:1.2,int:0.4,mnd:.8,agi:.3},ai:['crack','hammer']},
 '赫爾嘉':{job:'knight',jobs:{knight:8,warrior:20,beast:10},race:'虎人',lv:8,row:'f',wpn:11,arm:5,col:'#8a8f98',
  base:{hp:110,mp:14,str:6,vit:7,int:2,mnd:4,agi:7},grow:{hp:14,mp:3,str:1.5,vit:1.6,int:0.3,mnd:1,agi:.3},ai:['guard','taunt','bash']},
 '伊瑟琳':{job:'shrine',jobs:{shrine:10,priest:18},race:'精靈',lv:7,row:'b',wpn:5,arm:1,col:'#dfe6f0',
  base:{hp:70,mp:40,str:3,vit:3,int:5,mnd:9,agi:7},grow:{hp:9,mp:6,str:0.7,vit:.8,int:0.9,mnd:2,agi:.3},ai:['purify','mendall','mend']},
 '蜜絲緹':{job:'assassin',jobs:{assassin:9,beast:6,explorer:8},race:'狐人',lv:6,row:'f',wpn:9,arm:2,col:'#9a5ac8',
  base:{hp:75,mp:20,str:6,vit:4,int:4,mnd:4,agi:14},grow:{hp:10,mp:4,str:1.7,vit:1,int:0.6,mnd:.8,agi:.5},ai:['backstab','venom','needle']},
 '奧黛菈':{job:'wizard',jobs:{wizard:3,mage:22,dragon:1},race:'龍人',lv:9,row:'b',wpn:4,arm:1,col:'#3a5ab8',
  base:{hp:65,mp:45,str:2,vit:3,int:10,mnd:6,agi:7},grow:{hp:8,mp:7,str:0.3,vit:.8,int:1.8,mnd:1.2,agi:.3},ai:['mwall','storm','ball']},
 '瑪蓮':  {job:'explorer',jobs:{explorer:24,merchant:2},race:'人類',lv:7,row:'b',wpn:8,arm:2,ranged:1,col:'#c8a04a',
  base:{hp:80,mp:18,str:5,vit:5,int:4,mnd:4,agi:9},grow:{hp:10,mp:3,str:1.3,vit:1.1,int:0.6,mnd:.8,agi:.4},ai:['firstaid','expose']},
 '蓓姬':  {job:'merchant',jobs:{merchant:20,explorer:1},race:'矮人',lv:4,row:'b',wpn:6,arm:2,ranged:1,col:'#3a7a52',
  base:{hp:70,mp:12,str:4,vit:4,int:5,mnd:5,agi:6},grow:{hp:8,mp:2,str:0.8,vit:.9,int:0.8,mnd:1,agi:.3},ai:['coin']},
 '朵莉':  {job:'herbalist',jobs:{herbalist:11,explorer:2},race:'兔人',lv:3,row:'b',wpn:5,arm:1,ranged:1,col:'#8ac86a',
  base:{hp:60,mp:24,str:3,vit:3,int:5,mnd:7,agi:11},grow:{hp:8,mp:4,str:0.7,vit:.8,int:0.8,mnd:1.6,agi:.4},ai:['antidote','herb']}
};
D.START_PARTY=['葛蕾妲'];   // 啟用手帳時就在隊伍裡的同伴
D.PARTY_MAX=5;   // 同伴上限（加主角共六人）
D.ROW_MAX=3;     // 前衛、後衛各最多幾人

// ===== 技能 =====
// kind：phys 物理單體｜magic 魔法單體｜magicall 魔法全體｜heal 治療單體｜healall 治療全體
//       cure 解除異常｜taunt 挑釁｜buff 全隊增傷｜expose 破綻｜coin 撒幣
D.SKILL={
 // 戰士、劍士
 str:   {n:'強擊',mp:3,kind:'phys',mult:1.5,d:'單體 1.5 倍傷害'},
 slash: {n:'斬擊',mp:3,kind:'phys',mult:1.8,d:'單體 1.8 倍傷害'},
 pierce:{n:'破甲',mp:4,kind:'phys',mult:1.4,pierce:1,d:'單體 1.4 倍傷害，無視防禦'},
 cleave:{n:'橫掃',mp:4,kind:'cleave',mult:.9,d:'打最前面兩個敵人，各 0.9 倍傷害'},
 exec:  {n:'斬殺',mp:5,kind:'phys',mult:1,execAt:.3,execMult:3,d:'單體攻擊；敵人生命低於 30% 時 3 倍傷害'},
 // 暗殺者
 combo: {n:'連擊',mp:4,kind:'phys',mult:.9,hits:2,fx:{k:'poison',p:.4},d:'打兩次，各 0.9 倍傷害，每一下有機會中毒'},
 // 巫女
 revive:{n:'蘇生',mp:12,kind:'revive',pct:.3,d:'讓一名倒地的隊友以 30% 生命站起來'},
 // 騎士
 iron:  {n:'鐵壁',mp:8,kind:'iron',dur:3,cut:.25,d:'三回合內，全隊受到的物理傷害減少 25%'},
 cheer: {n:'鼓舞',mp:6,kind:'buff',dur:3,d:'全隊傷害 +25%，持續 3 回合'},
 // （以下為同伴原有技能）
 // 魔法使（單體四屬性、火焰全體）
 fireball: {n:'火球',mp:3,kind:'magic',base:8,elem:'火',d:'火屬性魔法，單體'},
 waterball:{n:'水球',mp:3,kind:'magic',base:8,elem:'水',d:'水屬性魔法，單體'},
 windball: {n:'風球',mp:3,kind:'magic',base:8,elem:'風',d:'風屬性魔法，單體'},
 earthball:{n:'土球',mp:3,kind:'magic',base:8,elem:'土',d:'土屬性魔法，單體'},
 fstorm:   {n:'火焰風暴',mp:8,kind:'magicall',base:5,elem:'火',when:'crowd',d:'火屬性魔法，全體'},
 // 僧侶
 detox:{n:'解毒',mp:2,kind:'cure',cures:['poison','para'],d:'解除一人的中毒與麻痺'},
 // 騎士
 guard:{n:'掩護',mp:3,kind:'cover',d:'兩回合內，替隊友擋下單體攻擊'},
 // 獸戰士、龍騎士
 wild: {n:'野性衝擊',mp:3,kind:'phys',mult:1.6,d:'單體 1.6 倍傷害'},
 dclaw:{n:'龍爪',mp:4,kind:'phys',mult:1.5,pierce:1,d:'單體 1.5 倍傷害，無視防禦'},
 // 探索者（迷宮內使用，不是戰鬥技能）
 walk:{n:'迷宮行走',mp:5,kind:'util',d:'在迷宮裡回到本層的入口小房間（戰鬥中不能用）'},
 // 葛蕾妲
 hammer:{n:'重槌',mp:4,kind:'phys',mult:1.6,d:'單體 1.6 倍傷害'},
 crack: {n:'破甲槌',mp:4,kind:'phys',mult:1.2,pierce:1,when:'armored',d:'單體 1.2 倍傷害，無視防禦'},
 // 赫爾嘉
 taunt: {n:'挑釁',mp:2,kind:'taunt',d:'三回合內，敵人比較會打自己'},
 bash:  {n:'盾擊',mp:3,kind:'phys',mult:1,fx:{k:'bind',p:.4},d:'單體攻擊，有機會束縛'},
 // 伊瑟琳
 mend:   {n:'手當',mp:4,kind:'heal',base:22,scale:2.2,d:'回復一名隊友的生命'},
 mendall:{n:'祈癒',mp:10,kind:'healall',base:10,scale:1.2,d:'回復全隊的生命'},
 purify: {n:'淨化',mp:3,kind:'cure',cures:['poison','para','sleep','bind','slow','stone'],d:'解除一人的所有異常狀態'},
 // 蜜絲緹
 venom:   {n:'毒刃',mp:2,kind:'phys',mult:1,fx:{k:'poison',p:.7},d:'單體攻擊，高機率中毒'},
 needle:  {n:'麻痺針',mp:3,kind:'phys',mult:.8,fx:{k:'para',p:.5},d:'單體攻擊，有機會麻痺'},
 backstab:{n:'背刺',mp:4,kind:'phys',mult:2.4,when:'afflicted',d:'對異常狀態中的敵人 2.4 倍傷害'},
 // 奧黛菈
 ball: {n:'元素彈',mp:4,kind:'magic',base:14,elems:['火','水','風','土'],names:{'火':'炎彈','水':'水彈','風':'風彈','土':'岩彈'},d:'自動挑敵人的弱點屬性，單體'},
 storm:{n:'烈焰風暴',mp:10,kind:'magicall',base:10,elem:'火',when:'crowd',d:'火屬性魔法，全體'},
 mwall:{n:'魔法壁',mp:6,kind:'wall',dur:3,d:'三回合內，全隊受到的魔法傷害減半'},
 // 瑪蓮
 firstaid:{n:'應急包紮',mp:3,kind:'heal',base:25,scale:1,d:'回復一名隊友的生命'},
 expose:  {n:'看破',mp:3,kind:'expose',d:'讓一個敵人受到的傷害提高 25%'},
 // 蓓姬
 coin:{n:'撒幣',mp:0,kind:'coin',cost:10,base:18,perLv:3,d:'花 10 納爾，砸一個敵人'},
 // 朵莉
 herb:    {n:'藥草敷貼',mp:3,kind:'heal',base:18,scale:1.5,d:'回復一名隊友的生命'},
 antidote:{n:'解毒草',mp:2,kind:'cure',cures:['poison','para'],d:'解除一人的中毒與麻痺'}
};
D.CHANT=['magic','magicall'];   // 要詠唱的技能種類：回合結束才發動，同一回合我方只能一人詠唱
D.MAGIC_INT=1.2;

// ===== 職業 =====
// fx：能力加成（小＝0.1、中＝0.2、大＝0.3）。體力加成同時加生命。
// skills：[技能, 需要的職業等級]。cond：主角取得這個職業的條件。
// race：種族職業，主角（人類）不能取得。passive：被動效果的說明。
D.JOB={
 villager:  {n:'村人',fx:{},skills:[],cond:{t:'start'},d:'沒有任何加成。'},
 explorer:  {n:'探索者',fx:{vit:.1,hp:.1},skills:[['firstaid',3],['walk',5],['expose',10]],cond:{t:'enter'},d:'體力小上昇。'},
 warrior:   {n:'戰士',fx:{str:.1,vit:.1,hp:.1},skills:[['str',1],['taunt',5],['cleave',10]],cond:{t:'weaponKill',n:10},d:'腕力、體力小上昇。'},
 swordsman: {n:'劍士',fx:{str:.2},skills:[['slash',1],['pierce',5],['exec',10]],cond:{t:'normalKill',n:20},d:'腕力中上昇。'},
 priest:    {n:'僧侶',fx:{mnd:.1,mp:.1},skills:[['mend',1],['detox',5],['mendall',10]],cond:{t:'fistKill',n:1},d:'精神、MP 小上昇。'},
 mage:      {n:'魔法使',fx:{int:.2,mp:.1},skills:[['fireball',1],['waterball',3],['windball',5],['earthball',7],['fstorm',12]],cond:{t:'scrollKill',n:5},d:'知力中上昇、MP 小上昇。'},
 assassin:  {n:'暗殺者',fx:{agi:.1},skills:[['venom',1],['needle',3],['backstab',5],['combo',10]],cond:{t:'poisonKill',n:1},d:'敏捷小上昇。',passive:'讓敵人陷入異常的機率 ×1.5，自己陷入異常的機率減半'},
 merchant:  {n:'商人',fx:{},skills:[['coin',5]],cond:{t:'spent',n:1000},d:'沒有能力加成。',passive:'隊伍裡有人啟用商人時，買東西打九折'},
 herbalist: {n:'藥草採取士',fx:{mnd:.1},skills:[['herb',1],['antidote',3]],cond:{t:'herb',n:5},d:'精神小上昇。',passive:'隊伍裡有人啟用時，藥品效果 +30%；主角啟用時，採藥多拿一份'},
 smith:     {n:'鍛冶師',fx:{str:.1},skills:[['hammer',1],['crack',5]],cond:{t:'craft'},d:'腕力小上昇。',passive:'能在殘火工坊融合卡片；等級越高，打造的裝備越容易有空技能槽'},
 knight:    {n:'騎士',fx:{vit:.2,hp:.2,str:.1},skills:[['bash',1],['guard',3],['iron',8]],cond:{t:'job',job:'warrior',lv:15},d:'體力中上昇、腕力小上昇。'},
 wizard:    {n:'魔道士',fx:{int:.3,mp:.1},skills:[['ball',1],['storm',1],['mwall',5]],cond:{t:'job',job:'mage',lv:20},d:'知力大上昇、MP 小上昇。'},
 shrine:    {n:'巫女',nm:'神主',fx:{mnd:.2,mp:.2},skills:[['mendall',1],['purify',3],['revive',8]],cond:{t:'job',job:'priest',lv:15},d:'精神、MP 中上昇。'},
 adventurer:{n:'冒險者',fx:{vit:.2,hp:.2},skills:[['cheer',1]],cond:{t:'job',job:'explorer',lv:25},d:'體力中上昇。',passive:'隊伍裡有人啟用時，戰鬥與寶箱得到的納爾 +20%'},
 beast:     {n:'獸戰士',fx:{agi:.2,str:.1},skills:[['wild',1]],race:1,d:'敏捷中上昇、腕力小上昇。'},
 dragon:    {n:'龍騎士',fx:{str:.2,vit:.2,hp:.2},skills:[['dclaw',1]],race:1,d:'腕力、體力中上昇。'}
};
D.JOB_ORDER=['villager','explorer','warrior','swordsman','priest','mage','assassin','merchant','herbalist','smith','knight','wizard','shrine','adventurer','beast','dragon'];
D.JOB_XP=20;        // 職業升級需要的經驗 = 20 × 目前職業等級 ^ JOB_EXP
D.JOB_EXP=1.5;
D.XP_GAP=0.25;      // 角色等級每比魔物高 1 級，角色經驗少 25%
D.XP_GAP_MIN=0.02;  // 最少還有 2%（經驗倍率讓你更快到頂，但頂的高度由樓層決定）

// ===== 獎勵點數 =====
// 總數 = 98 + 第一職業的等級（開局 99 點）。只有主角有，在地面可以隨時重新分配。
// tiers：分級的項目。sum:1 表示累加（職業欄），否則只算目前那一級的點數（擇一）。
D.BP_BASE=98;
D.BONUS=[
 {id:'appraise',n:'鑑定',cost:[1],d:'看得到魔物的等級與弱點，以及裝備的空技能槽'},
 {id:'jobset',n:'職業設定',cost:[1],d:'可以更換自己與同伴的職業'},
 {id:'slot',n:'職業欄',cost:[1,2,4,8,16],sum:1,names:['第二職業','第三職業','第四職業','第五職業','第六職業'],d:'多一個職業欄，所有啟用中的職業加成與技能同時生效'},
 {id:'exp',n:'經驗倍率',cost:[2,5,10,20],val:[2,3,5,10],d:'全隊的角色經驗與職業經驗加倍'},
 {id:'weapon',n:'異界之劍',cost:[1,3,7,15,31,63],wpn:[12,16,22,28,36,46],drainHp:[0,0,.1,.1,.15,.2],drainMp:[0,0,0,0,.05,.08],d:'只有你能召出的劍；三階起攻擊吸收生命，五階起吸收 MP'},
 {id:'warp',n:'傳送',cost:[2],d:'在迷宮任何位置回到灰榆鎮旅館；在地面任何地方直接進入迷宮（不用入場費）。每次消耗 MP 上限的 40%'},
 {id:'quick',n:'詠唱省略',cost:[3],d:'你的魔法不用詠唱，立刻發動，也不受「一回合只能一人詠唱」限制'},
 {id:'mpregen',n:'MP 回復',cost:[1,3,7],val:[1,2,4],names:['小','中','大'],d:'戰鬥中每回合回復 MP'}
];
D.BP_STATS=[['str','腕力'],['vit','體力'],['int','知力'],['mnd','精神'],['agi','敏捷']];   // 每點 +1
D.WARP_MP=0.4;
// 配點範例（M2 的三種配法）
D.BP_PRESET={
 '神兵流':{weapon:6,appraise:1,jobset:1,slot:2,warp:1,exp:3,str:19},
 '多職流':{slot:5,appraise:1,jobset:1,weapon:4,exp:4,warp:1,quick:1,mpregen:3,int:19},
 '練功流':{exp:4,slot:2,appraise:1,jobset:1,weapon:3,warp:1,str:20,vit:15,agi:15,mnd:7,int:8}
};     // 魔法傷害 = 基礎值 + 知力 × 這個數
D.NEST={extra:3,max:6};   // 魔物房的魔物數 = 該層遭遇上限 + extra，最多 max

// ===== 樓層 =====
// 內部用連續編號：1～7 是灰榆迷宮，8～19 是珀蘭大迷宮第 1～12 層。
// lv 是該迷宮內的層數（顯示用）；elv 是魔物等級＝層數＋迷宮的 lvOff（珀蘭 +6：第 1 層相當於灰榆最深處）。
// mons 第一個是該層主要魔物。
function fl(dg,lv,size,boss,mons){
 var name=D.DUNGEON[dg].n+'・第'+lv+'層';
 return{dg:dg,lv:lv,elv:lv+(D.DUNGEON[dg].lvOff||0),n:name,size:size,seed:(dg==='hui'?1000:5000)+lv*1101,boss:boss,mons:mons,nM:size};
}
D.FL=[null,
 fl('hui',1, 9,'大苔菇',  ['苔菇']),
 fl('hui',2,10,'大絨角兔',['絨角兔','苔菇']),
 fl('hui',3,11,'鼬王',    ['鏽牙鼬','絨角兔','苔菇']),
 fl('hui',4,12,'空樹守',  ['纏根木','鏽牙鼬','絨角兔']),
 fl('hui',5,12,'大泥殼蟹',['泥殼蟹','纏根木','鏽牙鼬']),
 fl('hui',6,13,'梟主',    ['灰羽梟','泥殼蟹','纏根木']),
 fl('hui',7,13,'灰榆之心',['絲繭蟲','灰羽梟','泥殼蟹']),
 fl('po', 1,10,'大絨角兔',['絨角兔']),
 fl('po', 2,11,'大水道蛭',['水道蛭','絨角兔']),
 fl('po', 3,11,'鼬王',    ['鏽牙鼬','水道蛭','絨角兔']),
 fl('po', 4,12,'石化女像',['珊瑚傀','鏽牙鼬','水道蛭']),
 fl('po', 5,12,'大燐火蛾',['燐火蛾','珊瑚傀','鏽牙鼬']),
 fl('po', 6,13,'大泥殼蟹',['泥殼蟹','燐火蛾','珊瑚傀']),
 fl('po', 7,13,'大纏根木',['纏根木','泥殼蟹','燐火蛾']),
 fl('po', 8,14,'水道祭司',['鏡鱗魚人','纏根木','泥殼蟹']),
 fl('po', 9,14,'梟主',    ['灰羽梟','鏡鱗魚人','纏根木']),
 fl('po',10,14,'大毒棘蠍',['毒棘蠍','灰羽梟','鏡鱗魚人']),
 fl('po',11,15,'大鐵角牛',['鐵角牛','毒棘蠍','灰羽梟']),
 fl('po',12,15,'歷代名單的守門者',['獨眼岩偶','鐵角牛','毒棘蠍'])
];

// ===== 百層迷宮（結局後內容）=====
// 每 10 層是一座被迷宮吞掉的城鎮；第 10、20、30… 層是守門首領。魔物等級＝18＋⌈0.77×層數⌉（第 100 層＝95）。
// 開放：打倒珀蘭第 12 層的守門者，且主線進度到真相（伊瑟琳正式契約）。
D.HY={floors:30,band:10,bands:[
 {n:'白楊村',mons:['荊棘稻草人','苔背野豬','螢藤精'],boss:'老白楊',wall:[[196,206,184],[150,166,140]],door:[120,104,72]},
 {n:'鹽井鎮',mons:['鹽晶蜥','礦坑蝙蝠','鹽偶礦工'],boss:'大鹽蚓',wall:[[230,228,222],[196,200,206]],door:[150,138,126]},
 {n:'鐘塔城',mons:['發條獵犬','石像鬼','鐘樓人偶'],boss:'大鐘機兵',wall:[[176,200,180],[140,164,150]],door:[168,124,64]}
]};
D.HY.elv=function(n){return 18+Math.ceil(.77*n)};
(function(){for(var n=1;n<=D.HY.floors;n++){var b=D.HY.bands[Math.floor((n-1)/10)],k=(n-1)%10,ms=b.mons,mons=[ms[k%3],ms[(k+1)%3],ms[(k+2)%3]];
 D.FL.push({dg:'hy',lv:n,elv:D.HY.elv(n),n:'百層迷宮・第'+n+'層（'+b.n+'）',size:Math.min(16,13+Math.floor((n-1)/10)+(k>=5?1:0)),seed:9000+n*1101,boss:k===9?b.boss:'大'+ms[k%3],mons:mons,nM:14,band:Math.floor((n-1)/10)})}})();
D.LV_MAX=95;          // 主角與同伴的等級上限
D.SAINT='聖者';       // 等級 95 且打通百層迷宮第 100 層的稱號


// 一次遭遇的魔物數量上限（依層數）
D.encounterCap=function(lv){return lv>=8?4:lv>=4?3:lv>=2?2:1};

// ===== 光線 =====
// 迷宮的牆自己會發光，所以不需要燈。畫面不閃爍。
// 亮度 = near /（1 + k1×距離 + k2×距離²），上限 max；vignette 是畫面四角變暗的程度（0＝不變暗）。
D.LIGHT={near:1.25,max:1.12,k1:0.07,k2:0.012,vignette:0.18};

// ===== 牆面配色 =====
// 灰榆：樹根與泥土，越深越偏褐。珀蘭：石造水道，越深越藍。
function mix(a,b,t){return[Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)]}
function hex(c){return'#'+c.map(function(v){return('0'+Math.max(0,Math.min(255,v)).toString(16)).slice(-2)}).join('')}
function pal(w,door){
 return{w:w,door:door,
  ce:[hex(mix([0,0,0],w,.5)),hex(mix([0,0,0],w,.3))],   // 天花板：頭頂亮、遠處暗
  fl:[hex(mix([0,0,0],w,.32)),hex(mix([0,0,0],w,.62))]}; // 地板：遠處暗、腳邊亮
}
D.PAL=[null];
D.FL.forEach(function(f){
 if(!f)return;
 if(f.dg==='hui'){var t=(f.lv-1)/6;D.PAL.push(pal(mix([198,204,154],[214,188,152],t),[150,108,62]))}
 else if(f.dg==='hy'){var B=D.HY.bands[f.band],v=((f.lv-1)%10)/9;D.PAL.push(pal(mix(B.wall[0],B.wall[1],v),B.door))}
 else{var u=(f.lv-1)/11;D.PAL.push(pal(mix([216,214,206],[164,188,224],u),[146,124,100]))}
});

// ===== M3-4 魔物卡片與融合 =====
D.CARD_RATE={mon:.02,boss:.15};   // 每隻魔物掉卡片的機率；首領較高
D.UPCARD='鏽牙鼬';                // 強化卡：和別的卡一起融，效果升一級
D.CHANT_HIT=.5;                    // 詠唱延遲／中斷的發動機率（打中正在詠唱的敵人時）
// w＝融進武器的效果，a＝融進防具或飾品的效果：[效果代碼, 名稱, 加強化卡後的名稱]
D.CARD={
 '絨角兔':  {w:['delay','詠唱延遲','詠唱中斷']},
 '纏根木':  {w:['mpd','MP 削取','MP 吸收']},
 '水道蛭':  {w:['hpd','HP 削取','HP 吸收']},
 '灰羽梟':  {w:['int','知力上昇','知力二倍'],a:['int','知力上昇','知力二倍']},
 '鐵角牛':  {w:['str','攻擊力上昇','攻擊力二倍']},
 '珊瑚傀':  {w:['stoneHit','石化付與','石化添加'],a:['stoneRes','石化耐性','石化無效']},
 '毒棘蠍':  {w:['poisonHit','毒付與','猛毒付與'],a:['poisonRes','毒耐性','毒無效']},
 '苔菇':    {w:['sleepHit','睡眠付與','睡眠添加'],a:['sleepRes','睡眠耐性','睡眠無效']},
 '燐火蛾':  {w:['fireAtk','火屬性攻擊','火屬性強化'],a:['fireRes','火減傷','火減傷強化']},
 '鏡鱗魚人':{w:['waterAtk','水屬性攻擊','水屬性強化'],a:['waterRes','水減傷','水減傷強化']},
 '泥殼蟹':  {a:['decay','傷害遞減','傷害遞減強化']},
 '獨眼岩偶':{w:['ramp','傷害遞增','傷害遞增強化']},
 '絲繭蟲':  {a:['sub','替身',null]},
 '鏽牙鼬':  {up:1}
};
// 效果數值 [一般, 強化]。同一種效果裝在多件裝備上不疊加，只取最高。
// int/str：能力 +20%／+100%（二倍）。削取／吸收：傷害的 5%／12%。附加狀態：機率。耐性：機率減半／無效。
// 屬性攻擊：對弱點再乘 1／1.25。減傷：30%／60%。遞減：同一敵人每多打中一次少 10%／20%（最多 50%）。遞增：連續打同一敵人每次多 10%／20%（最多 50%）。
D.CARD_FX={delay:[1,2],mpd:[.05,.12],hpd:[.05,.12],int:[.2,1],str:[.2,1],stoneHit:[.06,.12],stoneRes:[.5,1],poisonHit:[.2,.4],poisonRes:[.5,1],sleepHit:[.1,.2],sleepRes:[.5,1],
 fireAtk:[1,1.25],waterAtk:[1,1.25],fireRes:[.3,.6],waterRes:[.3,.6],decay:[.1,.2],ramp:[.1,.2],sub:[1,1]};
// 裝備本身不加數值（攻防靠強化），作用是承載卡片技能。
D.GEAR={w:{n:'武器',base:['鐵劍','短槍','戰槌','匕首','長杖'],c:120},a:{n:'防具',base:['皮甲','鎖子甲','布袍','鱗甲'],c:120},x:{n:'飾品',base:['銅手環','皮手套','骨耳環','木護符'],c:60}};
// 空技能槽：沒有空槽的機率隨鍛冶師等級下降（最低 35%）；有空槽時 1／2／3 個＝60%／30%／10%
D.SLOT_ROLL=function(lv){return{p0:Math.max(.35,.8-.03*lv),w:[.6,.3,.1]}};
D.GEAR_KEEP=.5;      // 首領房遺留物是裝備（否則換成納爾）的機率
D.GEAR_LEFT_LV=6;    // 遺留裝備的空槽機率，當成 Lv6 鍛冶師做的

// ===== M3-5 據點、每日循環、招募、契約 =====
D.DEBT=3000;
// 📖 指南：灰榆探索者公會．新人須知（柯芮執筆；原稿 tools/src/guide.md，由 m48.py 轉入）
D.GUIDE=[["前言", "<p>新來的，先把這本看完再下去。我每天都在收拾沒看完就下去的人的東西，數量多到我不想算。</p><p>有看不懂的地方，來櫃檯問我。我很忙，但我更不想再收一份遺物。</p><p>——灰榆探索者公會　柯芮</p>"], ["一、歡迎來到灰榆鎮", "<p>灰榆鎮很小，石板路走兩趟就熟了。你會常跑的地方有這幾個：</p><ul><li><b>探索者公會</b>：就是我這裡。登記、收購素材、發樓層獎金、賣補給，都在這個櫃檯。</li><li><b>旅館</b>：娜塔開的。還沒有自己的住處之前，晚上就睡那裡。她會念你吃太少，乖乖吃完。</li><li><b>小神殿</b>：老祭司照看的地方，受了傷可以去，不收錢。</li><li><b>殘火工坊</b>：葛蕾妲的鍛冶工坊。打造、強化、融合都找她。現在門上貼著什麼，你自己看得到。</li><li><b>灰榆迷宮入口</b>：鎮外森林裡的土丘上，那面黑牆。</li></ul><div class=\"gd-note\">※ 鎮上的人不壞，只是看過太多人一去不回，所以不太跟新面孔交朋友。別放在心上。</div>"], ["二、迷宮的規矩", "<ul><li>手按上黑牆，就會被吸進去。灰榆迷宮有 7 層，越往下越深、越暗，魔物也越強。</li><li>入口只能選第一層，或你自己到過的樓層。別人帶你走過的不算，要你自己走過。</li><li>每一層都有<b>首領房</b>，門前是<b>等候室</b>。首領房一次只放一支隊伍進去，門一關上，就要打到其中一方倒下。打倒首領，往下一層的路才會打開。</li><li>全滅的隊伍，裝備會留在首領房裡。所以偶爾有人去首領房撿東西。我不鼓勵。</li><li>死路的牆有時候會滑開，後面是隱藏房。關在小房間裡的魔物出不去，會越積越多，那種房間叫<b>魔物房</b>。清得掉的話常有好東西，清不掉就快跑。</li><li>每層起點的黑牆前可以喘口氣，也可以從那裡回地面。</li></ul><div class=\"gd-note\">※ 等候室裡坐久了，會開始胡思亂想。要進就進，不進就回家，別在那裡耗著。</div>"], ["三、素材、卡片與融合", "<ul><li>魔物死了會化成煙，留下素材。素材拿來我這裡賣，或者拿去給鍛冶師用。</li><li>運氣好，魔物會留下<b>魔物卡片</b>。卡片可以讓鍛冶師融進裝備，裝備就會多出技能，例如力氣變大、打中的時候回血、不怕毒。</li><li>關鍵是裝備上的<b>空槽</b>。有空槽，融合一定成功；沒有空槽硬融，裝備會碎成一堆素材，卡片也沒了，連裝備原本的技能都一起賠掉。</li><li>麻煩的是，空槽是看不見的。所以每一次融合都是在賭。</li><li>鏽牙鼬留下的卡片比較特別，叫「強化卡」，跟別的卡一起融，效果會再升一級。</li><li>卡片在珀蘭的商人公會能賣到好價錢，比在這裡好得多。</li></ul><div class=\"gd-note\">※ 找鍛冶師融合之前，先想清楚那件裝備你輸不輸得起。這鎮上有人就是賭輸了一次，到現在還沒翻身。</div>"], ["四、職業", "<ul><li>一個人身上可以累積很多種職業，每一種都有自己的等級：村人、探索者、戰士、劍士、僧侶、魔法使、商人、鍛冶師……再往上還有騎士、巫女（男性叫神主）、魔道士這些上級職業。</li><li>職業不是登記就有，要做過對應的事才會取得。舉個例子，徒手給魔物最後一擊，會得到僧侶。誰想出來的我也不知道。</li><li>不過一般人一次只能用一個職業。換職業可以，但用哪一個，就只有哪一個的本事。</li></ul><div class=\"gd-note\">※ 別急著換來換去。先把一個練到能保命，再想別的。</div>"], ["五、隊伍與契約", "<ul><li>一支隊伍最多六個人，前面三個、後面三個。近身的魔物打不到後排，會詠唱或丟東西的才打得到。經驗大家一起分。</li><li>想找人入隊，要簽<b>隊伍契約</b>。契約分三段：<b>試用</b>、<b>正式</b>、<b>無期</b>。剛開始都是試用，彼此看看合不合得來；合得來才續約。</li><li>契約雙方都可以解約。這不是奴隸買賣，公會也不准任何人當成奴隸買賣。被我知道誰這樣搞，他的登記證就別想要了。</li><li>能力強的人不會隨便跟新人簽約。每個人留下來的理由都不一樣，你要自己去弄懂。</li></ul><div class=\"gd-note\">※ 全隊倒下不一定會死，通常會被人拖回地面，但錢會少掉一大截。別問我是誰拖的，總之別讓它發生。</div>"], ["六、錢、住處與據點", "<ul><li>這裡用的錢叫<b>納爾</b>。賣素材、領樓層獎金、接委託，都能賺納爾。第一次打穿某一層，公會會發一筆樓層獎金。</li><li>還沒有自己的地方之前，住旅館。</li><li>有了自己的<b>據點</b>，就能在那裡過夜、加蓋房間（給同伴的個人房、浴室什麼的），白天也能讓一部分隊友留下來做事：打裝備、做藥、打聽消息。</li><li>據點不是天上掉下來的。這鎮上剛好有一間工坊，正在等人把三千納爾的債還清。</li></ul><div class=\"gd-note\">※ 錢要留一點。迷宮裡最貴的東西，是你沒帶夠的那瓶藥。</div>"], ["七、珀蘭城", "<ul><li>珀蘭是大城，城是圍著城中心的<b>珀蘭大迷宮</b>長出來的。大迷宮比我們這座深得多，石造的水道一層接一層，目前開放到 12 層。</li><li>進大迷宮要付入場費，每人都要。</li><li>入口廣場有收錢帶路的人，帶你去你沒到過的樓層。要不要找他們，看你的荷包。</li><li><b>探索者公會</b>：委託和懸賞都在那裡。</li><li><b>商人公會</b>：賣卡片的好地方。</li><li><b>大神殿</b>：白色的高塔，是這一帶最大的神殿。</li><li><b>騎士團詰所</b>：就在大迷宮入口對面。</li><li>兩地有一段路，不是說去就去。</li></ul><div class=\"gd-note\">※ 珀蘭的人看我們像看鄉下，說灰榆是「快長熟的果子」。我也不知道那是什麼意思，聽了就是不舒服。</div>"], ["八、一天怎麼過", "<ul><li>白天下迷宮。出門前在住處整好隊，決定誰下去、誰留下來。</li><li>回到地面，先來我這裡把素材換成錢，再回去吃飯。</li><li>晚上是各自的時間。跟誰一起吃飯、跟誰聊到很晚，都是你的事。我只提醒一句：隔天還要下迷宮。</li><li>鎮上最近夜裡偶爾會地鳴，井水也變淺了。老人家說迷宮又長深了。大概沒什麼，聽聽就好。</li></ul><div class=\"gd-note\">※ 活著回來，比什麼都重要。手帳記得到的，只有活著的人。</div>"]];        // 葛蕾妲的債（還清後殘火工坊成為據點）
D.BASE_NEED=4;      // 要先打倒的樓層（內部編號 4＝灰榆第 4 層，空樹守）
D.ROOMS={
 bath:{n:'浴室',c:2000,d:'結束一天時大家泡澡，隔天全員生命上限 +10%'},
 gate:{n:'傳送間',c:2500,d:'傳送的 MP 消耗減半'}
};
// 房間圖 img/room/isk_room_<代號>.webp；工坊、大廳開局就有
D.ROOM_PIC=[['forge','工坊'],['hall','大廳'],['bath','浴室'],['gate','傳送間'],['personal','個人房']];
D.ROOM_PERSONAL=500; // 每位同伴的個人房（個人事件 1 需要）
D.BATH_HP=.1;
D.WAIT_FLOOR=3;      // 赫爾嘉在這一層的首領房等候室
// 招募條件；葛蕾妲開局就在
D.RECRUIT={
 '赫爾嘉':{t:'wait',d:'在灰榆迷宮第 3 層的首領房等候室遇到她'},
 '朵莉':  {t:'nest',d:'清掉灰榆迷宮的一間魔物房，從夾層裡救出她'},
 '伊瑟琳':{t:'base',d:'殘火工坊成為據點之後，在灰榆鎮的小神殿遇到她'},
 '瑪蓮':  {t:'enter',d:'第一次進入珀蘭大迷宮，在入口遇到她'},
 '蜜絲緹':{t:'boss',f:11,d:'打倒珀蘭大迷宮第 4 層首領後，她自己找上門'},
 '蓓姬':  {t:'sell',d:'第一次在珀蘭商人公會賣出魔物卡片'},
 '奧黛菈':{t:'boss',f:15,d:'打倒珀蘭大迷宮第 8 層首領後，在珀蘭探索者公會遇到她'}
};
// 契約：試用→正式＝同行 BOND_DAYS 天＋個人事件 1；正式→無期＝個人事件 2＋打倒門檻樓層的首領（內部編號）
D.BOND_DAYS=5;
D.BOND_GATE={'葛蕾妲':4,'赫爾嘉':7,'朵莉':7,'伊瑟琳':19,'蜜絲緹':15,'奧黛菈':17,'瑪蓮':17,'蓓姬':13};
// 留守產出（當天有人下迷宮才算）
D.STAY={
 '葛蕾妲':'在工坊打一件隨機裝備（不收錢）',
 '赫爾嘉':'帶其他留守的人操練，他們拿到當天隊伍經驗的 30%',
 '伊瑟琳':'祈福：隔天每場戰鬥開始時全隊回復 10% 生命',
 '蜜絲緹':'帶回一張懸賞：指定魔物打倒 5 隻領賞金',
 '奧黛菈':'研究當天打最多的魔物：隔天對牠的魔法傷害 +20%',
 '瑪蓮':'探路：下一個沒打通的樓層預先揭開三成地圖',
 '蓓姬':'打聽卡片：每留守 3 天弄到一張卡',
 '朵莉':'做 2 瓶回復藥'
};
D.STAY_XP=.3; D.BLESS=.1; D.STUDY=.2; D.SCOUT=.3; D.BROKER_DAYS=3; D.HERB_N=2;
D.BOUNTY_NEED=5; D.BOUNTY_PAY=60;   // 賞金＝最深已打通樓層的魔物等級 × 60
D.CARD_SHOP='pmarket';
D.CARD_PRICE={'苔菇':600,'絨角兔':700,'鏽牙鼬':3000,'纏根木':800,'泥殼蟹':900,'灰羽梟':1000,'水道蛭':900,'珊瑚傀':1100,'燐火蛾':1100,'鏡鱗魚人':1200,'毒棘蠍':1200,'絲繭蟲':1000,'鐵角牛':1400,'獨眼岩偶':1500};

// ===== M3-6 AI 交接與存檔 =====
D.CONV_KEEP=6;      // 每個聊天對話各存一份進度備份，最多幾份
D.LONG_CHAT=80;     // 一個對話超過幾回合，就提醒整理劇情存檔、開新對話
D.STORY_MIN=50; D.STORY_MAX=4000;   // 劇情存檔的字數下限、上限（超過截斷）
D.STORY_REQ='【劇情存檔】這一回請先不要推進劇情。把到目前為止的故事整理成摘要，用 [[ISS:story]] 開頭、[[ISS:story-end]] 結尾包住，分成【局勢】【人物與關係】【承諾與約定】【去過的地方】【最近大事】五段，800～1200 字，不要寫數值（數值以探索手帳為準）。摘要之後照常給 2 到 4 個行動按鈕。';
// 玩家（或 AI 給的按鈕）說要睡、要到明天：改成打開「結束這一天」，不直接送給 AI
D.SLEEP_RX=/^(隔天|明天|明早|明日|第二天|翌日|次日)|先睡|睡覺|就寢|上床睡|倒頭|睡一覺|睡到天亮|早點睡|再睡|直接休息|結束這一天|結束今天/;
D.SLEEP_NOT=/睡不著|不睡|沒睡|別睡|裝睡/;

// ===== M3-7 收下 AI 編的人物、物品、魔物、同伴 =====
D.LORE_NPC=40; D.LORE_MISC=30; D.LORE_MON=30; D.KEEP_MAX=30; D.OFFER_MAX=8;   // 各類最多記幾筆（超過丟掉最久沒提的）
D.LORE_AI_KEEP=8;   // 隨身物品每回合附給 AI 的筆數（自創技能全附）
D.LORE_GAP=3;       // 記憶補強：人物誌、見聞、魔物上次出現在 AI 眼前起算，滿幾回合才再補（實測 LunaTalk 壓縮後至少留最近 2～3 回合原文）
// ===== 說話者頭像 =====
// 對白「【名字】「…」」的名字對到這裡就配頭像；圖在 img/face/isk_f_<代號>.webp（版面規則用同一組圖與顏色）。
D.FACE=[
 {n:['葛蕾妲'],k:'greta',c:'#e0703f'},
 {n:['赫爾嘉','赫尔嘉'],k:'helga',c:'#b7804f'},
 {n:['伊瑟琳'],k:'isereen',c:'#cfd8e6'},
 {n:['蜜絲緹','蜜丝缇'],k:'misty',c:'#a46ad0'},
 {n:['奧黛菈','奥黛菈'],k:'audela',c:'#6b8ae0'},
 {n:['瑪蓮','玛莲'],k:'marlene',c:'#c9a24a'},
 {n:['蓓姬'],k:'becky',c:'#5aa67a'},
 {n:['朵莉'],k:'dolly',c:'#9ccc70'},
 {n:['柯芮'],k:'kori',c:'#7fae84'},
 {n:['娜塔'],k:'nata',c:'#e09a5a'},
 {n:['巴澤爾','巴泽尔'],k:'bazel',c:'#b8965f'},
 {n:['老祭司'],k:'priest',c:'#c2baa8'},
 {n:['汎妮'],k:'fanny',c:'#7f97c8'},
 {n:['羅德里克','罗德里克'],k:'roderick',c:'#c4645a'},
 {n:['瑟雷恩'],k:'serein',c:'#e3cf8a'},
 {n:['烏瑟','乌瑟'],k:'ussa',c:'#a3a9b8'}
];
// 通用頭像（AI 新創人物）：img/gen/isk_g_<種族>_<性別>[_<年齡>].webp；人類分青年 y／中年 m／老年 o
D.GEN_RACE=[['hum',/人類|人类|人族|^人$/],['tig',/虎/],['fox',/狐/],['rab',/兔/],['elf',/精靈|精灵|妖精/],['drg',/龍|龙/],['dwf',/矮人/]];
D.GEN_F=/女|娘|婆|婦|妇|妻|姐|姊|妹|嬸|婶|母|她|夫人|小姐|奶奶|阿姨|修女|巫女|千金|公主|女王/;
D.GEN_M=/男|爺|爷|伯|叔|(?:^|[^夫])夫(?!人)|兄|弟|父|漢|汉|他|先生|老頭|老头|小子|少年|神父|大叔|王子|國王|国王|少爺|少爷|僧/;
D.GEN_OLD=/老|婆婆|爺爺|爷爷|奶奶|白髮|白发|年邁|年迈|祖/;
D.GEN_YOUNG=/少年|少女|年輕|年轻|青年|學徒|学徒|小子|姑娘|新人|見習|见习/;
D.GEN_MID=/中年|大叔|阿姨|老闆娘|老板娘|嬸|婶|大嬸|夫人|掌櫃|掌柜/;
D.GEN_COL='#b39b78';
D.WB_KW=['珀蘭大迷宮','灰榆迷宮','殘火工坊','商人公會','灰榆公會','灰榆鎮','珀蘭城','小神殿','大神殿','騎士團','旅館','土丘','黑牆','工坊','珀蘭']; // 世界書地點條目關鍵字：面板附的地點代碼表、同伴初遇說明裡會插零寬字元，避免每回合觸發
// 通用頭像的職業類型：依序比對身分文字，先中先贏（情報販子要先算盜賊、騎士團長先算貴族、巫女先算神職）
D.GEN_JOB=[['rog',/盜|賊|扒手|地痞|流氓|混混|情報販|黑市|乞丐|騙子|刺客|殺手|斥候|小偷|走私|強盜|山賊|海盜/],
 ['nob',/貴族|領主|伯爵|子爵|男爵|公爵|侯爵|少爺|千金|大小姐|夫人|官員|騎士團長|團長|王子|公主|國王|女王|大臣|城主|鎮長|議員/],
 ['pri',/神官|神父|修女|祭司|牧師|僧|巫女|主教|聖職|修道|治療師|聖女/],
 ['mag',/法師|魔法|魔導|術士|術師|學者|巫婆|女巫|巫師|研究|鍊金|煉金|賢者|教授|咒/],
 ['war',/衛兵|守衛|傭兵|騎士|戰士|劍士|士兵|冒險者|探索者|獵人|弓手|弓兵|拳|槍兵|護衛|保鑣|鏢|隊長|教官|武/],
 ['mer',/商|店|老闆|掌櫃|攤|小販|仲介|旅館|酒館|廚|侍者|服務生|帳房|買賣/]];
D.GEN_JOB_ZH={'戰士':'war','商人':'mer','法師':'mag','盜賊':'rog','神職':'pri','貴族':'nob','平民':'-'};
D.GEN_JOB_DEMI={war:'war',mag:'mag',rog:'rog',pri:'mag',nob:'war'}; // 亞人只有戰士、法術、街頭三類；商人、平民用原本的頭像
D.NPC_MOVE_MAX=8;
D.NPC_PLAN_DAYS=3; // 人物的「打算」超過幾天沒更新就不再送給 AI（位置照送）
D.PLOT=[ // 主線進度：每回合送給 AI，揭露不可超過這一步
 '只給零碎異狀（迷宮變深、夜裡地鳴、井水變淺、老人說的舊事）；不要讓任何人說出迷宮會吞掉或毀掉小鎮（別處小鎮出事的前例也不說破）、珀蘭的來歷或神殿知情；玩家追問時，人物可以不知道、含糊帶過或岔開',
 '異狀可以更明顯（地鳴變多、迷宮長出新的岔路），但真相仍不說；伊瑟琳還沒加入前，沒有人知道全貌',
 '伊瑟琳夜裡會抄一份樓層紀錄，可以被撞見，但她不肯說紀錄是什麼；其他人仍不知道真相',
 '伊瑟琳可以說出紀錄是歷代被迷宮吞掉的城鎮名單、最後一行是灰榆；大神殿與蜜絲緹僱主的關係，要等蜜絲緹的個人線推進才浮現']; // 人物動向：每回合送給 AI 最近更新的幾位人物（位置＋打算，玩家看不到）
D.NPC_REL=['陌生','友好','信任','冷淡','敵對'];
D.NPC_REL_COL={'陌生':'#8a8f98','友好':'#7fb27f','信任':'#d9b45a','冷淡':'#7f9cb2','敵對':'#c96a5a'};
D.NPC_ALIAS_MAX=3; // 人物別稱最多幾個（記憶補強比對用，每個 2～8 字）
D.LORE_AI_MAX=6;    // 記憶補強：每回合最多補幾筆（上一則 AI 回覆提到的、玩家訊息提到的各算一次上限）
D.VARIANT_DEFAULT='地痞';   // AI 編的魔物猜不出像什麼時，用這個的數值
D.SF_LV_GAP=2;              // 地面戰鬥的魔物等級＝最深已打通樓層的等級 −2（最低 1）
D.PTS_EV_MAX=300;             // AI 的納爾事件一次最多扣多少（買賣、還債類不收）
D.QUEST_MAX=5; D.QUEST_KEEP=20; D.QUEST_KILL_MAX=30;   // 委託：同時進行最多幾個、清單保留幾筆、討伐數量上限
D.REWARD_BASE=150; D.REWARD_PER=50; D.REWARD_MAX=1000;   // 委託報酬一次最多＝150＋最深已打通樓層等級×50，最多 1000
D.GIFT_ITEM_MAX=3;          // AI 送的藥品一次最多幾瓶
D.GIFT_PTS_PER_LV=40;       // AI 送的錢一次最多＝最深已打通樓層的等級 × 40
D.GIFT_GEAR_LV=6;           // AI 送的裝備，空槽機率當成 Lv6 鍛冶師做的
D.GUEST_GATE_ADD=3;         // 新同伴無期契約的門檻：加入時最深樓層 +3
// AI 編的新同伴，依定位套用範本（比八位固定同伴稍弱，沒有專屬技能與留守產出）
D.GUEST_ROLE={
 '前衛':{job:'warrior',row:'f',wpn:10,arm:4,col:'#a08a70',base:{hp:80,mp:12,str:6,vit:5,int:2,mnd:3,agi:5},grow:{hp:11,mp:2,str:1.6,vit:1.1,int:.3,mnd:.6,agi:.3}},
 '斥候':{job:'assassin',row:'f',wpn:8,arm:2,col:'#8a7aa0',base:{hp:65,mp:14,str:5,vit:3,int:3,mnd:3,agi:8},grow:{hp:9,mp:2.5,str:1.3,vit:.8,int:.5,mnd:.6,agi:.6}},
 '治療':{job:'priest',row:'b',wpn:5,arm:2,col:'#a0a890',base:{hp:62,mp:30,str:3,vit:3,int:4,mnd:7,agi:6},grow:{hp:8,mp:5,str:.6,vit:.7,int:.8,mnd:1.6,agi:.3}},
 '魔法':{job:'mage',row:'b',wpn:4,arm:1,col:'#7a90b0',ranged:true,base:{hp:55,mp:30,str:2,vit:2,int:7,mnd:5,agi:6},grow:{hp:7,mp:5,str:.4,vit:.6,int:1.6,mnd:1,agi:.3}}
};

// ===== M3-8 自創技能、請 AI 補登 =====
// AI 或玩家自創的技能：依類型套現有職業技能當範本（威力與範本相同），不吃 AI 寫的數字。
D.CS_MAX=3;        // 每人最多幾個戰鬥類自創技能
D.CS_UTIL_MAX=10;  // 每人最多幾個探索類自創技能（沒有戰鬥數值）
D.CS_KINDS=['物理','魔法','治療','強化','妨礙','探索'];
D.CS_ELEMS=['火','水','風','土'];
D.CS_FX=['毒','麻痺','睡眠','束縛'];
// from：拿哪個職業技能當範本（MP、倍率、基礎值都照抄）；其餘欄位覆蓋範本
D.CUSTOM_SKILL={
 '物理':     {from:'str'},                         // 戰士「強擊」：單體 1.5 倍
 '魔法':     {from:'fireball'},                    // 魔法使「火球」：單體，要詠唱
 '魔法全體': {from:'fstorm'},                      // 魔法使「火焰風暴」：全體，要詠唱
 '治療':     {from:'mend'},                        // 僧侶「手當」
 '治療全體': {from:'mendall'},                     // 「祈癒」
 '強化':     {from:'cheer'},                       // 「鼓舞」：全隊傷害 +25%，3 回合
 '妨礙毒':   {from:'venom'},                       // 「毒刃」
 '妨礙麻痺': {from:'needle'},                      // 「麻痺針」
 '妨礙睡眠': {from:'needle',fx:{k:'sleep',p:.4}},   // 照麻痺針，效果換成睡眠
 '妨礙束縛': {from:'bash'},                        // 「盾擊」
 '探索':     {kind:'util',mp:0}                    // 劇情用，沒有戰鬥數值
};
D.FIX_REQ='【補登】請只檢查你上一則回覆的正文，把裡面新出現、但沒有用【新東西】格式宣告的人物、地點或傳聞、物品、魔物、同伴、技能，依格式補上宣告。不要推進劇情、不要重寫正文、不要補演、不要重複已宣告過的東西。沒有可補的就回答「無需補登」。';
D.MISS_MAX=5;      // 「可能漏登」最多列幾個

window.ISK_DATA=D;
})();
