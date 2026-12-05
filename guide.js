/* 当日の流れ・事前準備（静的な公開情報だけ。予約番号・氏名などは入れない＝共有ストアにだけある）
   数字はすべて一次情報で確認したもの。出典は各 Step の src と REPORT.md。確認できないものは「当日表示で」「目安」と書く。
   t: 時刻（"07:05" は確定・"14:30頃" は目安）, d: 日付（当日以外の手続きだけ）, k: 種類（アイコンと色）, at: 場所, do: やること1行,
   bring: 持ち物, fare: 運賃（現地通貨。表示は円）, place: 地図のキー（places.js）, link: 公式, src: 出典, live: 共有データから差し込む値 */
window.SRC = {
  nrtHX: { t: '成田空港 香港航空（T1 北ウイング 4F）', u: 'https://www.narita-airport.jp/ja/flight/airline-search/CRK/' },
  nrtUO: { t: '成田空港 香港エクスプレス（T2）', u: 'https://www.narita-airport.jp/ja/flight/airline-search/HKE/' },
  nrtTrain: { t: '成田空港 電車でのアクセス', u: 'https://www.narita-airport.jp/ja/access/train/' },
  hxPR: { t: '香港航空 2025-05-01 発表（手荷物7kg・OLCI の無料座席）', u: 'https://jp.prnasia.com/story/125302320-3.shtml' },
  hxRestrict: { t: '香港航空 手荷物の制限', u: 'https://content.hongkongairlines.com/ja_JP/fly-with-us/baggage/baggage-restriction' },
  hkeCI: { t: 'HK Express チェックインの案内', u: 'https://www.hkexpress.com/en-hk/travel-help/check-in-guide' },
  hkeT2: { t: 'HK Express T2 への移転', u: 'https://www.hkexpress.com/en-hk/travel-help/hk-express-has-relocated-to-terminal-2-at-hong-kong-international-airport' },
  hkeBag: { t: 'HK Express 機内持ち込み', u: 'https://www.hkexpress.com/en-hk/plan-your-trip/baggage/carry-on-baggage' },
  hkeBag2: { t: 'HK Express 受託手荷物', u: 'https://www.hkexpress.com/en-hk/plan-your-trip/baggage/checked-baggage' },
  hkeSeat: { t: 'HK Express 座席指定', u: 'https://www.hkexpress.com/en-hk/plan-your-trip/seats' },
  hkiaT2: { t: '香港空港 T2 出発施設（2026-05-27 開業）', u: 'https://www.hongkongairport.com/en/media-centre/news-stories-updates/HKIA_T2_Departure' },
  tdHZMB: { t: '香港運輸署 港珠澳大橋香港口岸へのアクセス', u: 'https://www.td.gov.hk/en/transport_in_hong_kong/land_based_cross_boundary_transport/access_to_hzmb_hong_kong_port/index.html' },
  dsatBus: { t: 'マカオ交通局 港澳シャトルバス', u: 'https://www.dsat.gov.mo/hzmb/bus_mac_hk.aspx?lang=en' },
  dsatGuide: { t: 'マカオ交通局 港珠澳大橋 利用ガイド（PDF）', u: 'https://www.dsat.gov.mo/hzmb/pdf/HZMB_userguide.pdf' },
  hzmbus: { t: '大橋シャトルバス 運営会社', u: 'https://www.hzmbus.com/' },
  tdData: { t: '香港運輸署 路線・運賃オープンデータ', u: 'https://data.gov.hk/en-data/dataset/hk-td-tis_23-routes-fares-xml' },
  vmBus: { t: 'ベネチアン 無料シャトル時刻表（2026-11-01〜）', u: 'https://assets.sandsresortsmacao.cn/content/getting-here/vm/vm_bus-schedule_en.jpg' },
  mtrFare: { t: 'MTR エアポートエクスプレス運賃', u: 'https://www.mtr.com.hk/en/customer/tickets/tf_index.html' },
  mtrTime: { t: 'MTR 時刻表（九龍 05:53 始発・22分）', u: 'https://www.mtr.com.hk/en/customer/services/timetable_index.html' },
  tdTaxi: { t: '香港運輸署 タクシー料金（2024-07-14〜）', u: 'https://www.td.gov.hk/en/transport_in_hong_kong/public_transport/taxi/taxi_fare_of_hong_kong/index.html' },
};

