import { useState, useMemo, useEffect, useRef } from "react";

/*
 * 受容体プロファイル・エクスプローラー / Receptor Profile Explorer
 * -----------------------------------------------------------------
 * 向精神薬の受容体・トランスポーター結合プロファイルを、
 *  (1) 薬剤ビュー: 各薬剤の親和性ヒートマップ（自身の最高親和性から一定範囲で正規化）
 *  (2) 受容体ビュー: ある標的を「主に占拠する薬剤」を絶対Ki順にランキング
 * として可視化する参照ツール。
 *
 * データの出所（値は参照用の近似値。アッセイ間・種間で変動する）:
 *   - 結合親和性 Ki (nM): NIMH-PDSP Ki Database (https://pdsp.unc.edu) 等の公表値を基準
 *   - 機能方向（作動/拮抗/部分作動/逆作動/阻害）: IUPHAR/BPS Guide to PHARMACOLOGY + 一次文献
 *
 * データセットは JSON でエクスポート/インポート可能（下部「データについて」参照）。
 * スキーマ: { targets?: [{id,label,family}], drugs: [{name,jp,cls,binds:[[targetId,ki,action],...]}] }
 *   action ∈ 'antagonist' | 'inverse' | 'partial' | 'agonist' | 'inhibitor'
 */

// ---- 標的（列の正準順・受容体族グループ） -------------------------------
const DEFAULT_TARGETS = [
  { id: "D1", label: "D1", family: "ドパミン" },
  { id: "D2", label: "D2", family: "ドパミン" },
  { id: "D3", label: "D3", family: "ドパミン" },
  { id: "D4", label: "D4", family: "ドパミン" },
  { id: "5-HT1A", label: "5-HT1A", family: "セロトニン" },
  { id: "5-HT1B", label: "5-HT1B", family: "セロトニン" },
  { id: "5-HT1D", label: "5-HT1D", family: "セロトニン" },
  { id: "5-HT2A", label: "5-HT2A", family: "セロトニン" },
  { id: "5-HT2B", label: "5-HT2B", family: "セロトニン" },
  { id: "5-HT2C", label: "5-HT2C", family: "セロトニン" },
  { id: "5-HT3", label: "5-HT3", family: "セロトニン" },
  { id: "5-HT6", label: "5-HT6", family: "セロトニン" },
  { id: "5-HT7", label: "5-HT7", family: "セロトニン" },
  { id: "alpha1", label: "α1", family: "アドレナリン" },
  { id: "alpha2A", label: "α2A", family: "アドレナリン" },
  { id: "alpha2C", label: "α2C", family: "アドレナリン" },
  { id: "H1", label: "H1", family: "ヒスタミン" },
  { id: "M1", label: "M1", family: "ムスカリン" },
  { id: "M3", label: "M3", family: "ムスカリン" },
  { id: "SERT", label: "SERT", family: "トランスポーター" },
  { id: "NET", label: "NET", family: "トランスポーター" },
  { id: "DAT", label: "DAT", family: "トランスポーター" },
  { id: "sigma1", label: "σ1", family: "シグマ" },
];

