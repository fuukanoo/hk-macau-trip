<!-- 公開用の伏字版。合言葉・予約番号・搭乗者情報・ストアID・収入・一部の名前を除去済み。原本は発注者のローカル環境にある。 -->

# REPORT — 香港・マカオ旅ページ（BRIEF + FOLLOWUP-1 + FOLLOWUP-2）

実施: 2026-12-05〜06 / 担当: Claude Code（Opus 5.5）

## 結果（URL）
| 項目 | 値 |
|---|---|
| 公開ページ（今後の正） | https://fuukanoo.github.io/hk-macau-trip/ |
| リポジトリ（public） | https://github.com/fuukanoo/hk-macau-trip |
| 共有データストア | npoint.io（アカウント不要） |
| bin（読み GET / 書き POST） | https://api.npoint.io/993cacd68701ff56594a |
| ローカルのソース | `webapp/site/`（= リポジトリの中身）、作業用スクリプトは `webapp/tools/` |

- 閲覧: URL を開くだけ。ログイン不要。
- 編集: 左下の ✎ → 編集モード。誰でもログインなしで追加・編集・削除でき、保存すると全員に反映。

## 実装内容
### BRIEF（共有データで全員が編集）
- タブ「計画」「しおり」。計画 = ヒーロー（日付・出発までの日数・東京→マカオ1泊→香港3泊→東京の図）／ホテル／スポット／フライト（搭乗券風）／予算（積み上げバー）＋Walica。しおり = 日付チップ＋日別の導線模式図（ピン・線・所要時間・点線のにぎわいエリア・ホテルの値段タグ）＋タイムライン＋今夜の宿。
- データは1つの JSON（hotels / spots / days[items] / flights / budget / walica）。起動時はまず端末キャッシュ→シードで即描画し、ストアの最新で描き直す。ストアに届かないときは手元のデータのまま表示（右上の小さな点が灰色になる）。
- 保存は「最新を読み直す → 変更を当てる → 全体を POST」。別の人の同時編集を上書きしにくくするため。
- ストア切替は `app.js` 先頭の `CONFIG.store` 1箇所（`STORES` に npoint と jsonblob の実装あり）。
- 編集UX: 各カード/項目に ✎ と 🗑、各セクションに「＋追加」。入力は下から出るシートで、その項目に必要な欄だけ。削除は2回タップ（1回目で赤い「削除する」に変わり、3秒で元に戻る）。保存失敗時はシートを閉じずに入力を残し、短いエラーを出す。
- 予算の「ホテル」は本命ホテルの合計から自動計算（今は ¥39,170 で BRIEF と一致）。本命を変えると予算も変わる。
- ライブラリにない新しい場所を追加すると、保存時に OpenStreetMap（Nominatim、香港・マカオ範囲限定）で座標を一度だけ調べて保存し、地図に出す。
- 旅行期間中に開くと、自動で「しおり」の今日の日を表示する。URL は `#plan` / `#shiori/<日>` で共有できる。

### FOLLOWUP-1（インタラクティブ地図）
- 地図パネルは Leaflet 1.9.4（リポジトリに同梱）＋ OpenStreetMap タイル。ピンチズーム・ドラッグ・ダブルタップズーム・ホイールズーム可。場所を開くとピンを立てて中心表示（ズーム15）。出典「© OpenStreetMap contributors」を地図内に表示。
- 挙動は維持: スマホは下から出るシート（下スワイプか × で閉じる、裏の一覧はスクロール・タップし続けられる）、PC（幅1000px以上）は本文の右に sticky で追従。Google マップは ↗ ボタンでのみ別タブ。
- 地図上にも「にぎわいエリア」を点線の円＋性格ラベル（例: 旺角・油麻地 · ネオン・屋台）で表示。しおりから開いたときはその日の導線（番号ピン＋点線）も重ねる。「地図で見る」でその日全体を表示。
- タイル読み込みに失敗したときは「地図を読み込めません ↗でGoogleマップへ」を表示（静止画スナップショットは取得できなかったため、後述）。

### FOLLOWUP-2（全ホテル・全スポットの写真）
- 写真は全て Wikimedia Commons のオープンライセンス画像。19地点 × 2〜3枚＝55枚を同梱（ホットリンクなし）。各960px版（最大184KB）＋480px版（サムネ用）を `srcset` で出し分け、遅延読み込み。
- 計画タブ: ホテル・スポットとも写真が主役のカード。カバーは16:9固定で、横スワイプで写真送り（ドット表示、PCはホバーで ‹ ›）。
- しおりタブ: タイムラインの各項目に 76px の写真サムネを最初から表示。
- 地図パネル: 地図の下に高さ90pxの写真ストリップ（スナップスクロール）。タップで全画面表示（左右スワイプ、×/Escで閉じる、作者・ライセンスをキャプション表示）。
- 出典はページ末尾の「写真・地図の出典」にまとめ（折りたたみ）。全一覧はこの末尾。

## デザイン判断（手本から取り入れたもの）
- **Airbnb**: 写真を主役にし、テキストは「名前＋1行＋価格」に限る。角丸18px・柔らかい影1種類、枠線は使わない。カード内で写真を横スワイプする操作もそのまま採用。予約済みかどうかなどの補足は小さなチップ1つまで。
- **Apple**: 文字サイズは実質5段階（40/26・22/16/13/11）だけ。1セクション1主題で、セクションの間は52pxあけた。タブは浮いたつまみが滑るセグメント。数字（日数・価格・時刻）は DM Sans の太字で大きくし、順位が一目で分かるようにした。
- **任天堂**: 日ごとに色を変え（金・青緑・朱・藍・紫）、チップ・ピン・導線をその色でそろえた。導線の線が描かれていく動き、ピンが弾んで出る動き、押すと少し縮むボタン、Android では軽い振動。宿泊数は大きな丸と数字だけで伝える。
- **紙の手帳（既存の好評要素）**: 生成りの紙色＋細かいドット方眼、インクネイビーの文字、朱赤（本命・Walica・強調）、ゴールド（マカオ・値段タグ）。
- **ぶつかったところ**: 手帳らしい罫線や区切り線を入れるか → Airbnb の密度を優先して、線は搭乗券の切り取り線と模式図の点線エリアだけにした。カードのメモ欄も1行（エリア・ひとこと）に抑えた。
- **説明文を置かない**: ボタン名は「地図で見る」「Walica」「完了」程度。編集モード中だけ「保存すると全員に反映」と1行出す。

