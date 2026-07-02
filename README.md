# 受容体プロファイル・エクスプローラー

向精神薬（抗精神病薬・抗うつ薬ほか）の受容体／トランスポーター結合プロファイルを可視化する静的サイト。

- **薬剤ビュー**：薬剤×標的の親和性マトリクス。色相＝機能方向（作動・拮抗・部分作動・逆作動・阻害）、濃淡＝親和性（pKi）。各薬剤の最高親和性からの相対で正規化（既定 2 桁以内、スライダーで調整可）。
- **受容体ビュー**：ある標的を「主に占拠する薬剤」を絶対 Ki 順にランキング。
- **データ更新**：JSON のエクスポート／インポート（ブラウザに永続保存）。恒久的に配布データを差し替える場合は `src/App.jsx` の `DEFAULT_DRUGS` を編集して再デプロイ。

Vite + React + Tailwind v4 の純粋な静的サイト（サーバー・バックエンド不要）。

---

## ローカルで動かす

Node.js（18 以上）が必要です。

```bash
npm install      # 依存関係のインストール（初回のみ）
npm run dev      # 開発サーバー起動 → 表示された http://localhost:5173 を開く
npm run build    # 本番ビルド（dist/ が生成される）
npm run preview  # ビルド結果をローカルで確認
```

---

## Vercel にデプロイする

非商用・個人利用なので無料の **Hobby プラン**で問題ありません。方法は 2 つ。

### 方法 A：GitHub 連携（推奨・自動デプロイ）

1. このフォルダを GitHub のリポジトリとして push する。
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin https://github.com/<ユーザー名>/<リポジトリ名>.git
   git push -u origin main
   ```
2. [vercel.com](https://vercel.com) にログイン →「Add New… → Project」→ 上記リポジトリを Import。
3. Vercel が Vite を自動検出する。設定はそのままで良い（必要なら手動で確認）:
   - **Framework Preset**: Vite
   - **Build Command**: `vite build`（既定）
   - **Output Directory**: `dist`（既定）
   - **Install Command**: `npm install`（既定）
4. 「Deploy」を押す。数十秒で `https://<プロジェクト名>.vercel.app` が発行される。
5. 以後は `git push` するたびに自動で再デプロイされる。

### 方法 B：Vercel CLI（GitHub を使わず直接）

```bash
npm i -g vercel      # 初回のみ
vercel               # 質問に答えるとプレビューURLが出る
vercel --prod        # 本番URLを発行
```

---

## プロジェクト数について（Hobby プラン）

Hobby の同時プロジェクト数の上限は時期により変動します。現在の使用数はダッシュボードの「Projects」一覧上部のカウントで確認できます。個人・非商用の静的サイトであれば、帯域（100 GB/月）を含め通常この用途で上限に達することはありません。

---

## データセットの構造

`src/App.jsx` 内、または エクスポートした JSON:

```jsonc
{
  "targets": [ { "id": "5-HT2A", "label": "5-HT2A", "family": "セロトニン" }, ... ],
  "drugs": [
    {
      "name": "Aripiprazole",
      "jp": "アリピプラゾール",
      "cls": "抗精神病薬 (SGA・DPA)",
      "binds": [
        ["D2", 0.34, "partial"],
        ["5-HT2A", 3.4, "antagonist"]
      ]
    }
  ]
}
```

- `binds` は `[標的ID, Ki(nM), 機能方向]` の配列。
- 機能方向は `antagonist` / `inverse` / `partial` / `agonist` / `inhibitor`。
- `targets` は省略可（既定の受容体パネルが使われる）。

---

## 出典・注意事項

- 結合親和性 Ki（nM）は NIMH-PDSP Ki Database（公有, pdsp.unc.edu）等の公表値を基準にした**参照近似値**。機能方向は IUPHAR/BPS Guide to PHARMACOLOGY と一次文献で補完。
- Ki は用量非依存の親和性であり、実際の受容体占拠率（脳内遊離濃度依存）とは一致しない。
- 値はアッセイ系・種で変動する。抗精神病薬の 5-HT2A「拮抗」の多くは機能的には逆作動。
- 気分安定薬・ベンゾジアゼピン系はモノアミン受容体パネルに乗らないため既定では非収載。
- 本ツールは教育・参照用途。処方判断は各薬剤の添付文書・最新ガイドラインを参照のこと。
