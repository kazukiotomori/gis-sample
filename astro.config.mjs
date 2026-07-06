import { defineConfig } from 'astro/config';

// GitHub Pages（プロジェクトサイト）で公開する設定。
//   公開URL: https://<ユーザー名>.github.io/<リポジトリ名>/
//   下の site / base を自分のアカウント・リポジトリ名に合わせて書き換えてください。
// ※ ユーザーサイト（<ユーザー名>.github.io リポジトリ）で公開する場合は base を '/' にします。
export default defineConfig({
  site: 'https://kazukiotomori.github.io',
  base: '/gis-sample',
});
