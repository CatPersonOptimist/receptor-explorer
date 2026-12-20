# CLAUDE.md — receptor-explorer

## 公開・デプロイ方針

- **サイトの公開は Vercel を使う。GitHub Pages は使わない。**
  これはこのリポジトリに限らず、オーナー（CatPersonOptimist）のサイト公開全般の既定方針。
  新しく静的サイトを作る場合も、`.github/workflows/deploy.yml` のような GitHub Pages 用
  ワークフローは作らず、Vercel 側のビルド（`npm run build` → `dist/`）に任せる。
- Vite の `base` は既定（`/`）のままにする。Pages 用のサブパス（`/<repo>/`）対応は入れない。
- 公開 URL が確定したら `index.html` の `og:url` / `og:image` を実 URL に合わせる。

## 開発フロー

- 作業ブランチ: `claude/<topic>`。`main` へは PR 経由。
- コミット前に必ず `npm run check`（`scripts/validate-data.mjs`）と `npm run build` を通す。
- `src/data/` を変更したら `src/data/drugs.js` の `DATA_VERSION` を上げる。
  上げないと利用者の localStorage に残った旧データが新しいデータを隠す。

## データの扱い

- Ki 値は**自動で書き換えない**。ChEMBL との照合（`npm run reconcile`）で差が出た項目は
  値を上書きせず、`src/data/chembl-check.json` 経由で UI に中央値・範囲・n を併記して
  アッセイ間変動として提示する。差分の採否は人間（精神科医である利用者）が判断する。
- 出典は `src/data/references.js` に集約し、PubMed で PMID を確認できないものは
  `unverified: true` を付けて UI 上で「PubMed 未確認」と表示する。
- 標的（`src/data/targets.js` の `TARGETS`）は**同じ family を連続して並べる**。
  マトリクスの family ヘッダが colSpan で描かれるため、飛び飛びだと表示が壊れる。

## 配色

- 強度（pKi）は明度 1 チャンネルのみで表す。青系ランプ＝作用を下げる（拮抗・逆作動・阻害）、
  橙系ランプ＝作用を上げる（作動・部分作動・遊離促進・PAM）。
- 作用の種類を色だけで区別しない。各セルに必ずテキストで作用名を書く。
