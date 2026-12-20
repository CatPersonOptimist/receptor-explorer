# ChEMBL との照合結果

`npm run reconcile` で生成した、配布データの Ki と ChEMBL のヒト標的における Ki との突き合わせ。

- 標的は UniProt アクセッションで ChEMBL の標的に解決する。
- `standard_relation = "="`、単位 nM の Ki のみを採り、ChEMBL が転記ミス・著者誤りと
  注記したものは除く。
- **スクリーニングの打ち切り値を除外する。** ChEMBL には「この濃度まで作用なし」という
  打ち切りが等号付きの Ki として登録されている文献がある。中央値を歪めて偽の「要確認」を
  生むため、文献 ID を名指しで除く（`CHEMBL3217546` の 100 / 1,000 / 10,000 nM ちょうどの値）。
- 本データの値と ChEMBL 中央値の比を log10 で評価し、**5 倍（0.7 log）以上**離れたものを
  「要確認」として挙げる。
- 支持する**文献の数**（同一値の再掲を数えないための指標）と、根拠が受託スクリーニング
  パネル 1 件（DrugMatrix, `CHEMBL1909046`）のみかどうかを併せて記録する。

照合結果は `src/data/chembl-check.json` に保存され、アプリの各セル詳細に ChEMBL 側の
中央値・範囲・文献数が表示される。**本スクリプトは値を自動では書き換えない。**

## 要約（2026-12-20 時点）

| 結果 | 件数 |
| --- | --- |
| 照合した結合 | 251 |
| ChEMBL 中央値と 5 倍以内で一致 | 137 |
| 要確認 | 15 |
| ChEMBL に Ki の登録がない | 99 |

## 要確認の一覧

差が大きい順。n は値の数、文献は異なる原著の数。

| 薬剤 | 標的 | 作用 | 本データ | ChEMBL 中央値 | ChEMBL の範囲 | n | 文献 | Δlog10 |
| --- | --- | --- | --: | --: | --- | --: | --: | --: |
| Asenapine | 5-HT2A | antagonist | 0.06 nM | 397 nM | — | 1 | 1 | -3.82 |
| Brexpiprazole | 5-HT1A | partial | 0.12 nM | 9.5 nM | 9.5–15 | 5 | 5 | -1.9 |
| Clozapine | alpha2C | antagonist | 90 nM | 2.02 nM | 1.14–2.9 | 2 | 2 | +1.65 |
| Quetiapine | alpha2C | antagonist | 617 nM | 61.1 nM | — | 1 | 1 | +1 |
| Clonidine | alpha2A | agonist | 3 nM | 25.7 nM | 3.8–853 | 9 | 8 | -0.93 |
| Brexpiprazole | 5-HT7 | antagonist | 3.7 nM | 26 nM | 19–26 | 5 | 5 | -0.85 |
| Hydroxyzine | 5-HT2A | antagonist | 350 nM | 50 nM | — | 1 | 1 | +0.85 |
| Mianserin | alpha2A | antagonist | 70 nM | 10.4 nM | 4.8–16 | 2 | 2 | +0.83 |
| Amitriptyline | M1 | antagonist | 18 nM | 2.72 nM | — | 1 | 1 | +0.82 |
| Olanzapine | M3 | antagonist | 13 nM | 83 nM | — | 1 | 1 | -0.81 |
| Trazodone | 5-HT2A | antagonist | 36 nM | 5.6 nM | — | 1 | 1 | +0.81 |
| Aripiprazole | 5-HT2C | antagonist | 15 nM | 95.5 nM | 18.2–250 | 10 | 9 | -0.8 |
| Amitriptyline | 5-HT2A | antagonist | 25 nM | 4.37 nM | — | 1 | 1 | +0.76 |
| Trazodone | H1 | antagonist | 220 nM | 42 nM | — | 1 | 1 | +0.72 |
| Amitriptyline | NET | inhibitor | 35 nM | 178 nM | 22–333 | 2 | 2 | -0.71 |

## 要確認項目の判定（2026-12-20）

当初の要確認は 17 件だった。下記の判定により 2 件を改訂したため、現在の要確認は 15 件である。


17 件すべてについて、ChEMBL 側の原データ（標識リガンド・細胞種・原著・年次）を
`.chembl-cache.json` から取り出して確認した。判定の基準は次のとおり。

- **改訂する**: 本データの出典が検証できない、または複数の独立した文献がヒト受容体で
  一致して本データと食い違い、本データ側の測定条件がより弱い根拠である場合。
- **据え置き、注記を付す**: それ以外。セル詳細に注記を表示し、判断材料を残す。

食い違いの大半は ChEMBL 側の弱い登録に由来するため据え置いた。ヒト受容体での独立した
測定が一致して本データと食い違う **2 件は改訂した**（下表）。

