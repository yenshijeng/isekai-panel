/* lt-save Worker v0.4 — LunaTalk 面板雲端存檔＋突破廣播＋等級排行榜
 * v0.4：排行榜加合理性檢查（等級不能遠超過最深樓層），不用改資料表。
 * v0.3：新增等級排行榜 /v1/rank（不用同步碼，異世界迷宮先用）。要多建一張 rank 表（見下方建表）。
 * v0.2：新增突破廣播 /v1/feed（不用同步碼）。要多建一張 feed 表（見下方建表）。
 *       選用：在 Worker 的 Settings → Variables and Secrets 加一個 Secret 叫 ADMIN_KEY，用來刪除不當廣播與排行。
 *
 * 綁定：
 *   DB  … D1 資料庫（必要）
 *   RL  … Rate Limiting 綁定（選用，有綁才限流）
 * Cron Trigger（選用）：每天一次，刪除 180 天沒存取的存檔、30 天前的廣播、180 天沒更新的排行
 *
 * D1 建表（在 D1 主控台執行一次）：
 *   CREATE TABLE IF NOT EXISTS saves (
 *     code_hash TEXT NOT NULL, game TEXT NOT NULL, role TEXT NOT NULL, skey TEXT NOT NULL,
 *     mode TEXT NOT NULL DEFAULT '', ver INTEGER NOT NULL,
 *     updated INTEGER NOT NULL, accessed INTEGER NOT NULL, size INTEGER NOT NULL,
 *     label TEXT NOT NULL DEFAULT '', uSeen INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL,
 *     PRIMARY KEY (code_hash, game, role, skey));
 *   CREATE INDEX IF NOT EXISTS idx_saves_accessed ON saves(accessed);
 *   -- v0.2 突破廣播
 *   CREATE TABLE IF NOT EXISTS feed (id INTEGER PRIMARY KEY AUTOINCREMENT, game TEXT NOT NULL, role TEXT NOT NULL,
 *     at INTEGER NOT NULL, name TEXT NOT NULL, realm TEXT NOT NULL, origin TEXT NOT NULL DEFAULT '', lv INTEGER NOT NULL, ip TEXT NOT NULL DEFAULT '');
 *   CREATE INDEX IF NOT EXISTS idx_feed ON feed(game, role, id);
 *   -- v0.3 等級排行榜
 *   CREATE TABLE IF NOT EXISTS rank (rid TEXT PRIMARY KEY, game TEXT NOT NULL, role TEXT NOT NULL,
 *     upd INTEGER NOT NULL, lvAt INTEGER NOT NULL, name TEXT NOT NULL DEFAULT '', anon INTEGER NOT NULL DEFAULT 0,
 *     lv INTEGER NOT NULL, deep INTEGER NOT NULL DEFAULT 0, deepName TEXT NOT NULL DEFAULT '', job TEXT NOT NULL DEFAULT '', ip TEXT NOT NULL DEFAULT '');
 *   CREATE INDEX IF NOT EXISTS idx_rank ON rank(game, role, lv, deep, lvAt);
 *
 * API（存檔類要帶 header X-Sync-Code，全部只接受 ALLOW 裡的 Origin）
 *   GET    /v1/ping                              → {ok, ver}（不用同步碼）
 *   GET    /v1/save?game=&role=&key=             → {mode, ver, updated, label, uSeen, data}
 *   POST   /v1/save  {game, role, key, mode, base, label, uSeen, data} → {ver, updated}
 *          base＝上次同步拿到的 ver（新存檔填 0）；和伺服器不同 → 409 {error:'conflict', remote}
 *   GET    /v1/list?game=&role=                  → {items:[{key, ver, updated, size, label}]}
 *   DELETE /v1/save?game=&role=&key=             → {ok}
 * 只讀寫 role（卡片 roleId）相同的紀錄：不能跨卡讀檔。
 *
 * 突破廣播（不用同步碼）
 *   GET    /v1/feed?game=&role=                  → {items:[{id, at, name, realm, origin, lv}]}（最近 20 則，快取 60 秒）
 *   POST   /v1/feed  {game, role, name, realm, origin, lv} → {id}；同一 IP 60 秒一則，同名同境界 24 小時內只記一次
 *   DELETE /v1/feed?id=   header X-Admin-Key: <ADMIN_KEY>  → {ok}（刪除不當廣播）
 *
 * 等級排行榜（不用同步碼；rid＝面板替每個角色產生的 16 碼亂數，只有那個角色的面板知道，伺服器不回傳）
 *   GET    /v1/rank?game=&role=                  → {items:[{n, name, anon, lv, deep, deepName, job}], total}（前 50 名，快取 60 秒；匿名的 name 是空字串）
 *   GET    /v1/rank/me?game=&role=&rid=          → {n, total} 或 404（自己的名次，不快取）
 *   POST   /v1/rank  {game, role, rid, name, anon, lv, deep, deepName, job} → {ok, n, total}；同一角色 10 秒一次；同一 IP 一天最多 30 個角色
 *   POST   /v1/rank  {game, role, rid, off:true} → {ok}（退出排行榜，刪除這筆）
 *   DELETE /v1/rank?rid=   header X-Admin-Key: <ADMIN_KEY>  → {ok}（刪除不當排行）
 *   排序：lv 高→deep 高→較早達到（lvAt）。lvAt 只在 lv 或 deep 改變時更新。
 */

