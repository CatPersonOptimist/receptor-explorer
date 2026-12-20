/**
 * 配布データの Ki を ChEMBL と突き合わせる。
 *
 *   node scripts/reconcile-chembl.mjs [--out report.json]
 *
 * ChEMBL のヒト標的（UniProt アクセッションで解決）に対する Ki を取得し、
 * その中央値と本データの値を log10 で比較する。アッセイ間のばらつきが
 * 大きいため、5 倍（0.7 log）以上離れたものだけを「要確認」として挙げる。
 *
 * 本スクリプトは値を自動では書き換えない。人が原著を確認するための一覧を出す。
 */

import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
import { TARGETS } from "../src/data/targets.js";
import { DRUGS } from "../src/data/drugs.js";

const API = "https://www.ebi.ac.uk/chembl/api/data";
const CACHE = path.join(process.cwd(), ".chembl-cache.json");
const FLAG_LOG = 0.7; // 約 5 倍

/**
 * ChEMBL には、スクリーニングの打ち切り値（「10 μM まで作用なし」など）が
 * そのまま等号付きの Ki として登録されている文献がある。中央値を押し上げ／
 * 押し下げて偽の「要確認」を生むため、文献 ID を名指しで除外する。
 *   CHEMBL3217546: Medchemcomm 2012。PDSP 由来の値を転記したもので、
 *   100 nM / 1,000 nM / 10,000 nM ちょうどの値は打ち切りとみられる。
 */
const CENSOR = { CHEMBL3217546: new Set([100, 1000, 10000]) };
/** 単一の受託パネル。1 回の測定で、追試がない。 */
const PANEL_DOC = "CHEMBL1909046"; // DrugMatrix
const outArg = process.argv.indexOf("--out");
const OUT = outArg > -1 ? process.argv[outArg + 1] : null;

const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, "utf8")) : {};
const saveCache = () => fs.writeFileSync(CACHE, JSON.stringify(cache));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  if (cache[url]) return cache[url];
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      // Node の fetch は環境のプロキシを使わないため curl 経由で取得する
      const { stdout } = await run(
        "curl",
        ["-s", "-m", "40", "-H", "Accept: application/json", "-w", "\n%{http_code}", url],
        { maxBuffer: 32 * 1024 * 1024 }
      );
      const cut = stdout.lastIndexOf("\n");
      const code = Number(stdout.slice(cut + 1));
      if (code !== 200) throw new Error(`HTTP ${code}`);
      const json = JSON.parse(stdout.slice(0, cut));
      cache[url] = json;
      await sleep(120);
      return json;
    } catch (e) {
      if (attempt === 3) throw e;
      await sleep(800 * 2 ** attempt);
    }
  }
}