window.FLOWS = [
  {
    id: 'go', date: '2027-03-10', tz: 'JST', flight: 'HX607', title: '行き', from: '成田', to: 'ベネチアン',
    lead: '成田 T1 → 香港 → 大橋バス → マカオ',
    steps: [
      { d: '2027-03-08', t: '09:05', k: 'phone', at: 'オンラインチェックイン', do: '香港航空の公式サイトかアプリで。出発48時間前から', bring: ['予約番号', 'パスポート'], tip: '座席はこのとき無料で選べる席がある。締切は 3/10 07:35（出発90分前）', link: 'checkin', src: ['hxPR'] },
      { t: '07:05', k: 'train', at: '成田空港駅（第1ターミナル）', do: '改札を出て 4F 出発ロビーの北ウイングへ', tip: '出発2時間前に着く（香港航空の案内）', place: 'nrt1', src: ['nrtTrain'] },
      { t: '07:10', k: 'desk', at: 'T1 北ウイング 4F 香港航空', do: 'チェックイン・預け荷物（23kg×1個）', bring: ['パスポート', '購入カード（深野）'], tip: 'カウンター記号は当日の案内表示で', place: 'nrt1', src: ['nrtHX'] },
      { t: '07:40', k: 'shield', at: '保安検査 → 出国審査', do: '機内持ち込みは 7kg×1個まで', bring: ['パスポート', '搭乗券'], src: ['hxPR', 'hxRestrict'] },
      { t: '08:45', k: 'gate', at: '搭乗口', do: '出発20分前に閉まる', live: 'gate', flight: 'HX607' },
      { t: '09:05', k: 'plane', at: 'HX607 出発', do: '機内は軽食あり・約5時間35分', flight: 'HX607' },
      { t: '13:40', tz: 'HKT', k: 'land', at: '香港空港 T1 到着', do: '入境審査 → 荷物を受け取って到着ロビーへ', place: 'hkg1' },
      { t: '14:30頃', tz: 'HKT', k: 'bus', at: 'B4 バス → 大橋の香港口岸', do: '空港のバス乗り場から約10分', fare: 'HK$9.8', place: 'hkg1', src: ['tdHZMB', 'tdData'] },
      { t: '14:45頃', tz: 'HKT', k: 'ticket', at: '港珠澳大橋 香港口岸', do: '出境審査 → 窓口か券売機で切符 → 大橋バス', fare: 'HK$65', tip: '24時間運行・5〜15分おき。予約は不要（当日買える）', place: 'hzmbhk', src: ['tdHZMB', 'dsatBus', 'dsatGuide'], more: 'bridge' },
      { t: '15:30頃', tz: 'HKT', k: 'bus', at: '大橋バス（約35〜45分）→ マカオ口岸', do: '入境審査 → ベネチアンの無料シャトルへ', fare: '無料', tip: 'ホテルのシャトルは平日 10:00〜21:00・13〜15分おき', place: 'hzmbmo', src: ['vmBus'] },
      { t: '16:00頃', tz: 'HKT', k: 'bed', at: 'ベネチアン・マカオ', do: 'チェックイン', place: 'venetian' },
    ],
  },
  {
    id: 'back', date: '2027-03-14', tz: 'HKT', flight: 'UO652', title: '帰り', from: '尖沙咀', to: '成田',
    lead: 'ホテル → A21 バス → 香港 T2 → 成田',
    steps: [
      { d: '2027-03-12', t: '14:55', k: 'phone', at: 'オンラインチェックイン', do: 'HK Express のサイトかアプリで。出発48時間前から', bring: ['予約番号（岡崎）', 'パスポート'], tip: '締切は 3/14 13:40（75分前）。座席指定は有料', link: 'checkin', src: ['hkeCI', 'hkeSeat'] },
      { t: '11:30', k: 'walk', at: 'ホテルを出る', do: '金巴利道・彌敦道のバス停まで徒歩約5分', place: 'a21tst' },
      { t: '11:40', k: 'bus', at: 'A21 バス → 空港 T2', do: '乗り換えなし・約70分（目安）', fare: 'HK$34.6', place: 'a21tst', src: ['tdData'], more: 'toAirport' },
      { t: '12:55', k: 'land', at: '香港空港 T2 出発階', do: '出発2時間前に着く（HK Express 推奨）', place: 'hkg2', src: ['hkeCI'] },
      { t: '13:00', k: 'desk', at: 'T2 Aisle U（HK Express）', do: '自動チェックイン機・荷物預けは 13:40 まで', bring: ['パスポート', '搭乗券'], tip: '有人カウンターは 13:55（60分前）締切。預け荷物の有無は運賃タイプ次第', place: 'hkg2', src: ['hkeCI', 'hkeT2', 'hkeBag2'] },
      { t: '13:20', k: 'shield', at: '保安検査 → 出境審査', do: '終わったら APM（無人電車）で T1 の搭乗口へ', tip: '機内持ち込みは合計7kg（運賃タイプで個数が変わる）', src: ['hkiaT2', 'hkeBag'] },
      { t: '14:25', k: 'gate', at: '搭乗口', do: '出発30分前に閉まる', live: 'gate', flight: 'UO652', src: ['hkeCI'] },
      { t: '14:55', k: 'plane', at: 'UO652 出発', do: '成田 第2ターミナルに 20:00 着', flight: 'UO652', src: ['nrtUO'] },
    ],
  },
];

