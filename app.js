/* 香港・マカオ 4人旅 — 計画 / しおり
   データは共有ストア（npoint.io）に1つのJSONで置き、誰でもログインなしで読み書きする。 */
'use strict';

/* ================= CONFIG（ストアはここ1箇所で差し替え） ================= */
const CONFIG = {
  store: 'npoint',                       // 'npoint' | 'jsonblob'
  npoint: { id: '' },                    // 合言葉が通ったあと GATE.box から復号して入れる
  jsonblob: { id: '' },
  cacheKey: 'hkmo-trip-v1',
};

const STORES = {
  npoint: {
    url: () => `https://api.npoint.io/${CONFIG.npoint.id}`,
    async load() { const r = await fetch(this.url(), { cache: 'no-store' }); if (!r.ok) throw new Error('load ' + r.status); return r.json(); },
    async save(d) { const r = await fetch(this.url(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw new Error('save ' + r.status); },
  },
  jsonblob: {
    url: () => `https://jsonblob.com/api/jsonBlob/${CONFIG.jsonblob.id}`,
    async load() { const r = await fetch(this.url(), { cache: 'no-store', headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('load ' + r.status); return r.json(); },
    async save(d) { const r = await fetch(this.url(), { method: 'PUT', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw new Error('save ' + r.status); },
  },
};
const store = STORES[CONFIG.store];

/* 合言葉ゲート。合言葉は SHA-256 で照合し、ストアの id は合言葉から作った鍵で暗号化して置く
   （ソースを読んでもストアの場所が分からないように）。作り直しは project/tools/store-id.mjs。 */
const GATE = {
  hash: 'af2ccfca5bb9547b40e725ee9474c213b4961ec495b5225b52aa61d668d4d3bf',
  box: 'V6fmdjDZn8iIfrwt.eC4wXjKqpZ+ta+zpLxrZ65o/qTyJfRSHJbUr9HtD/PlqLf0J',
  memo: 'hkmo-gate-v1',                  // 通った端末に鍵を覚えておく localStorage のキー
};

/* ================= icons ================= */
const I = {
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
  hanko: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.6 2.6L16.5 9"/></svg>',
  plane: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-6z"/></svg>',
  bus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M8 21v-3M16 21v-3"/><circle cx="8.5" cy="14.5" r=".6" fill="currentColor"/><circle cx="15.5" cy="14.5" r=".6" fill="currentColor"/></svg>',
  ferry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18c1.5 1.3 3 1.3 4.5 0s3-1.3 4.5 0 3 1.3 4.5 0 3-1.3 4.5 0"/><path d="M4.5 15 3 11h18l-2 4M7 11V7h9l2 4M10 7V4"/></svg>',
  walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="1.8"/><path d="m9 21 2.5-6 2.5 2.5V21M8 11l3-4 3 1 2 4M11.5 15 11 9"/></svg>',
  train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 10h12M9 21l1.5-4M15 21l-1.5-4"/></svg>',
  tram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4 20 2"/><rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 3v5M5 13h14"/></svg>',
  car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V11l2-5h10l2 5v5M3 16h18M7 19v-3M17 19v-3M5 11h14"/></svg>',
  dot: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="4" y="7" width="16" height="12" rx="2"/><circle cx="16" cy="13" r="1.2" fill="currentColor"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>',
  l: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5c-3.2 4.3-5.5 7.4-5.5 10.2a5.5 5.5 0 0 0 11 0c0-2.8-2.3-5.9-5.5-10.2z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  r: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h3M21 17v4h-1"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
  yen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4l5 7 5-7M12 11v9M8 13h8M8 16.5h8"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
  desk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="9" width="11" height="11" rx="2"/><path d="M8.5 9V6a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v3M8 20v1.5M13 20v1.5M19 21V11"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  gate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M2 21h20M12 12h.01"/><path d="M16 7h3v14"/></svg>',
  land: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M4.5 9.5l2-1 3 2.5 3.5-1.2-4.6-5 2.4-.9 6.6 4.2 3.4-1.1a1.6 1.6 0 0 1 1 3L6.6 14.6 3 11z"/></svg>',
  ticket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/></svg>',
  bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19V6M3 14h18v5M21 14v-2.5A2.5 2.5 0 0 0 18.5 9H11v5"/><circle cx="7" cy="10.5" r="1.8"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="14" height="13" rx="2.5"/><path d="M9 7V4.5h6V7M9 20v1.5M15 20v1.5"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.3a5 5 0 0 1 7 0M12 20h.01"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  steps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><path d="M5 7v10M10 5h10M10 12h10M10 19h10"/><circle cx="5" cy="12" r="1"/></svg>',
};

/* ================= utils ================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yen = (n) => '¥' + Math.round(Number(n) || 0).toLocaleString('ja-JP');
const uid = () => Math.random().toString(36).slice(2, 9);
const WD = ['日', '月', '火', '水', '木', '金', '土'];
const parseD = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const md = (s) => { const d = parseD(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
const wd = (s) => WD[parseD(s).getDay()];
const todayStr = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const DAYC = ['#C49A3A', '#2B8C83', '#D8432B', '#3D5BA9', '#8D4E85', '#4E8B3A'];
const CITYC = { 'マカオ': '#C49A3A', '香港': '#D8432B' };
const cityColor = (c) => CITYC[c] || '#3D5BA9';
const hashColor = (s) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return DAYC[h % DAYC.length]; };
const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { /* ignore */ } };

/* ================= 為替（円換算） =================
   サイト内の費用は円で出す。現地通貨の額はデータに残し、表示のときに円にする。
   レートはキー不要・CORS 可の公開 API から取り、端末に保存。取れないときは保存済み（または同梱）のレートと日付を出す。 */
const FX0 = { HKD: 20.51, MOP: 19.92, at: Date.UTC(2026, 11, 5), src: 'open.er-api.com', live: false };   // 同梱: 2026-12-05 時点
const FX_KEY = 'hkmo-fx-v1';
const CUR = { HKD: { sym: 'HK$', name: '香港ドル' }, MOP: { sym: 'MOP', name: 'マカオ・パタカ' } };
let FX = (() => { try { const j = JSON.parse(localStorage.getItem(FX_KEY)); if (j && j.HKD && j.MOP) return { ...j, live: false }; } catch (e) { /* ignore */ } return { ...FX0 }; })();
async function loadFx(force) {
  if (!force && FX.live) return FX;
  const tries = [
    async () => { const r = await fetch('https://open.er-api.com/v6/latest/JPY', { cache: 'no-store' }); const j = await r.json(); if (j.result !== 'success') throw 0; return { HKD: 1 / j.rates.HKD, MOP: 1 / j.rates.MOP, at: j.time_last_update_unix * 1000, src: 'open.er-api.com' }; },
    async () => { const r = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/jpy.min.json', { cache: 'no-store' }); const j = await r.json(); return { HKD: 1 / j.jpy.hkd, MOP: 1 / j.jpy.mop, at: Date.parse(j.date + 'T00:00:00Z'), src: 'fawazahmed0/currency-api' }; },
  ];
  for (const t of tries) {
    try { const x = await t(); if (x.HKD > 1 && x.MOP > 1) { FX = { ...x, live: true }; try { localStorage.setItem(FX_KEY, JSON.stringify(x)); } catch (e) { /* ignore */ } return FX; } } catch (e) { /* 次へ */ }
  }
  FX.live = false; return FX;
}
const fxDate = (at) => { const d = new Date(at); return `${d.getMonth() + 1}/${d.getDate()}`; };
/* 現地の額 → 円（四捨五入で10円単位にしない。表示は約¥） */
const toJpy = (cur, amt) => (cur === 'JPY' ? amt : amt * (FX[cur] || 0));
/* 「HK$65」「HKD 65」「MOP 60/台」「¥500」「500円」→ { cur, amt, per } */
function parseFare(s) {
  s = String(s || '').trim(); if (!s) return null;
  const per = (s.match(/\/\s*(人|台|回|往復)/) || [])[1] || '人';
  const num = (t) => Number(String(t).replace(/,/g, ''));
  let m;
  if ((m = s.match(/(?:HK\$|HKD)\s*([\d,.]+)/i))) return { cur: 'HKD', amt: num(m[1]), per };
  if ((m = s.match(/(?:MOP\$?|パタカ)\s*([\d,.]+)/i)) || (m = s.match(/([\d,.]+)\s*(?:MOP|パタカ)/i))) return { cur: 'MOP', amt: num(m[1]), per };
  if ((m = s.match(/[¥￥]\s*([\d,]+)/)) || (m = s.match(/([\d,]+)\s*円/))) return { cur: 'JPY', amt: num(m[1]), per };
  if (/無料|0円|free/i.test(s)) return { cur: 'JPY', amt: 0, per };
  return null;
}
/* 一覧用の短い円表記: 「¥1,330」（1人以外は「/台」などを添える） */
function fareYen(s) {
  const f = parseFare(s); if (!f) return '';
  if (!f.amt) return '無料';
  return `${f.cur === 'JPY' ? '' : '約'}${yen(Math.round(toJpy(f.cur, f.amt) / 10) * 10)}${f.per === '人' ? '' : '/' + f.per}`;
}
const localTxt = (f) => (f.cur === 'JPY' ? yen(f.amt) : `${CUR[f.cur].sym}${f.amt.toLocaleString('ja-JP')}`);

/* ================= 天気（FOLLOWUP-10） =================
   手本: Apple「天気」の10日間予報（曜日・アイコン・最低—最高と、旅程全体の幅の中での温度バー）。
   既定は同梱の平年値（weather.js）。旅行日が Open-Meteo の予報範囲（今日から16日）に入ったら、その日だけ実予報を上乗せする。
   予報は端末に保存し、取れないときは平年値に戻る（48時間より古い予報は使わない）。 */
const WX_KEY = 'hkmo-wx-v1';
let WXF = (() => { try { return JSON.parse(localStorage.getItem(WX_KEY)) || {}; } catch (e) { return {}; } })();   // { 'mo|2027-03-10': {hi, lo, code, pop, at} }
const hkToday = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);   // 現地（UTC+8）の今日
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
function wxLoc(day) { return (window.WX.byDate || {})[day.date] || (day.city === 'マカオ' ? 'mo' : 'hk'); }
function wxNormal(loc, date) {
  const mdk = String(date).slice(5);
  return ((window.WX.normals || {})[loc] || []).find((n) => mdk >= n.from && mdk <= n.to) || null;
}
/* その日の天気: 予報（新しいものがあれば）＞平年値。{ kind: 'fc'|'nm', hi, lo, sky, ... } */
function wxOf(day) {
  if (!window.WX || !day) return null;
  const loc = wxLoc(day), f = WXF[loc + '|' + day.date];
  if (f && Date.now() - f.at < 48 * 36e5 && f.hi != null) return { kind: 'fc', loc, hi: f.hi, lo: f.lo, sky: wmoSky(f.code), pop: f.pop, at: f.at, note: window.WX.note[day.date] };
  const n = wxNormal(loc, day.date);
  return n ? { kind: 'nm', loc, ...n, note: window.WX.note[day.date] } : null;
}
/* WMO の天気コード → アイコン */
function wmoSky(c) {
  if (c == null) return 'cloud';
  if (c <= 1) return 'sun';
  if (c === 2) return 'part';
  if (c === 3) return 'cloud';
  if (c === 45 || c === 48) return 'fog';
  if (c >= 95) return 'storm';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  return 'cloud';
}
const SKY_JA = { sun: '晴れ', part: '晴れ時々くもり', cloud: 'くもり', fog: '霧', rain: '雨', storm: '雷雨', snow: '雪' };
/* アイコン（Apple 天気のように色つき: 太陽は金、雲は灰青、雨は藍） */
function wxIcon(sky) {
  const cloud = '<path d="M7 18.5h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 10.2a4.2 4.2 0 0 0 0 8.3z" fill="#AEB6C6"/>';
  const sun = (cx, cy, r) => `<g fill="none" stroke="#E2A93B" stroke-width="2" stroke-linecap="round"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#F2C14E"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const t = a * Math.PI / 180, r1 = r + 2.2, r2 = r + 4; return `<path d="M${(cx + r1 * Math.cos(t)).toFixed(1)} ${(cy + r1 * Math.sin(t)).toFixed(1)}L${(cx + r2 * Math.cos(t)).toFixed(1)} ${(cy + r2 * Math.sin(t)).toFixed(1)}"/>`; }).join('')}</g>`;
  const drops = '<g stroke="#3D5BA9" stroke-width="2" stroke-linecap="round"><path d="M8.5 20.5l-1 2M12.5 20.5l-1 2M16.5 20.5l-1 2"/></g>';
  const body = {
    sun: sun(12, 12, 4.6),
    part: sun(9, 8.5, 3.4) + '<path d="M9 19.5h9a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 9 11.6a3.95 3.95 0 0 0 0 7.9z" fill="#AEB6C6" stroke="#FFFDF8" stroke-width="1.2"/>',
    cloud,
    fog: cloud + '<path d="M5 21h14M7 23h10" stroke="#AEB6C6" stroke-width="1.8" stroke-linecap="round"/>',
    rain: '<g transform="translate(0 -2.5)">' + cloud + '</g>' + drops,
    storm: '<g transform="translate(0 -2.5)">' + cloud + '</g><path d="M12.5 16.5l-2.5 4h3l-2 3.5" fill="none" stroke="#E2A93B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    snow: '<g transform="translate(0 -2.5)">' + cloud + '</g><g fill="#3D5BA9"><circle cx="8.5" cy="21" r="1.1"/><circle cx="12.5" cy="22" r="1.1"/><circle cx="16.5" cy="21" r="1.1"/></g>',
  }[sky] || cloud;
  return `<svg class="wx-ic" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}
const deg = (v) => `${Math.round(v)}°`;
/* 予報の取得: 旅行日のうち予報範囲に入った日だけ。地点ごとに1回。3時間以内に取ったものがあれば取り直さない */
async function loadWx() {
  if (!window.WX || !S.data || !S.data.days.length) return false;
  const today = hkToday(), last = addDays(today, 15);
  const want = {};
  S.data.days.forEach((d) => { if (d.date >= today && d.date <= last) (want[wxLoc(d)] = want[wxLoc(d)] || []).push(d.date); });
  let got = false;
  await Promise.all(Object.entries(want).map(async ([loc, dates]) => {
    if (dates.every((dt) => WXF[loc + '|' + dt] && Date.now() - WXF[loc + '|' + dt].at < 3 * 36e5)) return;
    const L = window.WX.loc[loc]; dates.sort();
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FHong_Kong&start_date=${dates[0]}&end_date=${dates[dates.length - 1]}`;
    try {
      const j = await (await fetch(u, { cache: 'no-store' })).json();
      const D = j.daily || {}, at = Date.now();
      (D.time || []).forEach((dt, i) => { if (D.temperature_2m_max[i] != null) { WXF[loc + '|' + dt] = { hi: D.temperature_2m_max[i], lo: D.temperature_2m_min[i], code: D.weather_code[i], pop: (D.precipitation_probability_max || [])[i], at }; got = true; } });
    } catch (e) { /* 平年値のまま */ }
  }));
  if (got) try { localStorage.setItem(WX_KEY, JSON.stringify(WXF)); } catch (e) { /* ignore */ }
  return got;
}
/* 日セレクタのチップ内（日付の上）: アイコン＋最高/最低。無い日も同じ高さの空きを置く */
function wxChip(day) {
  const w = wxOf(day);
  if (!w) return '<span class="dc-wx" aria-hidden="true"></span>';
  return `<span class="dc-wx ${w.kind}" title="${w.kind === 'fc' ? '予報' : '平年値'} ${deg(w.hi)}/${deg(w.lo)}">${wxIcon(w.sky)}<i class="num">${deg(w.hi)}<em>/${deg(w.lo)}</em></i></span>`;
}
/* しおりの日ヘッダー: アイコン・ラベル（平年値／予報）・最高最低・旅程全体の幅の中の温度バー（Apple 天気の手本） */
function tripTempRange() {
  const ws = S.data.days.map(wxOf).filter(Boolean);
  if (!ws.length) return null;
  return { min: Math.min(...ws.map((w) => w.lo)), max: Math.max(...ws.map((w) => w.hi)) };
}
function tbar(w, R) {
  const span = Math.max(1, R.max - R.min), l = ((w.lo - R.min) / span) * 100, r = ((R.max - w.hi) / span) * 100;
  return `<span class="tbar"><i style="left:${l.toFixed(1)}%;right:${r.toFixed(1)}%"></i></span>`;
}
function wxHead(day) {
  const w = wxOf(day), R = tripTempRange();
  if (!w || !R) return '';
  const lab = w.kind === 'fc' ? '予報' : `平年値 · ${w.span}`;
  return `<button class="wxline ${w.kind}" data-act="wx" aria-label="天気の詳細">${wxIcon(w.sky)}
    <span class="wl-lab">${esc(lab)}</span>
    <span class="wl-t num"><small>最低</small>${deg(w.lo)}</span>${tbar(w, R)}<span class="wl-t num"><small>最高</small>${deg(w.hi)}</span>
    ${w.kind === 'fc' && w.pop != null ? `<span class="wl-pop num">${I.drop}${Math.round(w.pop)}%</span>` : ''}
    <span class="go">${I.r}</span></button>`;
}
/* 詳細: Apple 天気の「10日間の天気予報」リストを旅程5日で再現。出典・ラベルもここに */
function openWx() {
  buzz();
  const R = tripTempRange(); if (!R) return;
  const anyFc = S.data.days.some((d) => (wxOf(d) || {}).kind === 'fc');
  S.ctx = { wx: 1 };
  document.body.classList.add('pn-doc');
  $('#pn-name').textContent = '旅行中の天気';
  $('#pn-sub').textContent = anyFc ? '予報が出た日は予報、それ以外は平年値' : '平年値（例年の気温）· 予報はまだ出ていない';
  $('#pn-strip').innerHTML = '';
  const rows = S.data.days.map((d, i) => {
    const w = wxOf(d); if (!w) return '';
    return `<li class="wx-r ${d.id === S.day ? 'cur' : ''}">
      <span class="wx-d"><b>${i === 0 ? 'DAY1' : 'DAY' + (i + 1)}</b><small>${md(d.date)} ${wd(d.date)}</small></span>
      <span class="wx-s">${wxIcon(w.sky)}${w.kind === 'fc' && w.pop != null ? `<em class="num">${Math.round(w.pop)}%</em>` : ''}</span>
      <span class="wx-c"><b>${esc(window.WX.loc[w.loc].name)}</b><small>${w.kind === 'fc' ? '予報' : '平年値'}${w.note ? ' · ' + esc(w.note) : ''}</small></span>
      <span class="wx-lo num">${deg(w.lo)}</span>${tbar(w, R)}<span class="wx-hi num">${deg(w.hi)}</span></li>`;
  }).join('');
  const used = [...new Set(S.data.days.map(wxOf).filter(Boolean).map((w) => (w.kind === 'fc' ? 'om' : w.src)))];
  $('#pn-body').innerHTML = `<div class="wx">
    <ol class="wx-list">${rows}</ol>
    ${anyFc ? '' : `<p class="wx-note">${I.alert}<span>3月中旬の平年値（1991–2020年の平均）で、予報ではない。出発の約2週間前から、その日は自動で実際の予報に切り替わる。</span></p>`}
    <p class="wx-note sub">香港は5日ごとの平年値、マカオは3月の平年値（5日ごとの公表がない）。くもりのアイコンは平年の雲量（7割以上）から。</p>
    <details class="fl-src" open><summary>出典</summary><ul>${used.map((k) => window.WX.src[k]).filter(Boolean).map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a>${x.at ? `<small> · ${esc(x.at)} 取得</small>` : ''}</li>`).join('')}</ul></details>
  </div>`;
  $('#pn-body').scrollTop = 0;
  document.body.classList.add('panel-open');
  $('#panel').setAttribute('aria-hidden', 'false');
}


/* ================= 具体的な場所（FOLLOWUP-9） =================
   手本: Apple マップの屋内マップ付き場所カード（「何階・どの目印」を1行で、公式マップは下のカードで開く）
        ＋ Google 翻訳の「全画面表示」（英語の正式名称を大きく出して、現地の人に見せて聞く）
   データは guide.js の window.LOCS（公式の記述だけ。出典と取得日つき）。 */
function locBlock(id) {
  const L = (window.LOCS || {})[id]; if (!L) return '';
  return `<div class="loc">
    <div class="loc-h">${I.pin || I.map}<b>${esc(L.ja)}</b></div>
    ${L.mark ? `<p class="loc-mk">目印 · ${esc(L.mark)}</p>` : ''}
    ${L.en ? `<button class="loc-en" data-act="loc-show" data-id="${esc(id)}"><span lang="en">${esc(L.en)}</span><em>${I.expand || I.r}見せる</em></button>` : ''}
    ${(L.maps || []).length ? `<div class="loc-maps">${L.maps.map((m) => m.img
      ? `<a class="loc-map img" href="${esc(m.u)}" target="_blank" rel="noopener"><img src="${esc(m.img)}" alt="${esc(m.t)}" loading="lazy"><span><b>${esc(m.t)}</b><small>${esc(m.pub)}</small></span></a>`
      : `<a class="loc-map" href="${esc(m.u)}" target="_blank" rel="noopener"><i class="loc-kind">${m.kind === 'pdf' ? 'PDF' : '地図'}</i><span><b>${esc(m.t)}</b><small>${esc(m.pub)}</small></span>${I.ext}</a>`).join('')}</div>` : ''}
    ${L.gap ? `<p class="loc-gap">${esc(L.gap)}</p>` : ''}
  </div>`;
}
/* 見せる画面: 英語の正式名称を大きく。下に日本語。タップで閉じる */
function showLoc(id) {
  const L = (window.LOCS || {})[id]; if (!L) return;
  buzz();
  let o = $('#loc-show');
  if (!o) { o = document.createElement('div'); o.id = 'loc-show'; o.setAttribute('role', 'dialog'); document.body.appendChild(o); o.addEventListener('click', () => { o.classList.remove('on'); }); }
  o.innerHTML = `<div class="ls-in"><small>Excuse me, where is…</small><b lang="en">${esc(L.en)}</b>${L.enSub ? `<span lang="en">${esc(L.enSub)}</span>` : ''}<p>${esc(L.ja)}</p><em>タップで閉じる</em></div>`;
  requestAnimationFrame(() => o.classList.add('on'));
}
const locSrcIds = (ids) => [...new Set(ids.filter(Boolean).flatMap((id) => ((window.LOCS || {})[id] || {}).src || []))];

/* ================= state ================= */
const S = { data: null, tab: 'plan', day: null, credits: {}, ctx: null, online: true };

function normalize(d) {
  d = d && typeof d === 'object' ? d : {};
  const seed = window.SEED;
  for (const k of ['hotels', 'spots', 'days', 'flights', 'budget']) if (!Array.isArray(d[k])) d[k] = JSON.parse(JSON.stringify(seed[k]));
  d.trip = d.trip || seed.trip;
  d.walica = d.walica || seed.walica;
  const fix = (arr) => arr.forEach((x) => { if (!x.id) x.id = uid(); });
  ['hotels', 'spots', 'flights', 'budget', 'days'].forEach((k) => fix(d[k]));
  d.days.forEach((day) => { if (!Array.isArray(day.items)) day.items = []; fix(day.items); });
  d.flights.forEach((f) => { if (Array.isArray(f.pax)) fix(f.pax); });
  d.days.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return d;
}
const cache = () => { try { localStorage.setItem(CONFIG.cacheKey, JSON.stringify(S.data)); } catch (e) { /* ignore */ } };
const cached = () => { try { return JSON.parse(localStorage.getItem(CONFIG.cacheKey)); } catch (e) { return null; } };

/* ================= places & photos ================= */
const PLACE_BY_K = Object.fromEntries(window.PLACES.map((p) => [p.k, p]));
function libPlace(name) {
  const n = String(name || '').toLowerCase();
  if (!n) return null;
  return window.PLACES.find((p) => p.names.some((a) => n.includes(a.toLowerCase()))) || null;
}
/* 項目 → 場所情報（座標・写真・エリア）。ライブラリ優先、なければ項目に保存された座標。 */
function placeOf(it) {
  if (it.cand && window.CANDS && CAND_BY[it.cand]) return candPlace(CAND_BY[it.cand]);
  const lib = libPlace(it.name);
  if (lib) return { ...lib, ph: lib.k };
  if (it.lat && it.lng) return { k: null, ph: null, q: it.name, lat: +it.lat, lng: +it.lng, area: '' };
  return null;
}
const photosOf = (p) => (p && p.ph && S.credits[p.ph]) || [];
const gmapUrl = (name, p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((p && p.q) || name)}`;

