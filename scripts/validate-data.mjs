/**
 * 配布データの整合性を検査する。CI と `npm run check` から呼ばれる。
 *
 *   node scripts/validate-data.mjs
 */

import { TARGETS, FAMILIES } from "../src/data/targets.js";
import { DRUGS, ACTIONS, CLASSES, DATA_VERSION } from "../src/data/drugs.js";
import { REFERENCES, BIND_NOTES } from "../src/data/references.js";
import { PRESETS } from "../src/data/presets.js";

const errors = [];
const warnings = [];
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const familyIds = new Set(FAMILIES.map((f) => f.id));
const targetIds = new Set(TARGETS.map((t) => t.id));
const classIds = new Set(CLASSES.map((c) => c.id));
const actionIds = new Set(Object.keys(ACTIONS));
const refIds = new Set(Object.keys(REFERENCES));
const noteIds = new Set(Object.keys(BIND_NOTES));
const drugNames = new Set(DRUGS.map((d) => d.name));

// --- 標的 ---
const seenTargets = new Set();
for (const t of TARGETS) {
  if (!t.id) fail(`標的に id がありません: ${JSON.stringify(t)}`);
  if (seenTargets.has(t.id)) fail(`標的 ID が重複しています: ${t.id}`);
  seenTargets.add(t.id);
  if (!t.label) fail(`標的 ${t.id}: label がありません`);
  if (!familyIds.has(t.family)) fail(`標的 ${t.id}: 未知の family「${t.family}」`);
  if (t.clinical?.ref && !refIds.has(t.clinical.ref)) {
    fail(`標的 ${t.id}: 未知の出典「${t.clinical.ref}」`);
  }
}

// 族ごとに列が連続していること（マトリクスの族見出しが崩れないため）
const order = TARGETS.map((t) => t.family);
const seenFamily = new Set();
let prev = null;
for (const f of order) {
  if (f !== prev) {
    if (seenFamily.has(f)) fail(`family「${f}」の標的が TARGETS 内で連続していません`);
    seenFamily.add(f);
    prev = f;
  }
}

// --- 薬剤 ---
const seenDrugs = new Set();
for (const d of DRUGS) {
  const at = `薬剤 ${d.name}`;
  if (!d.name) fail(`名前のない薬剤があります`);
  if (seenDrugs.has(d.name)) fail(`薬剤名が重複しています: ${d.name}`);
  seenDrugs.add(d.name);
  if (!d.jp) warn(`${at}: 和名がありません`);
  if (!classIds.has(d.cls)) fail(`${at}: 未知の分類「${d.cls}」`);
  if (d.ref && !refIds.has(d.ref)) fail(`${at}: 未知の出典「${d.ref}」`);
  if (typeof d.jpApproved !== "boolean") warn(`${at}: jpApproved が未設定`);
  if (!Array.isArray(d.binds) || d.binds.length === 0) {
    fail(`${at}: binds が空です`);
    continue;
  }

  const seenBind = new Set();
  for (const b of d.binds) {
    const [target, ki, action, src, note] = b;
    const where = `${at} × ${target}`;
    if (!targetIds.has(target)) fail(`${where}: 未知の標的`);
    if (seenBind.has(target)) fail(`${where}: 同じ標的が 2 回登録されています`);
    seenBind.add(target);
    if (typeof ki !== "number" || !Number.isFinite(ki) || ki <= 0) {
      fail(`${where}: Ki が正の数ではありません（${ki}）`);
    } else if (ki > 100000) {
      warn(`${where}: Ki = ${ki} nM は 100 µM を超えます。収載の要否を確認してください`);
    }
    if (!actionIds.has(action)) fail(`${where}: 未知の作用「${action}」`);
    if (src && !refIds.has(src)) fail(`${where}: 未知の出典「${src}」`);
    if (note && !noteIds.has(note)) fail(`${where}: 未知の注記「${note}」`);
  }

  if (d.metabolite) {
    if (d.metabolite.ref && !refIds.has(d.metabolite.ref)) {
      fail(`${at}: 代謝物の未知の出典「${d.metabolite.ref}」`);
    }
    for (const [target, ki, action] of d.metabolite.binds ?? []) {
      if (!targetIds.has(target)) fail(`${at} 代謝物 × ${target}: 未知の標的`);
      if (typeof ki !== "number" || ki <= 0) fail(`${at} 代謝物 × ${target}: Ki が不正`);
      if (!actionIds.has(action)) fail(`${at} 代謝物 × ${target}: 未知の作用「${action}」`);
    }
  }
}

// --- プリセット ---
const presetIds = new Set();
for (const p of PRESETS) {
  if (presetIds.has(p.id)) fail(`プリセット ID が重複: ${p.id}`);
  presetIds.add(p.id);
  for (const n of p.drugs) if (!drugNames.has(n)) fail(`プリセット ${p.id}: 未収載の薬剤「${n}」`);
  for (const t of p.focus ?? []) if (!targetIds.has(t)) fail(`プリセット ${p.id}: 未知の標的「${t}」`);
}

// --- 出典 ---
const usedRefs = new Set();
DRUGS.forEach((d) => {
  if (d.ref) usedRefs.add(d.ref);
  d.binds.forEach((b) => b[3] && usedRefs.add(b[3]));
  if (d.metabolite?.ref) usedRefs.add(d.metabolite.ref);
});
TARGETS.forEach((t) => t.clinical?.ref && usedRefs.add(t.clinical.ref));
for (const id of refIds) {
  const r = REFERENCES[id];
  if (!r.label) fail(`出典 ${id}: label がありません`);
  if (r.pmid != null && !Number.isInteger(r.pmid)) fail(`出典 ${id}: pmid が整数ではありません`);
  if (r.pmid == null && !r.url && !r.unverified) {
    warn(`出典 ${id}: pmid も url もありません。unverified: true を付けるか、出典を確認してください`);
  }
  // 照合・横断参照に使うデータセット全体の出典（個別の結合から参照しない）
  const DATASET_REFS = ["iuphar", "chembl", "tif", "drugmatrix", "sutherland2023"];
  if (!usedRefs.has(id) && !DATASET_REFS.includes(id)) {
    warn(`出典 ${id}: どこからも参照されていません`);
  }
}

// --- 注記 ---
const usedNotes = new Set();
DRUGS.forEach((d) => d.binds.forEach((b) => b[4] && usedNotes.add(b[4])));
for (const id of noteIds) if (!usedNotes.has(id)) warn(`注記 ${id}: どこからも参照されていません`);

// --- 出力 ---
const stats = {
  薬剤: DRUGS.length,
  標的: TARGETS.length,
  結合: DRUGS.reduce((n, d) => n + d.binds.length, 0),
  出典: refIds.size,
  "PMID 確認済": [...refIds].filter((id) => REFERENCES[id].pmid).length,
  "出典未確認": [...refIds].filter((id) => REFERENCES[id].unverified).length,
  DATA_VERSION,
};
console.log("データセット:", JSON.stringify(stats, null, 2));
warnings.forEach((w) => console.warn(`  注意: ${w}`));
errors.forEach((e) => console.error(`  エラー: ${e}`));

if (errors.length) {
  console.error(`\n${errors.length} 件のエラーがあります。`);
  process.exit(1);
}
console.log(`\n検査を通過しました（注意 ${warnings.length} 件）。`);