## 検証結果
ローカル（`python3 -m http.server`）と公開 URL の両方で、ヘッドレス Chromium（Playwright、iPhone 相当 390×844 タッチ／PC 1280×860）を使って確認した。
| 確認 | 結果 |
|---|---|
| 描画（ホテル4・スポット10、写真のない項目0、ストア同期OK） | OK（ローカル・公開とも） |
| 地図ハンドラ（dragging / touchZoom / doubleClickZoom / scrollWheelZoom） | 全て有効。zoomIn で 15→16、ドラッグで中心が移動 |
| タイル表示・出典表記 | タイル読み込みOK、「Leaflet / © OpenStreetMap contributors」表示 |
| 写真ストリップ→拡大表示 | OK（3枚、拡大・閉じる） |
| 編集: スポット追加→保存 | 別ブラウザ（新しいコンテキスト）で読み直すと表示された（公開URLで確認） |
| 削除（2回タップ） | 1回目で「削除する」になり、2回目で削除。別ブラウザでも消えた |
| 保存失敗（ストアIDを壊して保存） | シートは開いたまま、入力は残り、「保存できませんでした。通信を確認してもう一度」を表示 |
| PC 表示 | 地図パネルが右に追従、日別地図はその日のピンに合わせて表示 |
| 後片付け | テストで追加したデータは削除済み。ストアはシードと同じ内容（スポット10件） |

スクリーンショットは `/tmp/shots/`（ローカル）と `/tmp/shots-live/`（公開URL）に残してある（一時領域なので消える）。

## 手本ページとの差・判断したこと（Muse に確認してほしい点）
1. **現行の Muse ページは取得できなかった。** この環境のプロキシが muse.ai を 403 で拒否する（curl と WebFetch の両方で確認）。そのため HTML も地図スナップショット22枚も取れず、BRIEF の「実データ」から作り直した。数値（価格・便・時刻・予算）は BRIEF と同じ。文言は短い語で新しく書いたので、現行ページと違う言い回しがあれば教えてほしい。
2. **予約番号（［予約番号・非公開］）は載せていない。** 公開リポジトリと誰でも書けるストアに残すと、名字と組み合わせて予約の変更・取り消し画面に入られるおそれがあるため。「予約済み」のチップだけにした。必要なら編集モードからフライトの「状態」欄に書き足せる。
3. **BRIEF にない短い補足を足した（すべて編集で直せる）**: 移動時間の目安（タクシー 約20分、徒歩 約5分／10分／15分、ピークトラム 約10分、MTR 約1時間）、ホテル・スポットのひとこと（運河とゴンドラ、波模様の石畳 など）、時刻ラベル（午前・午後・夕方・夜）、にぎわいエリアの性格（世界遺産・石畳、ネオン・屋台 など）。導線図に所要時間を描くために必要だった。
4. **静止画スナップショットのフォールバック**は、元画像が取れなかったので入れていない。タイルが読めないときは案内文と ↗（Googleマップ）で代わりにした。
5. **npoint の作り方**: BRIEF の `POST https://api.npoint.io/` は 500 を返した。npoint のサイトが使っている `POST https://www.npoint.io/documents` で作り、読み書きは BRIEF どおり `api.npoint.io/<id>`（GET/POST、CORS 許可あり）。疎通確認のための使い捨て bin（`e7e78c92dbb819d25912`、中身はテスト値だけ）が1つ残っている。アカウントがないと消せないが、害はない。
6. スタンフォード・ヒルビューの写真は Commons にホテル自体の写真がなかったため、ホテルがある天文台道とナッツフォード・テラス（周辺の飲み屋街）の写真にした。ホテル公式サイトの写真は、公開リポジトリに入れると著作権上の問題があるので使っていない。

## 残課題・注意
- **誰でも書ける＝誰でも消せる。** URL を知っている人は全データを書き換えられ、npoint 側に履歴はない。ページは端末に前回のデータを持っているが、自動で戻す仕組みはない。必要なら「バックアップを定期保存するボタン」や、GitHub Actions で bin を毎日リポジトリに保存する仕組みを足せる。
- 同時編集: 保存直前に最新を読み直すので、別々の項目の編集は両方残る。ただし同じ1秒の間に2人が保存すると、後の保存が勝つ。
- フォントは Google Fonts（Zen Kaku Gothic New / DM Sans）を読み込む。届かない環境ではシステムフォントで表示される。
- OSM 標準タイルと Nominatim は無料の公共サービス。4人で使う分には問題ないが、大量アクセス向けではない。
- 旧 Muse ページの URL からこのページへの誘導（リンク追加など）はまだしていない。共有 URL を切り替える手順は Muse 側で決めてほしい。