| 改訂した項目 | 改訂前 | 改訂後 | 根拠 |
| --- | --: | --: | --- |
| オランザピン × M1 | 26 nM | 4.7 nM | ヒトクローン M1 での独立 3 文献（2.1〜10 nM）の中央値。M1 がオランザピンの最高親和性標的の一つとなり、抗コリン性負荷の評価が変わる |
| フルオキセチン × NET | 240 nM | 1,480 nM | ヒト NET での独立 6 文献（440〜2,000 nM）の中央値。SERT に対する選択性は従来の値よりさらに大きい |

いずれも出典を `chembl2026` に変更し、改訂の理由をセル詳細の注記に残した。

### 食い違いの構造

確認の結果、17 件は原因別に 4 群に分かれた。

| 群 | 件数 | 内容 |
| --- | --: | --- |
| A. 受託パネル 1 件のみ | 7 | 根拠が DrugMatrix（単回測定、追試なし）だけ |
| B. 同一値の再掲 | 2 | 対照化合物として同じ値が複数論文に転載されている |
| C. 取り違えとみられる登録 | 1 | 原著と桁が合わない単発の値 |
| D. 実在する差 | 7 | 複数の独立した測定が本データと食い違う（うち 2 件を改訂） |

**A 群（据え置き）** — アミトリプチリン × M1 / 5-HT2A / NET、トラゾドン × 5-HT2A / H1、
クエチアピン × α2C、オランザピン × M3、ヒドロキシジン × 5-HT2A。
いずれも ChEMBL 側は文献 1 件、その実体は受託スクリーニングパネル（DrugMatrix）または
アッセイ条件の記載がない単発値である。本データ側は Tatsumi 1997（PMID 9537821）や
PDSP など、同一条件で薬剤間を比較できるデータセットに由来する。n = 1 の受託パネル値は
キュレーションされた参照データセットより強い根拠ではないため、据え置いた。
セル詳細には「受託スクリーニングパネル 1 件のみが根拠」と表示される。

**B 群（据え置き、注記 `brex-chembl`）** — ブレクスピプラゾール × 5-HT1A（0.12 nM
対 9.5 nM）および × 5-HT7（3.7 nM 対 26 nM）。ChEMBL の値は 2017〜2021 年の
医薬品化学論文 5 件に現れるが、5 件とも同じ値（9.5 / 26 nM）であり、
ブレクスピプラゾールを対照化合物として同一の測定を再掲したものとみられる。
n = 5 は独立した追試ではない。創薬元による全体特性評価（Maeda 2014, PMID 24947464）を採る。
ただし 5-HT1A の差は 80 倍で小さくないため、注記で明示した。

**C 群（据え置き、注記 `asen-5ht2a`）** — アセナピン × 5-HT2A。ChEMBL の 397 nM は
2001 年の医薬品化学論文 1 件（[3H]ketanserin, NIH3T3）で、アセナピンを
サブナノモルと報告する原著（Shahid 2009, PMID 18308814）と 4 桁食い違う。
同一シリーズの別化合物の値の取り違えとみて採用しない。

**D 群（実在の差）** — 以下の 7 件は複数の独立した測定による実在の差である。
うち 2 件は改訂し、残り 5 件は据え置いて注記を付した。

| 項目 | 差の内容 | 判定の根拠 | 注記 |
| --- | --- | --- | --- |
| クロニジン × α2A | 3 nM 対 3.8〜853 nM（二峰性） | 部分作動薬のため Ki が受容体・G 蛋白の共役状態と標識リガンドに依存する。低い側は高親和性状態に対応し、臨床用量の血中濃度（約 4〜8 nM）と整合する | `clon-a2a` |
| クロザピン × α2C | 90 nM 対 1.1〜2.9 nM | ヒト α2C での独立した測定 2 件はいずれも低ナノモル。α2C 遮断を他剤との差として論じる場合、結論が変わりうる | `cloz-a2c` |
| オランザピン × M1 | 26 nM 対 2.1〜10 nM（3 文献） | ヒトクローン M1 での独立測定 3 件が一致して本データより強い → **4.7 nM に改訂** | `olz-m1` |
| アリピプラゾール × 5-HT2C | 15 nM 対 18〜250 nM（9 文献） | 本データは最も強い端にある。5-HT2C 遮断と食欲・体重を論じる際は幅を見込む必要がある | `ari-5ht2c` |
| フルオキセチン × NET | 240 nM 対 440〜2,000 nM（6 文献） | 独立 6 件が一致して弱い → **1,480 nM に改訂**。SERT（Ki ≒ 1 nM）との差は 2〜3 桁で、臨床的結論は変わらない | `flx-net` |
| ミアンセリン × α2A | 70 nM 対 4.8〜16 nM | 文献 2 件のうち 1 件は受託パネル。差は実在するが根拠は薄い | （なし） |
| アミトリプチリン × NET | 35 nM 対 22〜333 nM | ChEMBL の範囲が本データを挟んでおり、方向が定まらない | （なし） |

### 付随して判明した問題

