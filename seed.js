/* 初期データ（シード）。共有ストアが読めないときはこれで描画する。
   編集対象のテキストデータのみ。座標・写真は places.js の場所ライブラリで解決する。 */
window.SEED = {
  v: 1,
  trip: { title: "香港・マカオ", start: "2027-03-10", end: "2027-03-14", people: 4 },
  hotels: [
    { id: "h1", name: "ベネチアン・マカオ", city: "マカオ", area: "コタイ", nights: 1, price: 15877, fav: true, memo: "運河とゴンドラ" },
    { id: "h2", name: "パリジャン・マカオ", city: "マカオ", area: "コタイ", nights: 1, price: 11202, fav: false, memo: "エッフェル塔の隣" },
    { id: "h3", name: "スタンフォード・ヒルビュー", city: "香港", area: "尖沙咀", nights: 3, price: 23293, fav: true, memo: "ダブル2台・4人1室" },
    { id: "h4", name: "リーガル九龍", city: "香港", area: "尖沙咀", nights: 3, price: 18830, fav: false, memo: "" }
  ],
  spots: [
    { id: "s1", name: "セナド広場", area: "マカオ旧市街", memo: "波模様の石畳" },
    { id: "s2", name: "聖ポール天主堂跡", area: "マカオ旧市街", memo: "正面だけ残る教会" },
    { id: "s3", name: "タイパ", area: "タイパ村", memo: "路地で食べ歩き" },
    { id: "s4", name: "尖沙咀の夜景", area: "尖沙咀", memo: "ビクトリアハーバー" },
    { id: "s5", name: "ビクトリアピーク", area: "香港島", memo: "山頂から夜景" },
    { id: "s6", name: "中環", area: "香港島", memo: "2階建てトラム" },
    { id: "s7", name: "蘭桂坊", area: "中環", memo: "バー街" },
    { id: "s8", name: "天壇大仏", area: "ランタオ島", memo: "ロープウェイで大仏へ" },
    { id: "s9", name: "廟街夜市", area: "油麻地", memo: "屋台の夜市" },
    { id: "s10", name: "旺角", area: "旺角", memo: "ネオンと市場" }
  ],
  days: [
    { id: "d1", date: "2027-03-10", city: "マカオ", title: "マカオ・コタイ", items: [
      { id: "i11", time: "13:40", name: "香港空港", text: "着陸 ✈", move: "" },
      { id: "i12", time: "午後", name: "ベネチアン・マカオ", text: "チェックイン", move: "バス 約1時間", fare: "HK$74.8" },
      { id: "i13", time: "夕方", name: "セナド広場", text: "石畳さんぽ", move: "タクシー 約20分", fare: "MOP 70/台" },
      { id: "i14", time: "夜", name: "聖ポール天主堂跡", text: "ライトアップ", move: "徒歩 約5分", fare: "無料" }
    ] },
    { id: "d2", date: "2027-03-11", city: "香港", title: "マカオ → 尖沙咀", items: [
      { id: "i21", time: "午前", name: "タイパ", text: "食べ歩き", move: "" },
      { id: "i22", time: "午後", name: "スタンフォード・ヒルビュー", text: "チェックイン", move: "フェリー 約1時間", fare: "HK$192" },
      { id: "i23", time: "夜", name: "尖沙咀の夜景", text: "ハーバー沿い", move: "徒歩 約10分", fare: "無料" }
    ] },
    { id: "d3", date: "2027-03-12", city: "香港", title: "香港島", items: [
      { id: "i31", time: "午前", name: "ビクトリアピーク", text: "展望", move: "" },
      { id: "i32", time: "午後", name: "中環", text: "街歩き", move: "ピークトラム 約10分", fare: "HK$82" },
      { id: "i33", time: "夜", name: "蘭桂坊", text: "飲み", move: "徒歩 約5分", fare: "無料" }
    ] },
    { id: "d4", date: "2027-03-13", city: "香港", title: "大仏と夜市", items: [
      { id: "i41", time: "午前", name: "天壇大仏", text: "ランタオ島", move: "" },
      { id: "i42", time: "夜", name: "廟街夜市", text: "屋台", move: "MTR 約1時間", fare: "HK$18.7" },
      { id: "i43", time: "夜", name: "旺角", text: "ネオン街", move: "徒歩 約15分", fare: "無料" }
    ] },
    { id: "d5", date: "2027-03-14", city: "香港", title: "帰国", items: [
      { id: "i51", time: "朝", name: "飲茶", text: "点心", move: "" },
      { id: "i52", time: "14:55", name: "香港空港", text: "出発 ✈", move: "A21バス 約70分", fare: "HK$34.6" }
    ] }
  ],
  flights: [
    { id: "f1", code: "HX607", date: "2027-03-10", from: "成田", fromCode: "NRT", dep: "09:05", to: "香港", toCode: "HKG", arr: "13:40", gateCloseM: 20, price: 33500, who: "3人", status: "予約済み" },
    { id: "f2", code: "HX617", date: "2027-03-10", from: "関西", fromCode: "KIX", dep: "09:50", to: "香港", toCode: "HKG", arr: "13:40", gateCloseM: 20, price: 34810, who: "岡崎", status: "自分で予約" },
    { id: "f3", code: "UO652", date: "2027-03-14", from: "香港", fromCode: "HKG", dep: "14:55", to: "成田", toCode: "NRT", arr: "20:00", gateCloseM: 30, price: 26860, who: "4人", status: "岡崎が購入済み" }
  ],
  budget: [
    { id: "b1", key: "航空券", amount: 60360 },
    { id: "b2", key: "ホテル", amount: 39170, auto: true },
    { id: "b3", key: "現地", amount: 40000, approx: true }
  ],
  walica: "https://walica.jp/group/01M934T9F5CJ721CS683W0W7G9"
};