// ---- 薬剤データ（Ki は nM の参照近似値） --------------------------------
const A = "antagonist", INV = "inverse", P = "partial", AG = "agonist", INH = "inhibitor";
const DEFAULT_DRUGS = [
  // 抗精神病薬（第一世代）
  { name: "Haloperidol", jp: "ハロペリドール", cls: "抗精神病薬 (FGA)", binds: [["D2",1.4,A],["D3",2.5,A],["D4",3.0,A],["sigma1",3.0,A],["alpha1",12,A],["5-HT2A",78,A],["D1",120,A],["H1",1800,A]] },
  { name: "Chlorpromazine", jp: "クロルプロマジン", cls: "抗精神病薬 (FGA)", binds: [["alpha1",0.3,A],["D2",2.0,A],["H1",3.0,A],["5-HT2A",3.5,A],["5-HT2C",13,A],["M1",47,A],["D1",76,A],["alpha2A",184,A]] },
  { name: "Sulpiride", jp: "スルピリド", cls: "抗精神病薬 (BZM)", binds: [["D2",8.0,A],["D3",15,A]] },
  // 抗精神病薬（第二世代）
  { name: "Risperidone", jp: "リスペリドン", cls: "抗精神病薬 (SGA)", binds: [["5-HT2A",0.2,A],["alpha1",2.0,A],["5-HT7",3.0,A],["D2",3.1,A],["D4",8.0,A],["alpha2C",8.0,A],["D3",9.0,A],["H1",20,A],["5-HT2C",32,A]] },
  { name: "Paliperidone", jp: "パリペリドン", cls: "抗精神病薬 (SGA)", binds: [["5-HT2A",1.2,A],["5-HT7",2.7,A],["alpha1",4.0,A],["D2",4.2,A],["alpha2C",5.0,A],["D3",6.0,A],["H1",19,A]] },
  { name: "Olanzapine", jp: "オランザピン", cls: "抗精神病薬 (SGA)", binds: [["5-HT2A",4.0,A],["H1",7.0,A],["5-HT6",10,A],["M3",13,A],["D2",20,A],["5-HT2C",23,A],["M1",26,A],["D1",31,A],["D3",50,A],["alpha1",54,A]] },
  { name: "Quetiapine", jp: "クエチアピン", cls: "抗精神病薬 (SGA)", binds: [["H1",11,A],["alpha1",15,A],["5-HT2A",38,A],["M1",120,A],["D2",245,A],["5-HT1A",300,P],["5-HT7",307,A],["alpha2C",617,A],["D1",1200,A],["5-HT2C",1500,A]] },
  { name: "Clozapine", jp: "クロザピン", cls: "抗精神病薬 (SGA)", binds: [["H1",1.1,A],["M1",1.4,P],["5-HT2A",4.0,A],["alpha1",4.0,A],["5-HT6",4.0,A],["5-HT2C",5.0,A],["5-HT7",18,A],["M3",20,A],["D4",24,A],["alpha2C",90,A],["D2",130,A],["D1",140,A]] },
  { name: "Aripiprazole", jp: "アリピプラゾール", cls: "抗精神病薬 (SGA・DPA)", binds: [["D2",0.34,P],["5-HT2B",0.4,A],["D3",0.8,P],["5-HT1A",1.7,P],["5-HT2A",3.4,A],["5-HT2C",15,A],["5-HT7",39,A],["D4",44,A],["alpha1",57,A],["H1",61,A]] },
  { name: "Brexpiprazole", jp: "ブレクスピプラゾール", cls: "抗精神病薬 (SGA・SDAM)", binds: [["5-HT1A",0.12,P],["alpha1",0.17,A],["D2",0.3,P],["5-HT2A",0.47,A],["alpha2C",0.59,A],["D3",1.1,P],["5-HT2B",1.1,A],["5-HT7",3.7,A],["H1",19,A]] },
  { name: "Cariprazine", jp: "カリプラジン", cls: "抗精神病薬 (SGA・DPA)", binds: [["D3",0.085,P],["D2",0.49,P],["5-HT2B",0.58,A],["5-HT1A",2.6,P],["5-HT2A",18.8,A],["H1",23,A]] },
  { name: "Ziprasidone", jp: "ジプラシドン", cls: "抗精神病薬 (SGA)", binds: [["5-HT2A",0.4,A],["5-HT2C",1.3,A],["5-HT1D",2.0,A],["5-HT1A",3.4,AG],["D2",4.8,A],["D3",7.2,A],["5-HT7",9.3,A],["alpha1",11,A],["H1",47,A],["SERT",53,INH]] },
  { name: "Lurasidone", jp: "ルラシドン", cls: "抗精神病薬 (SGA)", binds: [["5-HT7",0.5,A],["D2",1.7,A],["5-HT2A",2.0,A],["5-HT1A",6.4,P],["alpha2C",11,A],["alpha2A",41,A]] },
  { name: "Asenapine", jp: "アセナピン", cls: "抗精神病薬 (SGA)", binds: [["5-HT2C",0.03,A],["5-HT2A",0.06,A],["5-HT7",0.13,A],["5-HT2B",0.18,A],["5-HT6",0.25,A],["D3",0.42,A],["H1",1.0,A],["D4",1.1,A],["alpha1",1.2,A],["alpha2C",1.2,A],["D2",1.3,A],["D1",1.4,A],["5-HT1A",2.5,P]] },
  { name: "Blonanserin", jp: "ブロナンセリン", cls: "抗精神病薬 (SGA・DSA)", binds: [["D2",0.14,A],["D3",0.49,A],["5-HT2A",0.81,A],["5-HT6",11,A],["5-HT2C",25,A],["alpha1",27,A]] },
  { name: "Perospirone", jp: "ペロスピロン", cls: "抗精神病薬 (SGA)", binds: [["5-HT2A",0.6,A],["D2",1.4,A],["5-HT1A",2.9,P],["alpha1",11,A],["5-HT7",30,A]] },
  { name: "Amisulpride", jp: "アミスルプリド", cls: "抗精神病薬 (BZM)", binds: [["D2",1.3,A],["D3",2.4,A],["5-HT7",11.5,A]] },
  { name: "Pimavanserin", jp: "ピマバンセリン", cls: "抗精神病薬 (5-HT2A逆作動)", binds: [["5-HT2A",0.4,INV],["5-HT2C",16,INV]] },
  // 抗うつ薬
  { name: "Fluoxetine", jp: "フルオキセチン", cls: "抗うつ薬 (SSRI)", binds: [["SERT",1.0,INH],["5-HT2C",55,A],["NET",240,INH]] },
  { name: "Paroxetine", jp: "パロキセチン", cls: "抗うつ薬 (SSRI)", binds: [["SERT",0.13,INH],["NET",40,INH],["M1",108,A]] },
  { name: "Sertraline", jp: "セルトラリン", cls: "抗うつ薬 (SSRI)", binds: [["SERT",0.29,INH],["DAT",25,INH],["sigma1",57,A]] },
  { name: "Escitalopram", jp: "エスシタロプラム", cls: "抗うつ薬 (SSRI)", binds: [["SERT",1.1,INH]] },
  { name: "Citalopram", jp: "シタロプラム", cls: "抗うつ薬 (SSRI)", binds: [["SERT",1.4,INH],["H1",380,A]] },
  { name: "Fluvoxamine", jp: "フルボキサミン", cls: "抗うつ薬 (SSRI)", binds: [["SERT",2.3,INH],["sigma1",36,AG]] },
  { name: "Venlafaxine", jp: "ベンラファキシン", cls: "抗うつ薬 (SNRI)", binds: [["SERT",8.9,INH],["NET",1060,INH]] },
  { name: "Desvenlafaxine", jp: "デスベンラファキシン", cls: "抗うつ薬 (SNRI)", binds: [["SERT",40,INH],["NET",558,INH]] },
  { name: "Duloxetine", jp: "デュロキセチン", cls: "抗うつ薬 (SNRI)", binds: [["SERT",0.8,INH],["NET",7.5,INH],["DAT",240,INH]] },
  { name: "Milnacipran", jp: "ミルナシプラン", cls: "抗うつ薬 (SNRI)", binds: [["SERT",9.0,INH],["NET",10,INH]] },
  { name: "Mirtazapine", jp: "ミルタザピン", cls: "抗うつ薬 (NaSSA)", binds: [["H1",0.14,A],["5-HT2A",7.0,A],["5-HT3",8.0,A],["5-HT2C",9.0,A],["alpha2C",18,A],["alpha2A",20,A]] },
  { name: "Mianserin", jp: "ミアンセリン", cls: "抗うつ薬 (四環系)", binds: [["H1",0.3,A],["5-HT2A",1.6,A],["5-HT2C",3.0,A],["5-HT3",5.0,A],["alpha1",34,A],["alpha2A",70,A]] },
  { name: "Trazodone", jp: "トラゾドン", cls: "抗うつ薬 (SARI)", binds: [["5-HT2A",36,A],["alpha1",42,A],["SERT",160,INH],["H1",220,A],["5-HT2C",224,A]] },
  { name: "Vortioxetine", jp: "ボルチオキセチン", cls: "抗うつ薬 (多元機序)", binds: [["SERT",1.6,INH],["5-HT3",3.7,A],["5-HT1A",15,AG],["5-HT7",19,A],["5-HT1B",33,P],["5-HT1D",54,A]] },
  { name: "Vilazodone", jp: "ビラゾドン", cls: "抗うつ薬 (SPARI)", binds: [["SERT",0.1,INH],["5-HT1A",2.1,P]] },
  { name: "Bupropion", jp: "ブプロピオン", cls: "抗うつ薬 (NDRI)", binds: [["DAT",526,INH],["NET",1389,INH]] },
  { name: "Amitriptyline", jp: "アミトリプチリン", cls: "抗うつ薬 (三環系)", binds: [["H1",1.1,A],["SERT",4.3,INH],["M1",18,A],["5-HT2A",25,A],["alpha1",27,A],["NET",35,INH]] },
  { name: "Nortriptyline", jp: "ノルトリプチリン", cls: "抗うつ薬 (三環系)", binds: [["NET",4.4,INH],["5-HT2A",5.0,A],["H1",10,A],["SERT",18,INH],["M1",37,A],["alpha1",55,A]] },
  { name: "Clomipramine", jp: "クロミプラミン", cls: "抗うつ薬 (三環系)", binds: [["SERT",0.28,INH],["H1",31,A],["NET",38,INH]] },
  { name: "Imipramine", jp: "イミプラミン", cls: "抗うつ薬 (三環系)", binds: [["SERT",1.4,INH],["H1",11,A],["alpha1",32,A],["NET",37,INH],["M1",46,A],["5-HT2A",80,A]] },
  // トラウマ / 児童青年期に関連する薬剤・補助薬
  { name: "Prazosin", jp: "プラゾシン", cls: "α1拮抗薬 (PTSD悪夢)", binds: [["alpha1",0.6,A]] },
  { name: "Clonidine", jp: "クロニジン", cls: "α2作動薬", binds: [["alpha2A",3.0,AG],["alpha2C",8.0,AG],["alpha1",316,A]] },
  { name: "Guanfacine", jp: "グアンファシン", cls: "α2A作動薬", binds: [["alpha2A",30,AG]] },
  { name: "Atomoxetine", jp: "アトモキセチン", cls: "選択的NET阻害薬", binds: [["NET",5.0,INH],["SERT",77,INH],["DAT",1450,INH]] },
  { name: "Methylphenidate", jp: "メチルフェニデート", cls: "DA/NA再取り込み阻害", binds: [["DAT",34,INH],["NET",339,INH]] },
  { name: "Buspirone", jp: "ブスピロン", cls: "5-HT1A部分作動 (抗不安)", binds: [["5-HT1A",5.7,P],["D3",98,A],["D2",240,A]] },
];