## 写真一覧（すべて Wikimedia Commons）
「予備」は今の画面には出ていないが、その名前の場所（コタイ・港珠澳大橋・フェリー）を予定に追加すると自動で使われる。
| 対象 | ファイル | 作者 | ライセンス | 元ページ |
|---|---|---|---|---|
| ベネチアン・マカオ | venetian-1.jpg | Syced | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Venetian_(98716).jpg) |
| ベネチアン・マカオ | venetian-2.jpg | lienyuan lee | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Grand_Canal_Shoppes_-_panoramio.jpg) |
| ベネチアン・マカオ | venetian-3.jpg | lienyuan lee | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Grand_Canal_Shoppes_%E5%A4%A7%E9%81%8B%E6%B2%B3%E5%95%86%E5%BA%97%E8%A1%97_-_panoramio_(1).jpg) |
| パリジャン・マカオ | parisian-1.jpg | Ngchikit | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Parisian_Macao.jpg) |
| パリジャン・マカオ | parisian-2.jpg | LN9267 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Parisian_Macao_12-04-2026(1).jpg) |
| パリジャン・マカオ | parisian-3.jpg | Boulicsohong | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:MC_%E6%BE%B3%E9%96%80_Macau_%E8%B7%AF%E6%B0%B9%E5%9F%8E_Cotai_%E6%BE%B3%E9%96%80%E5%B7%B4%E9%BB%8E%E4%BA%BA_The_Parisian_Macao_%E6%BE%B3%E9%96%80%E5%B7%B4%E9%BB%8E%E5%9F%83%E8%8F%B2%E7%88%BE%E9%90%B5%E5%A1%94_Eiffel_Tower_Nov_2016_SSG_04.jpg) |
| スタンフォード・ヒルビュー（周辺: 天文台道・ナッツフォード） | stanford-1.jpg | Wpcpey | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Observatory_Road_201603.jpg) |
| スタンフォード・ヒルビュー（周辺: 天文台道・ナッツフォード） | stanford-2.jpg | Wing1990hk | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Knutsford_Terrace_201007.jpg) |
| スタンフォード・ヒルビュー（周辺: 天文台道・ナッツフォード） | stanford-3.jpg | Bananasims | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Knutsford_Steps.jpg) |
| リーガル九龍 | regal-1.jpg | Wpcpey | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Regal_Kowloon_Hotel_202009.jpg) |
| リーガル九龍 | regal-2.jpg | Wpcpey | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Regal_Kowloon_Hotel_Hotel_lobby_202011.jpg) |
| リーガル九龍 | regal-3.jpg | Laoushenpbooi | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:HK_TST_East_%E9%A6%99%E6%B8%AF%E5%AF%8C%E8%B1%AA%E4%B9%9D%E9%BE%8D%E9%85%92%E5%BA%97_Regal_Kowloon_Hotel_lobby_interior_stairs_Feb-2013.JPG) |
| セナド広場 | senado-1.jpg | The Red Hat of Pat Ferrick at English Wikipedia | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Macau_Senate_Square_at_Night.jpg) |
| セナド広場 | senado-2.jpg | Bahnfrend | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Largo_do_Senado,_2023_(01).jpg) |
| セナド広場 | senado-3.jpg | Chris Brown | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Senado_Square_(47620936).jpeg) |
| 聖ポール天主堂跡 | stpaul-1.jpg | Brenden Brain | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ruins_Of_St_Paul%27s_Cathedral,_Macau.jpg) |
| 聖ポール天主堂跡 | stpaul-2.jpg | Michal Osmenda from Brussels, Belgium | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Ruins_of_St._Pauls,_Macau_(6847680308).jpg) |
| 聖ポール天主堂跡 | stpaul-3.jpg | yeowatzup | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ruins_of_St_Pauls,_Macau_(2051952763).jpg) |
| タイパ村 | taipa-1.jpg | rheins | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E6%B0%B9%E4%BB%94%E6%9D%91_-_Taipa_Village_-_2016.06_-_panoramio.jpg) |
| タイパ村 | taipa-2.jpg | LN9267 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Vila_da_Taipa_13-02-2023(1).jpg) |
| タイパ村 | taipa-3.jpg | Kamfutiam Georgez | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:MC_%E6%BE%B3%E9%96%80_Macau_%E6%B0%B9%E4%BB%94_Taipa_tour_%E5%AE%98%E4%B9%9F%E8%A1%97_Rua_do_Cunha_shop_night_November_2023_R12S_01.jpg) |
| ビクトリアピーク | peak-1.jpg | Base64, retouched by CarolSpears | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hong_Kong_Night_Skyline.jpg) |
| ビクトリアピーク | peak-2.jpg | This photo was taken by Anton Zelenov.
Please credit this with : Photo : Anton Z | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:HongKong_view_from_Victoria_Peak.jpg) |
| ビクトリアピーク | peak-3.jpg | Ank Kumar | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:The_Peak_Tram,_Hong_Kong_(Ank_Kumar)_03.jpg) |
| 中環 | central-1.jpg | Lawrence W.K. Ho | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hong_Kong_night_skyline_(central)_2013-11-25.jpg) |
| 中環 | central-2.jpg | LAUD Freiman Aldopoilslmy | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:202105_Hong_Kong_Tramways_148_at_Des_Voeux_Road_Central,_Sheung_Wan.jpg) |
| 中環 | central-3.jpg | xiquinhosilva | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hong_Kong_Skyline_20180529.jpg) |
| 蘭桂坊 | lkf-1.jpg | SOJackieHO | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:HK_Central_Lan_Kwai_Fong_Bar_nite_a.jpg) |
| 蘭桂坊 | lkf-2.jpg | LN9267 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Lan_Kwai_Fong_27-12-2023(5).jpg) |
| 蘭桂坊 | lkf-3.jpg | LN9267 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Lan_Kwai_Fong_27-12-2023(7).jpg) |
| 天壇大仏 | buddha-1.jpg | Béria Lima de Rodríguez | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Tian_Tan_Buddha_by_Beria.jpg) |
| 天壇大仏 | buddha-2.jpg | Huangdan2060 | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Tian_Tan_Buddha_2023081302.jpg) |
| 天壇大仏 | buddha-3.jpg | Dinkun Chen | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:AT_NGONG_PING_360_CABIE_CAR_SEE_HONG_KONG_SKYLINE.jpg) |
| 廟街夜市 | temple-1.jpg | Diego Delso | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mercado_en_Temple_St.,_Hong_Kong,_2013-08-11,_DD_01.JPG) |
| 廟街夜市 | temple-2.jpg | Deror_avi | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hong_Kong_Temple_Street_night_market_IMG_4777.JPG) |
| 廟街夜市 | temple-3.jpg | Jan Bockaert | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:2015-01-22_Temple_Street,_Hong_Kong.jpg) |
| 旺角 | mongkok-1.jpg | Benh LIEU SONG from Torcy, France | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mong_Kok_Neon_Signs_Night_(48127904386).jpg) |
| 旺角 | mongkok-2.jpg | See-ming Lee | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E9%A6%99%E6%B8%AF%E9%9C%93%E8%99%B9%E7%87%88%E6%8B%9B%E7%89%8C_Hong_Kong_Neon_Lights_%E7%A0%B5%E8%98%AD%E8%A1%97_Portland_Street_%E6%97%BA%E8%A7%92_Mong_Kok,_2008.jpg) |
| 旺角 | mongkok-3.jpg | Photo by TonySKTO | CC BY-SA 2.5 | [Commons](https://commons.wikimedia.org/wiki/File:Kowloon_Tung_Choi_Street.jpg) |
| 尖沙咀・ビクトリアハーバー | tst-1.jpg | Daniel Case | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hong_Kong_Central_skyline_by_night_from_Tsim_Sha_Tsui.jpg) |
| 尖沙咀・ビクトリアハーバー | tst-2.jpg | Comma Papana BS200 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:HK_TST_%E5%B0%96%E6%B2%99%E5%92%80_Tsim_Sha_Tsui_front_square_Harbour_City_night_view_Victoria_Harbour_near_Star_Ferry_Piers_July_2020_SS2_01.jpg) |
| 尖沙咀・ビクトリアハーバー | tst-3.jpg | Bahnfrend | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:View_from_Avenue_of_Stars,_Hong_Kong,_2006_(02).jpg) |
| コタイ（予備） | cotai-1.jpg | travel oriented from Manila, Philippines | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Macau_Cotai_Strip_(12469090953).jpg) |
| コタイ（予備） | cotai-2.jpg | Hoskoamingwia | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:MC_%E6%BE%B3%E9%96%80_Macau_%E8%B7%AF%E6%B0%B9%E5%9F%8E_Cotai_Strip_view_Sands_Cotai_Central_Conrad_Sheraton_Grand_n_Holiday_Inn_Hotel_Macao_facades_Nov_2016_DSC.jpg) |
| 飲茶 | dimsum-1.jpg | cattan2011 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Dim_sum_city_-_Hong_Kong.jpg) |
| 飲茶 | dimsum-2.jpg | Peachyeung316 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Simple_one_person_of_Yum_Cha_in_the_Chinese_Restaurant_at_Tsuen_Wan.jpg) |
| 飲茶 | dimsum-3.jpg | Infomofo from (optional) | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Yumcha_Dining.jpg) |
| 港珠澳大橋（予備） | hzmb-1.jpg | N509FZ | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:West_section_of_Hong_Kong-Zhuhai-Macau_Bridge_(20180902174105).jpg) |
| 港珠澳大橋（予備） | hzmb-2.jpg | LN9267 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:VR6129_Hong_Kong-Zhuhai-Macau_Bridge_Shuttle_Bus_09-02-2023.jpg) |
| 港珠澳大橋（予備） | hzmb-3.jpg | JULIANISME | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:View_of_the_Hong_Kong-Zhuhai-Macao_Bridge_West_Section_from_Zhuhai_Qingl%C3%BC_South_Road_20250130-2.jpg) |
| フェリー（予備） | ferry-1.jpg | Daniel Case | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Cotai_Water_Jet_boat_in_Hong_Kong_harbor.jpg) |
| フェリー（予備） | ferry-2.jpg | T1NH0 (talk) | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Cotai_Jet_-_Marco_Polo.JPG) |
| フェリー（予備） | ferry-3.jpg | Seader | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Turbojet_Hong_Kong_-_Macau_in_Macau.jpg) |
| 香港空港 | airport-1.jpg | Diego Delso | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Aeropuerto_de_Hong_Kong,_2013-08-13,_DD_14.JPG) |
| 香港空港 | airport-2.jpg | LN9267 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Sunset_in_Hong_Kong_International_Airport_02-11-2024.jpg) |