/* 帰り: 尖沙咀 → 香港空港の行き方（手本: Google マップの経路候補リスト） */
window.TO_AIRPORT = {
  pick: 'a21',
  why: '乗り換えなし・いちばん安い・T2 の前に着く',
  opts: [
    { id: 'a21', k: 'bus', name: 'A21 バス', time: '約70分（目安）', fare: 'HK$34.6', where: '金巴利道・彌敦道のバス停（ホテルから約300m）', place: 'a21tst', note: 'T1 の次に T2 に停まる（運輸署データ）', src: ['tdData'] },
    { id: 'ael', k: 'train', name: 'エアポートエクスプレス', time: '九龍駅から22分', fare: 'HK$105', where: '九龍駅（ホテルからタクシー等で移動）', place: 'kowloonstn', note: '九龍 05:53 始発。空港駅のホームは T2 出発階とつながっている', src: ['mtrFare', 'mtrTime', 'hkiaT2'] },
    { id: 'taxi', k: 'car', name: 'タクシー', time: '道路状況による', fare: 'HK$300/台', where: 'ホテル前', place: 'stanford', note: '概算（運輸署の料金表で約34kmとして計算）。トランクの荷物は1個 HK$6', src: ['tdTaxi'] },
  ],
};

/* 港珠澳大橋バス: 予約すべきか（結論と根拠） */
window.BRIDGE = {
  verdict: '予約なしで大丈夫',
  why: ['24時間運行・昼は5〜15分おき（香港運輸署・マカオ交通局）', '口岸の窓口と自動券売機で当日買える（マカオ交通局ガイド）', '前売りしたいときは運営会社の公式サイトから'],
  fare: [['昼 6:00〜23:59', 'HK$65'], ['深夜 0:00〜5:59', 'HK$70']],
  src: ['tdHZMB', 'dsatBus', 'dsatGuide', 'hzmbus'],
};