function imgTag(ph, cls = '', sizes = '100vw', lazy = true) {
  return `<img class="${cls}" src="${ph.small}" srcset="${ph.small} 480w, ${ph.file} 960w" sizes="${sizes}" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
}
const placeholder = (name, cls = '') => `<div class="ph-ph ${cls}" style="--c:${hashColor(name)}">${esc(String(name || '?').trim().charAt(0))}</div>`;

function carousel(name, p, sizes) {
  const phs = photosOf(p);
  if (!phs.length) return `<div class="car"><div class="track">${placeholder(name)}</div></div>`;
  return `<div class="car"><div class="track">${phs.map((x) => imgTag(x, '', sizes)).join('')}</div>
    ${phs.length > 1 ? `<div class="dots">${phs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <button class="nav p" data-act="car" data-dir="-1" aria-label="前">${I.l}</button><button class="nav n" data-act="car" data-dir="1" aria-label="次">${I.r}</button>` : ''}</div>`;
}

/* ================= edit controls ================= */
const edbar = (kind, id, extra = '') => `<div class="ed edbar">
  <button class="edbtn" data-act="edit" data-kind="${kind}" data-id="${esc(id)}" ${extra} aria-label="編集">${I.pen}</button>
  <button class="edbtn del" data-act="del" data-kind="${kind}" data-id="${esc(id)}" ${extra} aria-label="削除">${I.trash}</button></div>`;
const addbtn = (kind, label, extra = '') => `<button class="ed addbtn" data-act="add" data-kind="${kind}" ${extra}>${I.plus}${esc(label)}</button>`;

/* ================= PLAN ================= */
function cityOrder(d) {
  const seen = [];
  d.days.forEach((x) => x.city && !seen.includes(x.city) && seen.push(x.city));
  d.hotels.forEach((h) => h.city && !seen.includes(h.city) && seen.push(h.city));
  return seen;
}
const favTotal = (d) => d.hotels.filter((h) => h.fav).reduce((s, h) => s + (Number(h.price) || 0), 0);

function renderPlan() {
  const d = S.data, t = d.trip;
  const start = parseD(t.start), end = parseD(t.end), now = parseD(todayStr());
  const left = Math.round((start - now) / 864e5);
  let count;
  if (left > 0) count = `<b>${left}</b><span>日後に出発</span>`;
  else if (now <= end) count = `<b>DAY${Math.round((now - start) / 864e5) + 1}</b><span>旅の途中</span>`;
  else count = `<b>✓</b><span>おかえり</span>`;

  const cities = cityOrder(d);
  const nightsOf = (c) => { const f = d.hotels.find((h) => h.city === c && h.fav) || d.hotels.find((h) => h.city === c); return f ? Number(f.nights) || 0 : 0; };
  const route = `<div class="route">
    <div class="stop"><span class="dot"></span><span class="lbl">東京</span></div>
    ${cities.map((c, i) => `<div class="link">${i === 0 ? I.plane : I.ferry}</div>
      <div class="stop"><div class="city" style="--c:${cityColor(c)}"><div><b>${nightsOf(c)}</b><small>泊</small></div></div><span class="lbl">${esc(c)}</span></div>`).join('')}
    <div class="link">${I.plane}</div>
    <div class="stop"><span class="dot"></span><span class="lbl">東京</span></div></div>`;

  const hotelsBy = cities.map((c) => {
    const hs = d.hotels.filter((h) => h.city === c).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0));
    if (!hs.length) return '';
    return `<div class="sub" style="--c:${cityColor(c)}"><i></i>${esc(c)} · ${nightsOf(c)}泊</div>
      <div class="cards hotels">${hs.map(hotelCard).join('')}</div>`;
  }).join('');
  const others = d.hotels.filter((h) => !cities.includes(h.city));

  const spots = d.spots.map((s) => {
    const p = placeOf(s);
    return `<article class="card" data-act="open" data-kind="spot" data-id="${esc(s.id)}">
      ${carousel(s.name, p, '(min-width:720px) 220px, 50vw')}${edbar('spot', s.id)}
      <div class="meta"><h3>${esc(s.name)}</h3><p>${esc([s.area, s.memo].filter(Boolean).join(' · '))}</p></div></article>`;
  }).join('');

  const flights = d.flights.map((f) => ticketHtml(f)).join('');

  const bcol = ['var(--ink)', 'var(--gold)', 'var(--red)', 'var(--teal)', '#8D4E85'];
  const rows = d.budget.map((b, i) => ({ ...b, amount: b.auto ? favTotal(d) : Number(b.amount) || 0, c: bcol[i % bcol.length] }));
  const total = rows.reduce((s, b) => s + b.amount, 0);
  const approx = rows.some((b) => b.approx);
  const totalTxt = approx ? `約¥${Math.round(total / 10000)}万` : yen(total);

  return `<div class="view plan">
  <section class="hero">
    <p class="eyebrow">${parseD(t.start).getFullYear()} · ${esc(t.people)} FRIENDS</p>
    <h1>${esc(t.title).replace('・', '<span>・</span>')}</h1>
    <div class="hero-row"><div class="dates"><b>${md(t.start)}</b> ${wd(t.start)} → <b>${md(t.end)}</b> ${wd(t.end)}</div><div class="count">${count}</div></div>
    ${route}
    <p class="edhint">編集モード · 保存すると全員に反映</p>
  </section>

  <section class="blk" id="hotels"><div class="h2row"><h2>ホテル</h2><small>1人あたり</small></div>
    ${hotelsBy}${others.length ? `<div class="cards hotels">${others.map(hotelCard).join('')}</div>` : ''}
    ${addbtn('hotel', 'ホテルを追加')}
    <div class="sum"><span>本命の合計</span><b>${yen(favTotal(d))}<small style="font-size:12px;color:var(--mute)">/人</small></b></div>
  </section>

  <section class="blk" id="spots"><div class="h2row"><h2>スポット</h2><small>${d.spots.length}か所</small></div>
    <div class="cards two">${spots}</div>${addbtn('spot', 'スポットを追加')}</section>

  <section class="blk" id="flights"><div class="h2row"><h2>フライト</h2></div>
    <div class="tickets">${flights}</div>${addbtn('flight', 'フライトを追加')}</section>
  ${prepSection()}

  <section class="blk" id="budget"><div class="h2row"><h2>予算</h2><small>1人あたり</small></div>
    <div class="budget">
      <div class="btotal"><b>${totalTxt}</b><span>${approx ? yen(total) : ''}</span></div>
      <div class="bar">${rows.map((b) => `<i style="--c:${b.c};flex:${Math.max(b.amount, 1)}"></i>`).join('')}</div>
      <div class="blegend">${rows.map((b) => `<div class="brow" style="--c:${b.c}"><i></i><span>${esc(b.key)}</span><b>${b.approx ? '約' : ''}${yen(b.amount)}</b>${b.auto ? '<span></span>' : edbar('budget', b.id)}</div>`).join('')}</div>
      ${addbtn('budget', '項目を追加')}
      <a class="walica-cta" href="${esc(d.walica)}" target="_blank" rel="noopener">${I.wallet}割り勘は Walica</a>
    </div></section>
  ${footer()}
  </div>`;
}

const isHome = (f) => /成田|羽田|関西|東京|NRT|HND|KIX/.test((f.from || '') + (f.fromCode || ''));
const pnrHtml = (s) => esc(s).replace(/0/g, '<span class="z">0</span>');   // 0 と O を見分ける
const planeSvg = () => `<svg class="pl" viewBox="0 0 64 18"><path d="M2 9h60" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 4"/><g transform="translate(22 0) rotate(90 9 9)">${I.plane.replace('<svg viewBox="0 0 24 24" fill="currentColor">', '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">')}</g></svg>`;
/* 搭乗券カード。タップで詳細（予約情報）。compact = しおりの先頭に出す版（人チップつき） */
function ticketHtml(f, compact) {
  const pax = Array.isArray(f.pax) ? f.pax : [];
  const chips = compact && pax.length ? `<div class="tk-pax">${pax.map((p) => `<button data-act="ap" data-f="${esc(f.id)}" data-p="${esc(p.id)}" aria-label="${esc(p.nick || p.name)}の搭乗情報"><i style="--c:${hashColor(p.nick || p.name)}">${esc(String(p.nick || p.name || '?').charAt(0))}</i>${esc(p.nick || p.name)}${p.pass ? `<span class="q">${I.qr}</span>` : ''}</button>`).join('')}</div>` : '';
  return `<div class="ticket ${compact ? 'compact' : ''}" style="--c:${isHome(f) ? 'var(--red)' : 'var(--ink)'}" data-act="open" data-kind="flight" data-id="${esc(f.id)}">
      <div class="tk-top"><span class="code">${esc(f.code)}</span><span>${f.date ? `${md(f.date)} ${wd(f.date)}` : ''}${I.r}</span></div>
      <div class="tk-mid"><div class="pt"><b>${esc(f.dep)}</b><span>${esc(f.from)} ${esc(f.fromCode || '')}</span></div>
        ${planeSvg()}
        <div class="pt"><b>${esc(f.arr)}</b><span>${esc(f.to)} ${esc(f.toCode || '')}</span></div></div>
      ${compact ? '' : `<div class="tk-bot"><span>${esc(f.who || '')}${f.status ? ` <span class="chip">${esc(f.status)}</span>` : ''}</span><span><b>${yen(f.price)}</b>/人</span></div>`}
      ${f.pnr ? `<div class="tk-pnr"><span>予約番号</span><b>${pnrHtml(f.pnr)}</b></div>` : ''}
      ${chips}
      ${compact ? '' : edbar('flight', f.id)}</div>`;
}

function hotelCard(h) {
  const p = placeOf(h);
  return `<article class="card" data-act="open" data-kind="hotel" data-id="${esc(h.id)}">
    <div style="position:relative">${carousel(h.name, p, '(min-width:720px) 330px, 100vw')}
    ${h.fav ? `<span class="stamp">${I.star}本命</span>` : ''}${edbar('hotel', h.id)}</div>
    <div class="meta"><h3>${esc(h.name)}</h3><p>${esc([h.area, h.memo].filter(Boolean).join(' · '))}</p>
    <p class="price"><b>${yen(h.price)}</b><span>/人</span><em>${esc(h.nights)}泊分</em></p></div></article>`;
}

function footer() {
  const keys = Object.keys(S.credits);
  return `<footer><details><summary>写真・地図の出典</summary><ul>
    ${keys.map((k) => S.credits[k].map((c) => `<li>${esc(k.startsWith('c-') && window.CANDS ? ((window.CANDS.find((c) => 'c-' + c.id === k) || {}).name || k) : (PLACE_BY_K[k] || { names: [k] }).names[0])}: <a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.author)}</a> / ${esc(c.license)}</li>`).join('')).join('')}
    <li>地図: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</li>
    <li>写真: Wikimedia Commons（各ライセンスに従う）</li></ul></details></footer>`;
}

/* ================= SHIORI ================= */
function moveIcon(m) {
  m = String(m || '');
  if (/フェリー|船|ジェット/.test(m)) return I.ferry;
  if (/バス/.test(m)) return I.bus;
  if (/徒歩|歩/.test(m)) return I.walk;
  if (/トラム|ロープウェイ|ケーブル/.test(m)) return I.tram;
  if (/MTR|電車|地下鉄|鉄道|エクスプレス/.test(m)) return I.train;
  if (/タクシー|車|Uber/.test(m)) return I.car;
  if (/飛行機|✈/.test(m)) return I.plane;
  return I.dot;
}

