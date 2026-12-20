/**
 * 薬剤データ
 *
 * binds のタプル: [標的ID, Ki(nM), 作用, 出典タグ?, 注記?]
 *   作用: antagonist | inverse | partial | agonist | inhibitor | releaser | pam
 *   出典タグ: references.js の ID。省略時は薬剤の ref を継承。
 *
 * Ki 値は公表値にもとづく参照値。アッセイ系・標識リガンド・種によって
 * 数倍の幅で変動するため、桁の比較に用いること（§ データについて 参照）。
 */

export const ACTIONS = {
  antagonist: { ja: "拮抗", en: "antagonist", abbr: "拮抗", abbrEn: "ant", glyph: "−", dir: -1 },
  inverse: { ja: "逆作動", en: "inverse agonist", abbr: "逆作動", abbrEn: "inv", glyph: "⊖", dir: -1 },
  inhibitor: { ja: "阻害", en: "inhibitor", abbr: "阻害", abbrEn: "inh", glyph: "⊘", dir: -1 },
  partial: { ja: "部分作動", en: "partial agonist", abbr: "部分", abbrEn: "part", glyph: "±", dir: 1 },
  agonist: { ja: "作動", en: "agonist", abbr: "作動", abbrEn: "ago", glyph: "＋", dir: 1 },
  releaser: { ja: "遊離促進", en: "releasing agent", abbr: "遊離", abbrEn: "rel", glyph: "↑", dir: 1 },
  pam: { ja: "正アロステリック", en: "positive allosteric modulator", abbr: "PAM", abbrEn: "PAM", glyph: "⇧", dir: 1 },
};

export const CLASSES = [
  { id: "fga", ja: "抗精神病薬（第一世代）", en: "Antipsychotic (first-generation)" },
  { id: "sga", ja: "抗精神病薬（第二世代）", en: "Antipsychotic (second-generation)" },
  { id: "ssri", ja: "抗うつ薬（SSRI）", en: "Antidepressant (SSRI)" },
  { id: "snri", ja: "抗うつ薬（SNRI）", en: "Antidepressant (SNRI)" },
  { id: "ad-other", ja: "抗うつ薬（その他）", en: "Antidepressant (other)" },
  { id: "tca", ja: "抗うつ薬（三環系・四環系）", en: "Antidepressant (tricyclic/tetracyclic)" },
  { id: "adhd", ja: "ADHD 治療薬・関連薬", en: "ADHD and related" },
  { id: "anxiolytic", ja: "抗不安薬・鎮静薬", en: "Anxiolytic / sedative" },
  { id: "hypnotic", ja: "睡眠薬・概日リズム", en: "Hypnotic / circadian" },
  { id: "other", ja: "その他", en: "Other" },
];

const D = (name, jp, cls, binds, meta = {}) => ({ name, jp, cls, binds, ...meta });