---

# 追記: FOLLOWUP-3 / FOLLOWUP-4（合言葉ゲート・予約番号・project/）

実施: 2026-12-06 / 担当: Claude Code（Opus 5.5）。前セッションが途中で終了したため、未コミットの途中経過（ゲート実装・新ストア）を確認して引き継いだ。
コミット: `2b32a21`（fuukanoo/hk-macau-trip main）。公開 URL は変わらず https://fuukanoo.github.io/hk-macau-trip/

## やったこと
- **合言葉ゲート**: 入口に「日付＋旅タイトル＋入力欄1つ＋→ボタン」だけの画面。誤入力は欄が左右に震えて「ちがいます」。合言葉は SHA-256 で照合（平文はソースに置かない）。通ったら鍵を localStorage に覚え、次回からは入力なし。通るまでは端末キャッシュもストアも読まない（自動テストで通信 0 件を確認）。
  - 手本: macOS のログイン画面（入力欄＋右端の丸い→、誤入力で震える）。色は紙・インクネイビー・朱赤。
- **ストアの場所を隠した**: 旧 bin の id は公開リポジトリ（README と過去のコミット）に出ていたため、ゲートだけでは予約番号が丸見えになる。新しい bin（前セッションで作成済み、中身は旧 bin＋予約番号）に移し、その id を合言葉から作った鍵で AES-GCM 暗号化して `app.js` に置いた。id の場所は文書にも書いていない（`project/tools/store-id.mjs open` で取り出せる）。
- **予約番号の復帰**: HX607 の搭乗券の下に「予約番号 ［予約番号］」。データ側の項目（`flights[].pnr`）で、編集シートから変更・削除できる。公開される `seed.js` には入れていない（ストアにだけある）。
  - 手本: Apple Wallet の搭乗券（左にラベル、右に太字の値）。
  - 表示用フォント（DM Sans）では数字の 0 と英字の O が区別できなかったので、0 だけ等幅フォントの斜線つき 0 にした。空港で打ち込むときの読み違い対策。
- **project/ 一式（FOLLOWUP-3 完遂）**: `HANDOVER.md`（入口）、`models.md`（手本ごと・画面ごとに何を取り入れたか。スクリーンショットは入れていない）、`photos-credits.md`（55枚）、`regenerate.md`（写真・ゲート・ストア・文書の作り直し方）、`docs/`（CONTEXT・BRIEF・FOLLOWUP-1〜7・REPORT の伏字版）、`tools/`（写真の取得スクリプトとストア id の暗号化ツール）。README からも案内した。
- **文書の伏字化**: 合言葉・予約番号・注文番号・eチケット番号・搭乗者のローマ字氏名・新しいストア id・収入・公開ページに出ていない名前（本人と2人）を置き換えた。置き換えルール自体が秘密を含むので、スクリプトはリポジトリの外（`webapp/tools/sanitize_docs.py`）に置き、置換後に秘密が1つでも残ると止まるようにした。コミット前にリポジトリ全体と全履歴を検索し、どれも 0 件だった。

