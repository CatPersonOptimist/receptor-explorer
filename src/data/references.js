/**
 * 出典。
 * pmid は PubMed で実在を確認したもののみ記載する（未確認は null のままにする）。
 */

export const REFERENCES = {
  pdsp: {
    label: "NIMH-PDSP Ki Database",
    detail: "NIMH Psychoactive Drug Screening Program Ki Database (Roth BL, Lohse M 他)",
    url: "https://pdsp.unc.edu/databases/kidb.php",
  },
  iuphar: {
    label: "IUPHAR/BPS Guide to PHARMACOLOGY",
    detail: "機能方向（作動／拮抗／部分作動／逆作動）の判定に使用",
    url: "https://www.guidetopharmacology.org/",
  },
  chembl: {
    label: "ChEMBL Database",
    detail: "EMBL-EBI ChEMBL（Ki の照合に使用）",
    url: "https://www.ebi.ac.uk/chembl/",
  },
  sutherland2023: {
    label: "Sutherland JJ, et al. Nat Commun 2023",
    detail:
      "Novartis の二次薬理データベース（SPD）。1,958 薬剤 × 200 アッセイを統一条件で測定。" +
      "公開データベースは活性を強めに報告する偏りがあると報告している",
    pmid: 37468498,
    url: "https://doi.org/10.1038/s41467-023-40064-9",
  },
  drugmatrix: {
    label: "DrugMatrix（受託スクリーニングパネル）",
    detail:
      "ChEMBL 収載の受託パネル（CHEMBL1909046）。1 ペアにつき単回測定で、同じ測定から" +
      "IC50 と Cheng–Prusoff 変換による Ki の両方が登録される。両者は独立した測定ではない",
    url: "https://www.ebi.ac.uk/chembl/",
  },
  chembl2026: {
    label: "ChEMBL（本データで直接照合した値）",
    detail: "ヒトクローン受容体・トランスポーターでの結合アッセイ値を参照し、従来広く引用されてきた値を修正した項目",
    url: "https://www.ebi.ac.uk/chembl/",
  },
  tif: {
    label: "医薬品インタビューフォーム／添付文書",
    detail: "国内承認薬について、製造販売元が公表する非臨床薬理データ",
    url: "https://www.pmda.go.jp/",
  },
  tatsumi1997: {
    label: "Tatsumi M, et al. Eur J Pharmacol 1997",
    detail: "Pharmacological profile of antidepressants and related compounds at human monoamine transporters",
    pmid: 9537821,
  },
  owens2001: {
    label: "Owens MJ, et al. Biol Psychiatry 2001",
    detail: "SSRI のヒトモノアミントランスポーター結合プロファイル",
    pmid: 11543737,
  },
  bymaster2001: {
    label: "Bymaster FP, et al. Neuropsychopharmacology 2001",
    detail: "デュロキセチンのトランスポーター阻害",
    pmid: 11750180,
  },
  bymaster2002: {
    label: "Bymaster FP, et al. Neuropsychopharmacology 2002",
    detail: "アトモキセチンの NET 選択的阻害と前頭前野ノルアドレナリン・ドパミン",
    pmid: 12431845,
  },
  deecher2006: {
    label: "Deecher DC, et al. J Pharmacol Exp Ther 2006",
    detail: "デスベンラファキシン（DVS-233）の薬理",
    pmid: null,
    unverified: true,
  },
  vaishnavi2004: {
    label: "Vaishnavi SN, et al. Biol Psychiatry 2004",
    detail: "ミルナシプランのヒトトランスポーター阻害比較",
    pmid: 14744476,
  },
  bangandersen2011: {
    label: "Bang-Andersen B, et al. J Med Chem 2011",
    detail: "ボルチオキセチン（Lu AA21004）の発見と多元的薬理",
    pmid: 21486038,
  },
  jensen2008: {
    label: "Jensen NH, et al. Neuropsychopharmacology 2008",
    detail: "N-デスアルキルクエチアピン（ノルクエチアピン）の NET 阻害と 5-HT1A 部分作動",
    pmid: 18059438,
  },
  sur2003: {
    label: "Sur C, et al. Proc Natl Acad Sci USA 2003",
    detail: "N-デスメチルクロザピンの M1 部分作動",
    pmid: 14595031,
  },
  maeda2014: {
    label: "Maeda K, et al. J Pharmacol Exp Ther 2014",
    detail: "ブレクスピプラゾール（OPC-34712）の薬理学的プロファイル",
    pmid: 24947464,
  },
  kiss2010: {
    label: "Kiss B, et al. J Pharmacol Exp Ther 2010",
    detail: "カリプラジン（RGH-188）の D3/D2 部分作動",
    pmid: 20093397,
  },
  ishibashi2010: {
    label: "Ishibashi T, et al. J Pharmacol Exp Ther 2010",
    detail: "ルラシドンの受容体結合プロファイル",
    pmid: 20404009,
  },
  shahid2009: {
    label: "Shahid M, et al. J Psychopharmacol 2009",
    detail: "アセナピンの受容体結合プロファイル",
    pmid: 18308814,
  },
  una2008: {
    label: "医薬品インタビューフォーム（ブロナンセリン）",
    detail: "国内開発品のため、非臨床薬理データはインタビューフォームを参照",
    url: "https://www.pmda.go.jp/",
  },
  vanover2006: {
    label: "Vanover KE, et al. J Pharmacol Exp Ther 2006",
    detail: "ピマバンセリン（ACP-103）の選択的 5-HT2A 逆作動",
    pmid: 16469866,
  },
  rothman2001: {
    label: "Rothman RB, et al. Synapse 2001",
    detail: "アンフェタミン類のモノアミン遊離能（EC50）",
    pmid: 11071707,
  },
  han2006: {
    label: "Han DD, Gu HH. BMC Pharmacol 2006",
    detail: "メチルフェニデートのトランスポーター比較",
    pmid: 16515684,
  },
  uhlen1994: {
    label: "Uhlén S, et al.（年次・誌名を特定できず）",
    detail:
      "α2 アドレナリン受容体サブタイプ選択性。PubMed で該当文献を同定できなかった。" +
      "同グループの Uhlén 1995（Pharmacol Toxicol 76:353-64, PMID 7479575）はモルモット組織での" +
      "サブタイプ比較であり、ヒト受容体の値ではない。サブタイプ間の序列は参考にとどめること。",
    pmid: null,
    unverified: true,
  },
  baker2005: {
    label: "Baker JG. Br J Pharmacol 2005",
    detail: "β 遮断薬のヒト β1/β2/β3 受容体選択性",
    pmid: 15655528,
  },
  cox2010: {
    label: "Cox CD, et al. J Med Chem 2010",
    detail: "スボレキサント（MK-4305）の発見",
    pmid: 20565075,
  },
  beuckmann2017: {
    label: "Beuckmann CT, et al. J Pharmacol Exp Ther 2017",
    detail: "レンボレキサント（E2006）の薬理",
    pmid: 28559480,
  },
  kato2005: {
    label: "Kato K, et al. Neuropharmacology 2005",
    detail: "ラメルテオン（TAK-375）のメラトニン受容体作動",
    pmid: 15695169,
  },
  kohrs1998: {
    label: "Kohrs R, Durieux ME. Anesth Analg 1998",
    detail: "ケタミンの薬理（総説）",
    pmid: null,
    unverified: true,
  },
  kapur2000: {
    label: "Kapur S, et al. Am J Psychiatry 2000",
    detail: "D2 占拠率と臨床反応・副作用の関係（65〜80% の治療域）",
    pmid: 10739409,
  },
  kroeze2003: {
    label: "Kroeze WK, et al. Neuropsychopharmacology 2003",
    detail: "H1 親和性が抗精神病薬の体重増加を最もよく予測する",
    pmid: 12629531,
  },
};

