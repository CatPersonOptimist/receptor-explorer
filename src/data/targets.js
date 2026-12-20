/**
 * 標的（受容体・トランスポーター・チャネル）の定義
 *
 * id      … データセット内の正準 ID
 * label   … 表示名（記号）
 * family  … 族 ID（FAMILIES 参照）
 * gene    … HGNC 遺伝子記号
 * uniprot … UniProt アクセッション（ヒト）
 * clinical… 当該標的の遮断／活性化で臨床上生じうる事象（教育用の要約）
 */

export const FAMILIES = [
  { id: "dopamine", ja: "ドパミン", en: "Dopamine" },
  { id: "serotonin", ja: "セロトニン", en: "Serotonin" },
  { id: "adrenergic", ja: "アドレナリン", en: "Adrenergic" },
  { id: "histamine", ja: "ヒスタミン", en: "Histamine" },
  { id: "muscarinic", ja: "ムスカリン", en: "Muscarinic" },
  { id: "transporter", ja: "トランスポーター", en: "Transporter" },
  { id: "other", ja: "その他", en: "Other" },
];

export const TARGETS = [
  // --- ドパミン ---
  { id: "D1", label: "D1", family: "dopamine", gene: "DRD1", uniprot: "P21728",
    clinical: { block: { ja: "前頭葉機能への影響（不明な点が多い）", en: "Prefrontal effects (poorly defined)" } } },
  { id: "D2", label: "D2", family: "dopamine", gene: "DRD2", uniprot: "P14416",
    clinical: {
      block: { ja: "抗精神病効果（線条体占拠 65〜80% が目安）／錐体外路症状・高プロラクチン血症（80% 超で増加）", en: "Antipsychotic efficacy (striatal occupancy 65–80%); EPS and hyperprolactinaemia above ~80%" },
      activate: { ja: "部分作動では D2 シグナルの安定化（過剰時は抑制、低下時は補完）", en: "Partial agonism stabilises D2 tone" },
      ref: "kapur2000" } },
  { id: "D3", label: "D3", family: "dopamine", gene: "DRD3", uniprot: "P35462",
    clinical: { block: { ja: "辺縁系優位。陰性症状・認知への関与が想定される", en: "Limbic-preferring; proposed role in negative/cognitive symptoms" } } },
  { id: "D4", label: "D4", family: "dopamine", gene: "DRD4", uniprot: "P21917",
    clinical: { block: { ja: "明確な臨床対応は確立していない", en: "No established clinical correlate" } } },

  // --- セロトニン ---
  { id: "5-HT1A", label: "5-HT1A", family: "serotonin", gene: "HTR1A", uniprot: "P08908",
    clinical: { activate: { ja: "抗不安・抗うつ作用。部分作動は錐体外路症状を軽減しうる", en: "Anxiolytic/antidepressant; partial agonism may mitigate EPS" } } },
  { id: "5-HT1B", label: "5-HT1B", family: "serotonin", gene: "HTR1B", uniprot: "P28222" },
  { id: "5-HT1D", label: "5-HT1D", family: "serotonin", gene: "HTR1D", uniprot: "P28221" },
  { id: "5-HT2A", label: "5-HT2A", family: "serotonin", gene: "HTR2A", uniprot: "P28223",
    clinical: {
      block: { ja: "錐体外路症状の軽減、徐波睡眠の増加。抗精神病薬の多くは恒常活性に対し逆作動として働く", en: "Reduced EPS, increased slow-wave sleep; most antipsychotics act as inverse agonists" },
      activate: { ja: "幻覚惹起（古典的幻覚剤の主要機序）", en: "Hallucinogenesis (classical psychedelics)" } } },
  { id: "5-HT2B", label: "5-HT2B", family: "serotonin", gene: "HTR2B", uniprot: "P41595",
    clinical: { activate: { ja: "長期作動は心臓弁膜症のリスク（フェンフルラミン等で問題化）", en: "Chronic agonism carries valvulopathy risk" } } },
  { id: "5-HT2C", label: "5-HT2C", family: "serotonin", gene: "HTR2C", uniprot: "P28335",
    clinical: { block: { ja: "食欲亢進・体重増加に寄与", en: "Contributes to appetite gain and weight increase" } } },
  { id: "5-HT3", label: "5-HT3", family: "serotonin", gene: "HTR3A", uniprot: "P46098",
    clinical: { block: { ja: "制吐作用。消化器系副作用の軽減", en: "Antiemetic; fewer GI adverse effects" } } },
  { id: "5-HT6", label: "5-HT6", family: "serotonin", gene: "HTR6", uniprot: "P50406" },
  { id: "5-HT7", label: "5-HT7", family: "serotonin", gene: "HTR7", uniprot: "P34969",
    clinical: { block: { ja: "概日リズム・気分・認知への関与が想定される", en: "Proposed role in circadian rhythm, mood and cognition" } } },

  // --- アドレナリン ---
  { id: "alpha1", label: "α1", family: "adrenergic", gene: "ADRA1A", uniprot: "P35348",
    clinical: { block: { ja: "起立性低血圧・めまい・鎮静。PTSD の悪夢を軽減しうる", en: "Orthostatic hypotension, dizziness, sedation; may reduce PTSD nightmares" } } },
  { id: "alpha2A", label: "α2A", family: "adrenergic", gene: "ADRA2A", uniprot: "P08913",
    clinical: {
      activate: { ja: "前頭前野機能の改善（ADHD）、鎮静・血圧低下", en: "Improved prefrontal function (ADHD), sedation, hypotension" },
      block: { ja: "ノルアドレナリン遊離の脱抑制", en: "Disinhibition of noradrenaline release" } } },
  { id: "alpha2B", label: "α2B", family: "adrenergic", gene: "ADRA2B", uniprot: "P18089" },
  { id: "alpha2C", label: "α2C", family: "adrenergic", gene: "ADRA2C", uniprot: "P18825" },
  { id: "beta1", label: "β1", family: "adrenergic", gene: "ADRB1", uniprot: "P08588",
    clinical: { block: { ja: "心拍数低下。身体症状優位の不安に用いられる", en: "Reduced heart rate; used for somatic anxiety" } } },
  { id: "beta2", label: "β2", family: "adrenergic", gene: "ADRB2", uniprot: "P07550",
    clinical: { block: { ja: "気管支攣縮のリスク（喘息では注意）", en: "Bronchospasm risk (caution in asthma)" } } },

  // --- ヒスタミン ---
  { id: "H1", label: "H1", family: "histamine", gene: "HRH1", uniprot: "P35367",
    clinical: { block: { ja: "鎮静・眠気。体重増加と最も強く相関する標的のひとつ", en: "Sedation; among the targets most strongly correlated with weight gain" },
      ref: "kroeze2003" } },

  // --- ムスカリン ---
  { id: "M1", label: "M1", family: "muscarinic", gene: "CHRM1", uniprot: "P11229",
    clinical: { block: { ja: "口渇・便秘・尿閉・認知機能低下・せん妄", en: "Dry mouth, constipation, urinary retention, cognitive impairment, delirium" } } },
  { id: "M2", label: "M2", family: "muscarinic", gene: "CHRM2", uniprot: "P08172",
    clinical: { block: { ja: "頻脈", en: "Tachycardia" } } },
  { id: "M3", label: "M3", family: "muscarinic", gene: "CHRM3", uniprot: "P20309",
    clinical: { block: { ja: "唾液分泌低下、インスリン分泌への影響", en: "Reduced salivation; effects on insulin secretion" } } },
  { id: "M4", label: "M4", family: "muscarinic", gene: "CHRM4", uniprot: "P08173",
    clinical: { activate: { ja: "線条体ドパミン遊離の抑制（抗精神病作用の新しい標的）", en: "Suppresses striatal dopamine release (novel antipsychotic target)" } } },

  // --- トランスポーター ---
  { id: "SERT", label: "SERT", family: "transporter", gene: "SLC6A4", uniprot: "P31645",
    clinical: { block: { ja: "抗うつ・抗不安効果。性機能障害・消化器症状・中止後症状", en: "Antidepressant/anxiolytic; sexual dysfunction, GI effects, discontinuation symptoms" } } },
  { id: "NET", label: "NET", family: "transporter", gene: "SLC6A2", uniprot: "P23975",
    clinical: { block: { ja: "意欲・集中の改善。血圧上昇・頻脈・発汗", en: "Improved drive and focus; raised blood pressure, tachycardia, sweating" } } },
  { id: "DAT", label: "DAT", family: "transporter", gene: "SLC6A3", uniprot: "Q01959",
    clinical: { block: { ja: "注意・覚醒の改善。食欲低下・不眠・依存リスク", en: "Improved attention and arousal; appetite loss, insomnia, abuse liability" } } },

  // --- その他 ---
  { id: "sigma1", label: "σ1", family: "other", gene: "SIGMAR1", uniprot: "Q99720" },
  { id: "OX1", label: "OX1", family: "other", gene: "HCRTR1", uniprot: "O43613",
    clinical: { block: { ja: "覚醒維持系の抑制（入眠促進）", en: "Suppresses wake-promoting drive" } } },
  { id: "OX2", label: "OX2", family: "other", gene: "HCRTR2", uniprot: "O43614",
    clinical: { block: { ja: "覚醒維持系の抑制。睡眠構築を保ちやすいとされる", en: "Suppresses wake drive; relatively preserved sleep architecture" } } },
  { id: "MT1", label: "MT1", family: "other", gene: "MTNR1A", uniprot: "P48039",
    clinical: { activate: { ja: "入眠促進", en: "Promotes sleep onset" } } },
  { id: "MT2", label: "MT2", family: "other", gene: "MTNR1B", uniprot: "P49286",
    clinical: { activate: { ja: "概日リズムの位相変位", en: "Circadian phase shifting" } } },
  { id: "GABAA-BZ", label: "GABA-A", family: "other", gene: "GABRA1", uniprot: "P14867",
    clinical: { activate: { ja: "正のアロステリック調節により抗不安・鎮静・抗けいれん。耐性・依存・認知への影響", en: "PAM: anxiolysis, sedation, anticonvulsant; tolerance, dependence, cognitive effects" } } },
  { id: "NMDA", label: "NMDA", family: "other", gene: "GRIN1", uniprot: "Q05586",
    clinical: { block: { ja: "解離・急速な抗うつ効果（ケタミン）", en: "Dissociation; rapid antidepressant effect (ketamine)" } } },
];

export const TARGET_BY_ID = Object.fromEntries(TARGETS.map((t) => [t.id, t]));
export const FAMILY_BY_ID = Object.fromEntries(FAMILIES.map((f) => [f.id, f]));
