/**
 * データセットの検証・移行・保存。
 *
 * 旧版では、一度でもインポートするとブラウザ側のデータが常に優先され、
 * 配布データを更新しても利用者に届かなかった。ここでは
 *   - 利用者が自分でインポートした場合だけ custom: true として保存する
 *   - 配布データの DATA_VERSION が上がったら、その旨を知らせる
 * という形にして、既定のまま使っている利用者には常に最新の配布データを渡す。
 */

import { TARGETS, FAMILIES } from "../data/targets.js";
import { DRUGS, ACTIONS, CLASSES, DATA_VERSION } from "../data/drugs.js";

const STORE_KEY = "rpe:dataset:v2";
export const LEGACY_KEYS = ["rpe:dataset:v1", "rpe:selection:v1"];

export const ACTION_IDS = Object.keys(ACTIONS);

/** 配布データ（既定）。binds は常にオブジェクト形式に揃えて返す。 */
export function defaultDataset() {
  return {
    dataVersion: DATA_VERSION,
    custom: false,
    families: FAMILIES,
    targets: TARGETS,
    classes: CLASSES,
    drugs: DRUGS.map((d) => ({ ...d, binds: d.binds.map(normaliseBind) })),
  };
}

/** binds のタプル／オブジェクトどちらも受け取り、オブジェクトに揃える */
function normaliseBind(raw) {
  if (Array.isArray(raw)) {
    const [target, ki, action, src, note] = raw;
    return { target, ki, action, src, note };
  }
  if (raw && typeof raw === "object") {
    return {
      target: raw.target ?? raw.t ?? raw.id,
      ki: raw.ki,
      action: raw.action ?? raw.act,
      src: raw.src,
      note: raw.note,
    };
  }
  return null;
}

/**
 * インポートされた JSON を検証する。
 * 壊れた項目はエラーにして取り込まないため、画面が白くなることはない。
 */
export function validateDataset(input) {
  const errors = [];
  const warnings = [];

  if (!input || typeof input !== "object") {
    return { ok: false, errors: ["JSON の最上位がオブジェクトではありません。"], warnings, dataset: null };
  }
  if (!Array.isArray(input.drugs)) {
    return { ok: false, errors: ["drugs 配列がありません。"], warnings, dataset: null };
  }

  const targets = Array.isArray(input.targets) && input.targets.length ? input.targets : TARGETS;
  const badTarget = targets.find((t) => !t || typeof t.id !== "string" || !t.id);
  if (badTarget) errors.push("targets に id を持たない項目があります。");

  const families = Array.isArray(input.families) && input.families.length ? input.families : FAMILIES;
  const familyIds = new Set(families.map((f) => f.id));
  const targetIds = new Set(targets.map((t) => t.id));

  targets.forEach((t) => {
    if (t.family && !familyIds.has(t.family)) {
      warnings.push(`標的 ${t.id} の family「${t.family}」は未定義です。「その他」として扱います。`);
    }
  });

  const drugs = [];
  input.drugs.forEach((d, i) => {
    const where = `drugs[${i}]${d && d.name ? `（${d.name}）` : ""}`;
    if (!d || typeof d !== "object") return errors.push(`${where}: オブジェクトではありません。`);
    if (typeof d.name !== "string" || !d.name) return errors.push(`${where}: name がありません。`);
    if (!Array.isArray(d.binds)) return errors.push(`${where}: binds 配列がありません。`);

    const binds = [];
    d.binds.forEach((b, j) => {
      const nb = normaliseBind(b);
      if (!nb) return errors.push(`${where}.binds[${j}]: 形式が不正です。`);
      if (!targetIds.has(nb.target)) {
        return errors.push(`${where}.binds[${j}]: 未知の標的「${nb.target}」。`);
      }
      if (typeof nb.ki !== "number" || !isFinite(nb.ki) || nb.ki <= 0) {
        return errors.push(`${where}.binds[${j}]: Ki は正の数である必要があります（${nb.ki}）。`);
      }
      if (!ACTION_IDS.includes(nb.action)) {
        return errors.push(
          `${where}.binds[${j}]: 未知の作用「${nb.action}」。使用できるのは ${ACTION_IDS.join(" / ")}。`
        );
      }
      binds.push(nb);
    });

    if (binds.length !== d.binds.length) return; // 不正を含む薬剤は取り込まない
    if (!binds.length) warnings.push(`${where}: binds が空です。`);
    drugs.push({ ...d, binds });
  });

  if (errors.length) return { ok: false, errors, warnings, dataset: null };
  if (!drugs.length) return { ok: false, errors: ["有効な薬剤が 1 件もありません。"], warnings, dataset: null };

  return {
    ok: true,
    errors,
    warnings,
    dataset: {
      dataVersion: typeof input.dataVersion === "number" ? input.dataVersion : 0,
      custom: true,
      families,
      targets,
      classes: Array.isArray(input.classes) && input.classes.length ? input.classes : CLASSES,
      drugs,
    },
  };
}

/** 読み込み。保存データが壊れていても既定にフォールバックする。 */
export function loadDataset() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { dataset: defaultDataset(), staleCustom: false };
    const parsed = JSON.parse(raw);
    const res = validateDataset(parsed);
    if (!res.ok) return { dataset: defaultDataset(), staleCustom: false };
    return {
      dataset: res.dataset,
      // 利用者のデータより新しい配布データがある場合に知らせる
      staleCustom: res.dataset.custom && res.dataset.dataVersion < DATA_VERSION,
    };
  } catch {
    return { dataset: defaultDataset(), staleCustom: false };
  }
}

export function saveDataset(dataset) {
  try {
    if (!dataset.custom) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, JSON.stringify(dataset));
  } catch {
    /* プライベートブラウジング等では保存しない */
  }
}

export function clearStored() {
  try {
    localStorage.removeItem(STORE_KEY);
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* noop */
  }
}

/** 書き出し用。既定データもそのまま編集の出発点にできる形にする。 */
export function exportShape(dataset) {
  return {
    dataVersion: DATA_VERSION,
    families: dataset.families,
    targets: dataset.targets,
    classes: dataset.classes,
    drugs: dataset.drugs.map((d) => ({
      ...d,
      binds: d.binds.map((b) =>
        b.src || b.note ? [b.target, b.ki, b.action, b.src, b.note] : [b.target, b.ki, b.action]
      ),
    })),
  };
}