## 検証（ヘッドレス Chromium、390×844 と 1280×860、ローカルと公開 URL の両方）
| 確認 | 結果 |
|---|---|
| 開くとゲートが出て、本体は見えない／ストアへの通信 0 件 | OK |
| 誤入力 → 「ちがいます」、入れない、ストア通信なし | OK |
| 正しい合言葉 → 本体が出て、ストアを取得 | OK |
| HX607 にだけ予約番号が出る | OK |
| 再読み込みでゲートが出ず、すぐ本体 | OK |
| 編集: スポット追加 → 保存（POST）→ 別ブラウザで合言葉を入れて見える → 削除 | OK |
| JS エラー | なし |
| 後片付け | テストで足したデータは削除。ストアはテスト前と完全に同じ |

公開 URL ではデプロイ直後の1回目だけ、PC の「合言葉→ゲートが消える」の判定が時間切れになった。その後の診断と再実行では再現せず（ローカルも公開も正常）、CDN が新旧ファイルを混ぜて返した時間帯に当たったと見ている。最終実行は全 31 項目が合格。

## Muse に確認してほしい点
1. **今の合言葉は短く、推測もされやすい。** ハッシュは公開されているので、短い合言葉は総当たりで数秒〜数分で割れる。割れるとストアの場所が分かり、予約番号が読める。さらに CONTEXT にあるとおり、合言葉が LINE グループ名と同じなので、グループを知っている人なら推測できる。FOLLOWUP-5 で eチケット番号や搭乗者の氏名を入れる前に、**長めの合言葉（目安12文字以上、グループ名と無関係）に替えることを勧める**。替え方は `project/regenerate.md`（`store-id.mjs seal` の出力を貼るだけ。全員1回だけ入力し直し）。
2. **ゲートの外から読めるもの**: `seed.js`・`places.js`・写真はソースとして誰でも取得できる（予約番号は入っていない）。FOLLOWUP-5 の情報も必ずストア側にだけ入れる前提で実装する。
3. **旧 bin（993cacd…）は残している。** 予約番号は入っておらず、中身は以前から公開されていた範囲。古い版のページを開いたままの端末がそこへ保存する可能性があるので、上書き・空にはしていない。不要になったら空にしてよいか判断してほしい。
4. AGENTS.md への追記は前回と同じく権限がなく、メモリに残した（push は `gh auth setup-git` で通るようになった）。

## 追記: FOLLOWUP-8（合言葉の表示/非表示）
- ゲートの入力欄の右端に目のアイコン（手本: Google ログインのパスワード欄）。タップで伏字⇔表示、aria-label も切り替え。説明文は足していない。ローカルと公開 URL で切り替えを自動テストで確認。完了マーカー（RUN-DONE）は起動時に指定された名前がこのセッションに渡っていなかったため作っていない。

---

# 追記: FOLLOWUP-5（予約情報の全集約・空港モード・搭乗券）／FOLLOWUP-8 残件（写真の左右送り）

実施: 2026-12-06 / 担当: Claude Code（Opus 5.5）。
コミット: `722541e`（写真の送り）、`c8b9e3b`（フライト詳細・空港モード・搭乗券）、`f2e0aff`（手本メモ）、`2cab9fd`（編集フォームの修正）、ほかに今回の REPORT 反映。公開 URL は変わらず https://fuukanoo.github.io/hk-macau-trip/

前のセッションが実装とストアへの投入まで済ませ、検証と報告の前に使用上限で止まっていた。今回はコードと共有ストアの中身を確認し、公開 URL で検証して、この報告を書いた。

## やったこと
| 画面 | 手本 | 中身 |
|---|---|---|
| フライト詳細 | Apple Wallet の搭乗券（表と裏） | 搭乗券カードをタップで開く（場所パネルと同じシート）。予約番号を特大で表示し、コピーボタンを付けた。チェックインは開始日時、状態（あとN日／受付中／締切）、公式ページへの大きなボタン。搭乗者ごとの eチケット番号。注文番号・運賃・クラス・手荷物・座席・機内食・有効期限・支払額（合計と1人分）・購入者。料金内訳（開閉式）、注意、公式リンク5件 |
| 空港モード | Apple Wallet の搭乗券の全画面 | 搭乗者をタップすると白地の全画面になる。氏名、eチケット番号と予約番号を特大で表示（コピー可）。上のチップで人を切り替えられる。画面は消えないようにした（Wake Lock。明るさは Web からは変えられない）。搭乗券がまだない間は「予約管理を開く」「チェックイン」の大ボタンを出す |
| しおりのフライト | Google カレンダー／TripIt の当日の先頭 | その日のフライトを搭乗券の小型版でしおりの先頭に出す。人のチップから直接空港モードに入れる（しおりを開く → 人 → 全画面） |
| 搭乗券画像 | （空港モードの一部） | 「搭乗券を追加」でスクリーンショットを選ぶと、端末で縮小（長辺1600px・450KB以下）し、ランダムな鍵で暗号化して保存する。保存先は画像1枚ごとの別の npoint bin で、共有ストアには場所と鍵だけを入れる。端末にも取っておくので、空港で電波が弱くても出せる。差し替えと削除もできる |
| 写真の左右送り | Google フォト（PC）／Airbnb の写真ビューア | 拡大表示の左右に丸い ‹ › を常に表示する。端では薄くして押せない。←/→ キーでも送れる。スワイプは従来どおり。写真が1枚なら矢印は出さない。「2 / 2」の表示は維持 |

