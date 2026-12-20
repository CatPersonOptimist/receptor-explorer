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
    label: "Uhlén S, et al. 1994",
    detail: "α2 アドレナリン受容体サブタイプ選択性",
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