const DEFAULT_INITIAL = ["Quetiapine", "Aripiprazole", "Prazosin"];

// ---- 機能方向の表示スタイル -------------------------------------------
const ACTIONS = {
  antagonist: { jp: "拮抗", en: "antagonist", hue: 222 },
  inverse:    { jp: "逆作動", en: "inverse agonist", hue: 275 },
  partial:    { jp: "部分作動", en: "partial agonist", hue: 35 },
  agonist:    { jp: "作動", en: "agonist", hue: 145 },
  inhibitor:  { jp: "阻害", en: "inhibitor", hue: 190 },
};

// ---- ユーティリティ ---------------------------------------------------
const pKi = (ki) => 9 - Math.log10(ki); // ki in nM
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function formatKi(ki) {
  if (ki < 1) return ki.toPrecision(2).replace(/\.?0+$/, "");
  if (ki < 10) return (Math.round(ki * 10) / 10).toString();
  return Math.round(ki).toLocaleString("en-US");
}

// affinity(pKi) -> 濃淡, action -> 色相 でセル背景を作る
function cellStyle(ki, action, muted) {
  const t = clamp((pKi(ki) - 5.5) / (9.5 - 5.5), 0, 1); // 0 weak .. 1 strong
  const hue = ACTIONS[action]?.hue ?? 220;
  const sat = 26 + t * 46;
  const light = 92 - t * 50;
  const bg = muted
    ? `hsl(${hue}, 12%, 95%)`
    : `hsl(${hue}, ${sat}%, ${light}%)`;
  const fg = muted ? "#9aa3ad" : light < 60 ? "#ffffff" : "#1a1f27";
  return { background: bg, color: fg };
}