function renderShiori() {
  const d = S.data;
  if (!d.days.length) return `<div class="view">${addbtn('item', '項目を追加')}</div>`;
  const today = todayStr();
  let di = d.days.findIndex((x) => x.id === S.day);
  if (di < 0) { di = Math.max(0, d.days.findIndex((x) => x.date === today)); S.day = d.days[di].id; }
  const day = d.days[di], c = DAYC[di % DAYC.length];
  const dayFlights = d.flights.filter((f) => f.date === day.date).sort((a, b) => String(a.dep).localeCompare(String(b.dep)));

  const chips = d.days.map((x, i) => `<button class="dchip ${x.date === today ? 'today' : ''}" role="tab" style="--c:${DAYC[i % DAYC.length]}" data-act="day" data-id="${esc(x.id)}" aria-selected="${x.id === day.id}">
    ${wxChip(x)}<small>DAY${i + 1}</small><b>${parseD(x.date).getDate()}</b><span>${wd(x.date)}</span></button>`).join('');

  const items = day.items.map((it, i) => {
    const p = placeOf(it), ph = photosOf(p)[0];
    const fy = fareYen(it.fare);
    const cc = candOf(it), ce = cc && cc.cat !== 'move' && cc.costs && cc.costs.length ? candCostShort(cc) : '';
    const leg = it.move && i > 0 ? `<li class="leg"><span class="ic">${moveIcon(it.move)}</span><span>${esc(it.move)}</span>${fy ? `<b class="fare">${esc(fy)}</b>` : ''}</li>` : '';
    return `${leg}<li class="ev" data-act="open" data-kind="item" data-id="${esc(it.id)}">
      <span class="node">${i + 1}</span>
      ${ph ? imgTag(ph, 'th', '76px') : placeholder(it.name, 'th')}
      <div class="tx"><span class="tm">${esc(it.time)}</span><b>${esc(it.name)}</b><span>${esc(it.text)}</span>${ce ? `<em class="ev-cost num">${I.yen}${esc(ce)}</em>` : ''}</div>
      <div class="ev-ed">${edbar('item', it.id, `data-day="${esc(day.id)}"`)}<div class="ed mvbar">${i ? `<button class="edbtn" data-act="mv" data-day="${esc(day.id)}" data-id="${esc(it.id)}" data-dir="-1" aria-label="上へ">${I.up}</button>` : ''}${i < day.items.length - 1 ? `<button class="edbtn" data-act="mv" data-day="${esc(day.id)}" data-id="${esc(it.id)}" data-dir="1" aria-label="下へ">${I.down}</button>` : ''}</div></div></li>`;
  }).join('');

  const last = di === d.days.length - 1;
  const inn = !last && (d.hotels.find((h) => h.fav && h.city === day.city));
  const innP = inn && placeOf(inn), innPh = innP && photosOf(innP)[0];
  const tonight = inn ? `<div class="tonight" data-act="open" data-kind="hotel" data-id="${esc(inn.id)}">
      ${innPh ? imgTag(innPh, '', '76px') : placeholder(inn.name)}<div><small>今夜の宿</small><b>${esc(inn.name)}</b></div></div>` : '';

  return `<div class="view shiori" style="--c:${c}">
    <nav class="daybar" role="tablist">${chips}</nav>
    <div class="dayhead"><div><h2>${esc(day.title || day.city || '')}</h2><p>${md(day.date)} ${wd(day.date)}${day.city ? ` · ${esc(day.city)}` : ''}</p></div>${edbar('day', day.id)}</div>
    ${wxHead(day)}
    ${dayTotal(day)}
    <p class="edhint">編集モード · 保存すると全員に反映</p>
    ${dayFlights.length ? `<div class="day-flights">${dayFlights.map((f) => ticketHtml(f, true)).join('')}</div>` : ''}
    ${flowForDate(day.date) ? flowCta(flowForDate(day.date)) : ''}
    <div class="schem">${schematic(day, c)}<button class="open-map" data-act="day-map">${I.map}<span>地図で見る</span>${I.r}</button></div>
    <ol class="tl">${items}</ol>
    ${addbtn('item', '予定を追加', `data-day="${esc(day.id)}"`)}
    ${tonight}
    ${footer()}
  </div>`;
}