/* 事前準備（手本: Google トラベルのチェックリスト＋Airbnb の旅程ページ）。チェックは各自の端末だけに保存 */
window.PREP = [
  { g: '出発前の手続き', items: [
    { id: 'ci-go', k: 'phone', t: '行きのオンラインチェックイン', why: '3/8 09:05 から。無料で選べる席がある', flight: 'HX607' },
    { id: 'ci-back', k: 'phone', t: '帰りのオンラインチェックイン', why: '3/12 14:55 から（岡崎の予約番号で）', flight: 'UO652' },
    { id: 'card', k: 'card', t: '購入カードを持っていく（深野）', why: '香港航空のチェックインで提示を求められる' },
    { id: 'bag', k: 'bag', t: '機内持ち込みは 7kg に収める', why: '行き（香港航空）も帰り（HK Express）も 7kg まで', links: [['香港航空の発表', 'https://jp.prnasia.com/story/125302320-3.shtml'], ['HK Express', 'https://www.hkexpress.com/en-hk/plan-your-trip/baggage/carry-on-baggage']] },
  ] },
  { g: '入れておくアプリ', items: [
    { id: 'octopus', k: 'card', t: 'オクトパス（交通・コンビニの支払い）', why: 'iPhone はウォレットの「＋ → 交通系カード → Octopus」か下のアプリで作れる', links: [['App Store', 'https://apps.apple.com/jp/app/octopus-for-tourists/id1505492952'], ['公式の案内', 'https://www.octopus.com.hk/en/consumer/tourist/apple-pay/index.html']], note: 'Android のアプリ版は「香港で買った端末」が条件 → Android の人は実物のカードを使う' },
    { id: 'uber', k: 'car', t: 'Uber（香港の配車）', why: '香港では使える。マカオは対応都市にない → タクシー乗り場かホテルのシャトル', links: [['App Store', 'https://apps.apple.com/jp/app/id368677368'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.ubercab']] },
    { id: 'mtr', k: 'train', t: 'MTR Mobile（香港の電車）', why: 'MTR の公式アプリ（電車の路線・時刻）', links: [['App Store', 'https://apps.apple.com/jp/app/mtr-mobile/id369295276'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.mtr.mtrmobile']] },
    { id: 'hx', k: 'plane', t: '香港航空アプリ', why: '行きのチェックインとモバイル搭乗券', links: [['App Store', 'https://apps.apple.com/jp/app/id768462159']] },
    { id: 'uo', k: 'plane', t: 'HK Express アプリ', why: '帰りのチェックインと搭乗券。荷物の自動預けにも使う', links: [['App Store', 'https://apps.apple.com/jp/app/id1069758898'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.hkexpress.android']] },
    { id: 'gmap', k: 'map', t: 'Google マップのオフライン地図', why: '香港・マカオを Wi-Fi で先に保存（オフラインは車の経路のみ）', links: [['やり方（公式）', 'https://support.google.com/maps/answer/6291838']] },
  ] },
  { g: '通信', items: [
    { id: 'net', k: 'wifi', t: 'ローミングか eSIM を決める', why: '料金は各社の公式で確認。au は 2027-02-01 から海外放題が1日980円に改定', links: [['楽天モバイル', 'https://network.mobile.rakuten.co.jp/service/global/overseas/'], ['au', 'https://www.au.com/mobile/service/global/au-world-service/kaigai-hodai/'], ['docomo', 'https://www.docomo.ne.jp/service/world/roaming/'], ['SoftBank', 'https://www.softbank.jp/mobile/service/global/overseas/data-hodai/']] },
  ] },
  { g: 'お金', items: [
    { id: 'paypay', k: 'yen', t: 'PayPay は使えない前提で', why: '公式の海外対応は韓国・台湾だけ（香港・マカオは対象外）', links: [['PayPay 公式', 'https://paypay.ne.jp/guide/overseas/']] },
    { id: 'cash', k: 'yen', t: '香港ドルを少し持つ', why: '大橋バスはマカオ側でも香港ドルで払える（運賃は HK$/MOP 同額）', links: [['マカオ交通局', 'https://www.dsat.gov.mo/hzmb/bus_mac_hk.aspx?lang=en']] },
  ] },
];