const VERSION = '0.4';
const ALLOW = ['https://yenshijeng.github.io'];
const MAX_DATA = 262144;          // data 字串上限（面板端先壓縮＋base64）
const PER_ROLE = 50;              // 每組碼每張卡最多幾份
const KEEP_DAYS = 180;            // 多久沒存取就刪除
const CODE_RE = /^[0-9A-HJKMNP-TV-Z]{16}$/;   // Crockford Base32，16 碼
const ID_RE = /^[\w.:@~-]+$/;
const FEED_KEEP_DAYS = 30;        // 廣播保留天數
const FEED_N = 20;                // 一次回傳幾則
const FEED_REALM = /^(築基|金丹|元嬰|化神|合體|渡劫|飛升)/;
const RANK_N = 50;                // 排行榜回傳前幾名
// 各遊戲的排行合理範圍：最深樓層上限、某最深樓層下的等級上限（寬鬆，只擋明顯改過的數字）
const RANK_RULE = { isekai: { deepMax: 18, lvMax: d => 3 * d + 15 } };
const RANK_IP_DAY = 30;           // 同一 IP 一天最多幾個新角色上榜
// 名字過濾：網址、聯絡方式、常見髒字與廣告字
const FEED_BAD = /(https?:|www\.|\.com|\.net|\.tw|\.cn|line|wechat|微信|加賴|QQ|tg@|@|幹你|操你|靠北|雞巴|機巴|屌|屄|婊|妓|淫|賤人|去死|三小|智障|腦殘|垃圾|fuck|shit|bitch|cunt|nigg)/i;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ALLOW.includes(origin) ? origin : ALLOW[0],
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Sync-Code, X-Admin-Key',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(obj, status, origin) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(origin) },
  });
}

const okId = (s, n) => typeof s === 'string' && s.length > 0 && s.length <= n && ID_RE.test(s);
const cleanLabel = s => (typeof s === 'string' ? s : '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 80);

async function hashCode(code) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lt-save:' + code));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function ipHash(req, salt) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + (req.headers.get('CF-Connecting-IP') || 'x')));
  return [...new Uint8Array(b)].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
}

/* 60 秒快取：同時很多人在玩也只讀一次資料庫 */
async function cached(ctx, origin, ckUrl, build) {
  const ck = new Request(ckUrl);
  const hit = await caches.default.match(ck);
  if (hit) { const r = new Response(hit.body, hit); Object.entries(cors(origin)).forEach(([k, v]) => r.headers.set(k, v)); return r; }
  const body = await build();
  const res = new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60', ...cors(origin) },
  });
  ctx.waitUntil(caches.default.put(ck, res.clone()));
  return res;
}
function dbErr(e, origin) {
  const msg = String(e && e.message || e);
  if (/limit/i.test(msg)) return json({ error: 'quota' }, 503, origin);
  return json({ error: 'server' }, 500, origin);
}

