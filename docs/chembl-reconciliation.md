# ChEMBL との照合結果

`npm run reconcile` で生成した、配布データの Ki と ChEMBL のヒト標的における Ki との突き合わせ。

- 標的は UniProt アクセッションで ChEMBL の標的に解決する。
- `standard_relation = "="`、単位 nM の Ki のみを採り、ChEMBL が転記ミス・著者誤りと
  注記したものは除く。
- 本データの値と ChEMBL 中央値の比を log10 で評価し、**5 倍（0.7 log）以上**離れたものを
  「要確認」として挙げる。

照合結果は `src/data/chembl-check.json` に保存され、アプリの各セル詳細に ChEMBL 側の
中央値と範囲が表示される。**本スクリプトは値を自動では書き換えない。**

## 要約（2026-12-20 時点）

| 結果 | 件数 |
| --- | --- |
| 照合した結合 | 251 |
| ChEMBL 中央値と 5 倍以内で一致 | 136 |
| 要確認 | 17 |
| ChEMBL に Ki の登録がない | 98 |

## 要確認の一覧

差が大きい順。ChEMBL 側の n が 1〜2 件しかないものは、ChEMBL の登録が少ないだけで
本データが誤っているとは限らない。原著のアッセイ条件（標識リガンド・細胞種・種）を
確認したうえで判断すること。

| 薬剤 | 標的 | 作用 | 本データ | ChEMBL 中央値 | ChEMBL の範囲 | n | Δlog10 |
| --- | --- | --- | --: | --: | --- | --: | --: |
| Asenapine | 5-HT2A | antagonist | 0.06 nM | 397 nM | — | 1 | -3.82 |
| Brexpiprazole | 5-HT1A | partial | 0.12 nM | 9.5 nM | 9.5–15 | 5 | -1.9 |
| Clozapine | alpha2C | antagonist | 90 nM | 2.9 nM | 1.14–100 | 3 | +1.49 |
| Clonidine | alpha2A | agonist | 3 nM | 25.7 nM | 3.8–853 | 9 | -0.93 |
| Quetiapine | alpha2C | antagonist | 617 nM | 80.5 nM | 61.1–100 | 2 | +0.88 |
| Olanzapine | M3 | antagonist | 13 nM | 91.5 nM | 83–100 | 2 | -0.85 |
| Brexpiprazole | 5-HT7 | antagonist | 3.7 nM | 26 nM | 19–26 | 5 | -0.85 |
| Hydroxyzine | 5-HT2A | antagonist | 350 nM | 50 nM | — | 1 | +0.85 |
| Mianserin | alpha2A | antagonist | 70 nM | 10.4 nM | 4.8–16 | 2 | +0.83 |
| Amitriptyline | M1 | antagonist | 18 nM | 2.72 nM | — | 1 | +0.82 |
| Trazodone | 5-HT2A | antagonist | 36 nM | 5.6 nM | — | 1 | +0.81 |
| Aripiprazole | 5-HT2C | antagonist | 15 nM | 95.5 nM | 18.2–1000 | 11 | -0.8 |
| Fluoxetine | NET | inhibitor | 240 nM | 1480 nM | 440–2000 | 6 | -0.79 |
| Amitriptyline | 5-HT2A | antagonist | 25 nM | 4.37 nM | — | 1 | +0.76 |
| Olanzapine | M2 | antagonist | 18 nM | 100 nM | — | 1 | -0.74 |
| Trazodone | H1 | antagonist | 220 nM | 42 nM | — | 1 | +0.72 |
| Amitriptyline | NET | inhibitor | 35 nM | 178 nM | 22–333 | 2 | -0.71 |

## ChEMBL に Ki の登録がない結合

多くはトランスポーター（ChEMBL では IC50 や Kd で登録されていることが多い）、
オレキシン・メラトニン受容体、GABA-A、NMDA など。本データの出典は各薬剤の `ref` を参照。