- **出典 `uhlen1994` を同定できなかった。** クロニジンとグアンファシンの α2 サブタイプ値の
  出典だが、PubMed に該当文献がない。同グループの Uhlén 1995
  （Pharmacol Toxicol 76:353-64, PMID 7479575）は**モルモット組織**でのサブタイプ比較であり、
  ヒト受容体の値ではない。参照項目にその旨を明記し、引き続き「PubMed 未確認」として表示する。
- **打ち切り値の混入を解消した。** 除外前はオランザピン × M2 が「ChEMBL 中央値 100 nM」として
  要確認に挙がっていたが、これは唯一の登録が打ち切り値だったためで、除外後は
  「ChEMBL に登録なし」となった。逆にオランザピン × M1 は、打ち切り値 100 nM が
  中央値を押し上げていたために要確認から漏れていた。差し引き 17 件で変わらないが、
  内訳が 1 件入れ替わっている。


## ChEMBL に Ki の登録がない結合

多くはトランスポーター（ChEMBL では IC50 や Kd で登録されていることが多い）、
オレキシン・メラトニン受容体、GABA-A、NMDA など。本データの出典は各薬剤の `ref` を参照。

- **Amisulpride**: D2 (1.3 nM), D3 (2.4 nM), 5-HT7 (11.5 nM)
- **Amitriptyline**: alpha1 (27 nM)
- **Asenapine**: 5-HT2C (0.03 nM), 5-HT7 (0.13 nM), 5-HT2B (0.18 nM), 5-HT6 (0.25 nM), D3 (0.42 nM), H1 (1 nM), D4 (1.1 nM), alpha1 (1.2 nM), alpha2C (1.2 nM), D2 (1.3 nM), D1 (1.4 nM), 5-HT1A (2.5 nM)
- **Atomoxetine**: NET (5 nM), SERT (77 nM), DAT (1450 nM)
- **Blonanserin**: D2 (0.14 nM), D3 (0.49 nM), 5-HT2A (0.81 nM), 5-HT6 (11 nM), 5-HT2C (25 nM), alpha1 (27 nM)
- **Brexpiprazole**: alpha1 (0.17 nM), D2 (0.3 nM), 5-HT2A (0.47 nM), alpha2C (0.59 nM), D3 (1.1 nM), 5-HT2B (1.1 nM), H1 (19 nM)
- **Cariprazine**: D3 (0.085 nM), D2 (0.49 nM), 5-HT2B (0.58 nM), 5-HT1A (2.6 nM), 5-HT2A (18.8 nM), H1 (23 nM)
- **Chlorpromazine**: alpha1 (0.3 nM)
- **Clonazepam**: GABAA-BZ (1 nM)
- **Cyproheptadine**: H1 (0.6 nM), 5-HT2A (1.5 nM), 5-HT2C (6 nM), M1 (100 nM)
- **Desvenlafaxine**: SERT (40 nM), NET (558 nM)
- **Fluvoxamine**: SERT (2.3 nM), sigma1 (36 nM)
- **Guanfacine**: alpha2A (30 nM), alpha2B (1000 nM), alpha2C (1300 nM)
- **Imipramine**: alpha1 (32 nM), M1 (46 nM)
- **Ketamine**: NMDA (500 nM), sigma1 (65000 nM)
- **Lemborexant**: OX1 (4.8 nM), OX2 (0.61 nM)
- **Lisdexamfetamine**: DAT (100 nM), NET (40 nM)
- **Lurasidone**: alpha2C (11 nM), alpha2A (41 nM)
- **Memantine**: NMDA (1000 nM), 5-HT3 (2200 nM)
- **Mianserin**: 5-HT3 (5 nM), alpha1 (34 nM)
- **Milnacipran**: SERT (9 nM), NET (10 nM)
- **Mirtazapine**: H1 (0.14 nM), 5-HT2A (7 nM), 5-HT3 (8 nM), 5-HT2C (9 nM), alpha2C (18 nM), alpha2A (20 nM)
- **Nortriptyline**: alpha1 (55 nM)
- **Olanzapine**: M2 (18 nM)
- **Perospirone**: 5-HT2A (0.6 nM), D2 (1.4 nM), 5-HT1A (2.9 nM), alpha1 (11 nM), 5-HT7 (30 nM)
- **Pimavanserin**: 5-HT2A (0.4 nM), 5-HT2C (16 nM)
- **Propranolol**: 5-HT1A (1000 nM)
- **Ramelteon**: MT1 (0.014 nM), MT2 (0.112 nM)
- **Sulpiride**: D2 (8 nM), D3 (15 nM)
- **Suvorexant**: OX1 (0.55 nM), OX2 (0.35 nM)
- **Trazodone**: alpha1 (42 nM)
- **Vilazodone**: SERT (0.1 nM), 5-HT1A (2.1 nM)
- **Vortioxetine**: SERT (1.6 nM), 5-HT3 (3.7 nM), 5-HT1A (15 nM), 5-HT7 (19 nM), 5-HT1B (33 nM), 5-HT1D (54 nM)
- **Ziprasidone**: 5-HT1D (2 nM)