/* 模式図マップ: 実座標を元に配置し、近すぎるピンは押し広げて読みやすくする */
function schematic(day, color) {
  const W = 360, H = 260, PX = 50, PY = 40;
  const pts = day.items.map((it, i) => ({ it, i, p: placeOf(it) })).filter((o) => o.p);
  if (!pts.length) return `<svg viewBox="0 0 ${W} 120"><text x="${W / 2}" y="64" text-anchor="middle" font-size="13" fill="#8C8F9A">場所を追加すると地図が出ます</text></svg>`;
  // 各軸: 実座標の比率と「順位で等間隔」をブレンド → 方角は保ちつつ密集を解く
  const axis = (vals, flip) => {
    const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo;
    const uniq = [...new Set(vals)].sort((a, b) => a - b);
    return vals.map((v) => {
      const g = span > 1e-4 ? (v - lo) / span : 0.5;
      const r = uniq.length > 1 ? uniq.indexOf(v) / (uniq.length - 1) : 0.5;
      const t = span > 1e-4 ? 0.35 * g + 0.65 * r : 0.5;
      return flip ? 1 - t : t;
    });
  };
  const xs = axis(pts.map((o) => o.p.lng), false), ys = axis(pts.map((o) => o.p.lat), true);
  pts.forEach((o, n) => { o.x = PX + xs[n] * (W - 2 * PX); o.y = PY + ys[n] * (H - 2 * PY - 10); });
  const MIN = 104;
  for (let k = 0; k < 200; k++) {
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const A = pts[i], B = pts[j];
      let dx = B.x - A.x, dy = B.y - A.y, dd = Math.hypot(dx, dy);
      if (dd < MIN) {
        if (dd < 0.01) { dx = (j % 2 ? 1 : -1); dy = 0.6; dd = 1; }
        const push = (MIN - dd) / 2;
        A.x -= (dx / dd) * push; A.y -= (dy / dd) * push; B.x += (dx / dd) * push; B.y += (dy / dd) * push;
      }
    }
    pts.forEach((o) => { o.x = Math.min(W - PX, Math.max(PX, o.x)); o.y = Math.min(H - PY, Math.max(PY, o.y)); });
  }
  const tw = (t, fs) => [...String(t)].reduce((s2, ch) => s2 + (ch.charCodeAt(0) > 255 ? fs : fs * 0.6), 0);
  const clampX = (x, w) => Math.min(W - 6 - w / 2, Math.max(6 + w / 2, x));
  const hit = (r1, r2) => r1.x < r2.x + r2.w && r2.x < r1.x + r1.w && r1.y < r2.y + r2.h && r2.y < r1.y + r1.h;
  const boxes = pts.map((o) => ({ x: o.x - 15, y: o.y - 15, w: 30, h: 30 }));
  // 導線の制御点
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, len = Math.hypot(b.x - a.x, b.y - a.y);
    const sg = i % 2 ? 1 : -1, nx = -(b.y - a.y) / (len || 1), ny = (b.x - a.x) / (len || 1);
    segs.push({ a, b, len, cx: mx + nx * len * 0.18 * sg, cy: my + ny * len * 0.18 * sg, i });
  }
  const at = (s2, t) => ({ x: (1 - t) ** 2 * s2.a.x + 2 * (1 - t) * t * s2.cx + t * t * s2.b.x, y: (1 - t) ** 2 * s2.a.y + 2 * (1 - t) * t * s2.cy + t * t * s2.b.y });
  // ピン名ラベル: 隣の導線と反対側（上下）に置く
  pts.forEach((o, n) => {
    const name = [...String(o.it.name).split('・')[0]].slice(0, 9).join('');
    const w = tw(name, 11.5) + 6;
    const nb = [pts[n - 1], pts[n + 1]].filter(Boolean);
    const dy = nb.reduce((s2, q) => s2 + (q.y - o.y), 0);
    let below = dy <= 0;
    if (o.y < PY + 12) below = true;
    if (o.y > H - PY - 12) below = false;
    const mk = (bl) => ({ x: clampX(o.x, w) - w / 2, y: bl ? o.y + 18 : o.y - 32, w, h: 16 });
    let box = mk(below);
    if (boxes.some((b2) => hit(b2, box))) { const alt = mk(!below); if (!boxes.some((b2) => hit(b2, alt))) { below = !below; box = alt; } }
    boxes.push(box);
    Object.assign(o, { name, below, lx: box.x + w / 2, ly: box.y + 12.5 });
    o.hotel = S.data.hotels.find((x) => { const hp = placeOf(x); return hp && hp.k && hp.k === o.p.k; });
    if (o.hotel) {
      // 価格タグ: 何の費用かを必ず添える（ベッド＋「宿 ¥…/人」）
      o.ptxt = `宿 ${yen(o.hotel.price)}/人`; o.pw = Math.ceil(tw(o.ptxt, 10.5) + 24);
      o.px = o.x + 15 + o.pw > W - 4 ? o.x - 15 - o.pw : o.x + 15; o.py = below ? o.y - 24 : o.y + 6;
      boxes.push({ x: o.px, y: o.py, w: o.pw, h: 18 });
    }
  });
  // にぎわいエリア（点線）
  const groups = {};
  pts.forEach((o) => { if (o.p.area && window.AREAS[o.p.area]) (groups[o.p.area] = groups[o.p.area] || []).push(o); });
  const areas = Object.entries(groups).map(([k, g]) => {
    const A = window.AREAS[k];
    const cx = g.reduce((s2, o) => s2 + o.x, 0) / g.length, cy = g.reduce((s2, o) => s2 + o.y, 0) / g.length;
    const r = Math.max(...g.map((o) => Math.hypot(o.x - cx, o.y - cy))) + 34;
    let lbl = `${A.name} · ${A.vibe}`, lw = tw(lbl, 10.5), lb = null, ty = 0;
    const tryAt = (text) => {
      const w2 = tw(text, 10.5);
      const cands = [[cx, cy - r - 6], [cx, cy + r + 14], [cx - r * 0.75, cy - r * 0.75], [cx + r * 0.75, cy - r * 0.75], [cx - r * 0.75, cy + r * 0.8], [cx + r * 0.75, cy + r * 0.8], [cx, cy + r * 0.55]];
      for (const [x2, y0] of cands) {
        const y2 = Math.min(H - 6, Math.max(14, y0));
        const t2 = { x: clampX(x2, w2) - w2 / 2, y: y2 - 11, w: w2, h: 14 };
        if (!boxes.some((b2) => hit(b2, t2))) return { t2, y2, w2 };
      }
      return null;
    };
    const got = tryAt(lbl) || ((lbl = A.vibe), tryAt(lbl));
    if (got) { lb = got.t2; ty = got.y2; lw = got.w2; boxes.push(lb); }
    const label = lb ? `<text x="${lb.x + lw / 2}" y="${ty}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${A.color}" stroke="#FFFDF8" stroke-width="3" paint-order="stroke">${esc(lbl)}</text>` : '';
    return `<ellipse cx="${cx}" cy="${cy}" rx="${r + 10}" ry="${r}" fill="${A.color}" fill-opacity=".07" stroke="${A.color}" stroke-width="1.6" stroke-dasharray="5 5"/>
${label}`;
  }).join('');
  // 導線 + 所要時間（線沿い、他のラベルと重ならない位置を探す）
  let paths = '', pills = '';
  segs.forEach((g) => {
    paths += `<path class="route-path" style="--len:${Math.ceil(g.len * 1.1)};animation-delay:${0.15 + g.i * 0.18}s" d="M${g.a.x} ${g.a.y}Q${g.cx} ${g.cy} ${g.b.x} ${g.b.y}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
    if (!g.b.it.move) return;
    const fy = fareYen(g.b.it.fare), txt = String(g.b.it.move) + (fy ? ` · ${fy}` : ''), w = Math.min(196, tw(txt, 10.5) + 16);
    const ov = (r1) => boxes.reduce((s2, r2) => s2 + Math.max(0, Math.min(r1.x + r1.w, r2.x + r2.w) - Math.max(r1.x, r2.x)) * Math.max(0, Math.min(r1.y + r1.h, r2.y + r2.h) - Math.max(r1.y, r2.y)), 0);
    let best = null, bestOv = Infinity;
    search: for (const off of [0, -15, 15, -28, 28]) for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78]) {
      const q = at(g, t), box = { x: clampX(q.x, w) - w / 2, y: Math.min(H - 22, Math.max(2, q.y - 10 + off)), w, h: 20 };
      const o2 = ov(box);
      if (o2 < bestOv) { best = box; bestOv = o2; }
      if (!o2) break search;
    }
    boxes.push(best);
    pills += `<g class="pop" style="animation-delay:${0.5 + g.i * 0.18}s"><rect x="${best.x}" y="${best.y}" width="${w}" height="20" rx="10" fill="#fff" stroke="${color}" stroke-width="1.2"/>
      <text x="${best.x + w / 2}" y="${best.y + 13.8}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1E2B4A">${esc(txt)}</text></g>`;
  });
  // ピン（ホテルは値段つき）
  const pins = pts.map((o, n) => {
    const h = o.hotel, px = o.px, py = o.py;
    const price = h ? `<g class="ptag" aria-label="${esc(o.ptxt)}（${esc(h.nights)}泊の1人分）"><rect x="${px}" y="${py}" width="${o.pw}" height="18" rx="9" fill="#C49A3A"/>
      <g transform="translate(${px + 6} ${py + 3.5})" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 10V2M1 7h11v3M12 7V5.5A1.5 1.5 0 0 0 10.5 4H6v3"/><circle cx="3.6" cy="5" r="1.1" fill="#fff" stroke="none"/></g>
      <text x="${px + 21}" y="${py + 13}" font-size="10.5" font-weight="700" fill="#fff">${esc(o.ptxt)}</text></g>` : '';
    return `<g class="pin pop" style="animation-delay:${0.1 + n * 0.16}s" data-act="open" data-kind="item" data-id="${esc(o.it.id)}">
      <circle class="b" cx="${o.x}" cy="${o.y}" r="13" fill="${color}" stroke="#fff" stroke-width="3"/>
      <text x="${o.x}" y="${o.y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" font-family="DM Sans, sans-serif">${o.i + 1}</text>
      <text x="${o.lx}" y="${o.ly}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1E2B4A" stroke="#FFFDF8" stroke-width="3" paint-order="stroke">${esc(o.name)}</text>${price}</g>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="導線図">${areas}${paths}${pills}${pins}</svg>`;
}

/* ================= render ================= */
function render(dir) {
  const main = $('#main');
  const y = window.scrollY;
  main.innerHTML = S.tab === 'plan' ? renderPlan() : S.tab === 'review' ? renderReview() : renderShiori();
  if (dir) { const v = main.firstElementChild; if (dir < 0) v.classList.add('left'); } else main.firstElementChild.style.animation = 'none';
  if (!dir) window.scrollTo(0, y);
  $('#seg').dataset.tab = S.tab;
  document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === S.tab));
  $('#fab-walica').href = S.data.walica; $('#pn-walica').href = S.data.walica;
  bindCarousels();
  // 開いている詳細・空港モードも最新のデータで描き直す
  if (S.ctx && S.ctx.flight) { const f = S.data.flights.find((x) => x.id === S.ctx.flight); if (f) { const st = $('#pn-body').scrollTop; $('#pn-body').innerHTML = flightBody(f); $('#pn-body').scrollTop = st; } else closePanel(); }
  if (S.ctx && S.ctx.flow) { const fl = flowOf(S.ctx.flow); if (fl) { const st = $('#pn-body').scrollTop; $('#pn-body').innerHTML = flowBody(fl); $('#pn-body').scrollTop = st; } }
  if (S.ctx && S.ctx.hotel) { const h = S.data.hotels.find((x) => x.id === S.ctx.hotel); if (h) $('#pn-body').innerHTML = hotelBook(h) + candMini(candOf(h, true)); }
  if (S.ctx && S.ctx.cand && CAND_BY[S.ctx.cand]) { const st = $('#pn-body').scrollTop; $('#pn-body').innerHTML = candBody(CAND_BY[S.ctx.cand]); $('#pn-body').scrollTop = st; }
  if (S.ap && !$('#ap').hidden) { const f = S.data.flights.find((x) => x.id === S.ap.f); if (f && (f.pax || []).length) openAirport(S.ap.f, S.ap.p); else closeAirport(); }
  const sel = document.querySelector('.dchip[aria-selected="true"]');
  if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function bindCarousels() {
  document.querySelectorAll('.car .track').forEach((tr) => {
    const dots = tr.parentElement.querySelectorAll('.dots i');
    if (!dots.length) return;
    tr.addEventListener('scroll', () => {
      const i = Math.round(tr.scrollLeft / tr.clientWidth);
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    }, { passive: true });
  });
}

function setTab(tab, push = true) {
  if (tab === S.tab) return;
  const TO = { plan: 0, review: 1, shiori: 2 };
  const dir = TO[tab] > TO[S.tab] ? 1 : -1;
  S.tab = tab; buzz();
  render(dir);
  window.scrollTo({ top: 0 });
  if (push) history.replaceState(null, '', '#' + tab + (tab === 'shiori' && S.day ? '/' + S.day : ''));
}

/* ================= map panel ================= */
let map = null, tileLayer = null, routeLayer = null, markLayer = null, tileOk = 0, tileErr = 0;
const isDesktop = () => window.matchMedia('(min-width: 1000px)').matches;

function ensureMap() {
  if (map || !window.L) return;
  map = L.map('map', { zoomControl: isDesktop(), attributionControl: true, tap: true, zoomSnap: 0.5 });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
  }).addTo(map);
  tileLayer.on('tileload', () => { tileOk++; const f = $('#map .map-fail'); if (f) f.remove(); });
  tileLayer.on('tileerror', () => {
    tileErr++;
    if (tileErr >= 4 && !tileOk && !$('#map .map-fail')) {
      $('#map').insertAdjacentHTML('beforeend', '<div class="map-fail"><div>地図を読み込めません<br>右上の ↗ でGoogleマップへ</div></div>');
    }
  });
  Object.values(window.AREAS).forEach((A) => {
    L.circle([A.lat, A.lng], { radius: A.r, color: A.color, weight: 2, dashArray: '6 7', fillColor: A.color, fillOpacity: 0.06, interactive: false }).addTo(map);
    L.marker([A.lat + A.r / 111000, A.lng], { interactive: false, icon: L.divIcon({ className: '', html: `<div class="mk-area" style="--c:${A.color};transform:translate(-50%,-120%)">${esc(A.name)} · ${esc(A.vibe)}</div>`, iconSize: [0, 0] }) }).addTo(map);
  });
  routeLayer = L.layerGroup().addTo(map);
  markLayer = L.layerGroup().addTo(map);
}

/* ctx: { name, sub, place, day? } */
function openPanel(ctx) {
  S.ctx = ctx;
  document.body.classList.remove('pn-doc', 'pn-scroll'); $('#pn-body').innerHTML = '';
  const p = ctx.place;
  $('#pn-name').textContent = ctx.name;
  $('#pn-sub').textContent = ctx.sub || '';
  $('#pn-gmap').href = gmapUrl(ctx.name, p);
  const phs = photosOf(p);
  $('#pn-strip').innerHTML = phs.map((x, i) => `<button data-act="lb" data-i="${i}" aria-label="写真を拡大">${imgTag(x, '', '135px', false)}</button>`).join('');
  $('#pn-strip').scrollLeft = 0;
  const wasOpen = document.body.classList.contains('panel-open');
  document.body.classList.add('panel-open');
  $('#panel').setAttribute('aria-hidden', 'false');
  ensureMap();
  if (!map) return;
  const go = () => {
    map.invalidateSize();
    routeLayer.clearLayers(); markLayer.clearLayers();
    const color = ctx.color || '#D8432B';
    if (ctx.day) {
      const pts = ctx.day.items.map((it, i) => ({ it, i, p: placeOf(it) })).filter((o) => o.p);
      if (pts.length > 1) L.polyline(pts.map((o) => [o.p.lat, o.p.lng]), { color, weight: 3, opacity: 0.75, dashArray: '2 8', lineCap: 'round' }).addTo(routeLayer);
      pts.forEach((o) => {
        if (p && o.p.lat === p.lat && o.p.lng === p.lng && ctx.item === o.it.id) return;
        L.marker([o.p.lat, o.p.lng], { icon: L.divIcon({ className: '', html: `<div class="mk-num" style="--c:${color}">${o.i + 1}</div>`, iconSize: [24, 24], iconAnchor: [12, 12] }) })
          .on('click', () => openItem(o.it.id)).addTo(routeLayer);
      });
      if (!p && pts.length) { map.fitBounds(pts.map((o) => [o.p.lat, o.p.lng]), { padding: [40, 40], maxZoom: 15 }); return; }
    }
    if (p && p.lat) {
      L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', html: `<div class="mk-pin" style="--c:${color}"></div>`, iconSize: [34, 34], iconAnchor: [17, 40] }) }).addTo(markLayer);
      map.setView([p.lat, p.lng], 15, { animate: wasOpen });
    } else {
      map.setView([22.25, 113.95], 10);
    }
  };
  // パネルの開くアニメーションが終わってから寸法を測り直して中心合わせ
  setTimeout(go, wasOpen ? 0 : (isDesktop() ? 480 : 380));
}
function closePanel() {
  document.body.classList.remove('panel-open', 'sw-peek');
  $('#panel').setAttribute('aria-hidden', 'true');
  S.ctx = null;
  setTimeout(() => { if (!S.ctx) { document.body.classList.remove('pn-doc', 'pn-scroll'); $('#pn-body').innerHTML = ''; } }, 450);
}

function findItem(id) {
  for (const day of S.data.days) { const it = day.items.find((x) => x.id === id); if (it) return { it, day }; }
  return null;
}
function openItem(id) {
  const f = findItem(id); if (!f) return;
  const di = S.data.days.indexOf(f.day);
  openPanel({ name: f.it.name, sub: [f.it.time, f.it.text].filter(Boolean).join(' · '), place: placeOf(f.it), day: f.day, item: id, color: DAYC[di % DAYC.length] });
  $('#pn-body').innerHTML = scrollMode(fareBox(f.it) + candMini(candOf(f.it)));
}
/* 場所パネルの下: ここまでの移動の運賃（一覧は円の1行だけ、内訳と現地通貨はここで段階開示） */
function moveLocs(mv) {
  const ids = Object.entries(window.LOCS || {}).filter(([, L]) => L.move && mv && new RegExp(L.move).test(mv)).map(([k]) => k);
  if (!ids.length) return '';
  const srcs = locSrcIds(ids);
  return ids.map(locBlock).join('') + `<details class="fl-src"><summary>出典（公式）</summary><ul>${srcs.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a><small> · ${esc(x.at)} 取得</small></li>`).join('')}</ul></details>`;
}
function fareBox(it) {
  const fr = parseFare(it.fare);
  if (!it.move && !fr) return '';
  return `<div class="fare-box">
    <div class="fb-h">${moveIcon(it.move)}<span>ここまでの移動</span></div>
    <div class="fb-main"><b>${esc(it.move || '')}</b>${fr ? `<span class="fb-yen num">${esc(fareYen(it.fare))}</span>` : ''}</div>
    ${fr && fr.cur !== 'JPY' && fr.amt ? `<div class="fb-loc num">${esc(localTxt(fr))}${fr.per === '人' ? '/人' : '/' + esc(fr.per)} · 1${CUR[fr.cur].sym} = ${FX[fr.cur].toFixed(2)}円（${fxDate(FX.at)}）</div>` : ''}
    ${it.fareNote ? `<p class="fb-note">${esc(it.fareNote)}</p>` : ''}${moveLocs(it.move)}</div>`;
}
function openThing(kind, id) {
  buzz();
  if (kind === 'item') return openItem(id);
  if (kind === 'flight') return openFlight(id);
  if (kind === 'hotel') {
    const h = S.data.hotels.find((x) => x.id === id); if (!h) return;
    openPanel({ name: h.name, sub: `宿 ${yen(h.price)}/人（${h.nights}泊分）${h.area ? ' · ' + h.area : ''}`, place: placeOf(h), color: cityColor(h.city), hotel: h.id });
    $('#pn-body').innerHTML = scrollMode(hotelBook(h) + candMini(candOf(h, true)));
    return;
  }
  if (kind === 'spot') {
    const s = S.data.spots.find((x) => x.id === id); if (!s) return;
    openPanel({ name: s.name, sub: [s.area, s.memo].filter(Boolean).join(' · '), place: placeOf(s), color: '#D8432B' });
    $('#pn-body').innerHTML = scrollMode(candMini(candOf(s)));
    return;
  }
}

/* ================= flight detail（予約情報） =================
   手本: Apple Wallet の搭乗券。表（便・時刻・予約番号）＋裏（ラベルと値の項目リスト）。
   予約番号・eチケット番号・氏名・搭乗券はすべて共有ストアにだけある（seed.js には入れない）。 */
const TZO = { JST: 9, HKT: 8 };
const tzOf = (f) => (/HKG|MFM/.test(f.fromCode || '') || /香港|マカオ/.test(f.from || '') ? 'HKT' : 'JST');
const TZN = { JST: '日本時間', HKT: '香港時間' };
function depAt(f) {
  if (!f.date || !/^\d{1,2}:\d{2}$/.test(String(f.dep || ''))) return NaN;
  const [h, m] = f.dep.split(':').map(Number), [y, mo, d] = f.date.split('-').map(Number);
  return Date.UTC(y, mo - 1, d, h - TZO[tzOf(f)], m);
}
const inTz = (ms, tz) => new Date(ms + TZO[tz] * 36e5);   // getUTC* でその土地の時刻
const hm = (dt) => `${String(dt.getUTCHours()).padStart(2, '0')}:${String(dt.getUTCMinutes()).padStart(2, '0')}`;
const mdw = (dt) => `${dt.getUTCMonth() + 1}/${dt.getUTCDate()} ${WD[dt.getUTCDay()]}`;
/* オンラインチェックイン: 出発の ciOpenH 時間前〜 ciCloseM 分前 */
function ciInfo(f) {
  const dep = depAt(f), oh = Number(f.ciOpenH), cm = Number(f.ciCloseM);
  if (!oh || isNaN(dep)) return null;
  const tz = tzOf(f), start = dep - oh * 36e5, end = dep - (cm || 60) * 6e4, now = Date.now();
  const at = inTz(start, tz);
  let when = `${mdw(at)} ${hm(at)}`;
  if (tz !== 'JST') when += ` ${TZN[tz]}（日本 ${hm(inTz(start, 'JST'))}）`;
  else when += ' 日本時間';
  let st, cls;
  if (now < start) {
    const h = (start - now) / 36e5;
    st = h < 48 ? `あと${Math.ceil(h)}時間` : `あと${Math.ceil(h / 24)}日`; cls = 'wait';
  } else if (now < end) { st = '受付中'; cls = 'open'; } else { st = '締切'; cls = 'shut'; }
  return { when, st, cls, closeM: cm || 60 };
}
const tktHtml = (s) => { s = String(s || ''); return /^\d{13}$/.test(s) ? `${s.slice(0, 3)}<i></i>${s.slice(3)}` : esc(s); };
const copyBtn = (v, label = 'コピー') => `<button class="fd-copy" data-act="copy" data-v="${esc(v)}" aria-label="${esc(label)}">${I.copy}<span>コピー</span></button>`;
const NEED = '<span class="fd-need">要追加</span>';
/* 座席・搭乗口（チェックイン後に誰かが入れる）。搭乗口は便で共通なので、誰か1人が入れれば全員に出す */
const gateOf = (f, p) => (p && p.gate) || ((f.pax || []).find((x) => x.gate) || {}).gate || '';
function gateClose(f) {
  const dep = depAt(f), m = Number(f.gateCloseM);
  if (!m || isNaN(dep)) return '';
  return hm(inTz(dep - m * 6e4, tzOf(f)));
}
/* Wallet の搭乗券の「GATE / SEAT / BOARDING」の段。空欄は「当日表示で確認」 */
function seatGateRow(f, p, big) {
  const okSeat = (x) => /^\d{1,2}[A-K]$/i.test(String((x && x.seat) || '').trim());
  // p なし（フライト詳細の先頭）は全員の座席を並べる
  const g = gateOf(f, p), seat = p ? (okSeat(p) ? p.seat : '') : (f.pax || []).filter(okSeat).map((x) => x.seat).join(' ');
  const cell = (label, v, wait) => `<div class="sg-c ${v ? '' : 'wait'}"><span>${label}</span>${v ? `<b>${esc(v)}</b>` : `<em>${wait}</em>`}</div>`;
  return `<div class="sg ${big ? 'big' : ''}">${cell('搭乗口', g, '当日表示で確認')}${cell('座席', seat, 'チェックイン後')}${cell('搭乗締切', gateClose(f), '—')}</div>`;
}
const extA = (href, label, cls = '') => href ? `<a class="fd-btn ${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${I.ext}</a>` : '';

function flightBody(f) {
  const pax = Array.isArray(f.pax) ? f.pax : [];
  const ci = ciInfo(f);
  const row = (label, val, extra = '') => (val || val === 0) ? `<div class="fd-row"><span>${label}</span><b>${val}</b>${extra}</div>` : '';
  const perPax = Number(f.price) || 0, paid = Number(f.paid) || 0;
  const feesSum = (f.fees || []).reduce((s, x) => s + (Number(x.v) || 0), 0);
  const ed = (kind) => `<button class="ed fd-ed" data-act="edit" data-kind="${kind}" data-id="${esc(f.id)}" aria-label="編集">${I.pen}</button>`;
  return `<div class="fd" style="--c:${isHome(f) ? 'var(--red)' : 'var(--ink)'}">
    <div class="fd-route">
      <div class="pt"><b>${esc(f.dep)}</b><span>${esc(f.fromCode || f.from)}${f.termFrom ? ` <em>${esc(f.termFrom)}</em>` : ''}</span></div>
      <div class="mid">${planeSvg()}${f.dur ? `<small>${esc(f.dur)}</small>` : ''}</div>
      <div class="pt"><b>${esc(f.arr)}</b><span>${esc(f.toCode || f.to)}${f.termTo ? ` <em>${esc(f.termTo)}</em>` : ''}</span></div>
    </div>

    ${(f.pax || []).length ? seatGateRow(f, null) : ''}
    <div class="fd-pnr"><span>予約番号</span>${f.pnr ? `<b>${pnrHtml(f.pnr)}</b>${copyBtn(f.pnr, '予約番号をコピー')}` : NEED}${ed('fbook')}</div>

    ${ci || f.checkin || f.manage ? `<div class="fd-ci ${ci ? ci.cls : ''}">
      ${ci ? `<div class="fd-ci-h"><span>オンラインチェックイン</span><em>${esc(ci.st)}</em></div><b class="fd-ci-t">${esc(ci.when)}〜</b><small>締切 出発${ci.closeM}分前</small>` : ''}
      <div class="fd-btns">${extA(f.checkin, 'チェックイン', 'pri')}${extA(f.manage, '予約管理', 'sec')}</div></div>` : ''}
    ${(window.FLOWS || []).filter((x) => x.flight === f.code).map(flowCta).join('')}

    <div class="fd-h"><span>搭乗者</span><small>${pax.length ? `${pax.length}人` : ''}</small></div>
    <div class="fd-paxs">${pax.map((p) => `<div class="fd-pax-w"><button class="fd-pax" data-act="ap" data-f="${esc(f.id)}" data-p="${esc(p.id)}">
        <i style="--c:${hashColor(p.nick || p.name)}">${esc(String(p.nick || p.name || '?').charAt(0))}</i>
        <span class="nm"><b>${esc(p.nick || p.name || '')}${/^\d{1,2}[A-K]$/i.test(String(p.seat || '').trim()) ? `<em class="seat">${esc(p.seat)}</em>` : ''}</b><small>${esc(p.nick ? p.name || '' : '')}</small></span>
        <span class="tk">${p.tkt ? `<small>eチケット</small><b>${tktHtml(p.tkt)}</b>` : NEED}</span>
        ${p.pass ? `<span class="q" aria-label="搭乗券あり">${I.qr}</span>` : ''}<span class="go">${I.r}</span></button>
        ${edbar('pax', p.id, `data-day="${esc(f.id)}"`)}</div>`).join('')}</div>
    ${addbtn('pax', '搭乗者を追加', `data-day="${esc(f.id)}"`)}

    <div class="fd-h"><span>予約</span>${ed('fbook')}</div>
    <div class="fd-grid">
      ${row('注文番号', f.order ? esc(f.order) : '', f.order ? copyBtn(f.order, '注文番号をコピー') : '')}
      ${row('運賃', esc(f.fare || ''))}
      ${row('クラス', esc([f.cabin, f.equip].filter(Boolean).join(' · ')))}
      ${row('受託手荷物', esc(f.bag || ''))}
      ${row('座席', esc(f.seat || ''))}
      ${row('機内食', esc(f.meal || ''))}
      ${row('有効期限', esc(f.valid || ''))}
      ${row('支払額', paid ? `${yen(paid)}<small> · ${yen(perPax)}/人</small>` : (perPax ? `${yen(perPax)}<small>/人</small>` : ''))}
      ${row('購入', esc(f.payer || f.who || ''))}
    </div>

    ${(f.fees || []).length ? `<details class="fd-fees"><summary><span>料金内訳</span><b>${yen(feesSum)}</b><small>/人</small></summary>
      ${(f.fees || []).map((x) => `<div class="fd-row"><span>${esc(x.k)}</span><b>${yen(x.v)}</b></div>`).join('')}</details>` : ''}

    ${(f.notes || []).length || document.body.classList.contains('editing') ? `<div class="fd-h"><span>注意</span>${ed('fextra')}</div>
    <ul class="fd-notes">${(f.notes || []).map((n) => `<li>${I.alert}<span>${esc(n)}</span></li>`).join('')}</ul>` : ''}

    ${(f.links || []).length ? `<div class="fd-h"><span>公式</span>${ed('fextra')}</div>
    <div class="fd-links">${f.links.map((l) => `<a href="${esc(l.u)}" target="_blank" rel="noopener"><span>${esc(l.t)}</span>${I.ext}</a>`).join('')}</div>` : ''}
  </div>`;
}

function openFlight(id) {
  const f = S.data.flights.find((x) => x.id === id); if (!f) return;
  S.ctx = { flight: id };
  document.body.classList.add('pn-doc');
  $('#pn-name').textContent = `${f.code || ''}`;
  $('#pn-sub').textContent = [f.date ? `${md(f.date)} ${wd(f.date)}` : '', `${f.from || ''} → ${f.to || ''}`].filter(Boolean).join(' · ');
  $('#pn-strip').innerHTML = '';
  $('#pn-body').innerHTML = flightBody(f);
  $('#pn-body').scrollTop = 0;
  document.body.classList.add('panel-open');
  $('#panel').setAttribute('aria-hidden', 'false');
}

/* ================= 空港モード（全画面） =================
   手本: Apple Wallet の搭乗券を開いたときの全画面表示。白地・特大の番号・QR。
   画面の明るさは Web からは上げられないので、白背景＋画面を消さない（Wake Lock）で代える。 */
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { /* 対応していない端末は何もしない */ }
}
function openAirport(fid, pid) {
  const f = S.data.flights.find((x) => x.id === fid); if (!f) return;
  const pax = f.pax || [], p = pax.find((x) => x.id === pid) || pax[0]; if (!p) return;
  S.ap = { f: fid, p: p.id };
  const ci = ciInfo(f), ap = $('#ap');
  ap.innerHTML = `<div class="ap-in">
    <div class="ap-top"><div class="ap-fl"><b>${esc(f.code)}</b><span>${f.date ? `${md(f.date)} ${wd(f.date)} · ` : ''}${esc(f.fromCode || f.from)} ${esc(f.dep)} → ${esc(f.toCode || f.to)} ${esc(f.arr)}</span></div>
      <button class="iconbtn" data-act="ap-close" aria-label="閉じる">${I.x}</button></div>
    ${pax.length > 1 ? `<div class="ap-who" role="tablist">${pax.map((x) => `<button role="tab" data-act="ap" data-f="${esc(f.id)}" data-p="${esc(x.id)}" aria-selected="${x.id === p.id}">${esc(x.nick || x.name)}</button>`).join('')}</div>` : ''}
    <div class="ap-name"><b>${esc(p.name || p.nick || '')}</b><button class="ap-ed" data-act="edit" data-kind="pax" data-id="${esc(p.id)}" data-day="${esc(f.id)}" aria-label="座席・搭乗口を入れる">${I.pen}<span>座席・搭乗口</span></button></div>
    ${seatGateRow(f, p, true)}
    <div class="ap-pass">${p.pass ? `<div class="ap-img" data-bin="${esc(p.pass.bin)}"><span class="spin"></span></div>` : ''}</div>
    <div class="ap-f"><span>eチケット番号</span>${p.tkt ? `<b class="xl">${tktHtml(p.tkt)}</b>${copyBtn(p.tkt, 'eチケット番号をコピー')}` : NEED}</div>
    <div class="ap-f"><span>予約番号</span>${f.pnr ? `<b class="xl">${pnrHtml(f.pnr)}</b>${copyBtn(f.pnr, '予約番号をコピー')}` : NEED}</div>
    ${p.pass ? '' : `<div class="ap-btns">${extA(f.manage, '予約管理を開く', 'pri big')}${extA(f.checkin, ci ? `チェックイン · ${ci.st}` : 'チェックイン', 'sec big')}</div>`}
    <div class="ap-passctl">${p.pass
      ? `<button class="ap-sm" data-act="pass-add" data-f="${esc(f.id)}" data-p="${esc(p.id)}">${I.img}差し替え</button><button class="ap-sm del" data-act="pass-del" data-f="${esc(f.id)}" data-p="${esc(p.id)}">${I.trash}</button>`
      : `<button class="ap-add" data-act="pass-add" data-f="${esc(f.id)}" data-p="${esc(p.id)}">${I.qr}<span>搭乗券を追加</span></button>`}</div>
  </div>`;
  const wasHidden = ap.hidden;
  ap.hidden = false; document.documentElement.classList.add('ap-on');
  if (wasHidden) { buzz(); keepAwake(true); }
  if (p.pass) showPass(p.pass);
}
const closeAirport = () => { const ap = $('#ap'); ap.hidden = true; ap.innerHTML = ''; S.ap = null; document.documentElement.classList.remove('ap-on'); keepAwake(false); };

/* ================= 搭乗券画像 =================
   本体ストアを重くしないよう、画像は1枚ごとに別の npoint bin に置く（本体には bin の場所と鍵だけ）。
   画像はランダムな鍵で AES-GCM 暗号化してから置くので、bin の場所だけでは中身は見えない。
   端末にも保存しておき、空港で電波が弱くても出せるようにする。 */
const PASS_PFX = 'hkmo-pass:';
function b64big(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
async function shrinkImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const sc = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    let q = 0.86, blob;
    do { blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', q)); q -= 0.1; } while (blob && blob.size > 450e3 && q > 0.5);
    if (!blob) throw new Error('encode');
    return blob;
  } finally { URL.revokeObjectURL(url); }
}
const toDataUrl = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
async function uploadPass(blob) {
  const key = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new Uint8Array(await blob.arrayBuffer())));
  const r1 = await fetch('https://www.npoint.io/documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: { v: 1 } }) });
  if (!r1.ok) throw new Error('create ' + r1.status);
  const bin = (await r1.json()).token;
  if (!bin) throw new Error('no token');
  const r2 = await fetch(`https://api.npoint.io/${bin}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: 1, type: 'image/jpeg', iv: b64(iv), ct: b64big(ct) }) });
  if (!r2.ok) throw new Error('upload ' + r2.status);
  return { bin, key: b64(key), at: Date.now(), kb: Math.round(blob.size / 1024) };
}
async function fetchPass(pass) {
  const cachedUrl = (() => { try { return localStorage.getItem(PASS_PFX + pass.bin); } catch (e) { return null; } })();
  if (cachedUrl) return cachedUrl;
  const r = await fetch(`https://api.npoint.io/${pass.bin}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('pass ' + r.status);
  const j = await r.json();
  const k = await crypto.subtle.importKey('raw', unb64(pass.key), 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, k, unb64(j.ct));
  const url = await toDataUrl(new Blob([plain], { type: j.type || 'image/jpeg' }));
  try { localStorage.setItem(PASS_PFX + pass.bin, url); } catch (e) { /* 容量不足なら毎回取りに行く */ }
  return url;
}
async function showPass(pass) {
  const box = $(`#ap .ap-img[data-bin="${CSS.escape(pass.bin)}"]`); if (!box) return;
  try {
    const url = await fetchPass(pass);
    if (box.isConnected) box.innerHTML = `<img src="${url}" alt="搭乗券">`;
  } catch (e) { if (box.isConnected) box.innerHTML = '<span class="ap-miss">読み込めません</span>'; }
}
/* 空港で圏外でも出せるよう、登録済みの搭乗券は先に端末へ取っておく */
async function prefetchPasses() {
  for (const f of S.data.flights) for (const p of f.pax || []) if (p.pass) { try { await fetchPass(p.pass); } catch (e) { /* 次回 */ } }
}
const dropBin = (bin) => { if (!bin) return; try { localStorage.removeItem(PASS_PFX + bin); } catch (e) { /* ignore */ } fetch(`https://api.npoint.io/${bin}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {}); };

async function onPassFile(file) {
  const t = S.passTarget; S.passTarget = null;
  if (!file || !t) return;
  toast('搭乗券を保存中…');
  try {
    const blob = await shrinkImage(file);
    const pass = await uploadPass(blob);
    try { localStorage.setItem(PASS_PFX + pass.bin, await toDataUrl(blob)); } catch (e) { /* ignore */ }
    let old = null;
    const ok = await commit((d) => {
      const f = d.flights.find((x) => x.id === t.f), p = f && (f.pax || []).find((x) => x.id === t.p);
      if (!p) throw new Error('missing');
      old = p.pass && p.pass.bin; p.pass = pass;
    }, '搭乗券を保存しました');
    if (!ok) { dropBin(pass.bin); return; }
    if (old && old !== pass.bin) dropBin(old);
    if (S.ap) openAirport(t.f, t.p);
  } catch (e) { console.error(e); toast('保存できませんでした', true); }
}
function armPassDelete(btn) {
  if (!btn.classList.contains('armed')) {
    btn.classList.add('armed'); btn.textContent = '削除する'; buzz();
    setTimeout(() => { if (btn.isConnected) { btn.classList.remove('armed'); btn.innerHTML = I.trash; } }, 3000);
    return;
  }
  const { f: fid, p: pid } = btn.dataset; let old = null;
  commit((d) => { const f = d.flights.find((x) => x.id === fid), p = f && (f.pax || []).find((x) => x.id === pid); if (p) { old = p.pass && p.pass.bin; delete p.pass; } }, '搭乗券を削除しました')
    .then((ok) => { if (ok) { dropBin(old); if (S.ap) openAirport(fid, pid); } });
}

async function copyText(v) {
  try { await navigator.clipboard.writeText(v); } catch (e) {
    const ta = document.createElement('textarea'); ta.value = v; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e2) { /* ignore */ } ta.remove();
  }
  toast('コピーしました'); buzz();
}

/* ホテル: 予約が決まったら予約番号などを地図パネルの下に出す */
function hotelBook(h) {
  if (!h.conf && !h.manage && !h.site) return '';
  return `<div class="hb">${h.conf ? `<div class="fd-pnr sm"><span>${esc(h.site || '予約番号')}</span><b>${pnrHtml(h.conf)}</b>${copyBtn(h.conf, '予約番号をコピー')}</div>` : ''}
    ${h.manage ? `<div class="fd-btns">${extA(h.manage, '予約管理', 'sec')}</div>` : ''}</div>`;
}

/* sheet: 下にスワイプで閉じる */
(function dragSheet() {
  let y0 = null, dy = 0;
  document.addEventListener('touchstart', (e) => { if (isDesktop() || !e.target.closest('#pn-head') || e.target.closest('button,a')) return; y0 = e.touches[0].clientY; dy = 0; $('#panel').style.transition = 'none'; }, { passive: true });
  document.addEventListener('touchmove', (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); $('#panel').style.transform = `translateY(${dy}px)`; }, { passive: true });
  document.addEventListener('touchend', () => { if (y0 === null) return; const P = $('#panel'); P.style.transition = ''; P.style.transform = ''; if (dy > 80) closePanel(); y0 = null; });
})();

/* ================= lightbox ================= */
function openLightbox(phs, idx) {
  if (!phs.length) return;
  const lb = $('#lb');
  const many = phs.length > 1;
  lb.innerHTML = `<div class="lb-track">${phs.map((x) => `<figure><img src="${x.file}" alt="" decoding="async"></figure>`).join('')}</div>
    <div class="lb-cnt"></div><div class="lb-cap"></div><button class="iconbtn" data-act="lb-close" aria-label="閉じる">${I.x}</button>
    ${many ? `<button class="lb-nav p" data-act="lb-go" data-dir="-1" aria-label="前の写真">${I.l}</button><button class="lb-nav n" data-act="lb-go" data-dir="1" aria-label="次の写真">${I.r}</button>` : ''}`;
  lb.hidden = false;
  const tr = $('.lb-track', lb);
  const upd = () => {
    const i = Math.round(tr.scrollLeft / tr.clientWidth), c = phs[i] || phs[0];
    $('.lb-cnt', lb).textContent = `${i + 1} / ${phs.length}`;
    $('.lb-cap', lb).innerHTML = `© <a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.author)}</a> · ${esc(c.license)} · Wikimedia Commons`;
    if (many) { $('.lb-nav.p', lb).disabled = i <= 0; $('.lb-nav.n', lb).disabled = i >= phs.length - 1; }
  };
  tr.addEventListener('scroll', upd, { passive: true });
  requestAnimationFrame(() => { tr.scrollLeft = idx * tr.clientWidth; upd(); });
}
const closeLightbox = () => { $('#lb').hidden = true; $('#lb').innerHTML = ''; };
/* 前後の写真へ（矢印ボタン・キーボード ←/→）。端では止まる */
function lightboxGo(dir) {
  const tr = $('#lb .lb-track'); if (!tr) return;
  const n = tr.children.length, i = Math.round(tr.scrollLeft / tr.clientWidth), j = Math.min(n - 1, Math.max(0, i + dir));
  if (j !== i) { tr.scrollTo({ left: j * tr.clientWidth, behavior: 'smooth' }); buzz(); }
}

/* ================= 当日の流れ（Step 図解） =================
   手本: Google マップの経路案内のステップ一覧（左に時刻、縦の線に乗り物アイコン、右に「どこで・何を」1行と運賃）
   ＋ ANA/JAL アプリの搭乗当日の表示（チェックイン → 保安検査 → 搭乗口締切の順に並べ、今の段を強調）。
   データは guide.js（公開情報のみ）。搭乗口・座席はチェックイン後に誰かが入れた共有データから差し込む。 */
const SK = { phone: I.phone, train: I.train, desk: I.desk, shield: I.shield, gate: I.gate, plane: I.plane, land: I.land, bus: I.bus, ticket: I.ticket, bed: I.bed, walk: I.walk, car: I.car, card: I.card, bag: I.bag, map: I.map, wifi: I.wifi, yen: I.yen };
const flowOf = (id) => (window.FLOWS || []).find((x) => x.id === id);
const flowForDate = (date) => (window.FLOWS || []).find((x) => x.date === date);
const flightByCode = (code) => S.data.flights.find((x) => x.code === code);
const srcLinks = (keys) => (keys || []).map((k) => window.SRC[k]).filter(Boolean);
/* 交通費の合計（1人・円）: 「/台」は4人で割る */
function flowCost(fl) {
  let y = 0;
  fl.steps.forEach((st) => { const f = parseFare(st.fare); if (f && f.amt) y += toJpy(f.cur, f.amt) / (f.per === '台' ? 4 : 1); });
  return Math.round(y / 10) * 10;
}
function flowCta(fl) {
  const first = fl.steps.find((x) => !x.d) || fl.steps[0], last = fl.steps[fl.steps.length - 1];
  return `<button class="flow-cta" data-act="flow" data-id="${esc(fl.id)}">
    <span class="fc-ic">${I.steps}</span>
    <span class="fc-tx"><small>当日の流れ · ${esc(fl.title)}</small><b>${esc(fl.lead)}</b><em class="num">${esc(first.t)} → ${esc(last.t)} · ${fl.steps.length}ステップ</em></span>
    <span class="go">${I.r}</span></button>`;
}
/* Step の絶対時刻（その土地の時刻 → UTC）。端末の時間帯に左右されない */
function stepMs(fl, st) {
  const [y, mo, d] = String(st.d || fl.date).split('-').map(Number), [h, mi] = String(st.t).slice(0, 5).split(':').map(Number);
  return Date.UTC(y, mo - 1, d, h - TZO[st.tz || fl.tz || 'JST'], mi);
}
function stepState(fl, st, i, nowIdx) {
  const now = Date.now(), firstMain = fl.steps.find((x) => !x.d);
  if (st.d) return now < stepMs(fl, st) ? '' : (now < stepMs(fl, firstMain) - 12 * 36e5 ? 'now' : 'done');
  if (nowIdx < 0) return now > stepMs(fl, fl.steps[fl.steps.length - 1]) ? 'done' : '';
  return i < nowIdx ? 'done' : (i === nowIdx ? 'now' : '');
}
function flowBody(fl) {
  const f = flightByCode(fl.flight);
  // 当日（最初の段の6時間前〜最後の段まで）は「いま」の段を出す: まだ来ていない最初の段。"14:30頃" も先頭の hh:mm で比べる
  const now = Date.now(), main0 = fl.steps.find((x) => !x.d), lastS = fl.steps[fl.steps.length - 1];
  let nowIdx = -1;
  if (now > stepMs(fl, main0) - 6 * 36e5 && now <= stepMs(fl, lastS)) nowIdx = fl.steps.findIndex((st) => !st.d && stepMs(fl, st) > now);
  const cost = flowCost(fl);
  const main = fl.steps.filter((x) => !x.d), first = main[0], last = main[main.length - 1];
  const steps = fl.steps.map((st, i) => {
    const sf = st.flight ? flightByCode(st.flight) : null;
    const fy = fareYen(st.fare);
    const live = st.live && sf ? seatGateRow(sf, null) + `<button class="st-live" data-act="ap" data-f="${esc(sf.id)}" data-p="${esc(((sf.pax || [])[0] || {}).id || '')}">${I.qr}<span>空港モード · 座席・搭乗口を入れる</span>${I.r}</button>` : '';
    const link = st.link === 'checkin' && sf && sf.checkin ? extA(sf.checkin, 'チェックインを開く', 'sec') : '';
    const ci = st.link === 'checkin' && sf ? ciInfo(sf) : null;
    const more = st.more === 'bridge' ? bridgeBox() : st.more === 'toAirport' ? toAirportBox() : '';
    return `<li class="st ${stepState(fl, st, i, nowIdx)} ${st.d ? 'pre' : ''}" style="--k:${st.k === 'plane' || st.k === 'gate' ? 'var(--red)' : st.k === 'bus' || st.k === 'train' || st.k === 'walk' || st.k === 'car' ? 'var(--teal)' : 'var(--ink)'}">
      <div class="st-t"><b class="num">${esc(String(st.t).replace('頃', ''))}</b>${/頃/.test(st.t) ? '<small>頃</small>' : ''}${st.d ? `<small>${md(st.d)} ${wd(st.d)}</small>` : ''}</div>
      <div class="st-n">${SK[st.k] || I.dot}</div>
      <div class="st-b">
        <div class="st-h"><b>${esc(st.at)}</b>${fy ? `<span class="st-fare num">${esc(fy)}</span>` : ''}</div>
        <p>${esc(st.do)}</p>
        ${ci ? `<span class="st-ci ${ci.cls}">${esc(ci.st)}</span>` : ''}
        ${(st.bring || []).length ? `<div class="st-bring">${st.bring.map((b) => `<span>${esc(b)}</span>`).join('')}</div>` : ''}
        ${st.tip ? `<p class="st-tip">${esc(st.tip)}</p>` : ''}
        ${st.loc ? locBlock(st.loc) : ''}
        ${live}
        ${st.place || link ? `<div class="st-act">${st.place && PLACE_BY_K[st.place] ? `<button class="st-map" data-act="flow-map" data-id="${esc(fl.id)}" data-place="${esc(st.place)}" data-name="${esc(st.at)}">${I.map}<span>地図</span></button>` : ''}${link}</div>` : ''}
      </div>${more ? `<div class="st-more">${more}</div>` : ''}</li>`;
  }).join('');
  const srcs = [...new Set(fl.steps.flatMap((st) => st.src || []).concat(fl.id === 'back' ? (window.TO_AIRPORT.opts.flatMap((o) => o.src)) : window.BRIDGE.src))];
  return `<div class="fl">
    <div class="fl-sum">
      <div class="fl-ends"><div><b class="num">${esc(String(first.t).replace('頃', ''))}</b><span>${esc(first.at)}</span></div>${planeSvg()}<div><b class="num">${esc(String(last.t).replace('頃', ''))}${/頃/.test(last.t) ? '<small>頃</small>' : ''}</b><span>${esc(last.at)}</span></div></div>
      <div class="fl-meta"><span>${md(fl.date)} ${wd(fl.date)}</span><span>${fl.steps.length}ステップ</span>${cost ? `<span>交通費 約${yen(cost)}/人</span>` : ''}${f ? `<button data-act="open" data-kind="flight" data-id="${esc(f.id)}">${esc(f.code)} の予約${I.r}</button>` : ''}</div>
    </div>
    <ol class="fl-st">${steps}</ol>
    <p class="fl-note">「頃」は目安。円は ${fxDate(FX.at)} のレート（1HK$=${FX.HKD.toFixed(2)}円）で換算</p>
    <details class="fl-src"><summary>出典（公式）</summary><ul>${srcLinks(srcs).map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join('')}${locSrcIds(fl.steps.map((st) => st.loc)).map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a><small> · 場所 · ${esc(x.at)} 取得</small></li>`).join('')}</ul></details>
  </div>`;
}
/* 港珠澳大橋バスは予約が要るか（結論→根拠→運賃）。手本: Google 検索の強調スニペット（結論を大きく、根拠を箇条で） */
function bridgeBox() {
  const B = window.BRIDGE;
  return `<div class="verdict"><div class="vd-h">${I.check}<b>${esc(B.verdict)}</b></div>
    <ul>${B.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
    <div class="vd-fare">${B.fare.map(([k, v]) => `<span><small>${esc(k)}</small><b class="num">${esc(fareYen(v))}</b><em class="num">${esc(v)}</em></span>`).join('')}</div>
    ${extA('https://www.hzmbus.com/', '大橋バス公式（前売り）', 'sec')}</div>`;
}
/* 尖沙咀 → 香港空港の比較（手本: Google マップの経路候補リスト。推奨に「おすすめ」、各行に所要・運賃・乗る場所） */
function toAirportBox() {
  const T = window.TO_AIRPORT;
  return `<div class="cmp">${T.opts.map((o) => {
    const fr = parseFare(o.fare), per = fr && fr.per === '台' ? Math.round(toJpy(fr.cur, fr.amt) / 4 / 10) * 10 : 0;
    return `<div class="cmp-r ${o.id === T.pick ? 'pick' : ''}">
      <span class="cmp-ic">${SK[o.k] || I.dot}</span>
      <div class="cmp-b"><div class="cmp-h"><b>${esc(o.name)}</b>${o.id === T.pick ? '<em>おすすめ</em>' : ''}</div>
        <div class="cmp-m"><span>${esc(o.time)}</span><b class="num">${esc(fareYen(o.fare))}</b>${per ? `<small class="num">4人なら1人 約${yen(per)}</small>` : ''}</div>
        <p>${esc(o.where)}</p><p class="cmp-n">${esc(o.note)}</p></div>
      ${PLACE_BY_K[o.place] ? `<button class="st-map" data-act="flow-map" data-id="back" data-place="${esc(o.place)}" data-name="${esc(o.where.split('（')[0])}" aria-label="${esc(o.name)}の乗り場を地図で">${I.map}</button>` : ''}</div>`;
  }).join('')}<p class="cmp-why">${I.check}<span>おすすめの理由: ${esc(T.why)}</span></p></div>`;
}
function openFlow(id) {
  const fl = flowOf(id); if (!fl) return;
  buzz();
  S.ctx = { flow: id };
  document.body.classList.add('pn-doc');
  $('#pn-name').textContent = `当日の流れ · ${fl.title}`;
  $('#pn-sub').textContent = `${md(fl.date)} ${wd(fl.date)} · ${fl.from} → ${fl.to}`;
  $('#pn-strip').innerHTML = '';
  $('#pn-body').innerHTML = flowBody(fl);
  $('#pn-body').scrollTop = 0;
  document.body.classList.add('panel-open');
  $('#panel').setAttribute('aria-hidden', 'false');
  const now = $('#pn-body .st.now');
  if (now) setTimeout(() => now.scrollIntoView({ block: 'center', behavior: 'smooth' }), 420);
}
/* Step の「地図」: 地図パネルに切り替え、下に「当日の流れに戻る」 */
function flowMap(id, key, name) {
  const p = PLACE_BY_K[key]; if (!p) return;
  openPanel({ name, sub: '当日の流れ', place: { ...p, ph: null }, color: '#2B8C83', back: id });
  $('#pn-body').innerHTML = `<button class="pn-back" data-act="flow" data-id="${esc(id)}">${I.l}<span>当日の流れに戻る</span></button>`;
}

/* ================= 事前準備（計画タブ） =================
   手本: Google トラベルの旅行チェックリスト（丸いチェック・項目名・1行の理由）＋ Airbnb の旅程ページのリンクボタン。
   チェックは各自の端末にだけ保存（人によって済んだものが違うため共有しない）。 */
const PREP_KEY = 'hkmo-prep-v1';
const prepDone = () => { try { return JSON.parse(localStorage.getItem(PREP_KEY)) || {}; } catch (e) { return {}; } };
function prepSection() {
  const G = window.PREP || [], done = prepDone();
  const all = G.flatMap((g) => g.items), n = all.filter((x) => done[x.id]).length;
  const rows = G.map((g) => `<div class="pp-g"><div class="pp-gh">${esc(g.g)}</div>${g.items.map((x) => {
    const f = x.flight ? flightByCode(x.flight) : null, ci = f ? ciInfo(f) : null;
    return `<div class="pp-row ${done[x.id] ? 'on' : ''}" data-pp="${esc(x.id)}">
      <button class="pp-ck" data-act="prep" data-id="${esc(x.id)}" aria-pressed="${!!done[x.id]}" aria-label="${esc(x.t)}を済みにする">${I.check}</button>
      <div class="pp-b"><b>${esc(x.t)}</b>${ci ? `<span class="st-ci ${ci.cls}">${esc(ci.st)}</span>` : ''}<p>${esc(x.why)}</p>
        ${x.note ? `<p class="pp-n">${esc(x.note)}</p>` : ''}
        ${(x.links || []).length || f ? `<div class="pp-links">${f ? `<button data-act="open" data-kind="flight" data-id="${esc(f.id)}">${esc(f.code)} の予約${I.r}</button>` : ''}${(x.links || []).map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}${I.ext}</a>`).join('')}</div>` : ''}</div>
      <span class="pp-ic">${SK[x.k] || I.dot}</span></div>`;
  }).join('')}</div>`).join('');
  return `<section class="blk" id="prep"><div class="h2row"><h2>事前準備</h2><small class="pp-cnt num">${n}/${all.length} 済み</small></div>
    <div class="pp-bar"><i style="width:${all.length ? (n / all.length) * 100 : 0}%"></i></div>
    <div class="pp">${rows}</div>
    <div class="pp-flows">${(window.FLOWS || []).map(flowCta).join('')}</div></section>`;
}
function togglePrep(id) {
  const d = prepDone(); d[id] = !d[id]; if (!d[id]) delete d[id];
  try { localStorage.setItem(PREP_KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
  buzz();
  const row = document.querySelector(`.pp-row[data-pp="${CSS.escape(id)}"]`);
  if (row) { row.classList.toggle('on', !!d[id]); $('.pp-ck', row).setAttribute('aria-pressed', !!d[id]); }
  const all = (window.PREP || []).flatMap((g) => g.items), n = all.filter((x) => d[x.id]).length;
  const c = $('.pp-cnt'); if (c) c.textContent = `${n}/${all.length} 済み`;
  const b = $('.pp-bar i'); if (b) b.style.width = `${(n / all.length) * 100}%`;
}

/* ================= 通貨換算 =================
   手本: Google 検索の通貨換算カード（上に「HK$100 =」、その下に特大の円、入力欄2本はどちらを打っても反対側が変わる）
   ＋ XE の換算画面のクイック金額。旅行中にすぐ開けるよう、上のバーの左端（両タブ共通）に置く。 */
const FX_CUR_KEY = 'hkmo-fx-cur';
function fxDefaultCur() {
  try { const c = localStorage.getItem(FX_CUR_KEY); if (CUR[c]) return c; } catch (e) { /* ignore */ }
  const d = S.data && S.data.days.find((x) => x.date === todayStr());
  return d && d.city === 'マカオ' ? 'MOP' : 'HKD';
}
function openFx() {
  const st = { cur: fxDefaultCur(), amt: 100 };
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sh fxs" role="dialog" aria-label="通貨換算">
    <div class="fx-top"><h3>円にすると</h3><button class="iconbtn" data-act="sheet-close" aria-label="閉じる">${I.x}</button></div>
    <div class="fx-seg" role="tablist">${Object.keys(CUR).map((c) => `<button role="tab" data-fx-cur="${c}" aria-selected="${c === st.cur}"><b>${CUR[c].sym}</b><span>${CUR[c].name}</span></button>`).join('')}</div>
    <div class="fx-card">
      <div class="fx-eq num"></div>
      <div class="fx-big"><b class="num"></b><span>円</span></div>
      <label class="fx-in"><input class="num" data-side="loc" inputmode="decimal" autocomplete="off" aria-label="現地の金額"><span class="fx-u"></span></label>
      <label class="fx-in"><input class="num" data-side="jpy" inputmode="numeric" autocomplete="off" aria-label="円"><span>円</span></label>
    </div>
    <div class="fx-chips">${[10, 50, 100, 500, 1000].map((n) => `<button data-fx-amt="${n}"><span class="fx-u"></span>${n.toLocaleString('ja-JP')}</button>`).join('')}</div>
    <p class="fx-src"></p></div>`;
  sh.hidden = false;
  const loc = $('[data-side="loc"]', sh), jp = $('[data-side="jpy"]', sh);
  const fmt = (n, d) => (isFinite(n) ? n.toLocaleString('ja-JP', { maximumFractionDigits: d }) : '');
  const paint = (from) => {
    const r = FX[st.cur];
    if (from !== 'jpy') jp.value = st.amt ? fmt(Math.round(st.amt * r), 0) : '';
    if (from !== 'loc') loc.value = st.amt ? fmt(st.amt, 2) : '';
    $('.fx-eq', sh).textContent = `${CUR[st.cur].sym}${fmt(st.amt || 0, 2)} =`;
    $('.fx-big b', sh).textContent = fmt(Math.round((st.amt || 0) * r), 0);
    sh.querySelectorAll('.fx-u').forEach((u) => { u.textContent = CUR[st.cur].sym; });
    sh.querySelectorAll('[data-fx-cur]').forEach((b) => b.setAttribute('aria-selected', b.dataset.fxCur === st.cur));
    sh.querySelectorAll('[data-fx-amt]').forEach((b) => b.classList.toggle('on', Number(b.dataset.fxAmt) === st.amt));
    $('.fx-src', sh).innerHTML = `<span>1 ${CUR[st.cur].sym} = <b class="num">${r.toFixed(2)}</b>円</span><span class="${FX.live ? 'live' : 'old'}">${FX.live ? `${fxDate(FX.at)} 更新` : `保存済みレート · ${fxDate(FX.at)}`}</span><span>${esc(FX.src)}</span>`;
  };
  const num = (v) => Number(String(v).replace(/[^\d.]/g, '')) || 0;
  loc.addEventListener('input', () => { st.amt = num(loc.value); paint('loc'); });
  jp.addEventListener('input', () => { st.amt = num(jp.value) / FX[st.cur]; paint('jpy'); });
  sh.querySelector('.fxs').addEventListener('click', (e) => {
    const c = e.target.closest('[data-fx-cur]'), a = e.target.closest('[data-fx-amt]');
    if (c) { st.cur = c.dataset.fxCur; try { localStorage.setItem(FX_CUR_KEY, st.cur); } catch (e2) { /* ignore */ } buzz(); paint(); }
    if (a) { st.amt = Number(a.dataset.fxAmt); buzz(); paint(); }
  });
  paint();
  loadFx(true).then(() => { if (sh.contains(loc)) paint(); });
}