/* ---------- 突破廣播 ---------- */
const cleanName = s => (typeof s === 'string' ? s : '').replace(/[\u0000-\u001f\u007f<>"'`\\]/g, '').trim();
async function feed(req, env, ctx, url, origin) {
  const q = url.searchParams, now = Date.now();
  try {
    if (req.method === 'GET') {
      const game = q.get('game'), role = q.get('role');
      if (!okId(game, 32) || !okId(role, 64)) return json({ error: 'bad_args' }, 400, origin);
      return cached(ctx, origin, 'https://lt-save.cache/feed?game=' + encodeURIComponent(game) + '&role=' + encodeURIComponent(role), async () => {
        const { results } = await env.DB.prepare(
          'SELECT id, at, name, realm, origin, lv FROM feed WHERE game=?1 AND role=?2 ORDER BY id DESC LIMIT ?3'
        ).bind(game, role, FEED_N).all();
        return { items: results || [] };
      });
    }
    if (req.method === 'POST') {
      let b;
      try { b = await req.json(); } catch { return json({ error: 'bad_json' }, 400, origin); }
      const { game, role } = b || {};
      if (!okId(game, 32) || !okId(role, 64)) return json({ error: 'bad_args' }, 400, origin);
      const name = cleanName(b.name), realm = cleanName(b.realm).slice(0, 8), og = cleanName(b.origin).slice(0, 8);
      const lv = Number.isSafeInteger(b.lv) ? b.lv : 0;
      if (!name || name.length > 12 || /\d{4,}/.test(name) || FEED_BAD.test(name) || FEED_BAD.test(og)) return json({ error: 'bad_name' }, 400, origin);
      if (!FEED_REALM.test(realm) || lv < 2 || lv > 8) return json({ error: 'bad_realm' }, 400, origin);
      const ip = await ipHash(req, 'lt-feed:');
      const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM feed WHERE ip=?1 AND at>?2').bind(ip, now - 60000).first();
      if (recent && recent.n) return json({ error: 'slow_down' }, 429, origin);
      const dup = await env.DB.prepare('SELECT id FROM feed WHERE game=?1 AND role=?2 AND name=?3 AND realm=?4 AND at>?5')
        .bind(game, role, name, realm, now - 86400000).first();
      if (dup) return json({ id: dup.id, dup: true }, 200, origin);
      const r = await env.DB.prepare('INSERT INTO feed (game, role, at, name, realm, origin, lv, ip) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)')
        .bind(game, role, now, name, realm, og, lv, ip).run();
      return json({ id: r.meta && r.meta.last_row_id }, 200, origin);
    }
    if (req.method === 'DELETE') {
      const key = req.headers.get('X-Admin-Key') || '';
      if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return json({ error: 'forbidden' }, 403, origin);
      const id = parseInt(q.get('id'), 10);
      if (!id) return json({ error: 'bad_args' }, 400, origin);
      await env.DB.prepare('DELETE FROM feed WHERE id=?1').bind(id).run();
      return json({ ok: true }, 200, origin);
    }
    return json({ error: 'not_found' }, 404, origin);
  } catch (e) { return dbErr(e, origin); }
}

/* ---------- 等級排行榜 ---------- */
/* 名次＝比我前面的人數＋1：等級較高，或同級但最深樓層較深，或兩者都同但較早達到 */
const AHEAD = 'SELECT COUNT(*) AS n FROM rank WHERE game=?1 AND role=?2 AND (lv>?3 OR (lv=?3 AND deep>?4) OR (lv=?3 AND deep=?4 AND lvAt<?5))';
async function rankOf(env, game, role, row) {
  const a = await env.DB.prepare(AHEAD).bind(game, role, row.lv, row.deep, row.lvAt).first();
  const t = await env.DB.prepare('SELECT COUNT(*) AS n FROM rank WHERE game=?1 AND role=?2').bind(game, role).first();
  return { n: (a ? a.n : 0) + 1, total: t ? t.n : 0 };
}
async function rank(req, env, ctx, url, origin) {
  const q = url.searchParams, now = Date.now(), path = url.pathname;
  try {
    if (req.method === 'GET' && path === '/v1/rank') {
      const game = q.get('game'), role = q.get('role');
      if (!okId(game, 32) || !okId(role, 64)) return json({ error: 'bad_args' }, 400, origin);
      return cached(ctx, origin, 'https://lt-save.cache/rank?game=' + encodeURIComponent(game) + '&role=' + encodeURIComponent(role), async () => {
        const { results } = await env.DB.prepare(
          'SELECT name, anon, lv, deep, deepName, job FROM rank WHERE game=?1 AND role=?2 ORDER BY lv DESC, deep DESC, lvAt ASC LIMIT ?3'
        ).bind(game, role, RANK_N).all();
        const t = await env.DB.prepare('SELECT COUNT(*) AS n FROM rank WHERE game=?1 AND role=?2').bind(game, role).first();
        return { items: (results || []).map((x, i) => ({ n: i + 1, name: x.anon ? '' : x.name, anon: x.anon ? 1 : 0, lv: x.lv, deep: x.deep, deepName: x.deepName, job: x.job })), total: t ? t.n : 0, at: now };
      });
    }
    if (req.method === 'GET' && path === '/v1/rank/me') {
      const game = q.get('game'), role = q.get('role'), rid = q.get('rid') || '';
      if (!okId(game, 32) || !okId(role, 64) || !CODE_RE.test(rid)) return json({ error: 'bad_args' }, 400, origin);
      const row = await env.DB.prepare('SELECT lv, deep, lvAt FROM rank WHERE rid=?1 AND game=?2 AND role=?3').bind(rid, game, role).first();
      if (!row) return json({ error: 'not_found' }, 404, origin);
      return json(await rankOf(env, game, role, row), 200, origin);
    }
    if (req.method === 'POST' && path === '/v1/rank') {
      let b;
      try { b = await req.json(); } catch { return json({ error: 'bad_json' }, 400, origin); }
      const { game, role } = b || {}, rid = String((b && b.rid) || '');
      if (!okId(game, 32) || !okId(role, 64) || !CODE_RE.test(rid)) return json({ error: 'bad_args' }, 400, origin);
      if (b.off) {
        await env.DB.prepare('DELETE FROM rank WHERE rid=?1 AND game=?2 AND role=?3').bind(rid, game, role).run();
        return json({ ok: true }, 200, origin);
      }
      const anon = b.anon ? 1 : 0;
      const name = anon ? '' : cleanName(b.name);
      if (!anon && (!name || name.length > 12 || /\d{4,}/.test(name) || FEED_BAD.test(name))) return json({ error: 'bad_name' }, 400, origin);
      const lv = Number.isSafeInteger(b.lv) ? b.lv : 0, deep = Number.isSafeInteger(b.deep) ? b.deep : 0;
      if (lv < 1 || lv > 99 || deep < 0 || deep > 99) return json({ error: 'bad_args' }, 400, origin);
      const rule = RANK_RULE[game];
      if (rule && (deep > rule.deepMax || lv > rule.lvMax(deep))) return json({ error: 'implausible' }, 400, origin);
      const deepName = cleanName(b.deepName).slice(0, 16), job = cleanName(b.job).slice(0, 12);
      if (FEED_BAD.test(deepName) || FEED_BAD.test(job)) return json({ error: 'bad_name' }, 400, origin);
      const cur = await env.DB.prepare('SELECT upd, lvAt, lv, deep, game, role FROM rank WHERE rid=?1').bind(rid).first();
      if (cur && (cur.game !== game || cur.role !== role)) return json({ error: 'bad_args' }, 400, origin);
      if (cur && now - cur.upd < 10000) return json({ error: 'slow_down' }, 429, origin);
      const ip = await ipHash(req, 'lt-rank:');
      let lvAt = now;
      if (cur) {
        lvAt = cur.lv === lv && cur.deep === deep ? cur.lvAt : now;
        await env.DB.prepare('UPDATE rank SET upd=?2, lvAt=?3, name=?4, anon=?5, lv=?6, deep=?7, deepName=?8, job=?9, ip=?10 WHERE rid=?1')
          .bind(rid, now, lvAt, name, anon, lv, deep, deepName, job, ip).run();
      } else {
        const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM rank WHERE ip=?1 AND lvAt>?2').bind(ip, now - 86400000).first();
        if (c && c.n >= RANK_IP_DAY) return json({ error: 'slow_down' }, 429, origin);
        await env.DB.prepare('INSERT INTO rank (rid, game, role, upd, lvAt, name, anon, lv, deep, deepName, job, ip) VALUES (?1, ?2, ?3, ?4, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)')
          .bind(rid, game, role, now, name, anon, lv, deep, deepName, job, ip).run();
      }
      return json({ ok: true, ...(await rankOf(env, game, role, { lv, deep, lvAt })) }, 200, origin);
    }
    if (req.method === 'DELETE' && path === '/v1/rank') {
      const key = req.headers.get('X-Admin-Key') || '';
      if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return json({ error: 'forbidden' }, 403, origin);
      const rid = q.get('rid') || '';
      if (!CODE_RE.test(rid)) return json({ error: 'bad_args' }, 400, origin);
      await env.DB.prepare('DELETE FROM rank WHERE rid=?1').bind(rid).run();
      return json({ ok: true }, 200, origin);
    }
    return json({ error: 'not_found' }, 404, origin);
  } catch (e) { return dbErr(e, origin); }
}

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(origin) });
    if (!ALLOW.includes(origin)) return json({ error: 'forbidden' }, 403, origin);

    const url = new URL(req.url);
    const path = url.pathname;
    if (path === '/v1/ping') return json({ ok: true, ver: VERSION }, 200, origin);
    if (path === '/v1/feed') return feed(req, env, ctx, url, origin);
    if (path === '/v1/rank' || path === '/v1/rank/me') {
      if (env.RL) {
        const { success } = await env.RL.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' });
        if (!success) return json({ error: 'slow_down' }, 429, origin);
      }
      return rank(req, env, ctx, url, origin);
    }

    const code = (req.headers.get('X-Sync-Code') || '').toUpperCase().replace(/[-\s]/g, '');
    if (!CODE_RE.test(code)) return json({ error: 'bad_code' }, 400, origin);

    if (env.RL) {
      const ip = req.headers.get('CF-Connecting-IP') || 'x';
      const { success } = await env.RL.limit({ key: ip });
      if (!success) return json({ error: 'slow_down' }, 429, origin);
    }

    const h = await hashCode(code);
    const now = Date.now();
    const q = url.searchParams;

    try {
      // ---- 讀一份 ----
      if (path === '/v1/save' && req.method === 'GET') {
        const game = q.get('game'), role = q.get('role'), key = q.get('key');
        if (!okId(game, 32) || !okId(role, 64) || !okId(key, 128)) return json({ error: 'bad_args' }, 400, origin);
        const row = await env.DB.prepare(
          'SELECT mode, ver, updated, label, uSeen, data FROM saves WHERE code_hash=?1 AND game=?2 AND role=?3 AND skey=?4'
        ).bind(h, game, role, key).first();
        if (!row) return json({ error: 'not_found' }, 404, origin);
        // 一天最多記一次存取時間，省寫入次數
        ctx.waitUntil(env.DB.prepare(
          'UPDATE saves SET accessed=?5 WHERE code_hash=?1 AND game=?2 AND role=?3 AND skey=?4 AND accessed<?6'
        ).bind(h, game, role, key, now, now - 86400000).run());
        return json(row, 200, origin);
      }

      // ---- 寫一份 ----
      if (path === '/v1/save' && req.method === 'POST') {
        let b;
        try { b = await req.json(); } catch { return json({ error: 'bad_json' }, 400, origin); }
        const { game, role, key } = b || {};
        if (!okId(game, 32) || !okId(role, 64) || !okId(key, 128)) return json({ error: 'bad_args' }, 400, origin);
        const mode = typeof b.mode === 'string' && /^\w{0,16}$/.test(b.mode) ? b.mode : '';
        const data = typeof b.data === 'string' ? b.data : '';
        if (!data) return json({ error: 'no_data' }, 400, origin);
        if (data.length > MAX_DATA) return json({ error: 'too_large', max: MAX_DATA }, 413, origin);
        const base = Number.isSafeInteger(b.base) && b.base >= 0 ? b.base : 0;
        const uSeen = Number.isSafeInteger(b.uSeen) && b.uSeen >= 0 ? b.uSeen : 0;
        const label = cleanLabel(b.label);

        const cur = await env.DB.prepare(
          'SELECT ver, updated, label FROM saves WHERE code_hash=?1 AND game=?2 AND role=?3 AND skey=?4'
        ).bind(h, game, role, key).first();

        if (cur) {
          if (cur.ver !== base) return json({ error: 'conflict', remote: cur }, 409, origin);
          const r = await env.DB.prepare(
            'UPDATE saves SET mode=?5, ver=ver+1, updated=?6, accessed=?6, size=?7, label=?8, uSeen=?9, data=?10 ' +
            'WHERE code_hash=?1 AND game=?2 AND role=?3 AND skey=?4 AND ver=?11'
          ).bind(h, game, role, key, mode, now, data.length, label, uSeen, data, base).run();
          if (!r.meta || r.meta.changes !== 1) {
            const again = await env.DB.prepare(
              'SELECT ver, updated, label FROM saves WHERE code_hash=?1 AND game=?2 AND role=?3 AND skey=?4'
            ).bind(h, game, role, key).first();
            return json({ error: 'conflict', remote: again }, 409, origin);
          }
          return json({ ver: base + 1, updated: now }, 200, origin);
        }

        if (base !== 0) return json({ error: 'conflict', remote: null }, 409, origin);
        const cnt = await env.DB.prepare(
          'SELECT COUNT(*) AS n FROM saves WHERE code_hash=?1 AND game=?2 AND role=?3'
        ).bind(h, game, role).first();
        if (cnt && cnt.n >= PER_ROLE) return json({ error: 'too_many', max: PER_ROLE }, 409, origin);
        try {
          await env.DB.prepare(
            'INSERT INTO saves (code_hash, game, role, skey, mode, ver, updated, accessed, size, label, uSeen, data) ' +
            'VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?6, ?7, ?8, ?9, ?10)'
          ).bind(h, game, role, key, mode, now, data.length, label, uSeen, data).run();
        } catch (e) {
          return json({ error: 'conflict', remote: null }, 409, origin);   // 同時有人先建好
        }
        return json({ ver: 1, updated: now }, 200, origin);
      }

      // ---- 清單（只列這張卡的）----
      if (path === '/v1/list' && req.method === 'GET') {
        const game = q.get('game'), role = q.get('role');
        if (!okId(game, 32) || !okId(role, 64)) return json({ error: 'bad_args' }, 400, origin);
        const { results } = await env.DB.prepare(
          'SELECT skey AS key, ver, updated, size, label FROM saves WHERE code_hash=?1 AND game=?2 AND role=?3 ORDER BY updated DESC LIMIT ?4'
        ).bind(h, game, role, PER_ROLE).all();
        return json({ items: results || [] }, 200, origin);
      }

      // ---- 刪除 ----
      if (path === '/v1/save' && req.method === 'DELETE') {
        const game = q.get('game'), role = q.get('role'), key = q.get('key');
        if (!okId(game, 32) || !okId(role, 64) || !okId(key, 128)) return json({ error: 'bad_args' }, 400, origin);
        await env.DB.prepare(
          'DELETE FROM saves WHERE code_hash=?1 AND game=?2 AND role=?3 AND skey=?4'
        ).bind(h, game, role, key).run();
        return json({ ok: true }, 200, origin);
      }

      return json({ error: 'not_found' }, 404, origin);
    } catch (e) {
      // D1 免費額度用完：回 503，面板顯示「雲端暫時無法使用」，本機存檔照常
      return dbErr(e, origin);
    }
  },

  async scheduled(event, env, ctx) {
    const cutoff = Date.now() - KEEP_DAYS * 86400000;
    ctx.waitUntil(env.DB.prepare('DELETE FROM saves WHERE accessed < ?1').bind(cutoff).run());
    ctx.waitUntil(env.DB.prepare('DELETE FROM feed WHERE at < ?1').bind(Date.now() - FEED_KEEP_DAYS * 86400000).run());
    ctx.waitUntil(env.DB.prepare('DELETE FROM rank WHERE upd < ?1').bind(cutoff).run());
  },
};