export const DRUGS = [
  // ===== 抗精神病薬（第一世代） =====
  D("Haloperidol", "ハロペリドール", "fga", [
    ["D2", 1.4, "antagonist"], ["D3", 2.5, "antagonist"], ["D4", 3.0, "antagonist"],
    ["sigma1", 3.0, "antagonist"], ["alpha1", 12, "antagonist"], ["5-HT2A", 78, "antagonist"],
    ["D1", 120, "antagonist"], ["H1", 1800, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL54", ref: "pdsp" }),

  D("Chlorpromazine", "クロルプロマジン", "fga", [
    ["alpha1", 0.3, "antagonist"], ["D2", 2.0, "antagonist"], ["H1", 3.0, "antagonist"],
    ["5-HT2A", 3.5, "antagonist"], ["5-HT2C", 13, "antagonist"], ["M1", 47, "antagonist"],
    ["D1", 76, "antagonist"], ["alpha2A", 184, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL71", ref: "pdsp" }),

  D("Sulpiride", "スルピリド", "fga", [
    ["D2", 8.0, "antagonist"], ["D3", 15, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL1227", ref: "pdsp",
       note: { ja: "ベンザミド系。低用量で抗うつ・消化性潰瘍に用いられる。高プロラクチン血症が生じやすい。", en: "Benzamide; used at low dose for depression and peptic ulcer. Prone to hyperprolactinaemia." } }),

  // ===== 抗精神病薬（第二世代） =====
  D("Risperidone", "リスペリドン", "sga", [
    ["5-HT2A", 0.2, "antagonist"], ["alpha1", 2.0, "antagonist"], ["5-HT7", 3.0, "antagonist"],
    ["D2", 3.1, "antagonist"], ["D4", 8.0, "antagonist"], ["alpha2C", 8.0, "antagonist"],
    ["D3", 9.0, "antagonist"], ["H1", 20, "antagonist"], ["5-HT2C", 32, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL85", ref: "pdsp" }),

  D("Paliperidone", "パリペリドン", "sga", [
    ["5-HT2A", 1.2, "antagonist"], ["5-HT7", 2.7, "antagonist"], ["alpha1", 4.0, "antagonist"],
    ["D2", 4.2, "antagonist"], ["alpha2C", 5.0, "antagonist"], ["D3", 6.0, "antagonist"],
    ["H1", 19, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL1621", ref: "pdsp",
       note: { ja: "リスペリドンの主要活性代謝物（9-ヒドロキシリスペリドン）。", en: "Active metabolite of risperidone (9-hydroxyrisperidone)." } }),

  D("Olanzapine", "オランザピン", "sga", [
    ["5-HT2A", 4.0, "antagonist"], ["M1", 4.7, "antagonist", "chembl2026", "olz-m1"],
    ["H1", 7.0, "antagonist"], ["5-HT6", 10, "antagonist"], ["M3", 13, "antagonist", null, "olz-m3"],
    ["M4", 13, "antagonist"], ["M2", 18, "antagonist"], ["D2", 20, "antagonist"],
    ["5-HT2C", 23, "antagonist"], ["D1", 31, "antagonist"], ["D3", 50, "antagonist"],
    ["alpha1", 54, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL715", ref: "pdsp",
       note: { ja: "H1 および 5-HT2C 親和性が高く、体重増加・代謝性副作用が生じやすい。", en: "High H1 and 5-HT2C affinity; prone to weight gain and metabolic effects." } }),

  D("Quetiapine", "クエチアピン", "sga", [
    ["H1", 11, "antagonist"], ["alpha1", 15, "antagonist"], ["5-HT2A", 38, "antagonist"],
    ["M1", 120, "antagonist"], ["D2", 245, "antagonist"], ["5-HT1A", 300, "partial"],
    ["5-HT7", 307, "antagonist"], ["alpha2C", 617, "antagonist", null, "dm-ki"], ["D1", 1200, "antagonist"],
    ["5-HT2C", 1500, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL716", ref: "pdsp",
       metabolite: {
         name: "Norquetiapine", jp: "ノルクエチアピン", ref: "jensen2008",
         note: { ja: "主要活性代謝物。NET を Ki ≒ 35 nM で阻害し、5-HT1A 部分作動・M1 拮抗も示す。クエチアピンの抗うつ作用に寄与すると考えられる。", en: "Major active metabolite; inhibits NET (Ki ≈ 35 nM), 5-HT1A partial agonist and M1 antagonist. Thought to contribute to antidepressant action." },
         binds: [["NET", 35, "inhibitor"], ["5-HT1A", 45, "partial"], ["M1", 38, "antagonist"], ["H1", 1.3, "antagonist"]],
       } }),

  D("Clozapine", "クロザピン", "sga", [
    ["H1", 1.1, "antagonist"], ["M1", 1.4, "antagonist", "chembl2026", "cloz-m1"],
    ["5-HT2A", 4.0, "antagonist"], ["alpha1", 4.0, "antagonist"], ["5-HT6", 4.0, "antagonist"],
    ["5-HT2C", 5.0, "antagonist"], ["5-HT7", 18, "antagonist"], ["M3", 20, "antagonist"],
    ["M4", 15, "antagonist"], ["D4", 24, "antagonist"], ["alpha2C", 90, "antagonist", null, "cloz-a2c"],
    ["D2", 130, "antagonist"], ["D1", 140, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL42", ref: "pdsp",
       note: { ja: "治療抵抗性統合失調症に対する唯一の確立した選択肢。D2 親和性は相対的に低い。", en: "The only established option for treatment-resistant schizophrenia; D2 affinity is comparatively low." },
       metabolite: {
         name: "N-desmethylclozapine", jp: "N-デスメチルクロザピン", ref: "sur2003",
         note: { ja: "主要代謝物。M1 部分作動を示す点でクロザピン本体（M1 拮抗）と異なる。", en: "Major metabolite; an M1 partial agonist, unlike clozapine itself (M1 antagonist)." },
         binds: [["M1", 55, "partial"]],
       } }),

  D("Aripiprazole", "アリピプラゾール", "sga", [
    ["D2", 0.34, "partial"], ["5-HT2B", 0.4, "inverse"], ["D3", 0.8, "partial"],
    ["5-HT1A", 1.7, "partial"], ["5-HT2A", 3.4, "antagonist"],
    ["5-HT2C", 15, "antagonist", null, "ari-5ht2c"],
    ["5-HT7", 39, "antagonist"], ["D4", 44, "antagonist"], ["alpha1", 57, "antagonist"],
    ["H1", 61, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL1112", ref: "pdsp",
       note: { ja: "D2 部分作動（ドパミン・パーシャルアゴニスト）。アカシジアが比較的多い。", en: "D2 partial agonist; akathisia is relatively common." } }),

  D("Brexpiprazole", "ブレクスピプラゾール", "sga", [
    ["5-HT1A", 0.12, "partial", null, "brex-chembl"], ["alpha1", 0.17, "antagonist"],
    ["D2", 0.3, "partial"],
    ["5-HT2A", 0.47, "antagonist"], ["alpha2C", 0.59, "antagonist"], ["D3", 1.1, "partial"],
    ["5-HT2B", 1.1, "antagonist"], ["5-HT7", 3.7, "antagonist", null, "brex-chembl"],
    ["H1", 19, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL2104993", ref: "maeda2014",
       note: { ja: "D2 部分作動の内活性がアリピプラゾールより低く、5-HT1A 部分作動が強い。", en: "Lower D2 intrinsic activity than aripiprazole, with stronger 5-HT1A partial agonism." } }),

  D("Cariprazine", "カリプラジン", "sga", [
    ["D3", 0.085, "partial"], ["D2", 0.49, "partial"], ["5-HT2B", 0.58, "antagonist"],
    ["5-HT1A", 2.6, "partial"], ["5-HT2A", 18.8, "antagonist"], ["H1", 23, "antagonist"],
  ], { jpApproved: false, chembl: "CHEMBL1159650", ref: "kiss2010",
       note: { ja: "D3 優先の部分作動薬。日本では未承認（2026 年時点）。", en: "D3-preferring partial agonist; not approved in Japan." } }),

  D("Ziprasidone", "ジプラシドン", "sga", [
    ["5-HT2A", 0.4, "antagonist"], ["5-HT2C", 1.3, "antagonist"], ["5-HT1D", 2.0, "antagonist"],
    ["5-HT1A", 3.4, "agonist"], ["D2", 4.8, "antagonist"], ["D3", 7.2, "antagonist"],
    ["5-HT7", 9.3, "antagonist"], ["alpha1", 11, "antagonist"], ["H1", 47, "antagonist"],
    ["SERT", 53, "inhibitor"],
  ], { jpApproved: false, chembl: "CHEMBL708", ref: "pdsp",
       note: { ja: "日本では未承認。QT 延長に注意を要する。", en: "Not approved in Japan; QT prolongation is a concern." } }),

  D("Lurasidone", "ルラシドン", "sga", [
    ["5-HT7", 0.5, "antagonist"], ["D2", 1.7, "antagonist"], ["5-HT2A", 2.0, "antagonist"],
    ["5-HT1A", 6.4, "partial"], ["alpha2C", 11, "antagonist"], ["alpha2A", 41, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL1237021", ref: "ishibashi2010",
       note: { ja: "H1・M1 親和性がほぼ無視でき、鎮静・体重増加が少ない。", en: "Negligible H1/M1 affinity; little sedation or weight gain." } }),

  D("Asenapine", "アセナピン", "sga", [
    ["5-HT2C", 0.03, "antagonist"], ["5-HT2A", 0.06, "antagonist", null, "asen-5ht2a"],
    ["5-HT7", 0.13, "antagonist"],
    ["5-HT2B", 0.18, "antagonist"], ["5-HT6", 0.25, "antagonist"], ["D3", 0.42, "antagonist"],
    ["H1", 1.0, "antagonist"], ["D4", 1.1, "antagonist"], ["alpha1", 1.2, "antagonist"],
    ["alpha2C", 1.2, "antagonist"], ["D2", 1.3, "antagonist"], ["D1", 1.4, "antagonist"],
    ["5-HT1A", 2.5, "partial"],
  ], { jpApproved: true, chembl: "CHEMBL1317", ref: "shahid2009",
       note: { ja: "舌下錠。全般に親和性が高く、受容体間の差が小さい。", en: "Sublingual; uniformly high affinity with little separation between targets." } }),

  D("Blonanserin", "ブロナンセリン", "sga", [
    ["D2", 0.14, "antagonist"], ["D3", 0.49, "antagonist"], ["5-HT2A", 0.81, "antagonist"],
    ["5-HT6", 11, "antagonist"], ["5-HT2C", 25, "antagonist"], ["alpha1", 27, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL276832", ref: "una2008",
       note: { ja: "日本で開発。D2 > 5-HT2A のためドパミン・セロトニン拮抗薬（DSA）と呼ばれる。", en: "Developed in Japan; D2 > 5-HT2A, hence 'dopamine–serotonin antagonist'." } }),

  D("Perospirone", "ペロスピロン", "sga", [
    ["5-HT2A", 0.6, "antagonist"], ["D2", 1.4, "antagonist"], ["5-HT1A", 2.9, "partial"],
    ["alpha1", 11, "antagonist"], ["5-HT7", 30, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL276714", ref: "pdsp" }),

  D("Amisulpride", "アミスルプリド", "sga", [
    ["D2", 1.3, "antagonist"], ["D3", 2.4, "antagonist"], ["5-HT7", 11.5, "antagonist"],
  ], { jpApproved: false, chembl: "CHEMBL1189", ref: "pdsp",
       note: { ja: "日本では未承認。低用量でシナプス前 D2/D3 を優先的に遮断する。", en: "Not approved in Japan; preferentially blocks presynaptic D2/D3 at low dose." } }),

  D("Pimavanserin", "ピマバンセリン", "sga", [
    ["5-HT2A", 0.4, "inverse"], ["5-HT2C", 16, "inverse"],
  ], { jpApproved: false, chembl: "CHEMBL1270464", ref: "vanover2006",
       note: { ja: "ドパミン受容体に作用しない選択的 5-HT2A 逆作動薬。パーキンソン病精神病に用いられる（日本では未承認）。", en: "Selective 5-HT2A inverse agonist with no dopaminergic action; used for Parkinson's disease psychosis. Not approved in Japan." } }),

  // ===== 抗うつ薬（SSRI） =====
  D("Escitalopram", "エスシタロプラム", "ssri", [["SERT", 1.1, "inhibitor"]],
    { jpApproved: true, chembl: "CHEMBL1508", ref: "owens2001",
      note: { ja: "最も選択性の高い SSRI のひとつ。QT 延長の用量上限に注意。", en: "Among the most selective SSRIs; note dose ceiling for QT prolongation." } }),
  D("Sertraline", "セルトラリン", "ssri", [
    ["SERT", 0.29, "inhibitor"], ["DAT", 25, "inhibitor"], ["sigma1", 57, "agonist"],
  ], { jpApproved: true, chembl: "CHEMBL809", ref: "owens2001" }),
  D("Paroxetine", "パロキセチン", "ssri", [
    ["SERT", 0.13, "inhibitor"], ["NET", 40, "inhibitor"], ["M1", 108, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL490", ref: "owens2001",
       note: { ja: "SSRI の中では抗コリン作用があり、中止後症状が出やすい。", en: "Has anticholinergic activity for an SSRI; discontinuation symptoms are common." } }),
  D("Fluvoxamine", "フルボキサミン", "ssri", [
    ["SERT", 2.3, "inhibitor"], ["sigma1", 36, "agonist"],
  ], { jpApproved: true, chembl: "CHEMBL1428", ref: "owens2001",
       note: { ja: "日本では小児の強迫性障害に適応をもつ。CYP1A2・2C19 阻害が強い。", en: "Approved in Japan for paediatric OCD; strong CYP1A2/2C19 inhibition." } }),
  D("Fluoxetine", "フルオキセチン", "ssri", [
    ["SERT", 1.0, "inhibitor"], ["5-HT2C", 55, "antagonist"], ["NET", 1480, "inhibitor", "chembl2026", "flx-net"],
  ], { jpApproved: false, chembl: "CHEMBL41", ref: "owens2001",
       note: { ja: "日本では未承認。半減期が長く中止後症状が少ない。小児の適応を持つ国が多い。", en: "Not approved in Japan; long half-life, few discontinuation symptoms; paediatric indications in many countries." } }),
  D("Citalopram", "シタロプラム", "ssri", [
    ["SERT", 1.4, "inhibitor"], ["H1", 380, "antagonist"],
  ], { jpApproved: false, chembl: "CHEMBL549", ref: "owens2001" }),

  // ===== 抗うつ薬（SNRI） =====
  D("Duloxetine", "デュロキセチン", "snri", [
    ["SERT", 0.8, "inhibitor"], ["NET", 7.5, "inhibitor"], ["DAT", 240, "inhibitor"],
  ], { jpApproved: true, chembl: "CHEMBL1175", ref: "bymaster2001" }),
  D("Venlafaxine", "ベンラファキシン", "snri", [
    ["SERT", 8.9, "inhibitor"], ["NET", 1060, "inhibitor"],
  ], { jpApproved: true, chembl: "CHEMBL637", ref: "tatsumi1997",
       note: { ja: "低用量では実質的に SSRI として働き、高用量で NET 阻害が加わる。", en: "Essentially an SSRI at low dose; NET inhibition is added at higher doses." } }),
  D("Desvenlafaxine", "デスベンラファキシン", "snri", [
    ["SERT", 40, "inhibitor"], ["NET", 558, "inhibitor"],
  ], { jpApproved: false, chembl: "CHEMBL1256", ref: "deecher2006" }),
  D("Milnacipran", "ミルナシプラン", "snri", [
    ["SERT", 9.0, "inhibitor"], ["NET", 10, "inhibitor"],
  ], { jpApproved: true, chembl: "CHEMBL1699", ref: "vaishnavi2004",
       note: { ja: "SERT と NET の阻害がほぼ等力価。", en: "Nearly equipotent SERT and NET inhibition." } }),

  // ===== 抗うつ薬（その他） =====
  D("Mirtazapine", "ミルタザピン", "ad-other", [
    ["H1", 0.14, "antagonist"], ["5-HT2A", 7.0, "antagonist"], ["5-HT3", 8.0, "antagonist"],
    ["5-HT2C", 9.0, "antagonist"], ["alpha2C", 18, "antagonist"], ["alpha2A", 20, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL6948", ref: "pdsp",
       note: { ja: "H1 親和性が突出して高く、低用量ほど鎮静が強い。食欲亢進・体重増加が多い。", en: "H1 affinity is far above the rest; sedation is strongest at low dose. Appetite gain and weight increase are common." } }),
  D("Trazodone", "トラゾドン", "ad-other", [
    ["5-HT2A", 36, "antagonist", null, "dm-ki"], ["alpha1", 42, "antagonist"], ["SERT", 160, "inhibitor"],
    ["H1", 220, "antagonist", null, "dm-ki"], ["5-HT2C", 224, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL621", ref: "pdsp",
       note: { ja: "低用量では 5-HT2A・α1 遮断が主で睡眠薬的に用いられる。持続勃起症は稀だが重要。", en: "At low dose mainly 5-HT2A/α1 blockade, used as a hypnotic. Priapism is rare but important." } }),
  D("Vortioxetine", "ボルチオキセチン", "ad-other", [
    ["SERT", 1.6, "inhibitor"], ["5-HT3", 3.7, "antagonist"], ["5-HT1A", 15, "agonist"],
    ["5-HT7", 19, "antagonist"], ["5-HT1B", 33, "partial"], ["5-HT1D", 54, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL1086227", ref: "bangandersen2011" }),
  D("Vilazodone", "ビラゾドン", "ad-other", [
    ["SERT", 0.1, "inhibitor"], ["5-HT1A", 2.1, "partial"],
  ], { jpApproved: false, chembl: "CHEMBL288517", ref: "pdsp" }),
  D("Bupropion", "ブプロピオン", "ad-other", [
    ["DAT", 2800, "inhibitor", "chembl2026", "bup-dat"],
    ["NET", 5000, "inhibitor", "chembl2026", "bup-net"],
  ], { jpApproved: false, chembl: "CHEMBL894", ref: "chembl2026",
       note: { ja: "親化合物のトランスポーター親和性は弱く、臨床作用の多くは活性代謝物ヒドロキシブプロピオンによると考えられる。日本では未承認。", en: "The parent compound has weak transporter affinity; much of the clinical action is attributed to the metabolite hydroxybupropion. Not approved in Japan." } }),

  // ===== 抗うつ薬（三環系・四環系） =====
  D("Amitriptyline", "アミトリプチリン", "tca", [
    ["H1", 1.1, "antagonist"], ["SERT", 4.3, "inhibitor"], ["M1", 18, "antagonist", null, "dm-ki"],
    ["5-HT2A", 25, "antagonist", null, "dm-ki"], ["alpha1", 27, "antagonist"], ["NET", 35, "inhibitor", null, "dm-ki"],
  ], { jpApproved: true, chembl: "CHEMBL629", ref: "tatsumi1997",
       note: { ja: "小児の夜尿症にも用いられる。過量時の心毒性に注意。", en: "Also used for paediatric enuresis; cardiotoxic in overdose." } }),
  D("Nortriptyline", "ノルトリプチリン", "tca", [
    ["NET", 4.4, "inhibitor"], ["5-HT2A", 5.0, "antagonist"], ["H1", 10, "antagonist"],
    ["SERT", 18, "inhibitor"], ["M1", 37, "antagonist"], ["alpha1", 55, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL445", ref: "tatsumi1997" }),
  D("Clomipramine", "クロミプラミン", "tca", [
    ["SERT", 0.28, "inhibitor"], ["H1", 31, "antagonist"], ["NET", 38, "inhibitor"],
  ], { jpApproved: true, chembl: "CHEMBL415", ref: "tatsumi1997",
       note: { ja: "三環系で最も SERT 選択性が高く、強迫性障害で用いられる。", en: "The most SERT-selective tricyclic; used in OCD." } }),
  D("Imipramine", "イミプラミン", "tca", [
    ["SERT", 1.4, "inhibitor"], ["H1", 11, "antagonist"], ["alpha1", 32, "antagonist"],
    ["NET", 37, "inhibitor"], ["M1", 46, "antagonist"], ["5-HT2A", 80, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL11", ref: "tatsumi1997" }),
  D("Mianserin", "ミアンセリン", "tca", [
    ["H1", 0.3, "antagonist"], ["5-HT2A", 1.6, "antagonist"], ["5-HT2C", 3.0, "antagonist"],
    ["5-HT3", 5.0, "antagonist"], ["alpha1", 34, "antagonist"], ["alpha2A", 70, "antagonist", null, "dm-ki"],
  ], { jpApproved: true, chembl: "CHEMBL6437", ref: "pdsp" }),

  // ===== ADHD 治療薬・関連薬 =====
  D("Methylphenidate", "メチルフェニデート", "adhd", [
    ["DAT", 34, "inhibitor"], ["NET", 339, "inhibitor"],
  ], { jpApproved: true, chembl: "CHEMBL796", ref: "han2006",
       note: { ja: "日本では流通管理下で処方される。", en: "Prescribed under a registry system in Japan." } }),
  D("Lisdexamfetamine", "リスデキサンフェタミン", "adhd", [
    ["DAT", 100, "releaser"], ["NET", 40, "releaser"],
  ], { jpApproved: true, chembl: "CHEMBL1201218", ref: "rothman2001",
       note: { ja: "d-アンフェタミンのプロドラッグ。再取り込み阻害ではなく、トランスポーターを逆転させてモノアミンを遊離させる。値は d-アンフェタミンの遊離能（EC50, nM）であり、Ki ではない。", en: "Prodrug of d-amfetamine. Releases monoamines by reversing the transporter rather than blocking reuptake. Values are release EC50 (nM) for d-amfetamine, not Ki." } }),
  D("Atomoxetine", "アトモキセチン", "adhd", [
    ["NET", 5.0, "inhibitor"], ["SERT", 77, "inhibitor"], ["DAT", 1450, "inhibitor"],
  ], { jpApproved: true, chembl: "CHEMBL641", ref: "bymaster2002" }),
  D("Guanfacine", "グアンファシン", "adhd", [
    ["alpha2A", 30, "agonist"], ["alpha2B", 1000, "agonist"], ["alpha2C", 1300, "agonist"],
  ], { jpApproved: true, chembl: "CHEMBL1114", ref: "uhlen1994",
       note: { ja: "α2A 選択性が高く、クロニジンより鎮静が少ない。日本では小児・成人の ADHD に適応。", en: "α2A-selective, less sedating than clonidine. Approved in Japan for paediatric and adult ADHD." } }),
  D("Clonidine", "クロニジン", "adhd", [
    ["alpha2A", 3.0, "partial", null, "clon-a2a"], ["alpha2C", 8.0, "partial"],
    ["alpha2B", 11, "partial"],
    ["alpha1", 316, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL134", ref: "uhlen1994",
       note: { ja: "日本では高血圧の適応のみ（ADHD・PTSD への使用は適応外）。", en: "In Japan approved for hypertension only; ADHD/PTSD use is off-label." } }),

  // ===== 抗不安薬・鎮静薬 =====
  D("Prazosin", "プラゾシン", "anxiolytic", [["alpha1", 0.6, "antagonist"]],
    { jpApproved: true, chembl: "CHEMBL2", ref: "pdsp",
      note: { ja: "PTSD の悪夢・睡眠障害に対して用いられる（日本では高血圧・前立腺肥大の適応のみで、本用途は適応外）。大規模 RCT では有効性が確認されなかった報告もある。", en: "Used for PTSD nightmares and sleep disturbance; in Japan approved only for hypertension and BPH, so this use is off-label. A large RCT failed to confirm efficacy." } }),
  D("Propranolol", "プロプラノロール", "anxiolytic", [
    ["beta1", 1.8, "antagonist"], ["beta2", 0.8, "antagonist"], ["5-HT1A", 1000, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL27", ref: "baker2005",
       note: { ja: "身体症状優位の不安・アカシジア・振戦に用いられる。記憶再固定への影響が研究されてきたが、PTSD 予防効果は確立していない。喘息では禁忌。", en: "Used for somatic anxiety, akathisia and tremor. Studied for memory reconsolidation, but PTSD prevention is not established. Contraindicated in asthma." } }),
  D("Hydroxyzine", "ヒドロキシジン", "anxiolytic", [
    ["H1", 2.0, "antagonist"], ["5-HT2A", 350, "antagonist", null, "dm-ki"],
  ], { jpApproved: true, chembl: "CHEMBL896", ref: "pdsp",
       note: { ja: "依存性のない抗不安薬として用いられる。抗コリン作用と QT 延長に注意。", en: "Used as a non-dependence-forming anxiolytic; note anticholinergic effects and QT prolongation." } }),
  D("Buspirone", "ブスピロン", "anxiolytic", [
    ["5-HT1A", 5.7, "partial"], ["D3", 98, "antagonist"], ["D2", 240, "antagonist"],
  ], { jpApproved: false, chembl: "CHEMBL49", ref: "pdsp",
       note: { ja: "日本では未承認。", en: "Not approved in Japan." } }),
  D("Diazepam", "ジアゼパム", "anxiolytic", [
    ["GABAA-BZ", 15, "pam"],
  ], { jpApproved: true, chembl: "CHEMBL12", ref: "pdsp",
       note: { ja: "GABA-A 受容体のベンゾジアゼピン部位に結合する正のアロステリック調節薬。モノアミン受容体パネルには乗らない。耐性・依存・認知への影響から小児・思春期では慎重に。", en: "Positive allosteric modulator at the benzodiazepine site of GABA-A; outside the monoamine panel. Use cautiously in children and adolescents given tolerance, dependence and cognitive effects." } }),
  D("Clonazepam", "クロナゼパム", "anxiolytic", [
    ["GABAA-BZ", 1.0, "pam"],
  ], { jpApproved: true, chembl: "CHEMBL567", ref: "pdsp" }),

  // ===== 睡眠薬・概日リズム =====
  D("Suvorexant", "スボレキサント", "hypnotic", [
    ["OX1", 0.55, "antagonist"], ["OX2", 0.35, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL2103840", ref: "cox2010",
       note: { ja: "オレキシン受容体拮抗薬（DORA）。CYP3A4 阻害薬との併用に注意。", en: "Dual orexin receptor antagonist; caution with CYP3A4 inhibitors." } }),
  D("Lemborexant", "レンボレキサント", "hypnotic", [
    ["OX1", 4.8, "antagonist"], ["OX2", 0.61, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL3545311", ref: "beuckmann2017",
       note: { ja: "OX2 優先の拮抗薬。", en: "OX2-preferring antagonist." } }),
  D("Ramelteon", "ラメルテオン", "hypnotic", [
    ["MT1", 0.014, "agonist"], ["MT2", 0.112, "agonist"],
  ], { jpApproved: true, chembl: "CHEMBL1017", ref: "kato2005",
       note: { ja: "メラトニン受容体作動薬。依存性がなく、入眠困難に用いられる。", en: "Melatonin receptor agonist; no dependence, used for sleep-onset insomnia." } }),
  D("Melatonin", "メラトニン", "hypnotic", [
    ["MT1", 0.08, "agonist"], ["MT2", 0.38, "agonist"],
  ], { jpApproved: true, chembl: "CHEMBL45", ref: "pdsp",
       note: { ja: "日本では小児期の神経発達症に伴う入眠困難に対して承認されている（メラトベル）。", en: "In Japan approved for sleep-onset insomnia in children with neurodevelopmental disorders." } }),
  D("Cyproheptadine", "シプロヘプタジン", "hypnotic", [
    ["H1", 0.6, "antagonist"], ["5-HT2A", 1.5, "antagonist"], ["5-HT2C", 6.0, "antagonist"],
    ["M1", 100, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL1201336", ref: "pdsp",
       note: { ja: "PTSD の悪夢や、セロトニン症候群、食欲不振に対して用いられることがある（いずれも適応外）。", en: "Sometimes used off-label for PTSD nightmares, serotonin syndrome and appetite stimulation." } }),

  // ===== その他 =====
  D("Ketamine", "ケタミン", "other", [
    ["NMDA", 500, "antagonist"], ["sigma1", 65000, "agonist"],
  ], { jpApproved: true, chembl: "CHEMBL742", ref: "kohrs1998",
       note: { ja: "日本では麻酔薬として承認（麻薬指定）。治療抵抗性うつ病への用法は適応外。NMDA 受容体チャネル内の非競合的拮抗であり、ここでの Ki は他のモノアミン受容体と同列に比較できない。", en: "In Japan approved as an anaesthetic (controlled). Use in treatment-resistant depression is off-label. Non-competitive channel block; this Ki is not comparable with the monoamine receptors." } }),
  D("Memantine", "メマンチン", "other", [
    ["NMDA", 1000, "antagonist"], ["5-HT3", 2200, "antagonist"],
  ], { jpApproved: true, chembl: "CHEMBL807", ref: "pdsp",
       note: { ja: "日本ではアルツハイマー型認知症に承認。", en: "In Japan approved for Alzheimer's disease." } }),
];

export const DRUG_BY_NAME = Object.fromEntries(DRUGS.map((d) => [d.name, d]));
export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));

/** データセットのバージョン。配布データを更新したら必ず上げる。 */
export const DATA_VERSION = 5;
