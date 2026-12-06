/* ================= 判断（FOLLOWUP-11） =================
   手本: マッチングアプリのカードスワイプ（Tinder）
     - 山: 1枚を大きく、次の1枚が少し小さく下から覗く。ドラッグに合わせて次の札が持ち上がる
     - ドラッグ: 指の位置で回転（上半分を掴むと右へ倒れる・下半分なら逆）、方向のスタンプが距離に応じて濃くなる
     - 離した時: 距離 28% か速さで確定→飛んでいく。足りなければバネで戻る
     - 写真: 左右タップで切り替え、上にバー
     - ボタン列: 戻す（小・金）／見送り（大）／詳しく（小）／採用（大）。キーボード ← → ↑ ⌫
   祝福 = 採用の判子（朱肉）を押す動き＋紙ふぶき少々。「採用しました」と、しおりのどこに入ったかを必ず出す。
   おすすめ日 = 導線・時間枠・曜日/定休・時間帯・日ごとの負荷・食事枠・天候（補助）から根拠つきで算出。 */

/* ---------- 旅の枠（確定した便から逆算） ----------
   DAY1 3/10(水) 13:40 香港着 → 入境・大橋バス・チェックイン → 17時以降がマカオの自由時間
   DAY2 3/11(木) 朝〜12時はマカオ、移動後 15時以降が香港
   DAY5 3/14(日) 14:55 発 → A21 約70分＋2時間前 → 11時ごろまでが尖沙咀周辺 */
const FRAME = {
  '2027-03-10': [{ city: 'マカオ', from: 17 * 60, to: 23 * 60 }],
  '2027-03-11': [{ city: 'マカオ', from: 9 * 60, to: 12 * 60 }, { city: '香港', from: 15 * 60, to: 23 * 60 }],
  '2027-03-12': [{ city: '香港', from: 9 * 60, to: 23 * 60 }],
  '2027-03-13': [{ city: '香港', from: 9 * 60, to: 23 * 60 }],
  '2027-03-14': [{ city: '香港', from: 8 * 60, to: 11 * 60 }],
};
const SLOT = {
  morning: { a: 9 * 60, b: 12 * 60, at: '10時ごろ', jp: '午前', r: 1 },
  noon: { a: 11 * 60 + 30, b: 14 * 60, at: '12時ごろ', jp: '昼', r: 2 },
  afternoon: { a: 13 * 60, b: 17 * 60, at: '15時ごろ', jp: '午後', r: 3 },
  evening: { a: 17 * 60, b: 19 * 60 + 30, at: '18時ごろ', jp: '夕方', r: 4 },
  night: { a: 19 * 60 + 30, b: 23 * 60, at: '20時ごろ', jp: '夜', r: 5 },
};
const MEAL_JP = { lunch: '昼', dinner: '夜', brunch: '朝〜昼', snack: '合間' };
/* 移動の候補は区間で日が決まる（エンジンではなく区間の事実） */
const MOVE_DAY = [
  [/^hkg-macau|^macau-port-venetian/, 0, '空港 → マカオの区間'],
  [/^macau-hk|^tst-china-ferry/, 1, 'マカオ → 香港の区間'],
  [/^tst-airport/, 4, '尖沙咀 → 空港（14:55 発）の区間'],
  [/^hk-octopus/, 0, '香港に着いた日に用意する'],
];