/** 個々の結合値に付す注記 */
export const BIND_NOTES = {
  "dm-ki": {
    ja: "ChEMBL 側の低い値は受託パネル DrugMatrix の Ki だが、これは同じ単回測定から Cheng–Prusoff 変換で導いたもので、独立した測定ではない。同じパネルが報告する実測 IC50、および Novartis の二次薬理データベース（SPD, Sutherland 2023）の値は、いずれも本データとおおむね一致する。変換後の Ki だけが外れている。",
    en: "The lower ChEMBL figure is the DrugMatrix panel's Ki, derived by Cheng–Prusoff transform from the same single measurement rather than measured independently. The panel's own measured IC50, and the Novartis Secondary Pharmacology Database (Sutherland 2023), both agree broadly with the value used here; only the transformed Ki is the outlier.",
  },
  "olz-m3": {
    ja: "ヒト M3 での独立した推定は、受託パネルの Ki 83 nM・実測 IC50 392 nM、SPD の 370 nM と、いずれも本データの 13 nM より弱い。他のムスカリン受容体と異なり、M3 については本データが強すぎる可能性がある。",
    en: "Independent estimates at human M3 — the panel's Ki of 83 nM and measured IC50 of 392 nM, and 370 nM in the SPD — are all weaker than the 13 nM used here. Unlike the other muscarinic subtypes, the value here may be too potent for M3.",
  },
  "asen-5ht2a": {
    ja: "ChEMBL には 397 nM（2001 年の医薬品化学論文 1 件）が登録されているが、アセナピンの 5-HT2A 親和性をサブナノモル濃度と報告する原著（Shahid 2009）と 4 桁食い違う。別化合物の値の取り違えとみられるため採用しない。",
    en: "ChEMBL lists 397 nM from a single 2001 med-chem paper, four orders of magnitude from the originator report of sub-nanomolar 5-HT2A affinity (Shahid 2009). Treated as a mis-mapped entry and not adopted.",
  },
  "brex-chembl": {
    ja: "ChEMBL では 5-HT1A 9.5 nM・5-HT7 26 nM が 2017〜2021 年の医薬品化学論文 5 件に現れるが、いずれもブレクスピプラゾールを対照化合物として同一の値を再掲したものとみられ、独立した追試ではない。創薬元による全体特性評価（Maeda 2014）の値を採る。",
    en: "ChEMBL's 9.5 nM (5-HT1A) and 26 nM (5-HT7) recur across five 2017–2021 med-chem papers that use brexpiprazole as a reference compound — pseudo-replication of one determination rather than independent confirmation. The originator's characterisation (Maeda 2014) is used instead.",
  },
  "ari-5ht2c": {
    ja: "ヒト 5-HT2C での独立した測定は 18〜250 nM に広がり（中央値約 95 nM、10 件）、本データの 15 nM はその最も強い端にある。SPD の結合値 1,110 nM、機能アッセイの IC50 1,380 nM はさらに弱い。5-HT2C 遮断と食欲・体重への影響を論じる際は、この幅を見込むこと。",
    en: "Independent determinations at human 5-HT2C span 18–250 nM (median ≈ 95 nM, n = 10); the 15 nM here sits at the most potent edge. The SPD binding value of 1,110 nM and a functional IC50 of 1,380 nM are weaker still. Allow for that spread when relating 5-HT2C blockade to appetite and weight.",
  },
  "flx-net": {
    ja: "ヒト NET での独立した測定 6 件（440〜2,000 nM）の中央値を採った。広く引用される 240 nM より弱い。いずれの値でも SERT（Ki ≒ 1 nM）との差は 2〜3 桁あり、臨床用量でノルアドレナリン再取り込み阻害は期待できないという結論は変わらないが、SERT との選択性は従来の値が示すよりさらに大きい。",
    en: "Median of six independent human-NET determinations (440–2,000 nM), weaker than the widely quoted 240 nM. Either value leaves a 2–3 order-of-magnitude margin over SERT (Ki ≈ 1 nM), so the conclusion of negligible noradrenergic action at clinical doses is unchanged — but the selectivity for SERT is even greater than the older figure implies.",
  },
  "clon-a2a": {
    ja: "部分作動薬のため、Ki は受容体と G 蛋白の共役状態と放射性リガンドの性質に依存する。ヒト組換え α2A の結合値は 3.8〜28 nM と 105〜853 nM に分かれるが、機能アッセイの EC50 は 8.1〜30 nM に収まり、内活性は 53〜90%（作動薬として部分的）と報告されている。ここに採った 3 nM は高親和性状態に対応する最も強い端で、機能的な実効濃度は 10 nM 前後とみるのが妥当。出典自体が未確認である点にも注意。",
    en: "As a partial agonist, its Ki depends on receptor–G-protein coupling state and on the radioligand. Human recombinant α2A binding values split into 3.8–28 nM and 105–853 nM, but functional EC50 values cluster at 8.1–30 nM with reported intrinsic activity of 53–90% (i.e. partial). The 3 nM used here is the most potent edge, corresponding to the high-affinity state; around 10 nM is the better estimate of functional potency. Note that the source itself is unverified.",
  },
  "cloz-a2c": {
    ja: "ヒト α2C での独立した推定はいずれも本データの 90 nM より強い（文献 Ki 2.9 nM、受託パネル Ki 1.1 nM・実測 IC50 7.9 nM、SPD 20.2 nM）。変換前の値でも 1 桁以上の差があり、受託パネル由来の見かけ上の差では説明できない。クロザピンの α2C 遮断を他剤との差として論じる場合、この食い違いが結論を左右しうる。",
    en: "Every independent estimate at human α2C is more potent than the 90 nM used here (literature Ki 2.9 nM; panel Ki 1.1 nM and measured IC50 7.9 nM; SPD 20.2 nM). The gap exceeds an order of magnitude even before any Cheng–Prusoff transform, so it is not an artefact of the panel. The discrepancy can decide the argument when clozapine's α2C blockade is treated as a point of difference from other agents.",
  },
  "olz-m1": {
    ja: "ヒトクローン M1 での独立した測定 3 件（2.1〜10 nM）の中央値を採った。従来この種の表で引用されてきた 26 nM より 5 倍以上強く、オランザピンの抗コリン性負荷は従来の値が示すより大きい。M1 はオランザピンにとって 5-HT2A と並ぶ最高親和性の標的となる。",
    en: "Median of three independent determinations at cloned human M1 (2.1–10 nM). Over fivefold more potent than the 26 nM usually quoted in tables of this kind, so olanzapine's anticholinergic burden is greater than that figure implies. M1 ranks alongside 5-HT2A as its highest-affinity target.",
  },
  "cloz-m1": {
    ja: "クロザピン本体は M1 拮抗。M1 部分作動は代謝物 N-デスメチルクロザピンの性質であり、両者を区別する必要がある。",
    en: "Clozapine itself is an M1 antagonist; M1 partial agonism belongs to the metabolite N-desmethylclozapine.",
  },
  "bup-dat": {
    ja: "ヒトクローン DAT での値。ラット線条体を用いた古い報告（Ki ≒ 526 nM）はこれより強い値を示す。",
    en: "Value at cloned human DAT; older rat striatal reports (Ki ≈ 526 nM) give a more potent figure.",
  },
  "bup-net": {
    ja: "ヒトクローン NET では Ki ≒ 3,600〜7,000 nM と報告され、別のアッセイでは 10 μM で 50% 未満の阻害にとどまる。広く引用されてきた 1,389 nM より大幅に弱い。",
    en: "Reported Ki ≈ 3,600–7,000 nM at cloned human NET, with one assay showing <50% inhibition at 10 µM — far weaker than the widely quoted 1,389 nM.",
  },
};
