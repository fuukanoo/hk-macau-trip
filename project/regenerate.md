# 再生成手順

生成物はすべてリポジトリに入っているので、普段は作り直す必要はない。足すとき・作り直すときの手順。

## 写真（Wikimedia Commons）
1. 候補を探してコンタクトシートを作る（場所ごと）:
   `python3 -I project/tools/commons_candidates.py <作業dir>/cands <key> "<検索語1>" ["<検索語2>" ...]`
   → `<key>.json`（候補のメタデータ）と `<key>.jpg`（番号つき一覧画像）ができる。一覧画像を見て使う番号を決める。
2. `project/tools/fetch_photos.py` の `PICKS` に `<key>: [番号, ...]` を足す。
3. 取得・圧縮・出典の書き出し:
   `python3 -I project/tools/fetch_photos.py <作業dir>/cands .`
   → `assets/photos/<key>-N.jpg`（大）、`-s.jpg`（小）、`assets/photos/credits.json` を更新。
4. `places.js` の該当場所に写真キーを付ける。`project/photos-credits.md` を作り直す（credits.json から表にするだけ）。
- 必要なもの: Python 3 と Pillow。Commons の API には User-Agent が必須。

## 地図
- 静止画スナップショットは使っていない（Leaflet ＋ OSM タイルをその場で描く）。Leaflet は `assets/vendor/leaflet/` に同梱。
- 場所の座標は `places.js`。ライブラリにない場所は、編集で追加したときに Nominatim で一度だけ調べてデータ側に保存される。

## 合言葉ゲートとストア
- 合言葉の平文はどこにも置かない（リポジトリにも文書にも）。持ち主の手元の `.env`（`SITE_PASSPHRASE`）にだけある。
- `app.js` の `GATE.hash` は合言葉の SHA-256、`GATE.box` は共有ストア（npoint bin）の id を合言葉由来の鍵で AES-GCM 暗号化したもの。
- 合言葉やストアを替えるとき: `node project/tools/store-id.mjs seal <合言葉> <bin id>` の出力を `GATE.hash` / `GATE.box` に貼る。`open` で今の box からストア id を取り出せる。
- 合言葉を替えると、全員の端末に覚えた鍵が無効になり、次に開いたときにゲートが出る。
- 新しい bin は `POST https://www.npoint.io/documents` で作る（`api.npoint.io/` への POST は 500 になる）。読み書きは `api.npoint.io/<id>` の GET / POST。

## 文書（project/docs/）
- 原本は発注者のローカル環境にあり、合言葉・予約番号・搭乗者情報などが入っている。リポジトリには伏字化したコピーだけを入れる。
- 伏字化スクリプトは秘密の置換ルールを含むのでリポジトリに入れない（ローカルの `webapp/tools/sanitize_docs.py`）。コピー後に秘密の文字列が残っていると異常終了する。