const frameOf = (day) => FRAME[day.date] || [{ city: day.city, from: 9 * 60, to: 23 * 60 }];
const dayLabel = (i) => { const d = S.data.days[i]; return d ? `DAY${i + 1} · ${md(d.date)}(${wd(d.date)})` : ''; };
const km = (a, b) => { const R = 6371, t = Math.PI / 180, dLa = (b.lat - a.lat) * t, dLo = (b.lng - a.lng) * t; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

/* 候補の属性（リサーチに無いものは既存の文から控えめに推定） */
function attrs(c) {
  const t = String(c.time || '');
  let dur = c.durMin;
  if (!dur) {
    const h = t.match(/([\d.]+)\s*(?:〜[\d.]+\s*)?時間/), m = t.match(/(\d+)\s*(?:〜\s*(\d+))?\s*分/);
    dur = h ? Math.round(parseFloat(h[1]) * 60) : m ? Math.round((Number(m[1]) + Number(m[2] || m[1])) / 2) : (c.cat === 'food' ? 60 : 120);
  }
  let slots = c.slots;
  if (!slots || !slots.length) {
    const b = String(c.best || ''); slots = [];
    if (/朝|午前|開店|オープン/.test(b)) slots.push('morning');
    if (/昼|ランチ/.test(b)) slots.push('noon');
    if (/午後/.test(b)) slots.push('afternoon');
    if (/夕/.test(b)) slots.push('evening');
    if (/夜|ライト|ナイト|夜景/.test(b)) slots.push('night');
    if (!slots.length) slots = c.cat === 'food' ? ['noon', 'evening', 'night'] : ['morning', 'afternoon', 'evening'];
  }
  const meal = c.cat === 'food' ? (c.meal || (dur <= 30 ? 'snack' : 'any')) : null;
  return { dur, slots, walk: c.walk || (c.cat === 'food' ? 1 : 2), outdoor: !!c.outdoor, meal, heavy: !!c.heavy, closed: c.closed };
}

const itemCity = (it) => { const c = candOf(it); if (c) return c.city; const p = placeOf(it); return p && p.lng ? (p.lng < 113.7 ? 'マカオ' : '香港') : null; };
const isFrameItem = (it) => /空港|チェックイン|出発|着陸/.test((it.name || '') + (it.text || '')) && !it.cand;
function timeRank(s) {
  s = String(s || ''); const m = s.match(/(\d{1,2}):(\d{2})/);
  if (m) { const v = Number(m[1]) * 60 + Number(m[2]); return v < 690 ? 1 : v < 780 ? 2 : v < 1020 ? 3 : v < 1170 ? 4 : 5; }
  if (/朝|午前/.test(s)) return 1; if (/昼/.test(s)) return 2; if (/午後/.test(s)) return 3; if (/夕/.test(s)) return 4; if (/夜/.test(s)) return 5;
  return 3;
}

/* その日の状態（候補自身は除いて数える） */
function dayState(di, exceptId) {
  const day = S.data.days[di];
  const segs = frameOf(day).map((s) => ({ ...s, used: 0, pts: [], walk: 0, meals: {}, heavy: 0, names: [] }));
  day.items.forEach((it) => {
    if (it.cand === exceptId) return;
    const c = candOf(it); if (c && c.id === exceptId) return;
    const city = itemCity(it);
    const seg = segs.find((s) => s.city === city) || (segs.length === 1 ? segs[0] : null); if (!seg) return;
    const p = placeOf(it); if (p && p.lat) seg.pts.push({ p, name: it.name });
    if (isFrameItem(it) || (c && c.cat === 'hotel') || (c && c.cat === 'move')) return;
    const a = c ? attrs(c) : { dur: 90, walk: 2, meal: null };
    seg.used += Math.min(a.dur, 300); seg.walk += a.walk; seg.names.push(it.name);
    if (a.meal && a.meal !== 'snack') { const r = timeRank(it.time); seg.meals[r <= 2 ? 'lunch' : 'dinner'] = it.name; if (a.heavy) seg.heavy++; }
    else if (/飲茶|点心|ディナー|夕食|ランチ/.test(it.name + (it.text || ''))) { const r = timeRank(it.time); seg.meals[r <= 2 ? 'lunch' : 'dinner'] = it.name; if (/飲茶|点心/.test(it.name)) seg.heavy++; }
  });
  return segs;
}

const innOf = (city) => { const h = S.data.hotels.find((x) => x.city === city && x.fav); return h ? placeOf(h) : null; };
function wxNote(city) {
  const n = (((window.WX || {}).normals || {})[city === 'マカオ' ? 'mo' : 'hk'] || [])[0];
  if (!n) return '';
  return n.rainDays ? `屋外: 3月の平年は雨の日 約${Math.round(n.rainDays)}日/月 · 雨なら別日へ` : `屋外: 3月の平年は曇りがち（日照 約${Math.round(n.sunH)}時間/日）· 雨なら別日へ`;
}

/* 1候補 × 1日 の採点。戻り値 null = 入れられない（理由は why） */
function scoreDay(c, a, di) {
  const day = S.data.days[di], last = S.data.days.length - 1, w = wd(day.date);
  const segs = dayState(di, c.id).filter((s) => s.city === c.city);
  if (!segs.length) return { no: `${c.city}にいない日` };
  if (Array.isArray(a.closed) && a.closed.includes(w)) return { no: `${w}曜定休` };
  const p = candPlace(c);
  let best = null;
  for (const seg of segs) {
    const cap = seg.to - seg.from, free = cap - seg.used;
    // 時間帯: 候補の向く時間帯と、この区間が重なるか
    let slots = a.slots.filter((k) => Math.min(SLOT[k].b, seg.to) - Math.max(SLOT[k].a, seg.from) >= Math.min(a.dur, 60));
    let mealKey = null;
    if (a.meal && a.meal !== 'snack') {
      const want = a.meal === 'lunch' ? ['lunch'] : a.meal === 'dinner' ? ['dinner'] : ['dinner', 'lunch'];
      const okMeal = want.filter((m) => (m === 'lunch' ? seg.from <= 13 * 60 && seg.to >= 12 * 60 : seg.to >= 19 * 60) && !seg.meals[m]);
      if (!okMeal.length) { if (!best) best = { no: want.some((m) => seg.meals[m]) ? '食事枠が埋まっている' : '食事の時間にいない' }; continue; }
      mealKey = okMeal[0];
      slots = mealKey === 'lunch' ? ['noon'] : (a.slots.includes('night') && !a.slots.includes('evening') ? ['night'] : ['evening']);
      if (seg.to < 13 * 60) slots = ['morning'];
    }
    if (!slots.length) { if (!best) best = { no: seg.to <= 12 * 60 ? '朝しかいない' : '向く時間帯に合わない' }; continue; }
    if (a.dur > free + 15) { if (!best) best = { no: `空き約${Math.max(0, Math.round(free / 60 * 2) / 2)}時間に収まらない` }; continue; }
    let sc = 0; const why = [];
    // 時間枠と密度
    const load = seg.used / cap;
    if (load < 0.35) { sc += 1; why.push({ s: 1, t: `空き約${Math.round(free / 60)}時間（所要 約${Math.round(a.dur / 60 * 2) / 2 || 0.5}時間）` }); }
    else if (load > 0.7) { sc -= 2; why.push({ s: -1, t: `この日は予定が詰まっている（${seg.names.slice(0, 2).join('・')}）` }); }
    else why.push({ s: 0, t: `空き約${Math.round(free / 60 * 2) / 2}時間に収まる` });
    // 導線: 同じ日の予定・宿との距離
    if (p && p.lat) {
      const near = seg.pts.map((o) => ({ ...o, d: km(p, o.p) })).sort((x, y) => x.d - y.d)[0];
      if (near && near.d < 1.5) { sc += 3; why.push({ s: 1, t: `${near.name}と同じエリア（約${near.d.toFixed(1)}km）` }); }
      else if (near && near.d < 4) { sc += 1.5; why.push({ s: 1, t: `${near.name}から近い（約${near.d.toFixed(1)}km）` }); }
      else if (near && near.d > 9) { sc -= 1; why.push({ s: -1, t: `${near.name}と離れていて往復になる` }); }
      const inn = innOf(c.city);
      if (inn && inn.lat && km(p, inn) < 1.5 && slots.some((k) => k === 'night' || k === 'morning')) { sc += 1; why.push({ s: 1, t: '宿の近く（夜・朝に寄りやすい）' }); }
    }
    // 時間帯の価値
    if (!mealKey && slots.includes('night') && a.slots[0] === 'night') { sc += 1; why.push({ s: 1, t: '夜が見どころ' }); }
    // 日ごとの負荷
    if (di === 0 && (a.walk >= 3 || a.dur >= 180)) { sc -= 2.5; why.push({ s: -1, t: '初日は朝の便と移動で疲れている' }); }
    if (di === 0 && a.walk <= 1 && a.dur <= 120) { sc += 0.5; why.push({ s: 1, t: '初日の夜でも軽く行ける' }); }
    if (di === last) { if (a.walk >= 3 || a.dur > 150) { if (!best) best = { no: '帰国便 14:55 に間に合わない' }; continue; } why.push({ s: 0, t: '11時までに戻れる' }); }
    if (seg.walk >= 5 && a.walk >= 2) { sc -= 1.5; why.push({ s: -1, t: 'この日は歩く予定が多い' }); }
    // 食事
    if (mealKey) {
      why.push({ s: 0, t: `${MEAL_JP[mealKey]}の食事枠が空いている` });
      if (a.heavy && seg.heavy) { sc -= 1.5; why.push({ s: -1, t: '重い食事が同じ日に重なる' }); }
      if (!a.heavy && seg.heavy) { sc += 0.5; why.push({ s: 1, t: '重い食事の日に軽めで釣り合う' }); }
    }
    // 曜日
    if (c.dow && c.dow.note) {
      const wk = /土|日|週末/.test(w), bad = /(週末|土日|土曜|日曜).*(混|行列|待)/.test(c.dow.note), good = new RegExp(`${w}曜?(のみ|限定|だけ)`).test(c.dow.note);
      if (wk && bad) { sc -= 1.5; why.push({ s: -1, t: c.dow.note }); }
      else if (!wk && bad) { sc += 0.5; why.push({ s: 1, t: `平日（${w}）で週末の混雑を避けられる` }); }
      if (good) { sc += 2; why.push({ s: 1, t: c.dow.note }); }
    }
    const k = slots.includes(a.slots[0]) ? a.slots[0] : slots[0];
    const at = mealKey ? `${MEAL_JP[mealKey]}` : SLOT[k].at;
    const cand = { sc, why, slot: mealKey === 'lunch' ? 'noon' : k, at, meal: mealKey, seg };
    if (!best || best.no || cand.sc > best.sc) best = cand;
  }
  return best;
}

/* おすすめ日。{ kind: 'in'|'day'|'any'|'none'|'hotel'|'move', di, at, why[], alts[], nos[] } */
let REC_CACHE = { k: null, m: {} };
function recOf(c) {
  const key = S.data.updatedAt + '|' + S.data.days.map((d) => d.items.length).join(',') + '|' + JSON.stringify(S.data.picks || {}).length;
  if (REC_CACHE.k !== key) REC_CACHE = { k: key, m: {} };
  if (REC_CACHE.m[c.id]) return REC_CACHE.m[c.id];
  return (REC_CACHE.m[c.id] = computeRec(c));
}
function computeRec(c) {
  const days = S.data.days;
  if (c.cat === 'hotel') {
    const idx = days.map((d, i) => i).filter((i) => i < days.length - 1 && days[i].city === c.city);
    return { kind: 'hotel', idx, label: idx.length ? `${idx.map((i) => md(days[i].date) + '(' + wd(days[i].date) + ')').join('・')} の夜 · ${c.city}泊${idx.length}泊` : `${c.city}泊` };
  }
  const inDays = days.map((d, i) => (d.items.some((it) => it.cand === c.id || (!it.cand && candOf(it) === c)) ? i : -1)).filter((i) => i >= 0);
  if (inDays.length) return { kind: 'in', di: inDays[0], idx: inDays, why: [{ s: 0, t: 'しおりに入っています' }] };
  if (c.cat === 'move') {
    const m = MOVE_DAY.find(([re]) => re.test(c.id));
    if (m && days[m[1]]) return { kind: 'day', di: m[1], at: '', why: [{ s: 1, t: m[2] }], alts: [], nos: [] };
    return { kind: 'any', di: -1, why: [{ s: 0, t: '滞在中ずっと使う移動手段' }], alts: [], nos: [] };
  }
  const a = attrs(c);
  const res = days.map((d, i) => ({ i, r: scoreDay(c, a, i) }));
  const ok = res.filter((x) => x.r && !x.r.no).sort((x, y) => y.r.sc - x.r.sc);
  const nos = res.filter((x) => !x.r || x.r.no).map((x) => ({ i: x.i, t: x.r ? x.r.no : '入れにくい' }));
  if (!ok.length) return { kind: 'none', di: -1, why: [], alts: [], nos };
  const top = ok[0], tie = ok.filter((x) => top.r.sc - x.r.sc < 0.75);
  const why = top.r.why.slice().sort((x, y) => y.s - x.s);
  if (a.outdoor) why.push({ s: 0, t: wxNote(c.city), wx: true });
  const out = { kind: tie.length > 1 ? 'any' : 'day', di: top.i, at: top.r.at, slot: top.r.slot, meal: top.r.meal, why, alts: tie.slice(1).map((x) => x.i), nos, ok: ok.map((x) => x.i) };
  return out;
}
function recShort(c) {
  const r = recOf(c);
  if (r.kind === 'hotel' || r.kind === 'in') return '';
  if (r.kind === 'none') return '今回の日程では入れにくい';
  if (r.kind === 'any') return r.di >= 0 ? `どの日でも可 · DAY${[r.di, ...r.alts].map((i) => i + 1).sort().join('/')}` : 'どの日でも可';
  return `おすすめ DAY${r.di + 1}${r.at ? ' ' + r.at : ''}`;
}
/* 一覧カード用の1行 */
function recChip(c) {
  const r = recOf(c), t = recShort(c); if (!t) return '';
  return `<p class="rv-rec ${r.kind}" style="--c:${r.di >= 0 ? DAYC[r.di % DAYC.length] : 'var(--mute)'}"><i></i>${esc(t)}</p>`;
}
/* 詳細パネル用 */
function recBox(c) {
  const r = recOf(c);
  if (r.kind === 'hotel') return `<div class="rc hotel"><div class="rc-h">${I.bed}<small>どの夜の宿か</small></div><b class="rc-b">${esc(r.label)}</b></div>`;
  if (r.kind === 'in') return `<div class="rc in"><div class="rc-h">${I.check}<small>しおり</small></div><b class="rc-b">${r.idx.map(dayLabel).join('・')} に入っています</b></div>`;
  const head = r.kind === 'none' ? '今回の日程では入れにくい' : r.kind === 'any' ? (r.di >= 0 ? `どの日でも可 <em>迷ったら ${esc(dayLabel(r.di))}${r.at ? ' ' + esc(r.at) : ''}</em>` : 'どの日でも可') : `${esc(dayLabel(r.di))}${r.at ? ` <span>${esc(r.at)}</span>` : ''}`;
  const why = (r.why || []).filter((x) => x.t).slice(0, 5).map((x) => `<li class="${x.s > 0 ? 'p' : x.s < 0 ? 'm' : x.wx ? 'w' : 'z'}">${esc(x.t)}</li>`).join('');
  const nos = (r.nos || []).map((x) => `<span>DAY${x.i + 1} ${esc(x.t)}</span>`).join('');
  return `<div class="rc ${r.kind}" style="--c:${r.di >= 0 ? DAYC[r.di % DAYC.length] : 'var(--mute)'}"><div class="rc-h">${I.star}<small>何日目がおすすめか</small></div>
    <b class="rc-b">${head}</b>${why ? `<ul class="rc-why">${why}</ul>` : ''}${nos ? `<div class="rc-no">${nos}</div>` : ''}</div>`;
}

/* ---------- 採用・取り消し（共有ストアへ。連続操作でも順番に保存する） ---------- */
let SAVEQ = Promise.resolve();
function save(mut, msg) {
  try { mut(S.data); } catch (e) { /* 楽観的に手元へ */ }
  REC_CACHE.k = null; render();
  SAVEQ = SAVEQ.then(() => commit(mut, msg)).catch(() => {});
  return SAVEQ;
}
function insertItem(dd, it) {
  const r = timeRank(it.time);
  const i = dd.items.findIndex((x) => timeRank(x.time) > r && !/空港/.test(x.name));
  if (i < 0 || dd.items.some((x) => x.id === it.id)) { if (!dd.items.some((x) => x.id === it.id)) dd.items.push(it); } else dd.items.splice(i, 0, it);
}
/* 採用: 状態＋しおりへの入れ先（おすすめ日を初期値に）。戻り値はアンドゥ用の記録 */
function adopt(id, dayIdx) {
  const c = CAND_BY[id]; if (!c) return null;
  const prev = { ...(pickOf(id)) }, undo = { id, prev, st: 'go' };
  const r = recOf(c);
  if (c.cat === 'hotel') {
    const curFav = S.data.hotels.find((x) => x.city === c.city && x.fav);
    const own = hotelOfCand(c), hid = own ? own.id : uid();
    undo.prevInn = curFav ? curFav.id : null; undo.madeHotel = own ? null : hid;
    save((d) => {
      d.picks = d.picks || {}; d.picks[id] = { ...(d.picks[id] || {}), st: 'go', at: Date.now(), prevInn: undo.prevInn, madeHotel: undo.madeHotel || undefined };
      let h = d.hotels.find((x) => x.id === hid);
      if (!h) {
        h = { id: hid, name: c.name, city: c.city, area: c.areaName || '', nights: c.city === 'マカオ' ? 1 : 3, price: STAY[id] || 0, memo: '料金は目安', cand: id };
        const p = candPlace(c); if (p && p.lat && !p.k) { h.lat = p.lat; h.lng = p.lng; }
        d.hotels.push(h);
      }
      d.hotels.forEach((x) => { if (x.city === c.city) x.fav = x.id === hid; });
    }, '');
    return { ...undo, where: { hotel: true, label: r.label } };
  }
  let di = dayIdx != null ? dayIdx : (r.kind === 'in' ? -1 : r.di);
  let item = null;
  if (di >= 0 && r.kind !== 'in') {
    const day = S.data.days[di], p = candPlace(c);
    item = { id: uid(), time: r.slot ? SLOT[r.slot].jp : (r.meal === 'lunch' ? '昼' : r.meal === 'dinner' ? '夜' : ''), name: c.name, text: (c.fit || [])[0] || c.verdictLine || '', cand: id };
    if (p && p.lat && !p.k) { item.lat = p.lat; item.lng = p.lng; }
    undo.added = { dayId: day.id, itemId: item.id };
  }
  save((d) => {
    d.picks = d.picks || {}; d.picks[id] = { ...(d.picks[id] || {}), st: 'go', at: Date.now() };
    if (item) { const dd = d.days.find((x) => x.id === undo.added.dayId); if (dd && !dd.items.some((x) => x.id === item.id)) insertItem(dd, { ...item }); }
  }, '');
  return { ...undo, where: { di: r.kind === 'in' ? r.di : di, inAlready: r.kind === 'in', at: item ? item.time : '', rec: r } };
}
/* 入れ先の日を変える（祝福画面・採用一覧から） */
function moveAdopted(id, newDi, undo) {
  const c = CAND_BY[id]; const day = S.data.days[newDi]; if (!c || !day) return;
  const r = recOf(c); const p = candPlace(c);
  const it = { id: uid(), time: r.slot && r.di === newDi ? SLOT[r.slot].jp : '', name: c.name, text: (c.fit || [])[0] || c.verdictLine || '', cand: id };
  if (p && p.lat && !p.k) { it.lat = p.lat; it.lng = p.lng; }
  // 新しい日のおすすめ時間帯があればそれを使う
  const sd = scoreDay(c, attrs(c), newDi); if (sd && !sd.no) it.time = sd.meal ? (sd.meal === 'lunch' ? '昼' : '夜') : SLOT[sd.slot].jp;
  if (undo) undo.added = { dayId: day.id, itemId: it.id };
  save((d) => {
    d.days.forEach((dd) => { dd.items = dd.items.filter((x) => x.cand !== id); });
    const dd = d.days.find((x) => x.id === day.id); if (dd) insertItem(dd, { ...it });
  }, `${md(day.date)} に移しました`);
  return it;
}
/* 検討中に戻す（見送り・採用の取り消し）。採用ならしおりからも外す */
function unpick(id, msg) {
  const c = CAND_BY[id]; if (!c) return;
  const pk = pickOf(id);
  save((d) => {
    d.picks = d.picks || {}; const p0 = d.picks[id] || {};
    if (p0.st === 'go') {
      d.days.forEach((dd) => { dd.items = dd.items.filter((x) => x.cand !== id); });
      if (c.cat === 'hotel') {
        if (p0.madeHotel) d.hotels = d.hotels.filter((x) => x.id !== p0.madeHotel);
        if (p0.prevInn && d.hotels.some((x) => x.id === p0.prevInn)) d.hotels.forEach((x) => { if (x.city === c.city) x.fav = x.id === p0.prevInn; });
      }
    }
    d.picks[id] = { at: Date.now() };
  }, msg || (pk.st === 'go' ? '採用を取り消しました（しおりからも外しました）' : '検討中に戻しました'));
}
function reject(id) {
  const prev = { ...(pickOf(id)) };
  save((d) => { d.picks = d.picks || {}; d.picks[id] = { ...(d.picks[id] || {}), st: 'no', at: Date.now() }; }, '');
  return { id, prev, st: 'no' };
}
/* アンドゥ: 直前の判断を取り消して検討中へ */
function undoLast(u) {
  const c = CAND_BY[u.id]; if (!c) return;
  save((d) => {
    d.picks = d.picks || {}; d.picks[u.id] = { ...u.prev, at: Date.now() }; if (!u.prev.st) delete d.picks[u.id].st;
    delete d.picks[u.id].prevInn; delete d.picks[u.id].madeHotel;
    if (u.added) d.days.forEach((dd) => { dd.items = dd.items.filter((x) => x.cand !== u.id); });
    if (u.madeHotel) d.hotels = d.hotels.filter((x) => x.id !== u.madeHotel);
    if (c.cat === 'hotel' && u.st === 'go' && u.prevInn) d.hotels.forEach((x) => { if (x.city === c.city) x.fav = x.id === u.prevInn; });
  }, '1つ戻しました');
}

/* ---------- 祝福（採用の判子） ---------- */
function celebrate(u, opts = {}) {
  const c = CAND_BY[u.id]; if (!c) return;
  const el = $('#cel');
  const w = u.where || {};
  let where;
  if (w.hotel) where = `<div class="cel-w">${I.bed}<div><b>今夜の宿になりました</b><span>${esc(w.label)}</span></div></div>`;
  else if (w.inAlready) where = `<div class="cel-w">${I.check}<div><b>しおりに入っています</b><span>${esc(dayLabel(w.di))}</span></div></div>`;
  else if (w.di >= 0) where = `<div class="cel-w" style="--c:${DAYC[w.di % DAYC.length]}">${I.check}<div><b>しおりに入りました</b><span>${esc(dayLabel(w.di))}${w.at ? ' · ' + esc(w.at) : ''}</span></div></div>`;
  else where = `<div class="cel-w">${I.check}<div><b>採用リストに入りました</b><span>しおりの日はあとで選べます</span></div></div>`;
  const r = w.rec || recOf(c);
  const why = !w.hotel && !w.inAlready && r && r.why ? r.why.filter((x) => x.s > 0).slice(0, 2).map((x) => `<span>${esc(x.t)}</span>`).join('') : '';
  const chips = !w.hotel && !w.inAlready ? `<div class="cel-days"><small>入れる日${r && r.kind === 'any' ? ' · どの日でも可' : r && r.di >= 0 ? ' · おすすめ DAY' + (r.di + 1) : ''}</small><div class="rv-days">${S.data.days.map((d, i) => {
    const on = w.di === i, ok = !r || !r.nos || !r.nos.some((x) => x.i === i);
    return `<button style="--c:${DAYC[i % DAYC.length]}" data-act="cel-day" data-day="${i}" aria-pressed="${on}" class="${ok ? '' : 'dim'}"><small>DAY${i + 1}</small><b class="num">${md(d.date)}</b>${on ? I.check : ''}${r && r.di === i ? '<em>おすすめ</em>' : ''}</button>`;
  }).join('')}</div></div>` : '';
  const ph = photosOf(candPlace(c))[0];
  el.innerHTML = `<div class="cel-card" role="dialog" aria-label="採用しました">
    <div class="cel-ph">${ph ? imgTag(ph, '', '360px', false) : placeholder(c.name)}<div class="cel-seal"><span>採用</span></div>
      <div class="cel-burst">${Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * 360 / 14}deg;--d:${60 + (k % 3) * 22}px;--k:${['var(--red)', 'var(--gold)', 'var(--teal)'][k % 3]}"></i>`).join('')}</div></div>
    <h3>採用しました</h3><p class="cel-n">${esc(c.name)}</p>
    ${where}${why ? `<div class="cel-why">${why}</div>` : ''}${chips}
    <div class="cel-btns"><button class="rv-big" data-act="cel-ok">${opts.next ? '次の候補へ' : '閉じる'}</button>
      ${!w.hotel ? `<button class="cel-link" data-act="cel-shiori">しおりで見る${I.r}</button>` : ''}</div></div>`;
  el.hidden = false; S.cel = { u, next: opts.next };
  try { navigator.vibrate && navigator.vibrate([12, 40, 18]); } catch (e) { /* ignore */ }
  setTimeout(() => { const b = el.querySelector('[data-act="cel-ok"]'); b && b.focus({ preventScroll: true }); }, 50);
}
function closeCel() { const el = $('#cel'); el.hidden = true; el.innerHTML = ''; S.cel = null; }

/* ---------- スワイプ画面 ---------- */
const SW = { cat: 'all', hist: [], ph: {} };
function swDeck() {
  return CANDS.filter((c) => (SW.cat === 'all' || c.cat === SW.cat) && !pickOf(c.id).st)
    .sort((a, b) => (RCATS.findIndex((x) => x[0] === a.cat) - RCATS.findIndex((x) => x[0] === b.cat)) || ('◎○△×'.indexOf(a.verdict) - '◎○△×'.indexOf(b.verdict)));
}
function personaDots(c) {
  const p = c.persona; if (!p || !p.score) return '';
  return `<span class="pd" title="4人への合い方 ${p.score}/5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= p.score ? 'on' : ''}"></i>`).join('')}</span>`;
}
function swCard(c, depth) {
  const p = candPlace(c), phs = photosOf(p).slice(0, 6), pi = Math.min(SW.ph[c.id] || 0, Math.max(0, phs.length - 1));
  const v = VERD[c.verdict] || VERD['○'], r = recOf(c);
  const tag = r.kind === 'hotel' ? `<span class="swc-night">${I.bed}${esc(r.label)}</span>` : '';
  const recT = r.kind === 'in' ? `しおり DAY${r.di + 1} に入っています` : recShort(c);
  const why = r.why && r.kind !== 'in' && r.kind !== 'hotel' ? (r.why.find((x) => x.s > 0) || {}).t : '';
  const pz = c.persona ? ((c.persona.good || [])[0] || '') : ((c.fit || [])[0] || '');
  const cost = (c.costs || [])[0];
  return `<article class="swc" data-id="${esc(c.id)}" data-depth="${depth}" style="--d:${depth}">
    <div class="swc-ph">${phs.length ? phs.map((x, i) => `<img src="${esc(i === pi ? x.file : x.small)}" alt="" class="${i === pi ? 'on' : ''}" draggable="false" ${depth > 1 ? 'loading="lazy"' : ''}>`).join('') : placeholder(c.name)}
      ${phs.length > 1 ? `<div class="swc-bars">${phs.map((_, i) => `<i class="${i === pi ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      <span class="stamp go">採用</span><span class="stamp no">見送り</span>
      <div class="swc-cap"><div class="swc-k"><span class="swc-cat">${esc((RCATS.find((x) => x[0] === c.cat) || [, ''])[1])} · ${esc(c.city)}</span>${tag}</div>
        <h3>${esc(c.name)}</h3><p><b class="vd-s" style="--c:${v.c}">${esc(c.verdict)}</b>${esc(c.verdictLine || '')}</p></div></div>
    <div class="swc-b">
      <div class="swc-f">${cost ? `<div><small>${esc(cost.label.replace(/[（(].*$/, '').slice(0, 12))}</small><b class="num">${!cost.jpy && !cost.jpyMax ? '無料' : yen(cost.jpy) + (cost.jpyMax && cost.jpyMax !== cost.jpy ? '〜' : '') + '<small>/人</small>'}</b></div>` : ''}
        ${c.time && c.cat !== 'hotel' ? `<div><small>所要</small><b>${esc(String(c.time).replace(/^所要\s*/, '').slice(0, 14))}</b></div>` : ''}
        <div><small>4人に</small><b>${personaDots(c) || esc(v.t)}</b></div></div>
      ${pz ? `<p class="swc-pz">${I.check}${esc(pz)}</p>` : ''}
      ${recT ? `<p class="swc-rec" style="--c:${r.di >= 0 ? DAYC[r.di % DAYC.length] : 'var(--mute)'}"><i></i><b>${esc(recT)}</b>${why ? `<span>${esc(why)}</span>` : ''}</p>` : ''}
    </div></article>`;
}
function openSwipe(cat) {
  SW.cat = cat || SW.cat || 'all'; SW.hist = SW.hist || [];
  const el = $('#sw'); el.hidden = false; document.documentElement.classList.add('sw-on');
  history.replaceState(null, '', '#review/swipe');
  drawSwipe();
}
function closeSwipe() {
  const el = $('#sw'); el.hidden = true; el.innerHTML = ''; document.documentElement.classList.remove('sw-on'); document.body.classList.remove('sw-peek');
  if (SW.cat && SW.cat !== 'all') S.rcat = SW.cat;   // 絞って決めていたカテゴリの一覧に戻る
  history.replaceState(null, '', '#review'); render();
}
function drawSwipe() {
  const el = $('#sw'); if (el.hidden) return;
  const deck = swDeck();
  const inCat = CANDS.filter((c) => SW.cat === 'all' || c.cat === SW.cat);
  const done = inCat.length - deck.length, nGo = inCat.filter((c) => pickOf(c.id).st === 'go').length, nNo = inCat.filter((c) => pickOf(c.id).st === 'no').length;
  const cats = [['all', 'すべて'], ...RCATS].map(([k, l]) => { const n = CANDS.filter((c) => (k === 'all' || c.cat === k) && !pickOf(c.id).st).length; return `<button data-act="sw-cat" data-k="${k}" aria-selected="${SW.cat === k}">${l}<small class="num">${n}</small></button>`; }).join('');
  const stack = deck.length ? deck.slice(0, 3).map((c, i) => swCard(c, i)).reverse().join('')
    : `<div class="sw-done"><div class="sw-done-i">${I.check}</div><h3>${inCat.length ? '全部決めました' : '候補がありません'}</h3>
        <p class="num">採用 ${nGo} · 見送り ${nNo}</p>
        <button class="rv-big" data-act="sw-list" data-f="go">採用した候補を見る</button>
        ${nNo ? `<button class="cel-link" data-act="sw-list" data-f="no">見送りを見返す${I.r}</button>` : ''}</div>`;
  el.innerHTML = `<div class="sw-wrap">
    <div class="sw-top"><button class="iconbtn" data-act="sw-close" aria-label="閉じる">${I.x}</button>
      <div class="sw-prog"><div class="sw-pt"><b class="num">残り ${deck.length}</b><span class="num">判断済み ${done} · 採用 ${nGo}</span></div><div class="sw-bar"><i style="width:${inCat.length ? done / inCat.length * 100 : 0}%"></i></div></div></div>
    <nav class="rv-cats sw-cats" role="tablist">${cats}</nav>
    <div class="sw-stack">${stack}</div>
    <div class="sw-btns">
      <button class="sb undo" data-act="sw-undo" aria-label="1つ戻す" ${SW.hist.length ? '' : 'disabled'}>${I.undo}</button>
      <button class="sb no" data-act="sw-no" aria-label="見送り" ${deck.length ? '' : 'disabled'}>${I.x}<span>見送り</span></button>
      <button class="sb info" data-act="sw-info" aria-label="詳しく見る" ${deck.length ? '' : 'disabled'}>${I.info}</button>
      <button class="sb go" data-act="sw-go" aria-label="採用" ${deck.length ? '' : 'disabled'}>${I.hanko}<span>採用</span></button>
    </div>
    <p class="sw-hint">← 見送り　→ 採用　↑ 詳しく　⌫ 戻す</p></div>`;
  const top = el.querySelector('.swc[data-depth="0"]'); if (top) bindDrag(top);
}

/* ドラッグ（Pointer Events） */
function bindDrag(card) {
  let x0 = 0, y0 = 0, dx = 0, dy = 0, on = false, grabTop = true, pts = [], moved = false;
  const W = () => card.offsetWidth;
  const stG = card.querySelector('.stamp.go'), stN = card.querySelector('.stamp.no');
  const next = card.parentElement.querySelector('.swc[data-depth="1"]');
  const paint = () => {
    const rot = Math.max(-18, Math.min(18, dx * 0.06 * (grabTop ? 1 : -1)));
    card.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
    const p = Math.min(1, Math.abs(dx) / (W() * 0.28));
    stG.style.opacity = dx > 0 ? p : 0; stN.style.opacity = dx < 0 ? p : 0;
    if (next) next.style.transform = `translateY(${12 - 12 * p}px) scale(${0.95 + 0.05 * p})`;
  };
  card.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || card.classList.contains('fly')) return;
    on = true; moved = false; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; pts = [{ x: e.clientX, t: e.timeStamp }];
    grabTop = e.clientY - card.getBoundingClientRect().top < card.offsetHeight / 2;
    card.setPointerCapture(e.pointerId); card.style.transition = 'none'; if (next) next.style.transition = 'none';
  });
  card.addEventListener('pointermove', (e) => {
    if (!on) return;
    dx = e.clientX - x0; dy = (e.clientY - y0) * 0.4; if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
    pts.push({ x: e.clientX, t: e.timeStamp }); if (pts.length > 6) pts.shift();
    paint();
  });
  const end = (e) => {
    if (!on) return; on = false;
    const a = pts[0], b = pts[pts.length - 1], v = b && a && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;
    if (!moved) { card.style.transform = ''; return tapPhoto(card, e); }
    if (Math.abs(dx) > W() * 0.28 || (Math.abs(v) > 0.55 && Math.abs(dx) > 40 && Math.sign(v) === Math.sign(dx))) return fly(card, dx > 0 ? 1 : -1, dy);
    card.style.transition = 'transform .5s var(--spring)'; card.style.transform = '';
    stG.style.transition = stN.style.transition = 'opacity .25s'; stG.style.opacity = stN.style.opacity = 0;
    if (next) { next.style.transition = 'transform .5s var(--spring)'; next.style.transform = ''; }
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}
function tapPhoto(card, e) {
  const ph = card.querySelector('.swc-ph'); if (!ph.contains(e.target)) return;
  const imgs = ph.querySelectorAll('img'); if (imgs.length < 2) return;
  const id = card.dataset.id, r = ph.getBoundingClientRect(), cur = SW.ph[id] || 0;
  let n = cur + (e.clientX - r.left < r.width / 3 ? -1 : 1);
  if (n < 0 || n >= imgs.length) { card.classList.remove('edge'); void card.offsetWidth; card.classList.add('edge'); return; }
  SW.ph[id] = n; buzz();
  const ps = photosOf(candPlace(CAND_BY[id]));
  imgs.forEach((im, i) => { im.classList.toggle('on', i === n); if (i === n && ps[i]) im.src = ps[i].file; });
  ph.querySelectorAll('.swc-bars i').forEach((b, i) => b.classList.toggle('on', i === n));
}
function fly(card, dir, dy = 0) {
  if (!card || card.classList.contains('fly')) return;
  card.classList.add('fly');
  const st = card.querySelector(dir > 0 ? '.stamp.go' : '.stamp.no'); st.style.opacity = 1;
  card.style.transition = 'transform .38s cubic-bezier(.3,.6,.4,1), opacity .38s';
  card.style.transform = `translate(${dir * (window.innerWidth + card.offsetWidth)}px, ${dy * 2 - 40}px) rotate(${dir * 28}deg)`;
  const next = card.parentElement.querySelector('.swc[data-depth="1"]');
  if (next) { next.style.transition = 'transform .38s var(--ease)'; next.style.transform = 'none'; }
  buzz();
  const id = card.dataset.id;
  setTimeout(() => decide(id, dir), 300);
}
function decide(id, dir) {
  const c = CAND_BY[id]; if (!c) return;
  let u;
  if (dir > 0) { u = adopt(id); SW.hist.push(u); drawSwipe(); celebrate(u, { next: true }); }
  else { u = reject(id); SW.hist.push(u); drawSwipe(); toast(`見送り · ${c.name.slice(0, 14)}`); }
  if (SW.hist.length > 30) SW.hist.shift();
}
function swButton(dir) {
  const card = $('#sw .swc[data-depth="0"]'); if (!card) return;
  const st = card.querySelector(dir > 0 ? '.stamp.go' : '.stamp.no'); st.style.transition = 'opacity .12s'; st.style.opacity = 1;
  card.style.transition = 'transform .16s var(--ease)'; card.style.transform = `translateX(${dir * 24}px) rotate(${dir * 4}deg)`;
  setTimeout(() => fly(card, dir), 140);
}
function swUndo() {
  const u = SW.hist.pop(); if (!u) return;
  closeCel(); undoLast(u); buzz(); drawSwipe();
  const top = $('#sw .swc[data-depth="0"]');
  if (top && top.dataset.id === u.id) { top.classList.add('back', u.st === 'go' ? 'from-r' : 'from-l'); }
}
function swInfo() {
  const card = $('#sw .swc[data-depth="0"]'); if (!card) return;
  document.body.classList.add('sw-peek'); openCand(card.dataset.id);
}

/* 一覧から採用・取り消し（詳細パネル・採用/見送り一覧） */
function adoptFromList(id) { const u = adopt(id); if (u) celebrate(u); }

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  if (a === 'sw-open') { buzz(); return openSwipe(el.dataset.k); }
  if (a === 'sw-close') return closeSwipe();
  if (a === 'sw-cat') { SW.cat = el.dataset.k; buzz(); return drawSwipe(); }
  if (a === 'sw-go') return swButton(1);
  if (a === 'sw-no') return swButton(-1);
  if (a === 'sw-undo') return swUndo();
  if (a === 'sw-info') return swInfo();
  if (a === 'sw-list') { S.rfilter = el.dataset.f; if (SW.cat !== 'all') S.rcat = SW.cat; return closeSwipe(); }
  if (a === 'cel-ok') { closeCel(); return; }
  if (a === 'cel-shiori') { const u = S.cel && S.cel.u; closeCel(); if (!$('#sw').hidden) closeSwipe(); closePanel(); const di = u && u.where ? u.where.di : -1; if (di >= 0) S.day = S.data.days[di].id; return setTab('shiori'); }
  if (a === 'cel-day') {
    const u = S.cel && S.cel.u; if (!u) return; const di = Number(el.dataset.day);
    if (u.where.di === di) return;
    const it = moveAdopted(u.id, di, u); u.where = { ...u.where, di, at: it ? it.time : '' };
    buzz(); return celebrate(u, { next: S.cel.next });
  }
  if (a === 'rv-back') { e.stopPropagation(); return unpick(el.dataset.id); }
  if (a === 'rv-filter') { S.rfilter = el.dataset.f; buzz(); return render(); }
  if (a === 'rv-move') { e.stopPropagation(); const di = Number(el.dataset.day); return moveAdopted(el.dataset.id, di); }
});
document.addEventListener('keydown', (e) => {
  if (!$('#cel').hidden) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); closeCel(); }
    return;
  }
  if ($('#sw').hidden || document.body.classList.contains('sw-peek') || !$('#lb').hidden) return;
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = e.key;
  if (k === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); swButton(1); }
  else if (k === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); swButton(-1); }
  else if (k === 'ArrowUp') { e.preventDefault(); swInfo(); }
  else if (k === 'Backspace' || (k === 'z' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); swUndo(); }
  else if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeSwipe(); }
}, true);
document.addEventListener('click', (e) => { if (e.target.id === 'cel') closeCel(); });
