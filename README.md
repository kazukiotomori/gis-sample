# ブラウザGIS教材（小・中・高）

Leaflet.js と Turf.js で動く、**ブラウザだけで完結するインタラクティブGIS教材**です。
上部のボタンで小学校・中学校・高校の3つのシナリオを切り替えられます。
Astro でビルドし、GitHub Pages に公開できます。

## 収録シナリオ

| モード | テーマ | 主な機能 | 使う技術 |
|--------|--------|----------|----------|
| 🏫 小学校 | 地域学習・防災マップ | 絵文字アイコン＋ポップアップ、地図クリックで気づきメモ、地図タイル切替 | `L.marker` / `L.divIcon` / `bindPopup` / `map.on('click')` |
| 🗺️ 中学校 | 階級区分図（コロプレス） | 統計値で自動色分け、ホバーで数値表示、透過度・しきい値スライダー | `L.geoJSON` / `style` / `mouseover` |
| 🛰️ 高校 | ハザード×施設の空間解析 | 川からのバッファ計算、浸水域内の施設を自動判定（赤/緑）、半径スライダー | **Turf.js** `buffer` / `booleanPointInPolygon` |

> **「グラスボックス」設計**：中学校の「しきい値」・高校の「バッファ半径」を動かすと、
> 地図の見え方や判定結果が即座に変わります。「数値をどこで区切るかで結論が変わる」ことを、
> コードの裏側と結びつけて体験できます。

## ローカルで動かす

```bash
npm install
npm run dev      # 開発サーバー（http://localhost:4321/gis/）
npm run build    # 本番ビルド（dist/ に出力）
npm run preview  # ビルド結果の確認
```

## GitHub Pages への公開

1. **`astro.config.mjs` を自分のリポジトリに合わせて編集**します。
   ```js
   site: 'https://<あなたのGitHubユーザー名>.github.io',
   base: '/<リポジトリ名>',   // 例：リポジトリ名が gis なら '/gis'
   ```
   ※ `<ユーザー名>.github.io` という名前のリポジトリで公開する場合は `base: '/'` にします。

2. このフォルダを **GitHub リポジトリのルート**として push します。
   ```bash
   git init
   git add .
   git commit -m "ブラウザGIS教材の初期実装"
   git branch -M main
   git remote add origin https://github.com/<ユーザー名>/<リポジトリ名>.git
   git push -u origin main
   ```

3. GitHub のリポジトリ → **Settings → Pages → Build and deployment** で、
   **Source** を **GitHub Actions** に設定します。

4. `main` ブランチへの push で `.github/workflows/deploy.yml` が自動実行され、
   `https://<ユーザー名>.github.io/<リポジトリ名>/` に公開されます。

## データについて

- 収録データは**すべてダミー（架空）**です（舞台：東京・飯田橋周辺）。
- 実際の授業では `src/scripts/data/sampleData.js` を、以下のオープンデータを
  GeoJSON 化して差し替えて使います。
  - 地図タイル・避難所：**国土地理院**（地理院タイル／指定緊急避難場所データ）
  - 境界データ・統計：**e-Stat**（政府統計の総合窓口）
  - 浸水想定区域・福祉施設：**国土数値情報**
- 地図タイルは利用者のブラウザから国土地理院サーバーに直接読み込まれます
  （オフライン環境では地図が表示されません）。出典表示は地理院タイルの利用規約で必須です。

## 構成

```
src/
├─ pages/index.astro          … 画面（上部の切替UI＋地図＋パネル）
├─ styles/global.css          … スタイル（レスポンシブ対応）
└─ scripts/
   ├─ app.js                  … 地図初期化・モード切替
   ├─ baseLayers.js           … 地理院タイルのベースマップ
   ├─ data/sampleData.js      … サンプルデータ（差し替え対象）
   └─ scenarios/
      ├─ elementary.js        … 小学校シナリオ
      ├─ middle.js            … 中学校シナリオ
      └─ high.js              … 高校シナリオ
```