- **データの置き場**: 予約番号・注文番号・eチケット番号・氏名・予約管理の直リンク（氏名入り）は共有ストアにだけ入れた。`seed.js` などの公開ソースとリポジトリの全履歴を検索し、どれも 0 件だった。
- **実データ**: HX607 はメールの内容をすべて入れた。UO652 と HX617 は予約番号と eチケット番号が空欄で、「要追加」と表示される。編集モードの「予約」「搭乗者」から岡崎が足せる。
- **チェックイン開始**: HX607 は 3/8(月) 09:05 日本時間、HX617 は 3/8(月) 09:50 日本時間。UO652 は「3/12(金) 14:55 香港時間（日本 15:55）」と、香港時間に日本時間を添えて出す。
- **ホテル**: 予約が決まったら、予約先・予約番号・予約管理 URL を入れられる欄を付けた。入れるとホテルのパネルに予約番号（コピー可）と予約管理ボタンが出る。

## 検証（公開 URL、ヘッドレス Chromium、390×844 と 1280×860）
全 72 項目合格。
| 確認 | 結果 |
|---|---|
| 合言葉 → 共有ストアの読み込み | OK |
| HX607 の詳細: 予約番号、3人の eチケット番号と氏名、注文番号・運賃・手荷物・座席・機内食・有効期限、支払額 ¥100,500 / ¥33,500 | OK |
| 料金内訳（7項目、合計 ¥33,500）、注意4件（購入カードを含む）、公式リンク5件 | OK |
| 予約番号のコピー（クリップボードの中身 = ［予約番号・非公開］） | OK |
| チェックインのボタン → 香港航空公式、予約管理 → 注文を直接開くリンク、UO652 のチェックイン → HK Express | OK |
| 空港モード: 氏名、特大の番号2つ、eチケット番号のコピー、人の切り替え、閉じる | OK |
| 搭乗券: 登録 → 全画面に表示 → 別のブラウザでも復号して表示 → 削除 | OK |
| 搭乗券の最悪ケース（1170×2532 のノイズ画像）: 365KB に縮小して保存・復号できた | OK |
| UO652 と HX617 の予約番号が「要追加」 | OK |
| 時計を 3/10 にすると、しおりの先頭に HX607 と HX617 が出る。人のチップ → 空港モード | OK |
| 編集フォーム: 予約（予約番号・注文番号入り）、注意・料金・公式（1行1件）、搭乗者（呼び名・氏名・eチケット・座席） | OK |
| 写真の拡大: 矢印2つが常に表示される、端の矢印は無効、› で次へ、←/→ キー、スワイプで枚数表示が追従、1枚なら矢印なし、写真が表示される | OK |
| JS エラー | なし |
| 後片付け | テストで登録した搭乗券は削除し、画像の bin は空にした。共有ストアはテスト前と同じ（`updatedAt` 以外は一致） |

## 「このサイトで全部わかる」の点検（足りないもの）
1. **UO652（帰り）の予約番号と4人の eチケット番号**: 岡崎の手元のメールにある。入れれば空港モードがそのまま使える。
2. **HX617（岡崎の行き）の予約番号・eチケット番号・ローマ字氏名**: 同じく岡崎から。
3. **ホテル**: 予約が決まり次第、予約先・予約番号・予約管理 URL を入れる（欄はある）。予約確認メールが来たら hk-trip-mail-watch 経由で入れる運用。
4. **マカオ→香港の移動（フェリー／バス）、ベネチアンのゴンドラなど現地で予約するもの**: しおりの予定にはあるが、予約番号やチケットの置き場はない。前売りで買うなら、予定の項目に予約番号欄を足すかを判断してほしい。
5. **搭乗券の QR**: チェックイン開始（3/8〜）後に各自が登録する。登録方法はフライト詳細 → 人 → 「搭乗券を追加」。
6. Walica、日程、フライト、ホテル候補はそろっている。

## 判断してほしいこと
1. **合言葉をまだ替えていない（優先度が上がった）。** 共有ストアには eチケット番号と搭乗者の氏名も入った。合言葉は短く LINE グループ名と同じで、照合用のハッシュも公開されているので、総当たりや推測で割られるとこれらが読める。12文字以上でグループ名と無関係なものに替えることを強く勧める。手順は `project/regenerate.md` にあり、全員が1回入力し直すだけ。
2. **搭乗券画像の置き場**: 共有ストアには入れず、画像ごとに別の bin に置いた（本体を重くしないため。最悪ケースでも 365KB で保存できた）。画像は暗号化していて、鍵は合言葉の内側の共有ストアにある。この方式でよいか確認してほしい。
3. **チェックインの締切**: HX617 は HX607 と同じ「出発90分前」を仮で入れた。UO652 は公式案内どおり75分前。違えば編集で直せる。

---

# 追記: FOLLOWUP-6（当日の流れ・事前準備・座席/ゲート・通貨換算）＋価格タグ修正

実施: 2026-12-06 / 担当: Claude Code（Opus 5.5）。公開 URL: https://fuukanoo.github.io/hk-macau-trip/
コミット（工程ごと）: `5b0153f` 価格タグ → `e1555f9` 座席・搭乗口と換算の骨組み → `f16b0b8` 移動の運賃を円で併記・換算の仕上げ → `f6d193c` 当日の流れ・大橋バス・空港への行き方・事前準備 → `28662d3` 「いま」の段を現地時刻で判定 → `1ddac6c` 為替の起動時更新をストア取得と並行に → 手本メモ追記。前のセッションが実装途中で使用上限に達したため、今回は残りの修正・検証・報告を行った。

