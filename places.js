/* 場所ライブラリ（静的アセット）。名前の一部一致で座標・写真・エリアを引く。
   ph: assets/photos/<ph>-N.jpg の写真セット（credits.json のキー） */
window.PLACES = [
  { k: "venetian", names: ["ベネチアン", "venetian"], q: "The Venetian Macao", lat: 22.14819, lng: 113.56047, area: "cotai" },
  { k: "parisian", names: ["パリジャン", "parisian"], q: "The Parisian Macao", lat: 22.14363, lng: 113.56168, area: "cotai" },
  { k: "stanford", names: ["スタンフォード", "stanford"], q: "Stanford Hillview Hotel Hong Kong", lat: 22.30148, lng: 114.17441, area: "tst" },
  { k: "regal", names: ["リーガル", "regal"], q: "Regal Kowloon Hotel", lat: 22.29895, lng: 114.17791, area: "tst" },
  { k: "senado", names: ["セナド", "senado"], q: "Senado Square Macau", lat: 22.19382, lng: 113.53999, area: "old" },
  { k: "stpaul", names: ["聖ポール", "天主堂", "st. paul", "大三巴"], q: "Ruins of St. Paul's Macau", lat: 22.19752, lng: 113.54125, area: "old" },
  { k: "taipa", names: ["タイパ", "官也街", "taipa"], q: "Rua do Cunha Taipa", lat: 22.15358, lng: 113.55697, area: "taipa" },
  { k: "tst", names: ["夜景", "ビクトリアハーバー", "シンフォニー", "スターアベニュー", "星光", "尖沙咀"], q: "Avenue of Stars Hong Kong", lat: 22.29414, lng: 114.17578, area: "tst" },
  { k: "peak", names: ["ピーク", "peak", "山頂"], q: "Peak Tower Hong Kong", lat: 22.27125, lng: 114.14998, area: "" },
  { k: "lkf", names: ["蘭桂坊", "ランカイフォン", "lan kwai"], q: "Lan Kwai Fong", lat: 22.28083, lng: 114.15538, area: "central" },
  { k: "central", names: ["中環", "セントラル", "central"], q: "Central Hong Kong", lat: 22.28193, lng: 114.15807, area: "central" },
  { k: "buddha", names: ["大仏", "天壇", "ランタオ", "ゴンピン", "昂坪"], q: "Tian Tan Buddha", lat: 22.25397, lng: 113.90496, area: "" },
  { k: "temple", names: ["廟街", "テンプル", "temple"], q: "Temple Street Night Market", lat: 22.30422, lng: 114.16969, area: "mk" },
  { k: "mongkok", names: ["旺角", "モンコック", "女人街", "mong kok"], q: "Ladies' Market Mong Kok", lat: 22.31752, lng: 114.17093, area: "mk" },
  { k: "dimsum", names: ["飲茶", "点心", "ヤムチャ"], q: "dim sum Tsim Sha Tsui", lat: 22.29740, lng: 114.17200, area: "tst" },
  { k: "airport", names: ["空港", "hkg", "チェクラップコク"], q: "Hong Kong International Airport", lat: 22.31259, lng: 113.91729, area: "" },
  { k: "cotai", names: ["コタイ", "cotai"], q: "Cotai Strip Macau", lat: 22.14500, lng: 113.56400, area: "cotai" },
  { k: "hzmb", names: ["港珠澳", "ブリッジ"], q: "Hong Kong-Zhuhai-Macau Bridge Macau Port", lat: 22.20036, lng: 113.57605, area: "" },
  { k: "ferry", names: ["フェリー", "ferry", "ターボジェット"], q: "Taipa Ferry Terminal", lat: 22.16300, lng: 113.57412, area: "" },
  /* 当日の流れ用（名前の一致では引かない＝キーで直接引く） */
  { k: "nrt1", names: ["成田空港第1ターミナル"], q: "成田空港 第1ターミナル", lat: 35.76310, lng: 140.38637, area: "" },
  { k: "hkg1", names: ["香港空港 第1ターミナル"], q: "Hong Kong International Airport Terminal 1", lat: 22.31617, lng: 113.93595, area: "" },
  { k: "hkg2", names: ["香港空港 第2ターミナル"], q: "Hong Kong International Airport Terminal 2", lat: 22.31564, lng: 113.93779, area: "" },
  { k: "hzmbhk", names: ["港珠澳大橋 香港口岸"], q: "HZMB Hong Kong Port Passenger Clearance Building", lat: 22.31702, lng: 113.95084, area: "" },
  { k: "hzmbmo", names: ["港珠澳大橋 マカオ口岸"], q: "Hong Kong-Zhuhai-Macao Bridge Macao Port", lat: 22.20162, lng: 113.57596, area: "" },
  { k: "a21tst", names: ["A21 金巴利道バス停"], q: "Kimberley Road, Nathan Road bus stop", lat: 22.29996, lng: 114.17189, area: "tst" },
  { k: "kowloonstn", names: ["九龍駅"], q: "Kowloon Station Hong Kong", lat: 22.30512, lng: 114.16184, area: "" }
];

/* にぎわいエリア（点線で囲う）。vibe = 通りの性格を2語で */
window.AREAS = {
  cotai:   { name: "コタイ", vibe: "IR・カジノ", lat: 22.1455, lng: 113.5620, r: 900, color: "#C49A3A" },
  old:     { name: "旧市街", vibe: "世界遺産・石畳", lat: 22.1956, lng: 113.5405, r: 420, color: "#2B8C83" },
  taipa:   { name: "タイパ村", vibe: "路地・食べ歩き", lat: 22.1540, lng: 113.5568, r: 300, color: "#2B8C83" },
  tst:     { name: "尖沙咀", vibe: "ホテル・夜景", lat: 22.2985, lng: 114.1735, r: 750, color: "#D8432B" },
  central: { name: "中環", vibe: "ビル街・バー", lat: 22.2815, lng: 114.1568, r: 480, color: "#3D5BA9" },
  mk:      { name: "旺角・油麻地", vibe: "ネオン・屋台", lat: 22.3110, lng: 114.1705, r: 850, color: "#8D4E85" }
};