/* ================= edit ================= */
const SCHEMA = {
  hotel: { t: 'ホテル', f: [['name', '名前', 'text', true], ['city', '都市', 'opts', false, ['マカオ', '香港']], ['area', 'エリア'], [['nights', '泊数', 'num'], ['price', '1人あたり ¥', 'num']], ['fav', '本命', 'bool'], ['memo', 'ひとこと'],
    [['site', '予約先（例: Agoda）', 'text'], ['conf', '予約番号', 'text']], ['manage', '予約管理のURL']] },
  fbook: { t: '予約', f: [[['pnr', '予約番号', 'text'], ['order', '注文番号', 'text']], [['fare', '運賃', 'text'], ['cabin', 'クラス', 'text']], [['equip', '機材', 'text'], ['dur', '所要', 'text']],
    [['termFrom', '出発ターミナル', 'text'], ['termTo', '到着ターミナル', 'text']], [['bag', '受託手荷物', 'text'], ['seat', '座席', 'text']], [['meal', '機内食', 'text'], ['valid', '有効期限', 'text']],
    [['paid', '支払額 合計 ¥', 'num'], ['payer', '購入', 'text']], [['ciOpenH', 'チェックイン開始（出発の何時間前）', 'num'], ['ciCloseM', '締切（何分前）', 'num']], ['gateCloseM', '搭乗口の締切（出発の何分前）', 'num'],
    ['checkin', 'オンラインチェックインのURL'], ['manage', '予約管理のURL']] },
  fextra: { t: '注意・料金・公式', f: [['notes', '注意（1行に1つ）', 'lines'], ['fees', '料金内訳 1人分（例: 運賃 10630）', 'lines'], ['links', '公式リンク（例: 運賃規則 https://…）', 'lines']] },
  pax: { t: '搭乗者', f: [[['nick', '呼び名', 'text', true], ['name', '氏名（ローマ字）', 'text']], ['tkt', 'eチケット番号', 'text'], [['seat', '座席（例: 32A）', 'text'], ['gate', '搭乗口（例: 23）', 'text']]] },
  spot: { t: 'スポット', f: [['name', '名前', 'text', true], ['area', 'エリア'], ['memo', 'ひとこと']] },
  item: { t: '予定', f: [[['time', '時刻', 'text'], ['name', '場所', 'text', true]], ['text', 'ひとこと'], ['move', 'ここまでの移動（例: バス 約1時間）'], [['fare', '運賃（例: HK$65 / MOP 70/台）', 'text'], ['fareNote', '運賃の内訳・補足', 'text']]] },
  flight: { t: 'フライト', f: [[['code', '便名', 'text', true], ['date', '日付', 'date']], [['from', '出発', 'text'], ['dep', '時刻', 'text']], [['to', '到着', 'text'], ['arr', '時刻', 'text']], [['price', '¥/人', 'num'], ['who', '誰が', 'text']], [['status', '状態（例: 予約済み）', 'text'], ['pnr', '予約番号', 'text']]] },
  budget: { t: '予算', f: [['key', '項目', 'text', true], ['amount', '金額 ¥/人', 'num'], ['approx', '概算（約）', 'bool']] },
  day: { t: 'この日', f: [['title', 'タイトル', 'text', true], ['city', '泊まる都市', 'opts', false, ['マカオ', '香港']]] },
};
function listOf(d, kind, parent) {
  if (kind === 'pax') { const f = d.flights.find((x) => x.id === parent); if (!f) return null; if (!Array.isArray(f.pax)) f.pax = []; return f.pax; }
  return ({ hotel: d.hotels, spot: d.spots, flight: d.flights, fbook: d.flights, fextra: d.flights, budget: d.budget, day: d.days })[kind] || ((d.days.find((x) => x.id === parent) || {}).items);
}
/* 複数行の欄 ⇔ データ（注意: 文字列の配列／料金: {k,v}／リンク: {t,u}） */
const LINES = {
  notes: { to: (a) => (a || []).join('\n'), from: (s) => s.split('\n').map((x) => x.trim()).filter(Boolean) },
  fees: { to: (a) => (a || []).map((x) => `${x.k} ${x.v}`).join('\n'), from: (s) => s.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => { const m = x.match(/^(.*?)[\s:：]*[¥￥]?\s*([\d,]+)\s*円?$/); return m ? { k: m[1].trim(), v: Number(m[2].replace(/,/g, '')) } : { k: x, v: 0 }; }) },
  links: { to: (a) => (a || []).map((x) => `${x.t} ${x.u}`).join('\n'), from: (s) => s.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => { const m = x.match(/^(.*?)\s*(https?:\/\/\S+)$/); return m ? { t: m[1].trim() || 'リンク', u: m[2] } : null; }).filter(Boolean) },
};