## やったこと
| 項目 | 手本 | 中身 |
|---|---|---|
| 先行修正: 宿の価格タグ | Airbnb 地図の価格ピル | ベッドのアイコン＋「宿 ¥…/人」。素の金額タグはゼロ。場所パネルの副題も「宿 ¥…/人（N泊分）」 |
| 費用は円 | — | 一覧（しおり・Step・行き方比較）は円だけ。現地通貨（HK$/MOP）とレート・取得日は場所パネルの詳細にだけ併記 |
| A/B 当日の流れ（行き 11段・帰り 8段） | Google マップの経路案内ステップ（＋ANA/JAL アプリの当日表示） | 時刻＋場所＋やること1行＋持ち物＋円。当日は「いま」の段を強調（現地時刻で判定。端末の時間帯に左右されない） |
| B 空港への行き方 | Google マップの経路候補リスト | A21 バス（推奨・乗り換えなし・最安・T2 前に着く）／エアポートエクスプレス／タクシーを比較。乗り場は地図で |
| C 港珠澳大橋バス | Google 検索の強調スニペット | 結論「予約なしで大丈夫」（24時間・5〜15分おき・窓口と券売機で当日購入）＋運賃（昼/深夜）＋前売りの公式先 |
| D 事前準備（計画タブ、13項目） | Google トラベルのチェックリスト＋Airbnb の旅程 | 手続き・アプリ（公式ストアリンク）・通信・お金。チェックは各自の端末に保存 |
| E1 座席・搭乗口 | Apple Wallet／Google Wallet の GATE・SEAT 段 | 搭乗者ごとの欄。フライト詳細と空港モード全画面に表示。空欄は「当日表示で確認」「チェックイン後」 |
| E2 通貨換算 | Google 検索の通貨換算カード（＋XE） | HK$/MOP 切替、金額チップ 10/50/100/500/1000、現地⇔円の双方向入力。レートは open.er-api.com（予備: fawazahmed0 currency-api、どちらもキー不要・CORS可）。取れないときは「保存済みレート · 取得日」。画面左上の「換算」ボタンからいつでも開ける |

手本の詳細は `project/models.md` に追記（スクリーンショットは入れていない）。

## 出典（一次情報）
各 Step・比較の数字は `guide.js` の `window.SRC` に紐づけ、画面にも出典リンクとして出している。主なもの:
- 成田 香港航空（T1 北ウイング 4F）https://www.narita-airport.jp/ja/flight/airline-search/CRK/ ／ 香港エクスプレス（T2）https://www.narita-airport.jp/ja/flight/airline-search/HKE/ ／ 電車 https://www.narita-airport.jp/ja/access/train/
- 香港航空 手荷物7kg・OLCI の無料座席（2025-05-01 発表）https://jp.prnasia.com/story/125302320-3.shtml ／ 手荷物の制限 https://content.hongkongairlines.com/ja_JP/fly-with-us/baggage/baggage-restriction
- HK Express チェックイン https://www.hkexpress.com/en-hk/travel-help/check-in-guide ／ T2 移転 https://www.hkexpress.com/en-hk/travel-help/hk-express-has-relocated-to-terminal-2-at-hong-kong-international-airport ／ 機内持ち込み https://www.hkexpress.com/en-hk/plan-your-trip/baggage/carry-on-baggage ／ 受託 https://www.hkexpress.com/en-hk/plan-your-trip/baggage/checked-baggage ／ 座席 https://www.hkexpress.com/en-hk/plan-your-trip/seats
- 香港空港 T2 出発施設 https://www.hongkongairport.com/en/media-centre/news-stories-updates/HKIA_T2_Departure
- 運輸署 大橋香港口岸へのアクセス https://www.td.gov.hk/en/transport_in_hong_kong/land_based_cross_boundary_transport/access_to_hzmb_hong_kong_port/index.html ／ 路線・運賃データ https://data.gov.hk/en-data/dataset/hk-td-tis_23-routes-fares-xml ／ タクシー料金 https://www.td.gov.hk/en/transport_in_hong_kong/public_transport/taxi/taxi_fare_of_hong_kong/index.html
- マカオ交通局 港澳シャトルバス https://www.dsat.gov.mo/hzmb/bus_mac_hk.aspx?lang=en ／ 利用ガイド https://www.dsat.gov.mo/hzmb/pdf/HZMB_userguide.pdf ／ 運営会社 https://www.hzmbus.com/
- ベネチアン無料シャトル https://assets.sandsresortsmacao.cn/content/getting-here/vm/vm_bus-schedule_en.jpg
- MTR 運賃 https://www.mtr.com.hk/en/customer/tickets/tf_index.html ／ 時刻表 https://www.mtr.com.hk/en/customer/services/timetable_index.html
- 為替: https://open.er-api.com/v6/latest/JPY（同梱の初期値 1HK$=20.51円・1MOP=19.92円、2026-12-05）
- 移動の運賃（フェリー・ピークトラム等）の出典は各項目の詳細に記載（`tools/f6_store_patch.py` の注記と同じ）

断定していないもの: UO の機内持ち込み個数（運賃タイプで変わるため「合計7kg」のみ）、A21 の所要（目安）、タクシー料金（概算）、「頃」つきの時刻。

## 検証（公開 URL、ヘッドレス Chromium、390×844 と 1280×860）
41 項目すべて合格。
| 確認 | 結果 |
|---|---|
| 模式図の価格タグ「宿 ¥15,877/人」、素の金額タグ 0、一覧の現地通貨表記 0 | OK |
| 事前準備 13項目、公式ストアリンク 8件、チェックの切替 | OK |
| 当日の流れ: 行き 11段・帰り 8段、円表記、搭乗口の段に「当日表示で確認」 | OK |
| 座席・搭乗口: 空欄表示 → 値（端末内だけで 32A / 64 を入れて描画。保存はしていない）がフライト詳細と空港モード全画面に表示 | OK |
| 換算（オンライン）: HK$100 = 2,051円、「12/5 更新 · open.er-api.com」、MOP 切替 | OK |
| 換算（レート API 遮断）: 「保存済みレート · 12/5」で換算できる | OK |
| JS エラー | なし |
| 共有ストアへの書き込み | なし（検証で変更していない） |

途中で見つけた不具合: 起動時の為替更新がストアの取得（応答に約9秒かかることがある）を待ってから走っていたため、その間に換算を開くと古いレートのままだった。並行に走るよう修正（`1ddac6c`）。

秘密の確認: 合言葉・予約番号などはリポジトリの全履歴で 0 件（予約情報は従来どおり共有ストアにだけある）。

## 判断してほしいこと
1. 合言葉の変更（前回からの継続。まだ短いまま）。
2. 帰りの UO652 の運賃タイプ（岡崎購入分）が分かれば、機内持ち込みの個数を断定表示に替える。

---

# 追記: FOLLOWUP-7（実体験リサーチ＋「検討」タブ＋価格帯相場）