const STORE_KEY = "rpe:dataset:v1";
const SEL_KEY = "rpe:selection:v1";

// ---- localStorage 永続化（利用不可でも既定で動作） ---------------------
function loadDataset() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && Array.isArray(p.drugs)) return { targets: p.targets || DEFAULT_TARGETS, drugs: p.drugs };
    }
  } catch (_) {}
  return { targets: DEFAULT_TARGETS, drugs: DEFAULT_DRUGS };
}
function loadSelection() {
  try {
    const raw = localStorage.getItem(SEL_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s) && s.length) return s;
    }
  } catch (_) {}
  return DEFAULT_INITIAL;
}
function persist(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
}

export default function App() {
  const [dataset, setDataset] = useState(loadDataset);
  const [selected, setSelected] = useState(loadSelection);
  const [thresholdLog, setThresholdLog] = useState(2); // 桁数（1〜3 or 99=すべて）
  const [tab, setTab] = useState("matrix"); // matrix | receptor
  const [receptorId, setReceptorId] = useState("5-HT2A");
  const [query, setQuery] = useState("");
  const [ddOpen, setDdOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [showAbout, setShowAbout] = useState(false);
  const fileRef = useRef(null);
  const ddRef = useRef(null);

  // ドロップダウン外クリックで閉じる
  useEffect(() => {
    const h = (e) => { if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const drugByName = useMemo(() => {
    const m = {}; dataset.drugs.forEach((d) => (m[d.name] = d)); return m;
  }, [dataset]);

  const targetById = useMemo(() => {
    const m = {}; dataset.targets.forEach((t) => (m[t.id] = t)); return m;
  }, [dataset]);

  const selectedDrugs = selected.map((n) => drugByName[n]).filter(Boolean);

  // 各薬剤の正規化済み標的（最高親和性から thresholdLog 桁以内）
  const normFor = (drug) => {
    if (!drug || !drug.binds.length) return { cutoff: 0, ids: new Set() };
    const minKi = Math.min(...drug.binds.map((b) => b[1]));
    const cutoff = thresholdLog >= 99 ? Infinity : minKi * Math.pow(10, thresholdLog);
    const ids = new Set(drug.binds.filter((b) => b[1] <= cutoff).map((b) => b[0]));
    return { cutoff, ids };
  };

  // マトリクスの列 = 選択薬剤の正規化標的の和集合（正準順）
  const columns = useMemo(() => {
    const inThreshold = new Set();
    selectedDrugs.forEach((d) => normFor(d).ids.forEach((id) => inThreshold.add(id)));
    return dataset.targets.filter((t) => inThreshold.has(t.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDrugs, thresholdLog, dataset]);

  const bindMap = (drug) => {
    const m = {}; drug.binds.forEach((b) => (m[b[0]] = { ki: b[1], action: b[2] })); return m;
  };

  // 受容体ビュー: 当該標的を持つ全薬剤を絶対Ki順に
  const receptorRanking = useMemo(() => {
    const rows = [];
    dataset.drugs.forEach((d) => {
      const b = d.binds.find((x) => x[0] === receptorId);
      if (b) rows.push({ name: d.name, jp: d.jp, cls: d.cls, ki: b[1], action: b[2] });
    });
    return rows.sort((a, b) => a.ki - b.ki);
  }, [receptorId, dataset]);

  // 利用可能な追加候補（未選択の薬剤）
  const available = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.drugs
      .filter((d) => !selected.includes(d.name))
      .filter((d) => !q || d.name.toLowerCase().includes(q) || (d.jp && d.jp.includes(query.trim())) || d.cls.includes(query.trim()));
  }, [dataset, selected, query]);

  const availableByClass = useMemo(() => {
    const groups = {};
    available.forEach((d) => { (groups[d.cls] = groups[d.cls] || []).push(d); });
    return groups;
  }, [available]);

  const addDrug = (name) => {
    if (selected.includes(name)) return;
    const next = [...selected, name];
    setSelected(next); persist(SEL_KEY, next);
    setQuery(""); setDdOpen(false);
  };
  const removeDrug = (name) => {
    const next = selected.filter((n) => n !== name);
    setSelected(next); persist(SEL_KEY, next);
  };

  // ---- データセット更新 ----
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "receptor_dataset.json"; a.click();
    URL.revokeObjectURL(url);
    flash("現在のデータセットを書き出しました");
  };
  const importJSON = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.drugs)) throw new Error("drugs 配列がありません");
        const ds = { targets: parsed.targets || DEFAULT_TARGETS, drugs: parsed.drugs };
        setDataset(ds); persist(STORE_KEY, ds);
        const stillValid = selected.filter((n) => ds.drugs.some((d) => d.name === n));
        const nextSel = stillValid.length ? stillValid : ds.drugs.slice(0, 3).map((d) => d.name);
        setSelected(nextSel); persist(SEL_KEY, nextSel);
        flash(`データセットを更新しました（${ds.drugs.length} 剤）`);
      } catch (e) {
        flash("読み込み失敗: JSON 形式を確認してください（" + e.message + "）", true);
      }
    };
    reader.readAsText(file);
  };
  const resetData = () => {
    const ds = { targets: DEFAULT_TARGETS, drugs: DEFAULT_DRUGS };
    setDataset(ds); persist(STORE_KEY, ds);
    setSelected(DEFAULT_INITIAL); persist(SEL_KEY, DEFAULT_INITIAL);
    flash("既定のデータセットに戻しました");
  };
  const flash = (msg, isErr) => { setNotice((isErr ? "⚠ " : "") + msg); setTimeout(() => setNotice(""), 3500); };

  const thLabel = thresholdLog >= 99 ? "すべて表示" : `${thresholdLog} 桁以内（×${Math.pow(10, thresholdLog).toLocaleString("en-US")}）`;

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900" style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 sm:py-8">

        {/* ヘッダー */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-5">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-teal-700">Receptor Profile Explorer</div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">受容体プロファイル・エクスプローラー</h1>
            <p className="text-sm text-slate-500 mt-1.5 max-w-2xl">
              向精神薬の受容体・トランスポーター結合プロファイル。親和性は各薬剤の最高親和性からの相対で正規化し、
              機能方向（作動・拮抗・部分作動・逆作動・阻害）を色相で符号化。
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button onClick={exportJSON} className="text-xs px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 transition-colors">エクスポート</button>
            <button onClick={() => fileRef.current && fileRef.current.click()} className="text-xs px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 transition-colors">インポート</button>
            <button onClick={resetData} className="text-xs px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 transition-colors">既定に戻す</button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden"
              onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) importJSON(f); e.target.value = ""; }} />
          </div>
        </header>

        {notice && (
          <div className="mt-3 text-xs px-3 py-2 rounded-md bg-teal-50 text-teal-800 border border-teal-200">{notice}</div>
        )}

        {/* 薬剤セレクタ */}
        <section className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-slate-600">使用薬剤（{selected.length} 剤選択中）</label>
            <span className="text-[11px] text-slate-400 font-mono">全 {dataset.drugs.length} 剤</span>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {selectedDrugs.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-white border border-slate-300 text-sm">
                <span className="font-medium">{d.name}</span>
                <span className="text-[11px] text-slate-400">{d.jp}</span>
                <button onClick={() => removeDrug(d.name)} aria-label={`${d.name} を外す`}
                  className="ml-0.5 w-5 h-5 grid place-items-center rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100">×</button>
              </span>
            ))}
            {selectedDrugs.length === 0 && <span className="text-sm text-slate-400 py-1">薬剤を追加してください</span>}
          </div>

          {/* 検索付きドロップダウン */}
          <div className="relative max-w-md" ref={ddRef}>
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setDdOpen(true); }}
              onFocus={() => setDdOpen(true)}
              placeholder="＋ 薬剤を追加（名称・分類で検索）"
              className="w-full text-sm px-3 py-2 rounded-md border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
            />
            {ddOpen && (
              <div className="absolute z-20 mt-1 w-full max-h-72 overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg">
                {Object.keys(availableByClass).length === 0 && (
                  <div className="px-3 py-3 text-sm text-slate-400">該当なし</div>
                )}
                {Object.entries(availableByClass).map(([cls, drugs]) => (
                  <div key={cls}>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-50 sticky top-0">{cls}</div>
                    {drugs.map((d) => (
                      <button key={d.name} onClick={() => addDrug(d.name)}
                        className="w-full text-left px-3 py-1.5 text-sm hover:bg-teal-50 flex items-center justify-between">
                        <span><span className="font-medium">{d.name}</span> <span className="text-slate-400 text-xs">{d.jp}</span></span>
                        <span className="text-teal-600 text-xs">追加</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* タブ */}
        <div className="mt-6 flex gap-1 border-b border-slate-200">
          {[["matrix", "薬剤ビュー（親和性マトリクス）"], ["receptor", "受容体ビュー（主占拠ランキング）"]].map(([id, lbl]) => (
            <button key={id} onClick={() => setTab(id)}
              className={"px-3 py-2 text-sm -mb-px border-b-2 transition-colors " +
                (tab === id ? "border-teal-600 text-teal-700 font-medium" : "border-transparent text-slate-500 hover:text-slate-800")}>
              {lbl}
            </button>
          ))}
        </div>

        {/* 凡例 */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="text-slate-400">機能方向</span>
          {Object.entries(ACTIONS).map(([k, v]) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm" style={{ background: `hsl(${v.hue}, 60%, 55%)` }} />
              <span className="text-slate-600">{v.jp}</span>
            </span>
          ))}
          <span className="text-slate-300 mx-1">|</span>
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            親和性
            <span className="inline-block w-24 h-3 rounded-sm" style={{ background: "linear-gradient(90deg, hsl(222,26%,90%), hsl(222,60%,45%))" }} />
            <span className="text-slate-400">弱 → 強</span>
          </span>
        </div>

        {/* ===== 薬剤ビュー ===== */}
        {tab === "matrix" && (
          <section className="mt-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
              <label className="text-xs text-slate-600">表示閾値（最高親和性からの許容差）: <span className="font-mono text-slate-800">{thLabel}</span></label>
              <input type="range" min={1} max={4} step={1} value={thresholdLog === 99 ? 4 : thresholdLog}
                onChange={(e) => { const v = Number(e.target.value); setThresholdLog(v === 4 ? 99 : v); }}
                className="w-48 accent-teal-600" />
              <span className="text-[11px] text-slate-400">1・2・3 桁 / すべて</span>
            </div>

            {selectedDrugs.length === 0 ? (
              <Empty>薬剤を選択するとプロファイルが表示されます。</Empty>
            ) : columns.length === 0 ? (
              <Empty>該当する標的がありません。</Empty>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="border-collapse text-sm" style={{ fontFeatureSettings: '"tnum" 1' }}>
                  <thead>
                    <tr>
                      <th className="sticky left-0 z-10 bg-white text-left px-3 py-2 border-b border-slate-200 min-w-[160px]">薬剤</th>
                      {columns.map((t, i) => {
                        const first = i === 0 || columns[i - 1].family !== t.family;
                        return (
                          <th key={t.id} className={"px-2 py-2 border-b border-slate-200 text-center align-bottom " + (first ? "border-l border-slate-200" : "")}>
                            <div className="text-[10px] text-slate-400 font-normal h-3">{first ? t.family : ""}</div>
                            <div className="font-mono text-xs text-slate-700 whitespace-nowrap">{t.label}</div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDrugs.map((d) => {
                      const bm = bindMap(d);
                      const norm = normFor(d);
                      return (
                        <tr key={d.name} className="border-b border-slate-100 last:border-0">
                          <td className="sticky left-0 z-10 bg-white px-3 py-1.5 whitespace-nowrap">
                            <div className="font-medium leading-tight">{d.name}</div>
                            <div className="text-[10px] text-slate-400 leading-tight">{d.jp}</div>
                          </td>
                          {columns.map((t, i) => {
                            const first = i === 0 || columns[i - 1].family !== t.family;
                            const hit = bm[t.id];
                            if (!hit) return <td key={t.id} className={"px-2 py-1.5 text-center text-slate-200 " + (first ? "border-l border-slate-200" : "")}>·</td>;
                            const muted = !norm.ids.has(t.id);
                            const st = cellStyle(hit.ki, hit.action, muted);
                            return (
                              <td key={t.id} className={"p-1 text-center " + (first ? "border-l border-slate-200" : "")}>
                                <div title={`${d.name} × ${t.label}\nKi ≈ ${formatKi(hit.ki)} nM\n${ACTIONS[hit.action].jp}（${ACTIONS[hit.action].en}）${muted ? "\n※閾値外" : ""}`}
                                  className="rounded px-1.5 py-1 font-mono text-[11px] leading-none" style={st}>
                                  <div className="font-semibold">{formatKi(hit.ki)}</div>
                                  <div className="text-[8px] opacity-80 mt-0.5">{ACTIONS[hit.action].jp}</div>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-2 text-[11px] text-slate-400">
              数値は Ki（nM, 参照近似値）。淡色セルは当該薬剤の表示閾値外（親和性はあるが相対的に弱い）。「·」は収載データなし。
            </p>
          </section>
        )}

        {/* ===== 受容体ビュー ===== */}
        {tab === "receptor" && (
          <section className="mt-4">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <label className="text-xs text-slate-600">標的:</label>
              <select value={receptorId} onChange={(e) => setReceptorId(e.target.value)}
                className="text-sm px-2 py-1.5 rounded-md border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40">
                {Object.entries(groupTargets(dataset.targets)).map(([fam, ts]) => (
                  <optgroup key={fam} label={fam}>
                    {ts.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                  </optgroup>
                ))}
              </select>
              <span className="text-xs text-slate-400">— {targetById[receptorId]?.family} 受容体を親和性順（絶対Ki）でランキング</span>
            </div>

            {receptorRanking.length === 0 ? (
              <Empty>この標的に対する収載データがありません。</Empty>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                {receptorRanking.map((r, idx) => {
                  const maxP = pKi(receptorRanking[0].ki);
                  const w = clamp((pKi(r.ki) / maxP) * 100, 6, 100);
                  const inSel = selected.includes(r.name);
                  return (
                    <div key={r.name} className={"flex items-center gap-3 px-3 py-2 " + (inSel ? "bg-teal-50/40" : "")}>
                      <span className="w-6 text-right font-mono text-xs text-slate-400">{idx + 1}</span>
                      <div className="w-40 shrink-0">
                        <div className="text-sm font-medium leading-tight">{r.name}</div>
                        <div className="text-[10px] text-slate-400 leading-tight">{r.jp}</div>
                      </div>
                      <div className="flex-1 h-6 relative rounded bg-slate-100 overflow-hidden">
                        <div className="h-full rounded flex items-center px-2" style={{ width: `${w}%`, background: `hsl(${ACTIONS[r.action].hue}, 55%, 52%)` }}>
                          <span className="text-[10px] text-white font-medium whitespace-nowrap">{ACTIONS[r.action].jp}</span>
                        </div>
                      </div>
                      <span className="w-24 text-right font-mono text-xs text-slate-600">{formatKi(r.ki)} nM</span>
                      {!inSel && (
                        <button onClick={() => addDrug(r.name)} className="text-[11px] text-teal-600 hover:text-teal-800 w-10 text-right">追加</button>
                      )}
                      {inSel && <span className="w-10 text-right text-[11px] text-slate-300">選択中</span>}
                    </div>
                  );
                })}
              </div>
            )}
            <p className="mt-2 text-[11px] text-slate-400">
              バー長は pKi（親和性）に比例。上位ほど当該受容体を「主に占拠」する（＝親和性が高い）薬剤。ハイライト行は現在の選択薬剤。
            </p>
          </section>
        )}

        {/* データについて */}
        <section className="mt-8 border-t border-slate-200 pt-5">
          <button onClick={() => setShowAbout((v) => !v)} className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <span className="text-teal-600">{showAbout ? "▾" : "▸"}</span> データについて・出典・注意事項
          </button>
          {showAbout && (
            <div className="mt-3 text-xs text-slate-600 space-y-3 max-w-3xl leading-relaxed">
              <p><span className="font-medium text-slate-800">出典:</span> 結合親和性 Ki は NIMH-PDSP Ki Database（公有, pdsp.unc.edu）等の公表値を基準にした<span className="font-medium">参照近似値</span>。機能方向（作動/拮抗/部分作動/逆作動/阻害）は IUPHAR/BPS Guide to PHARMACOLOGY と一次文献で補完。</p>
              <p><span className="font-medium text-slate-800">Ki ≠ 占拠率:</span> Ki は用量非依存の結合親和性であり、実際の受容体占拠率は臨床用量での脳内遊離濃度に依存する。本ツールは親和性ベースの相対比較であり、PET 占拠率とは一致しない。</p>
              <p><span className="font-medium text-slate-800">正規化:</span> 薬剤ビューは各薬剤の最高親和性標的を基準に既定で 2 桁（×100）以内の標的を表示。ミルタザピン（H1 が突出）やクロザピン（D2 が相対的に弱い）のように機能上重要でも相対親和性が低い標的は閾値を広げると表示される。</p>
              <p><span className="font-medium text-slate-800">変動性:</span> Ki はアッセイ系・種（ヒトクローン/げっ歯類）で変動する。抗精神病薬の 5-HT2A「拮抗」の多くは恒常活性受容体に対する逆作動として機能する点に留意。</p>
              <p><span className="font-medium text-slate-800">非収載:</span> 気分安定薬（リチウム=GSK-3β/イノシトール枯渇、バルプロ酸/ラモトリギン/カルバマゼピン=電位依存性Naチャネル等）、ベンゾジアゼピン系（GABA-A）はモノアミン受容体パネルに乗らないため既定では除外。</p>
              <p><span className="font-medium text-slate-800">データ更新:</span> 「エクスポート」で現行 JSON を取得→編集→「インポート」で反映（ブラウザに永続保存）。スキーマ: <code className="bg-slate-100 px-1 rounded font-mono">{`{ targets?, drugs:[{name,jp,cls,binds:[[targetId,ki,action]]}] }`}</code>、action は <code className="bg-slate-100 px-1 rounded font-mono">antagonist / inverse / partial / agonist / inhibitor</code>。恒久的に配布データを差し替えたい場合は <code className="bg-slate-100 px-1 rounded font-mono">src/App.jsx</code> の DEFAULT_DRUGS を編集して再デプロイ。</p>
              <p className="text-slate-400">本ツールは教育・参照用途。処方判断は各薬剤の添付文書・最新ガイドラインを参照のこと。</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function groupTargets(targets) {
  const g = {};
  targets.forEach((t) => { (g[t.family] = g[t.family] || []).push(t); });
  return g;
}

function Empty({ children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-400">
      {children}
    </div>
  );
}