function fieldHtml([k, label, type = 'text', req, opts], v) {
  if (type === 'lines') return `<label class="fld"><span>${label}</span><textarea name="${k}" rows="4" autocomplete="off">${esc(LINES[k].to(v))}</textarea></label>`;
  if (type === 'opts') return `<div class="fld"><span>${label}</span><div class="opts" data-k="${k}">${opts.map((o) => `<button type="button" data-act="opt" data-v="${esc(o)}" aria-pressed="${o === v}">${esc(o)}</button>`).join('')}</div></div>`;
  if (type === 'bool') return `<div class="fld"><div class="opts" data-k="${k}" data-bool="1"><button type="button" data-act="opt" data-v="1" aria-pressed="${!!v}">${I.star.replace('<svg', '<svg width="14" height="14" style="vertical-align:-2px;margin-right:4px"')}${label}</button></div></div>`;
  const it = type === 'num' ? 'inputmode="numeric"' : '';
  return `<label class="fld"><span>${label}</span><input name="${k}" type="${type === 'date' ? 'date' : 'text'}" ${it} value="${esc(v ?? '')}" ${req ? 'required' : ''} autocomplete="off"></label>`;
}

function openForm(kind, id, dayId) {
  const sc = SCHEMA[kind];
  const list = listOf(S.data, kind, dayId) || [];
  const cur = id ? list.find((x) => x.id === id) || {} : (kind === 'hotel' ? { city: '香港', nights: 3 } : {});
  const rows = sc.f.map((f) => Array.isArray(f[0]) ? `<div class="fld row2">${f.map((g) => fieldHtml(g, cur[g[0]])).join('')}</div>` : fieldHtml(f, cur[f[0]])).join('');
  const sh = $('#sheet');
  sh.innerHTML = `<form class="sh" novalidate><h3>${esc(sc.t)}を${id ? '編集' : '追加'}</h3>${rows}
    <div class="sh-err" hidden></div>
    <div class="sh-act"><button type="button" class="cancel" data-act="sheet-close">キャンセル</button><button type="submit" class="ok">保存</button></div></form>`;
  sh.hidden = false;
  const form = $('form', sh);
  setTimeout(() => { const first = $('input', form); if (first && !id && !('ontouchstart' in window)) first.focus(); }, 80);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const vals = {};
    form.querySelectorAll('input').forEach((inp) => { vals[inp.name] = inp.value.trim(); });
    form.querySelectorAll('textarea').forEach((ta) => { vals[ta.name] = LINES[ta.name].from(ta.value); });
    form.querySelectorAll('.opts').forEach((o) => {
      const on = o.querySelector('[aria-pressed="true"]');
      vals[o.dataset.k] = o.dataset.bool ? !!on : (on ? on.dataset.v : '');
    });
    const err = $('.sh-err', form);
    const flatReq = sc.f.flatMap((f) => (Array.isArray(f[0]) ? f : [f])).filter((f) => f[3]).map((f) => f[0]);
    if (flatReq.some((k) => !vals[k])) { err.hidden = false; err.textContent = '名前を入れてください'; return; }
    ['nights', 'price', 'amount', 'paid', 'ciOpenH', 'ciCloseM', 'gateCloseM'].forEach((k) => { if (k in vals) vals[k] = Number(String(vals[k]).replace(/[^\d.]/g, '')) || 0; });
    if ('pnr' in vals) vals.pnr = vals.pnr.toUpperCase();
    // 空のままの欄は、もともと無かった項目なら保存しない（データを空欄だらけにしない）
    Object.keys(vals).forEach((k) => { const v = vals[k]; if (!(k in cur) && (v === '' || v === 0 || (Array.isArray(v) && !v.length))) delete vals[k]; });
    if ('tkt' in vals) vals.tkt = vals.tkt.replace(/[\s-]/g, '');
    if ('seat' in vals && /^\s*\d{1,2}\s*[a-k]\s*$/i.test(vals.seat)) vals.seat = vals.seat.replace(/\s/g, '').toUpperCase();
    if ('gate' in vals) vals.gate = vals.gate.replace(/^(gate|ゲート)\s*/i, '').toUpperCase();
    const ok = $('.ok', form); ok.disabled = true; ok.textContent = '保存中…'; err.hidden = true;
    // 場所ライブラリにない新しい場所は、座標を一度だけ調べて保存しておく
    if ((kind === 'item' || kind === 'spot' || kind === 'hotel') && vals.name && !libPlace(vals.name) && (!id || cur.name !== vals.name || !cur.lat)) {
      const g = await geocode(vals.name);
      vals.lat = g ? g.lat : ''; vals.lng = g ? g.lng : '';
    }
    const done = await commit((d) => {
      const L2 = listOf(d, kind, dayId);
      if (!L2) throw new Error('missing');
      const ex = id && L2.find((x) => x.id === id);
      if (ex) Object.assign(ex, vals);
      else L2.push({ id: uid(), ...vals });
      if (kind === 'day') d.days.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }, id ? '保存しました' : '追加しました');
    if (done) closeSheet();
    else { ok.disabled = false; ok.textContent = '保存'; err.hidden = false; err.textContent = '保存できませんでした。通信を確認してもう一度'; }
  });
}
const closeSheet = () => { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; };

async function geocode(q) {
  try {
    const u = `https://nominatim.openstreetmap.org/search?format=json&limit=1&bounded=1&viewbox=113.45,22.6,114.45,22.05&accept-language=ja&q=${encodeURIComponent(q)}`;
    const r = await fetch(u, { headers: { Accept: 'application/json' } });
    const j = await r.json();
    return j[0] ? { lat: +(+j[0].lat).toFixed(5), lng: +(+j[0].lon).toFixed(5) } : null;
  } catch (e) { return null; }
}

/* 保存: 最新を取り直してから変更を当て、全体を書き戻す（他の人の編集を潰しにくくする） */
async function commit(mutate, msg) {
  setSync('saving');
  try {
    const latest = normalize(await store.load());
    mutate(latest);
    latest.updatedAt = Date.now();
    await store.save(latest);
    S.data = latest; cache(); setSync('ok');
    render(); if (msg) toast(msg); buzz();
    return true;
  } catch (e) {
    console.error(e); setSync('off');
    toast('保存できませんでした', true);
    return false;
  }
}

function armDelete(btn) {
  if (btn.classList.contains('armed')) {
    const { kind, id, day } = btn.dataset;
    commit((d) => {
      const L2 = listOf(d, kind, day);
      const i = L2 ? L2.findIndex((x) => x.id === id) : -1;
      if (i >= 0) L2.splice(i, 1);
    }, '削除しました');
    return;
  }
  btn.classList.add('armed'); btn.textContent = '削除する'; buzz();
  setTimeout(() => { if (btn.isConnected) { btn.classList.remove('armed'); btn.innerHTML = I.trash; } }, 3000);
}


/* ================= 検討（FOLLOWUP-7） =================
   手本: 一覧 = Airbnb のウィッシュリスト（写真グリッド＋カテゴリのチップ）／ステータス = Notion のステータスプロパティ（検討中・採用・見送りの3値ピル）
        比較 = Airbnb のウィッシュリスト比較（候補を横に並べ、同じ行で見比べる）／しおりへ = Google トラベルの保存済みスポット「旅程に追加」（日を選ぶチップ）
        出典 = X・note の埋め込み表示（公式埋め込み＝開いたときだけ読む、それ以外はリッチなリンクカード）
   候補データは research.js（research/*.json から生成。静的）。ステータスと反映先だけ共有ストア（picks）に持つ。 */