実施: 2026-12-06 / 担当: Claude Code（Opus 5.5）。公開 URL: https://fuukanoo.github.io/hk-macau-trip/#review
コミット: research/（別リポジトリ）`bbfb520` ブリーフ → `cc67ddd` マカオのスポット → `dee9780` グルメ → `ab4e60d` ホテル → `6befed4` 移動 → `e1f61eb` 出典一覧（香港のスポットは `dee9780` に同梱）。site/ `8037586` 検討タブ本体 → `39b7b47` 候補の写真・手本メモ。前半（リサーチ）は前のセッションで終わっており、今回はサイトへの組み込み・写真・検証を行った。

## リサーチ（research/）
- 領域別ノート: `hotels.md` / `spots-macau.md` / `spots-hk.md` / `food.md` / `transport.md`、各 `.json`（サイト用）、各 `sources-<領域>.md`、全体の `sources.md`。
- 候補 **72件**（ホテル8・スポット30・グルメ17・移動17）。各候補に判定（◎○△×）＋理由、向いている点・注意点、所要・ベスト時間帯・払い方、費用と体験（1人あたり円＋現地通貨の原額＋出典）、実体験の声（出典つき）。

### 実際に本文を読んで使った出典（媒体別）
| youtube | x | tiktok | instagram | note | ブログ | web記事（二次） | 公式 | 計 |
|---|---|---|---|---|---|---|---|---|
| 14 | 0 | 0 | 0 | 30 | 91 | 46 | 14 | **195** |

うち候補から参照している 173件をサイトに載せた。

### 到達できなかった範囲（正直に）
- **X: 0件。** 個別投稿は HTTP 402 で本文を開けなかった。
- **TikTok・Instagram: 0件。** 個別投稿に到達できなかった。
- **YouTube:** 字幕・本編を読めたものはほぼなく、多くは動画ページの説明欄・チャプターまで。そのものは出典の要約に「説明欄のみ確認」と書いている。
- 到達できなかった URL は計 74件。理由つきで各 `sources-*.md` と JSON の `unreachable` に記録。読んでいないものは要約に使っていない。
- 料金を確かめられなかった候補（ダンシングウォーター、スタジオシティ、パークホテル、オーストラリア牛奶公司など）は「未確認」と表示し、金額を作っていない。

## サイト（検討タブ）と手本
置き場所は計画としおりの間の独立タブ「検討」（手本: Wanderlog の Explore タブ＋Airbnb のウィッシュリスト）。画面ごとの手本は `project/models.md` に追記した。
| 部品 | 手本 | 再現した内容 |
|---|---|---|
| 一覧 | Airbnb ウィッシュリスト | カテゴリのチップ、都市ごとに2列の写真カード（スワイプ可）、左上に判定の丸、右上にステータス、下に費用1行・「3/12 に追加済み」 |
| ステータス | Notion のステータスプロパティ | 検討中／採用／見送りの3値。共有ストア（`picks`）に保存し全員に反映。見送りは灰色、採用は上へ |
| 比較 | Airbnb のウィッシュリスト比較 | 「比べる」で候補を横に並べる表（判定・費用・所要・ベスト・払い方・向いている・注意）。行見出しは固定 |
| しおりへの反映 | Google トラベル「旅程に追加」 | 採用にするとその場で DAY1〜5 のチップが出て、1タップで追加／外す。ホテルは「今夜の宿にする」1ボタン |
| 出典 | X・note の埋め込みカード | 横スワイプの出典ストリップ。YouTube・X・TikTok・Instagram は公式埋め込みをタップしたときだけ読み込み、10秒で読めなければリンクカードに戻す。ブログ・note・記事はタイトル＋要約＋写真のリンクカード。PR には印 |
| 費用と体験 | Google マップの場所詳細の料金欄 | 場所パネルの中だけ。1人あたり円＋現地通貨の原額。一覧は1行まで |
| この日の目安 | Wanderlog の日ごとの予算 | しおりの日見出しの下に「この日の目安 ¥…/人（移動＋体験）」 |
| 並べ替え | iOS リマインダーの編集モード | 編集モードのときだけ各予定に ↑↓ |

補足:
- 既存のホテル・スポット・しおりの予定を開いたときも、対応する候補があれば場所パネルに「費用と体験」と「実体験の声と出典 N件」への入口が出る。
- もともとしおりにあった予定は、検討タブから外せない（消すのはしおりの編集で）。誤って消さないため。
- 写真: 72候補すべてに写真あり（Wikimedia Commons、ライセンスはフッターの出典一覧）。検索で拾った写真は一覧にして目で確認し、場所が違うもの・関係ないもの（会議室、工事現場、別のターミナルなど）を外して差し替えた。

## 検証（公開 URL、ヘッドレス Chromium、390×844 と 1280×860）
2サイズ×19項目＋埋め込みの3項目、すべて合格。共有ストアへの書き込みは検証中に横取りしており、本番データは変えていない。
| 確認 | 結果 |
|---|---|
| 72候補が表示され、写真がない候補 0 | OK |
| 詳細に費用と体験・出典カード | OK |
| 採用→日のチップ→しおりに追加、ストアの `picks` と予定に反映、一覧に「追加済み」 | OK |
| 比較シート（マカオのホテル4列） | OK |
| ホテルを「今夜の宿」に → しおりの今夜の宿が変わる（都市の本命は1つだけ） | OK |
| しおりの「この日の目安」・予定の体験費 | OK |
| 編集モードの並べ替え | OK |
| 埋め込みは開く前に iframe 0、開くと挿入 | OK |
| JS エラー | なし |

この検証環境からは YouTube の埋め込みが時間内に読み終わらなかった（プロキシ経由のため。ローカルでは読めた）。スマホの実機でも一度開いて確認してほしい。地図タイルもこの環境では読めないが、既存の動作と同じ。

## 判断してほしいこと
1. 検討タブを計画としおりの間に置いた。位置はこれでよいか。
2. X・TikTok・Instagram は今回1件も本文に到達できなかった。必要ならスマホで見つけた投稿の URL を送ってもらえれば、出典として埋め込める。
3. 合言葉の変更（前回からの継続）。