const median = (xs) => {
  const a = [...xs].sort((p, q) => p - q);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

/** 標的 → ChEMBL 標的 ID（UniProt アクセッションで解決） */
async function resolveTarget(t) {
  if (!t.uniprot) return null;
  const url = `${API}/target.json?target_components__accession=${t.uniprot}&organism=Homo%20sapiens&limit=20`;
  const json = await get(url);
  const single = (json.targets || []).find((x) => x.target_type === "SINGLE PROTEIN");
  return (single || (json.targets || [])[0])?.target_chembl_id ?? null;
}

/** 薬剤 → ChEMBL 分子 ID */
async function resolveMolecule(d) {
  if (d.chembl) return d.chembl;
  const url = `${API}/molecule.json?pref_name__iexact=${encodeURIComponent(d.name.toUpperCase())}&limit=5`;
  const json = await get(url);
  return (json.molecules || [])[0]?.molecule_chembl_id ?? null;
}

/** 当該ペアの Ki（nM）をすべて取得 */
async function fetchKi(moleculeId, targetId) {
  const url =
    `${API}/activity.json?molecule_chembl_id=${moleculeId}&target_chembl_id=${targetId}` +
    `&standard_type=Ki&standard_units=nM&limit=200`;
  const json = await get(url);
  return (json.activities || [])
    .filter((a) => a.standard_relation === "=" && a.standard_value != null)
    .filter((a) => !/transcription error|author error/i.test(a.data_validity_comment || ""))
    .map((a) => ({ value: Number(a.standard_value), doc: a.document_chembl_id || "?" }))
    .filter((a) => Number.isFinite(a.value) && a.value > 0)
    .filter((a) => !CENSOR[a.doc]?.has(a.value));
}

// ---- 実行 ----
const targetIds = {};
for (const t of TARGETS) {
  try {
    targetIds[t.id] = await resolveTarget(t);
  } catch {
    targetIds[t.id] = null;
  }
  process.stderr.write(`標的 ${t.id} → ${targetIds[t.id] ?? "解決できず"}\n`);
}
saveCache();

const rows = [];
for (const d of DRUGS) {
  let mol = null;
  try {
    mol = await resolveMolecule(d);
  } catch {
    /* noop */
  }
  if (!mol) {
    rows.push({ drug: d.name, target: "-", status: "分子が解決できず" });
    continue;
  }
  for (const [targetId, ki, action] of d.binds) {
    const tid = targetIds[targetId];
    if (!tid) {
      rows.push({ drug: d.name, target: targetId, ours: ki, action, status: "標的が解決できず" });
      continue;
    }
    let records = [];
    try {
      records = await fetchKi(mol, tid);
    } catch (e) {
      rows.push({ drug: d.name, target: targetId, ours: ki, action, status: `取得失敗: ${e.message}` });
      continue;
    }
    if (!records.length) {
      rows.push({ drug: d.name, target: targetId, ours: ki, action, status: "ChEMBL に該当なし" });
      continue;
    }
    const values = records.map((r) => r.value);
    const docs = new Set(records.map((r) => r.doc));
    const med = median(values);
    const delta = Math.log10(ki) - Math.log10(med);
    rows.push({
      drug: d.name,
      target: targetId,
      ours: ki,
      action,
      chemblMedian: Number(med.toPrecision(3)),
      chemblMin: Number(Math.min(...values).toPrecision(3)),
      chemblMax: Number(Math.max(...values).toPrecision(3)),
      n: values.length,
      docs: docs.size,
      panelOnly: docs.size === 1 && docs.has(PANEL_DOC),
      deltaLog: Number(delta.toFixed(2)),
      status: Math.abs(delta) >= FLAG_LOG ? "要確認" : "一致",
    });
  }
  saveCache();
  process.stderr.write(`${d.name} を照合しました\n`);
}
saveCache();

const flagged = rows.filter((r) => r.status === "要確認");
const missing = rows.filter((r) => r.status === "ChEMBL に該当なし");
const unresolved = rows.filter((r) => /解決できず|取得失敗/.test(r.status));
const agree = rows.filter((r) => r.status === "一致");

console.log(`照合 ${rows.length} 件: 一致 ${agree.length} / 要確認 ${flagged.length} / ChEMBL に該当なし ${missing.length} / 未解決 ${unresolved.length}\n`);

const fmt = (r) =>
  `${r.drug} × ${r.target}（${r.action}）  本データ ${r.ours} nM  ChEMBL 中央値 ${r.chemblMedian} nM ` +
  `[${r.chemblMin}–${r.chemblMax}, n=${r.n}, 文献 ${r.docs}]  Δlog10 = ${r.deltaLog > 0 ? "+" : ""}${r.deltaLog}` +
  (r.panelOnly ? "  ※受託パネル 1 件のみ" : "");

if (flagged.length) {
  console.log("── 要確認（ChEMBL 中央値と 5 倍以上の差）──");
  flagged
    .sort((a, b) => Math.abs(b.deltaLog) - Math.abs(a.deltaLog))
    .forEach((r) => console.log("  " + fmt(r)));
}
if (missing.length) {
  console.log("\n── ChEMBL に Ki の登録がない ──");
  missing.forEach((r) => console.log(`  ${r.drug} × ${r.target}（本データ ${r.ours} nM）`));
}
if (unresolved.length) {
  console.log("\n── 照合できず ──");
  unresolved.forEach((r) => console.log(`  ${r.drug} × ${r.target}: ${r.status}`));
}

if (OUT) {
  fs.writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString(), rows }, null, 2));
  console.log(`\n${OUT} に書き出しました。`);
}

// アプリが読み込む照合結果。各セルに ChEMBL 側のばらつきを併記するために使う。
const entries = {};
for (const r of rows) {
  if (r.chemblMedian == null) continue;
  entries[`${r.drug}|${r.target}`] = {
    median: r.chemblMedian,
    min: r.chemblMin,
    max: r.chemblMax,
    n: r.n,
    docs: r.docs,
    panelOnly: r.panelOnly || false,
    delta: r.deltaLog,
    flagged: r.status === "要確認",
  };
}
const dest = "src/data/chembl-check.json";
fs.writeFileSync(
  dest,
  JSON.stringify({ generated: new Date().toISOString().slice(0, 10), flagLog: FLAG_LOG, entries }, null, 1)
);
console.log(`${dest} を更新しました（${Object.keys(entries).length} 件）。`);