const CANDS = window.CANDS || [];
const CAND_BY = Object.fromEntries(CANDS.map((c) => [c.id, c]));
const CSRC = window.CSRC || {};
const RCATS = [['hotel', 'ホテル'], ['spot', 'スポット'], ['food', 'グルメ'], ['move', '移動']];
const STL = { '': '検討中', go: '採用', no: '見送り' };
const VERD = { '◎': { t: '行く価値大', c: 'var(--red)' }, '○': { t: '条件付きでおすすめ', c: 'var(--gold)' }, '△': { t: '微妙', c: 'var(--ink-2)' }, '×': { t: '見送り推奨', c: 'var(--mute)' } };
const pickOf = (id) => ((S.data.picks || {})[id]) || {};
const candPh = (c) => (S.credits['c-' + c.id] ? 'c-' + c.id : (c.placeKey && S.credits[c.placeKey] ? c.placeKey : null));
function candPlace(c) {
  const lib = c.placeKey && PLACE_BY_K[c.placeKey], ph = candPh(c);
  if (lib) return { ...lib, ph: ph || lib.k };
  if (c.lat && c.lng) return { k: null, ph, q: c.q || c.name, lat: +c.lat, lng: +c.lng, area: '' };
  return ph ? { k: null, ph, q: c.q || c.name } : null;
}
/* 項目（しおりの予定・計画のホテル/スポット）→ 対応する候補 */
function candOf(it, hotel) {
  if (!it) return null;
  if (it.cand && CAND_BY[it.cand]) return CAND_BY[it.cand];
  const lib = libPlace(it.name); if (!lib) return null;
  const order = hotel ? ['hotel'] : ['spot', 'food'];
  for (const cat of order) { const c = CANDS.find((x) => x.placeKey === lib.k && x.cat === cat); if (c) return c; }
  return null;
}
/* 採用で新しく宿を作るときの1人あたり料金（research/hotels.md の根拠から換算。既存の宿は既存の見積をそのまま使う） */
const STAY = { 'broadway-macau': 7885, 'londoner-conrad-macao': 21000, 'ramada-grand-tst': 34050 };
/* 1人あたりの体験費の目安（一覧・日の合計用）: est があればそれ、なければ費用の先頭行の下限 */
const candEst = (c) => (c && c.cat !== 'hotel' ? (((c.costs || [])[0] || {}).jpy || 0) : 0);
const addedDays = (c) => S.data.days.filter((d) => d.items.some((it) => it.cand === c.id || (!it.cand && candOf(it) === c)));
const hotelOfCand = (c) => S.data.hotels.find((h) => h.cand === c.id || (c.placeKey && !h.cand && (libPlace(h.name) || {}).k === c.placeKey));
const mdList = (days) => days.map((d) => md(d.date)).join('・');

function candStatusLine(c) {
  if (c.cat === 'hotel') { const h = hotelOfCand(c); return h && h.fav ? `${I.bed}今夜の宿に設定済み` : ''; }
  const ds = addedDays(c); return ds.length ? `${I.check}${mdList(ds)} に追加済み` : '';
}

function candCard(c, mode) {
  const st = pickOf(c.id).st || '', v = VERD[c.verdict] || VERD['○'], p = candPlace(c), done = candStatusLine(c);
  const nophoto = !photosOf(p).length;
  const r = typeof recOf === 'function' ? recOf(c) : null;
  const night = r && r.kind === 'hotel' && st !== 'no' ? `<p class="rv-night">${I.bed}${esc(r.label)}</p>` : '';
  const act = mode === 'no' ? `<button class="rv-back" data-act="rv-back" data-id="${esc(c.id)}">${I.undo}検討中に戻す</button>`
    : mode === 'go' ? `<button class="rv-back go" data-act="rv-back" data-id="${esc(c.id)}">${I.undo}採用を取り消す</button>` : '';
  return `<article class="card rv-card ${st ? 'st-' + st : ''}" data-act="rv-open" data-id="${esc(c.id)}">
    <div style="position:relative">${carousel(c.name, p, '(min-width:720px) 220px, 50vw')}
      <span class="vd" style="--c:${v.c}" title="${esc(v.t)}">${esc(c.verdict)}</span>
      ${st === 'go' ? '<span class="rv-seal" title="採用">採用</span>' : st ? `<span class="rv-st ${st}">${STL[st]}</span>` : ''}${nophoto ? '<span class="rv-st nophoto">写真なし・未完成</span>' : ''}</div>
    <div class="meta"><h3>${esc(c.name)}</h3><p>${esc(c.verdictLine || '')}</p>
      ${c.costLine ? `<p class="rv-cost num">${esc(c.costLine)}</p>` : ''}${done ? `<p class="rv-done">${done}</p>` : ''}${night}${!done && st !== 'no' && typeof recChip === 'function' ? recChip(c) : ''}${act}</div></article>`;
}

function renderReview() {
  const cat = S.rcat || 'hotel', f = S.rfilter || 'all';
  const all = CANDS.filter((c) => c.cat === cat);
  const vo = { '◎': 0, '○': 1, '△': 2, '×': 3 };
  const byV = (a, b) => vo[a.verdict] - vo[b.verdict];
  const stOf = (c) => pickOf(c.id).st || '';
  const nUndec = CANDS.filter((c) => !stOf(c)).length;
  // 採用・見送りの数は全カテゴリ通し（一覧も全カテゴリを並べる）
  const cnt = (k) => (k === 'all' ? all.length : CANDS.filter((c) => stOf(c) === k).length);
  const cityGroups = (list, mode) => ['マカオ', '香港'].filter((ct) => list.some((c) => c.city === ct)).map((ct) => {
    const cs = list.filter((c) => c.city === ct);
    return `<div class="rv-grp"><div class="sub" style="--c:${cityColor(ct)}"><i></i>${esc(ct)} · ${cs.length}</div>
      ${mode ? '' : `<button class="rv-cmp" data-act="rv-cmp" data-city="${esc(ct)}">比べる${I.r}</button>`}</div>
      <div class="cards two rv">${cs.map((c) => candCard(c, mode)).join('')}</div>`;
  }).join('');
  let body;
  if (f === 'go' || f === 'no') {
    const list = CANDS.filter((c) => stOf(c) === f).sort(byV);
    body = list.length ? RCATS.filter(([k]) => list.some((c) => c.cat === k)).map(([k, l]) => {
      const cs = list.filter((c) => c.cat === k);
      return `<div class="rv-grp"><div class="sub rv-catsub"><i></i>${esc(l)} · ${cs.length}</div></div><div class="cards two rv">${cs.map((c) => candCard(c, f)).join('')}</div>`;
    }).join('') : `<p class="rv-empty">${f === 'go' ? '採用した候補はまだありません' : '見送りにした候補はありません'}</p>`;
  } else {
    const go = all.filter((c) => stOf(c) === 'go').sort(byV), mid = all.filter((c) => !stOf(c)).sort(byV), no = all.filter((c) => stOf(c) === 'no');
    body = (go.length ? `<div class="rv-gohead"><span class="rv-seal sm">採用</span><b>採用済み · ${go.length}</b><button class="rv-cmp" data-act="rv-filter" data-f="go">一覧${I.r}</button></div><div class="cards two rv rv-golist">${go.map((c) => candCard(c)).join('')}</div>` : '')
      + cityGroups(mid)
      + (no.length ? `<button class="rv-norow" data-act="rv-filter" data-f="no"><span>見送り ${no.length}件</span><em>見返す・検討中に戻す</em>${I.r}</button>` : '');
  }
  const nGo = CANDS.filter((c) => stOf(c) === 'go').length;
  const nSrc = Object.keys(CSRC).length;
  const thumbs = CANDS.filter((c) => !stOf(c)).slice(0, 3).map((c) => photosOf(candPlace(c))[0]).filter(Boolean);
  return `<div class="view review">
    <section class="blk rv-top"><div class="h2row"><h2>検討</h2><small>${CANDS.length}候補 · 採用 ${nGo}</small></div>
      <button class="sw-hero" data-act="sw-open" data-k="all" ${nUndec ? '' : 'disabled'}>
        <span class="sw-fan">${thumbs.map((x, i) => `<i style="--i:${i}">${imgTag(x, '', '80px')}</i>`).join('')}</span>
        <span class="sw-ht"><b>スワイプで決める</b><small>${nUndec ? `残り ${nUndec}件 · 右で採用 左で見送り` : '全部決まりました'}</small></span>${I.r}</button>
      <nav class="rv-cats" role="tablist">${RCATS.map(([k, l]) => { const n = CANDS.filter((c) => c.cat === k).length; return n ? `<button role="tab" data-act="rv-cat" data-k="${k}" aria-selected="${k === cat && f === 'all'}">${l}<small class="num">${n}</small></button>` : ''; }).join('')}</nav>
      <div class="rv-filt" role="tablist">${[['all', 'すべて'], ['go', '採用'], ['no', '見送り']].map(([k, l]) => `<button data-act="rv-filter" data-f="${k}" aria-selected="${f === k}" class="${k}">${l}<small class="num">${cnt(k)}</small></button>`).join('')}</div>
      ${body || '<p class="rv-empty">候補はまだありません</p>'}
    </section>
    <p class="rv-legend">${Object.entries(VERD).map(([k, v]) => `<span><i style="--c:${v.c}">${k}</i>${v.t}</span>`).join('')}</p>
    <p class="rv-note">判定は実体験の発信 ${nSrc}件を読んだ要約（4人・24歳・共有費は抑えめ、の物差し）</p>
    ${footer()}</div>`;
}

/* ---------- 詳細（場所パネル） ---------- */
function openCand(id) {
  const c = CAND_BY[id]; if (!c) return;
  buzz();
  openPanel({ name: c.name, sub: `${c.verdict} ${c.verdictLine || ''}`, place: candPlace(c), color: cityColor(c.city), cand: id });
  $('#pn-body').innerHTML = scrollMode(candBody(c));
}

function adoptBox(c) {
  if (c.cat === 'hotel') {
    const h = hotelOfCand(c), on = !!(h && h.fav);
    const days = S.data.days.filter((d, i) => d.city === c.city && i < S.data.days.length - 1);
    return `<div class="rv-adopt"><div class="rv-ah">${I.bed}<span>${esc(c.city)}の宿</span></div>
      <button class="rv-big ${on ? 'on' : ''}" data-act="rv-inn" data-id="${esc(c.id)}">${on ? `${I.check}今夜の宿に設定済み` : '今夜の宿にする'}</button>
      ${days.length ? `<p class="rv-sm">${mdList(days)} の「今夜の宿」に出ます</p>` : ''}</div>`;
  }
  const ds = addedDays(c);
  return `<div class="rv-adopt"><div class="rv-ah">${I.plus}<span>しおりに追加</span>${ds.length ? `<em>${mdList(ds)} に追加済み</em>` : ''}</div>
    <div class="rv-days">${S.data.days.map((d, i) => { const on = ds.includes(d); return `<button style="--c:${DAYC[i % DAYC.length]}" data-act="rv-add" data-id="${esc(c.id)}" data-day="${esc(d.id)}" aria-pressed="${on}"><small>DAY${i + 1}</small><b class="num">${md(d.date)}</b>${on ? I.check : ''}</button>`; }).join('')}</div></div>`;
}