- **Amisulpride**: 5-HT7 (11.5 nM), D2 (1.3 nM), D3 (2.4 nM)
- **Amitriptyline**: alpha1 (27 nM)
- **Asenapine**: 5-HT1A (2.5 nM), 5-HT2B (0.18 nM), 5-HT2C (0.03 nM), 5-HT6 (0.25 nM), 5-HT7 (0.13 nM), D1 (1.4 nM), D2 (1.3 nM), D3 (0.42 nM), D4 (1.1 nM), H1 (1 nM), alpha1 (1.2 nM), alpha2C (1.2 nM)
- **Atomoxetine**: DAT (1450 nM), NET (5 nM), SERT (77 nM)
- **Blonanserin**: 5-HT2A (0.81 nM), 5-HT2C (25 nM), 5-HT6 (11 nM), D2 (0.14 nM), D3 (0.49 nM), alpha1 (27 nM)
- **Brexpiprazole**: 5-HT2A (0.47 nM), 5-HT2B (1.1 nM), D2 (0.3 nM), D3 (1.1 nM), H1 (19 nM), alpha1 (0.17 nM), alpha2C (0.59 nM)
- **Cariprazine**: 5-HT1A (2.6 nM), 5-HT2A (18.8 nM), 5-HT2B (0.58 nM), D2 (0.49 nM), D3 (0.085 nM), H1 (23 nM)
- **Chlorpromazine**: alpha1 (0.3 nM)
- **Clonazepam**: GABAA-BZ (1 nM)
- **Cyproheptadine**: 5-HT2A (1.5 nM), 5-HT2C (6 nM), H1 (0.6 nM), M1 (100 nM)
- **Desvenlafaxine**: NET (558 nM), SERT (40 nM)
- **Fluvoxamine**: SERT (2.3 nM), sigma1 (36 nM)
- **Guanfacine**: alpha2A (30 nM), alpha2B (1000 nM), alpha2C (1300 nM)
- **Imipramine**: M1 (46 nM), alpha1 (32 nM)
- **Ketamine**: NMDA (500 nM), sigma1 (65000 nM)
- **Lemborexant**: OX1 (4.8 nM), OX2 (0.61 nM)
- **Lisdexamfetamine**: DAT (100 nM), NET (40 nM)
- **Lurasidone**: alpha2A (41 nM), alpha2C (11 nM)
- **Memantine**: 5-HT3 (2200 nM), NMDA (1000 nM)
- **Mianserin**: 5-HT3 (5 nM), alpha1 (34 nM)
- **Milnacipran**: NET (10 nM), SERT (9 nM)
- **Mirtazapine**: 5-HT2A (7 nM), 5-HT2C (9 nM), 5-HT3 (8 nM), H1 (0.14 nM), alpha2A (20 nM), alpha2C (18 nM)
- **Nortriptyline**: alpha1 (55 nM)
- **Perospirone**: 5-HT1A (2.9 nM), 5-HT2A (0.6 nM), 5-HT7 (30 nM), D2 (1.4 nM), alpha1 (11 nM)
- **Pimavanserin**: 5-HT2A (0.4 nM), 5-HT2C (16 nM)
- **Propranolol**: 5-HT1A (1000 nM)
- **Ramelteon**: MT1 (0.014 nM), MT2 (0.112 nM)
- **Sulpiride**: D2 (8 nM), D3 (15 nM)
- **Suvorexant**: OX1 (0.55 nM), OX2 (0.35 nM)
- **Trazodone**: alpha1 (42 nM)
- **Vilazodone**: 5-HT1A (2.1 nM), SERT (0.1 nM)
- **Vortioxetine**: 5-HT1A (15 nM), 5-HT1B (33 nM), 5-HT1D (54 nM), 5-HT3 (3.7 nM), 5-HT7 (19 nM), SERT (1.6 nM)
- **Ziprasidone**: 5-HT1D (2 nM)
