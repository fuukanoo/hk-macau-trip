# 香港・マカオ 4人旅（2027/3/10–3/14）

公開ページ: https://fuukanoo.github.io/hk-macau-trip/

入口の合言葉を一度入れれば（その端末は次回から入力不要）、左下の ✎ から4人とも追加・編集・削除できる旅ページ。

引き継ぎ資料は [`project/HANDOVER.md`](project/HANDOVER.md) から。

## 構成
| ファイル | 役割 |
|---|---|
| `index.html` | 骨組み（タブ・地図パネル・ボタン） |
| `app.js` | 描画・編集・保存・合言葉ゲート。先頭の `CONFIG` でデータストアを切り替える |
| `seed.js` | 初期データ。ストアに届かないときはこれ（または端末キャッシュ）で描画 |
| `places.js` | 場所ライブラリ（座標・写真キー・エリア）と「にぎわいエリア」の定義 |
| `style.css` | デザイン（紙の手帳の色 × Airbnb 的な写真カード） |
| `assets/photos/` | Wikimedia Commons の写真（圧縮済み）と `credits.json`（出典） |
| `assets/vendor/leaflet/` | Leaflet 1.9.4（同梱） |
| `project/` | 引き継ぎ資料（HANDOVER・手本メモ・出典・再生成手順・伏字化した指示書と REPORT）と作業スクリプト |

## 共有データ
- ストア: npoint.io（アカウント不要の JSON bin）
- bin の id は `app.js` の `GATE.box` に合言葉で暗号化して置いている（合言葉が通るまでストアには触れない）。GET で読み、POST で全体を置き換え
- 合言葉・ストアの差し替え方は `project/regenerate.md`
- 保存時は最新を読み直してから変更を当てて書き戻す（同時編集で他人の変更を消しにくくするため）
- ストアを替えるときは `app.js` の `CONFIG.store` と `STORES` に1つ足すだけ（jsonblob 用の実装例あり）

## データの形
`hotels[]`（name, city, area, nights, price, fav, memo）/ `spots[]`（name, area, memo）/ `days[]`（date, city, title, items[]: time, name, text, move）/ `flights[]` / `budget[]`（key, amount, approx, auto=本命ホテルの合計）/ `walica`

場所名が `places.js` のライブラリに一致すると、座標・写真・エリアが自動で付く。一致しない新しい場所は保存時に OpenStreetMap（Nominatim）で座標を一度だけ調べて保存する。

## 写真・地図の出典
写真は Wikimedia Commons（各ライセンス。一覧はページ末尾と `assets/photos/credits.json`）。地図 © OpenStreetMap contributors。