const SRC_ICON = { youtube: '▶', x: '𝕏', tiktok: '♪', instagram: '◎', note: 'n', blog: '✎', web: '⌘', official: '公' };
const SRC_NAME = { youtube: 'YouTube', x: 'X', tiktok: 'TikTok', instagram: 'Instagram', note: 'note', blog: 'ブログ', web: '記事', official: '公式' };
function embedUrl(s) {
  const u = s.url || ''; let m;
  if (s.type === 'youtube' && (m = u.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/))) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  if (s.type === 'x' && (m = u.match(/status\/(\d+)/))) return `https://platform.twitter.com/embed/Tweet.html?id=${m[1]}&lang=ja&dnt=true`;
  if (s.type === 'tiktok' && (m = u.match(/video\/(\d+)/))) return `https://www.tiktok.com/embed/v2/${m[1]}`;
  if (s.type === 'instagram' && (m = u.match(/instagram\.com\/(?:p|reel)\/([\w-]+)/))) return `https://www.instagram.com/p/${m[1]}/embed`;
  return '';
}
function srcCard(s, c) {
  const emb = embedUrl(s);
  const ph = photosOf(candPlace(c))[0];
  const img = s.img || (ph && ph.small);
  const host = (() => { try { return new URL(s.url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } })();
  return `<div class="sc ${emb ? 'emb' : ''} t-${esc(s.type)}" id="sc-${esc(s.id)}">
    ${emb ? `<div class="sc-frame" data-src="${esc(emb)}" data-kind="${esc(s.type)}"><button class="sc-play" data-act="rv-embed" data-sid="${esc(s.id)}">${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span>${SRC_ICON[s.type] || '▶'}</span><em>サイト内で見る</em></button></div>`
      : (img ? `<img class="sc-img" src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '')}
    <div class="sc-tx">
      <div class="sc-h"><i>${SRC_ICON[s.type] || '•'}</i><span>${esc(SRC_NAME[s.type] || s.type)}${s.secondary ? ' · 参考記事' : ''}</span>${s.ad ? '<b class="pr">PR</b>' : ''}</div>
      <b class="sc-t">${esc(s.title || s.media || host)}</b>
      ${s.excerpt ? `<p>${esc(s.excerpt)}</p>` : ''}
      <a class="sc-a" href="${esc(s.url)}" target="_blank" rel="noopener">${esc([s.author || s.media, s.date && s.date !== '不明' ? s.date.slice(0, 7).replace('-', '/') : ''].filter(Boolean).join(' · '))}${I.ext}</a>
    </div></div>`;
}

function srcBtn(id) { const s = CSRC[id]; return s ? `<button data-act="rv-jump" data-sid="${esc(s.id)}">${SRC_ICON[s.type] || '•'} ${esc(s.author || s.media || SRC_NAME[s.type])}</button>` : ''; }
function candBody(c) {
  const st = pickOf(c.id).st || '', v = VERD[c.verdict] || VERD['○'];
  const srcs = (c.sources || []).map((k) => CSRC[k]).filter(Boolean);
  const exp = srcs.filter((s) => !s.secondary && s.type !== 'official').length;
  const facts = [['所要', (c.time || '').replace(/^所要\s*/, '')], ['ベスト', c.best], ['払い方', c.pay]].filter((x) => x[1]);
  const more = [['営業', c.hours], ['定休', Array.isArray(c.closed) ? (c.closed.length ? c.closed.join('・') + '曜' : 'なし') : ''], ['混む時間', c.crowd], ['予約', c.reserve], ['アクセス', c.access],
    ['部屋', c.rooms], ['朝食', c.breakfast], ['チェックイン', c.checkin], ['デポジット', c.deposit]].filter((x) => x[1]).map(([k, x]) => [k, typeof x === 'string' ? x : (x.text || x.note || JSON.stringify(x))]);
  const pz = c.persona;
  return `<div class="rv-d">
    <div class="rv-seg" role="radiogroup" aria-label="ステータス">${['', 'go', 'no'].map((k) => `<button class="${k || 'mid'}" data-act="rv-st" data-id="${esc(c.id)}" data-st="${k}" aria-pressed="${st === k}">${STL[k]}</button>`).join('')}</div>
    ${st === 'go' ? adoptBox(c) : ''}
    ${st !== 'no' && typeof recBox === 'function' ? recBox(c) : ''}
    <div class="rv-vd" style="--c:${v.c}"><b>${esc(c.verdict)}</b><div><strong>${esc(v.t)}</strong><span>${esc(c.verdictLine || '')}</span></div></div>
    ${facts.length ? `<div class="rv-facts">${facts.map(([k, x]) => `<div><small>${k}</small><b>${esc(x)}</b></div>`).join('')}</div>` : ''}
    ${(c.fit || []).length || (c.cautions || []).length ? `<div class="rv-tags">${(c.fit || []).map((x) => `<span class="ok">${esc(x)}</span>`).join('')}${(c.cautions || []).map((x) => `<span class="ng">${I.alert}${esc(x)}</span>`).join('')}</div>` : ''}
    ${pz && pz.score ? `<div class="rv-sec rv-pz"><div class="rv-ah">${I.star}<span>4人に合うか</span><em>${personaDots(c)}</em></div>
      <div class="rv-pzl">${(pz.good || []).map((x) => `<p class="ok">${I.check}${esc(x)}</p>`).join('')}${(pz.bad || []).map((x) => `<p class="ng">${I.alert}${esc(x)}</p>`).join('')}</div></div>` : ''}
    ${more.length ? `<dl class="rv-more">${more.map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>` : ''}
    ${costBlock(c)}
    ${(c.pitfalls || []).length ? `<div class="rv-sec"><div class="rv-ah">${I.alert}<span>注意・落とし穴</span><em>実際の失敗談から</em></div>
      <ul class="rv-voices pit">${c.pitfalls.map((x) => `<li><span>${esc(x.text)}</span>${srcBtn(x.src)}</li>`).join('')}</ul></div>` : ''}
    ${(c.voices || []).length ? `<div class="rv-sec"><div class="rv-ah">${I.steps}<span>実体験の声</span><em>${c.voices.length}件 · ${exp}件の発信から</em></div>
      <ul class="rv-voices">${c.voices.map((x) => `<li><span>${esc(x.text)}</span>${srcBtn(x.src)}</li>`).join('')}</ul></div>` : ''}
    ${c.official ? `<a class="rv-off" href="${esc(c.official)}" target="_blank" rel="noopener"><i>公</i><span>公式サイト</span><small>${esc((() => { try { return new URL(c.official).hostname.replace(/^www\./, ''); } catch (e) { return ''; } })())}</small>${I.ext}</a>` : ''}
    ${srcs.length ? `<div class="rv-sec"><div class="rv-ah">${I.img}<span>出典</span><em>${srcs.length}件 · 横にスワイプ</em></div>
      <div class="sc-strip">${srcs.map((s) => srcCard(s, c)).join('')}</div></div>` : ''}
  </div>`;
}

/* 費用と体験（場所パネルの段階開示。一覧は costLine の1行だけ） */
function costBlock(c) {
  if (!c || !(c.costs || []).length) return '';
  const rng = (x) => `${yen(x.jpy)}${x.jpyMax && x.jpyMax !== x.jpy ? '〜' + yen(x.jpyMax).slice(1) : ''}`;
  return `<div class="rv-sec rv-cost-b"><div class="rv-ah">${I.yen}<span>費用と体験</span><em>1人あたり</em></div>
    <ul class="rv-costs">${c.costs.map((x) => `<li><span>${esc(x.label)}</span><b class="num">${x.jpy === 0 && !x.jpyMax ? '無料' : rng(x)}</b>${x.local || x.date ? `<small class="num">${esc([x.local, x.date ? x.date.replace('-', '/') + '時点' : ''].filter(Boolean).join(' · '))}</small>` : ''}</li>`).join('')}</ul></div>`;
}

/* ---------- 埋め込み（開いたときだけ読む。読めなければリンクカードのまま） ---------- */
function loadEmbed(sid) {
  const card = document.getElementById('sc-' + sid); if (!card) return;
  const fr = card.querySelector('.sc-frame'); if (!fr || fr.dataset.on) return;
  fr.dataset.on = '1';
  const ifr = document.createElement('iframe');
  ifr.src = fr.dataset.src; ifr.loading = 'lazy'; ifr.allow = 'encrypted-media; picture-in-picture; fullscreen'; ifr.referrerPolicy = 'strict-origin-when-cross-origin';
  ifr.setAttribute('allowfullscreen', ''); ifr.title = '出典の埋め込み';
  let ok = false;
  ifr.addEventListener('load', () => { ok = true; fr.classList.add('ld'); });
  fr.classList.add('on', 'k-' + fr.dataset.kind); fr.appendChild(ifr);
  setTimeout(() => { if (!ok && ifr.isConnected) { ifr.remove(); fr.classList.remove('on'); fr.classList.add('fail'); delete fr.dataset.on; fr.querySelector('em') && (fr.querySelector('em').textContent = '埋め込みを読めません · 下のリンクから'); } }, 10000);
}

/* ---------- 比較（手本: Airbnb のウィッシュリスト比較） ---------- */
function openCompare(city) {
  const cat = S.rcat || 'hotel';
  const cs = CANDS.filter((c) => c.cat === cat && c.city === city && pickOf(c.id).st !== 'no');
  const rows = [
    ['判定', (c) => `<b class="vd-s" style="--c:${(VERD[c.verdict] || VERD['○']).c}">${esc(c.verdict)}</b> ${esc(c.verdictLine || '')}`],
    ['費用', (c) => `<b class="num">${esc(c.costLine || '')}</b>`],
    ['所要', (c) => esc(c.time || '—')],
    ['ベスト', (c) => esc(c.best || '—')],
    ['払い方', (c) => esc(c.pay || '—')],
    ['向いている', (c) => (c.fit || []).map((x) => `<span class="ok">${esc(x)}</span>`).join('') || '—'],
    ['注意', (c) => (c.cautions || []).map((x) => `<span class="ng">${esc(x)}</span>`).join('') || '—'],
  ];
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sh cmp"><div class="cmp-h"><h3>${esc(city)}の${esc((RCATS.find((x) => x[0] === cat) || [, ''])[1])}を比べる</h3><button class="iconbtn" data-act="sheet-close" aria-label="閉じる">${I.x}</button></div>
    <div class="cmp-scroll"><table><thead><tr><th></th>${cs.map((c) => { const ph = photosOf(candPlace(c))[0]; const st = pickOf(c.id).st || ''; return `<th data-act="rv-open-c" data-id="${esc(c.id)}">${ph ? imgTag(ph, '', '160px') : placeholder(c.name)}<b>${esc(c.name)}</b>${st ? `<span class="rv-st ${st}">${STL[st]}</span>` : ''}</th>`; }).join('')}</tr></thead>
    <tbody>${rows.map(([k, f]) => `<tr><th>${k}</th>${cs.map((c) => `<td>${f(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  sh.hidden = false;
}

/* ---------- 共有ストアへの反映 ---------- */
async function setCandStatus(id, st) {
  buzz();
  await commit((d) => { d.picks = d.picks || {}; d.picks[id] = { ...(d.picks[id] || {}), st, at: Date.now() }; if (!st) delete d.picks[id].st; }, st === 'go' ? '採用にしました' : st === 'no' ? '見送りにしました' : '検討中に戻しました');
}
async function toggleCandDay(id, dayId) {
  const c = CAND_BY[id]; if (!c) return;
  const day = S.data.days.find((x) => x.id === dayId); if (!day) return;
  const own = day.items.some((it) => it.cand === id);
  // もともとしおりにあった予定（検討から足したものではない）は、ここでは消さない。消すのはしおりの編集で
  if (!own && day.items.some((it) => candOf(it) === c)) { toast(`${md(day.date)} のしおりに入っています`); return; }
  const has = own;
  await commit((d) => {
    const dd = d.days.find((x) => x.id === dayId); if (!dd) throw new Error('missing');
    if (has) { dd.items = dd.items.filter((it) => it.cand !== id); return; }
    const p = candPlace(c);
    const it = { id: uid(), time: '', name: c.name, text: (c.fit || [])[0] || c.verdictLine || '', cand: id };
    if (p && p.lat && !p.k) { it.lat = p.lat; it.lng = p.lng; }
    dd.items.push(it);
  }, has ? `${md(day.date)} から外しました` : `${md(day.date)} に追加しました`);
}
async function setInn(id) {
  const c = CAND_BY[id]; if (!c) return;
  await commit((d) => {
    let h = d.hotels.find((x) => x.cand === id || (c.placeKey && !x.cand && (libPlace(x.name) || {}).k === c.placeKey));
    if (!h) {
      h = { id: uid(), name: c.name, city: c.city, area: c.areaName || '', nights: c.city === 'マカオ' ? 1 : 3, price: STAY[id] || 0, memo: '料金は目安', cand: id };
      const p = candPlace(c); if (p && p.lat && !p.k) { h.lat = p.lat; h.lng = p.lng; }
      d.hotels.push(h);
    }
    d.hotels.forEach((x) => { if (x.city === c.city) x.fav = x === h; });
  }, '今夜の宿にしました');
}

/* 一覧用の最小表記: 体験費の先頭行（1人）。0円なら「無料」 */
function candCostShort(c) {
  const x = (c.costs || [])[0]; if (!x) return '';
  if (!x.jpy && !x.jpyMax) return '無料';
  return `${x.label.replace(/[（(].*$/, '').slice(0, 10)} ${yen(x.jpy)}${x.jpyMax && x.jpyMax !== x.jpy ? '〜' : ''}`;
}
function dayTotal(day) {
  const { mv, ex } = dayCost(day);
  if (!mv && !ex) return '';
  return `<div class="daysum"><span>この日の目安</span><b class="num">${yen(mv + ex)}<small>/人</small></b><em class="num">移動 ${yen(mv)} ＋ 体験 ${yen(ex)}</em></div>`;
}
/* ---------- しおり: その日の合計目安（移動費＋体験費） ---------- */
function dayCost(day) {
  let mv = 0, ex = 0;
  day.items.forEach((it) => {
    const f = parseFare(it.fare);
    if (f && f.amt) mv += toJpy(f.cur, f.amt) / (f.per === '台' ? (Number(S.data.trip.people) || 4) : 1);
    ex += candEst(candOf(it));
  });
  return { mv: Math.round(mv / 10) * 10, ex: Math.round(ex / 10) * 10 };
}

/* 本文が長い詳細は地図を縮めて本文をスクロール */
function scrollMode(html) { document.body.classList.toggle('pn-scroll', /rv-/.test(html)); return html; }
/* 既存の場所パネル（しおりの予定・計画のスポット/ホテル）の下に: 費用と体験＋検討への入口 */
function candMini(c) {
  if (!c) return '';
  const n = (c.sources || []).length;
  return `${costBlock(c)}<button class="rv-link" data-act="rv-open" data-id="${esc(c.id)}"><span class="vd-s" style="--c:${(VERD[c.verdict] || VERD['○']).c}">${esc(c.verdict)}</span><span>実体験の声と出典 ${n}件</span>${I.r}</button>`;
}
/* しおりの並べ替え（編集モード。既存の編集バーに ↑↓ を足す） */
async function moveItem(dayId, id, dir) {
  await commit((d) => {
    const dd = d.days.find((x) => x.id === dayId); if (!dd) throw new Error('missing');
    const i = dd.items.findIndex((x) => x.id === id), j = i + dir;
    if (i < 0 || j < 0 || j >= dd.items.length) return;
    [dd.items[i], dd.items[j]] = [dd.items[j], dd.items[i]];
  }, '並べ替えました');
}

/* ================= toast / sync ================= */
let toastT;
function toast(msg, err) {
  const t = $('#toast'); t.textContent = msg; t.classList.toggle('err', !!err); t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
function setSync(s) { const el = $('#sync'); el.className = 'sync ' + (s === 'ok' ? '' : s); el.title = { ok: '同期済み', saving: '保存中', off: 'オフライン（手元のデータを表示中）' }[s]; }

/* ================= events ================= */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'tab') return setTab(el.dataset.tab);
  if (a === 'day') { S.day = el.dataset.id; buzz(); render(); history.replaceState(null, '', '#shiori/' + S.day); if (S.ctx && S.ctx.day) dayMap(); return; }
  if (a === 'open') {
    if (e.target.closest('.nav')) return;
    return openThing(el.dataset.kind, el.dataset.id);
  }
  if (a === 'car') {
    e.stopPropagation();
    const tr = el.parentElement.querySelector('.track');
    tr.scrollBy({ left: tr.clientWidth * Number(el.dataset.dir), behavior: 'smooth' });
    return;
  }
  if (a === 'day-map') return dayMap();
  if (a === 'rv-cat') { S.rcat = el.dataset.k; S.rfilter = 'all'; buzz(); return render(); }
  if (a === 'rv-open' || a === 'rv-open-c') { if (e.target.closest('.nav')) return; if (a === 'rv-open-c') closeSheet(); return openCand(el.dataset.id); }
  if (a === 'rv-cmp') { buzz(); return openCompare(el.dataset.city); }
  if (a === 'rv-st') { const id = el.dataset.id, st = el.dataset.st, cur = pickOf(id).st || ''; if (st === cur) return; if (st === 'go') return adoptFromList(id); if (!st || cur === 'go') { if (cur === 'go' && st === 'no') { unpick(id, ''); reject(id); return toast('見送りにしました（しおりからも外しました）'); } return unpick(id); } reject(id); return toast('見送りにしました'); }
  if (a === 'rv-add') return toggleCandDay(el.dataset.id, el.dataset.day);
  if (a === 'rv-inn') return setInn(el.dataset.id);
  if (a === 'rv-embed') { buzz(); return loadEmbed(el.dataset.sid); }
  if (a === 'rv-jump') { const t2 = document.getElementById('sc-' + el.dataset.sid); if (t2) { t2.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); t2.classList.add('hl'); setTimeout(() => t2.classList.remove('hl'), 1200); } return; }
  if (a === 'mv') { e.stopPropagation(); return moveItem(el.dataset.day, el.dataset.id, Number(el.dataset.dir)); }
  if (a === 'close-panel') return closePanel();
  if (a === 'lb') return openLightbox(photosOf(S.ctx && S.ctx.place), Number(el.dataset.i));
  if (a === 'lb-close') return closeLightbox();
  if (a === 'lb-go') return lightboxGo(Number(el.dataset.dir));
  if (a === 'ap') { e.stopPropagation(); return openAirport(el.dataset.f, el.dataset.p); }
  if (a === 'ap-close') return closeAirport();
  if (a === 'fx') { buzz(); return openFx(); }
  if (a === 'loc-show') { e.stopPropagation(); return showLoc(el.dataset.id); }
  if (a === 'wx') { e.stopPropagation(); return openWx(); }
  if (a === 'flow') { e.stopPropagation(); return openFlow(el.dataset.id); }
  if (a === 'flow-map') { e.stopPropagation(); buzz(); return flowMap(el.dataset.id, el.dataset.place, el.dataset.name); }
  if (a === 'prep') { e.stopPropagation(); return togglePrep(el.dataset.id); }
  if (a === 'copy') { e.stopPropagation(); return copyText(el.dataset.v); }
  if (a === 'pass-add') { S.passTarget = { f: el.dataset.f, p: el.dataset.p }; const fi = $('#pass-file'); fi.value = ''; fi.click(); return; }
  if (a === 'pass-del') return armPassDelete(el);
  if (a === 'toggle-edit') { const on = document.body.classList.toggle('editing'); buzz(); renderFab(); if (S.ctx && S.ctx.flight) render(); toast(on ? '編集モード' : '編集を終了'); return; }
  if (a === 'edit') return openForm(el.dataset.kind, el.dataset.id, el.dataset.day);
  if (a === 'add') return openForm(el.dataset.kind, null, el.dataset.day);
  if (a === 'del') return armDelete(el);
  if (a === 'sheet-close') return closeSheet();
  if (a === 'opt') {
    const g = el.parentElement;
    if (g.dataset.bool) el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true');
    else g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === el));
  }
});
document.addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', (e) => {
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !$('#lb').hidden) { e.preventDefault(); return lightboxGo(e.key === 'ArrowLeft' ? -1 : 1); }
  if (e.key !== 'Escape') return;
  if (!$('#lb').hidden) return closeLightbox();
  if (!$('#sheet').hidden) return closeSheet();
  if (!$('#ap').hidden) return closeAirport();
  if (!$('#sheet').hidden) return closeSheet();
  if (S.ctx) closePanel();
});
window.addEventListener('scroll', () => $('#top').classList.toggle('scrolled', window.scrollY > 4), { passive: true });

function dayMap() {
  const di = S.data.days.findIndex((x) => x.id === S.day); if (di < 0) return;
  const day = S.data.days[di];
  openPanel({ name: `DAY${di + 1} · ${day.title || ''}`, sub: `${md(day.date)} ${wd(day.date)} · ${day.items.length}か所`, place: null, day, color: DAYC[di % DAYC.length] });
  const first = day.items.map(placeOf).find(Boolean);
  $('#pn-gmap').href = first ? gmapUrl(day.items[0].name, first) : 'https://www.google.com/maps';
}

function renderFab() {
  const on = document.body.classList.contains('editing');
  $('#fab-edit').innerHTML = on ? `${I.check}<span class="t">完了</span>` : I.pen;
  $('#fab-edit').setAttribute('aria-label', on ? '編集を終了' : '編集');
}

/* ================= boot ================= */
async function refresh(silent) {
  try {
    const remote = normalize(await store.load());
    const changed = JSON.stringify(remote) !== JSON.stringify(S.data);
    S.data = remote; cache(); setSync('ok');
    if (changed && $('#sheet').hidden) render();
  } catch (e) {
    setSync('off');
    if (!silent) console.warn('store unreachable, using local data', e);
  }
}

/* ================= gate ================= */
const te = new TextEncoder();
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function passCandidates(value) {
  const original = value.trim().normalize('NFC');
  if (!original) return [];
  const width = original.replace(/[\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFF9F]+/g,
    (run) => run.normalize('NFKC')).normalize('NFC');
  const hira = width.replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const kata = width.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  return [...new Set([original, width, hira, kata])];
}
const sha = async (str) => new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(str)));
async function findGateKey(value) {
  for (const candidate of passCandidates(value)) {
    const hash = [...await sha(candidate)].map((x) => x.toString(16).padStart(2, '0')).join('');
    if (hash === GATE.hash) return sha('hkmo-store-v1:' + candidate);
  }
  return null;
}
async function openBox(raw) {
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const [iv, ct] = GATE.box.split('.').map(unb64);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, k, ct));
}
async function unlockWith(raw) {
  try { CONFIG.npoint.id = await openBox(raw); return true; } catch (e) { return false; }
}
function showGate() {
  const g = $('#gate'), f = $('form', g), inp = $('input', g), err = $('.gt-err', g);
  document.documentElement.classList.remove('unlocked');
  g.hidden = false;
  return new Promise((resolve) => {
    inp.addEventListener('input', () => { err.hidden = true; g.classList.remove('shake'); });
    const eye = $('.gt-eye', g);
    let composing = false;
    inp.addEventListener('compositionstart', () => { composing = true; });
    inp.addEventListener('compositionend', () => { composing = false; });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (composing || e.isComposing || e.keyCode === 229)) {
        // IMEにはEnterを渡し、フォームへの伝播だけを止める。
        e.stopPropagation();
        const blockSubmit = (submit) => { submit.preventDefault(); submit.stopImmediatePropagation(); };
        f.addEventListener('submit', blockSubmit, { capture: true });
        setTimeout(() => f.removeEventListener('submit', blockSubmit, true), 0);
      }
    });
    eye.addEventListener('click', () => {
      const show = !inp.classList.toggle('gt-masked');
      eye.setAttribute('aria-pressed', show);
      inp.focus(); buzz();
    });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (composing) return;
      const raw = await findGateKey(inp.value);
      if (!raw || !(await unlockWith(raw))) {
        err.hidden = false; g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
        inp.select(); buzz(); return;
      }
      try { localStorage.setItem(GATE.memo, b64(raw)); } catch (e2) { /* ignore */ }
      inp.value = '';
      inp.blur(); buzz();
      document.documentElement.classList.add('unlocked');
      g.classList.add('out');
      setTimeout(() => { g.hidden = true; g.classList.remove('out'); }, 420);
      resolve();
    });
    setTimeout(() => { if (!('ontouchstart' in window)) inp.focus(); }, 60);
  });
}
async function gate() {
  let raw = null;
  try { raw = localStorage.getItem(GATE.memo); } catch (e) { /* ignore */ }
  if (raw && await unlockWith(unb64(raw))) { document.documentElement.classList.add('unlocked'); return; }
  try { localStorage.removeItem(GATE.memo); } catch (e) { /* ignore */ }
  await showGate();
}

async function boot() {
  await gate();   // 通るまでは本体（端末キャッシュ・ストア取得とも）に触れない
  $('#pn-gmap').innerHTML = I.ext; $('#pn-close').innerHTML = I.x; $('#pn-walica').innerHTML = I.wallet;
  $('#fab-walica').innerHTML = `${I.wallet}<span>Walica</span>`;
  $('#fx-btn').innerHTML = `${I.yen}<span>換算</span>`;
  renderFab();
  S.data = normalize(cached() || JSON.parse(JSON.stringify(window.SEED)));
  // 写真クレジット
  try { S.credits = await (await fetch('assets/photos/credits.json')).json(); } catch (e) { S.credits = {}; }
  // 初期タブ: URL > 旅行中なら今日のしおり > 計画
  const [h, hd] = location.hash.slice(1).split('/');
  const t = todayStr();
  if (h === 'shiori' || h === 'plan' || h === 'review') { S.tab = h; if (hd) S.day = hd; } else if (t >= S.data.trip.start && t <= S.data.trip.end) S.tab = 'shiori';
  render();
  // 為替: 起動時に1回取り直す（ストアの応答を待たずに並行で。取れたら円表示を描き直す。取れなければ保存済みレートのまま）
  loadFx(true).then((fx) => { if (fx.live && $('#sheet').hidden) render(); });
  loadWx().then((got) => { if (got && $('#sheet').hidden) render(); });   // 天気: 予報範囲に入った日だけ上乗せ（取れなければ平年値のまま）
  await refresh();
  prefetchPasses();
  $('#pass-file').addEventListener('change', (e) => onPassFile(e.target.files && e.target.files[0]));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    refresh(true);
    if (S.ap) keepAwake(true);   // 画面ロックから戻ったら掛け直す
  });
}
boot();
