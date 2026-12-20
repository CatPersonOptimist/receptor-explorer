/**
 * 表示状態を URL に保存する。
 * 講義や症例検討で「この比較」をそのまま共有できるようにするための仕組み。
 */

const KEYS = { drugs: "d", threshold: "th", view: "v", receptor: "r", lang: "lang" };

export function readState() {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  const out = {};
  const d = q.get(KEYS.drugs);
  if (d) out.selected = d.split(",").map((s) => s.trim()).filter(Boolean);
  const th = q.get(KEYS.threshold);
  if (th !== null) {
    const n = Number(th);
    if ([1, 2, 3, 99].includes(n)) out.thresholdLog = n;
  }
  const v = q.get(KEYS.view);
  if (v === "matrix" || v === "receptor") out.view = v;
  const r = q.get(KEYS.receptor);
  if (r) out.receptorId = r;
  const lang = q.get(KEYS.lang);
  if (lang === "ja" || lang === "en") out.lang = lang;
  return out;
}

export function buildQuery({ selected, thresholdLog, view, receptorId, lang }) {
  const q = new URLSearchParams();
  if (selected?.length) q.set(KEYS.drugs, selected.join(","));
  if (thresholdLog != null) q.set(KEYS.threshold, String(thresholdLog));
  if (view) q.set(KEYS.view, view);
  if (view === "receptor" && receptorId) q.set(KEYS.receptor, receptorId);
  if (lang) q.set(KEYS.lang, lang);
  return q.toString();
}

/** 履歴を汚さずに現在の URL を書き換える */
export function syncUrl(state) {
  if (typeof window === "undefined") return;
  const qs = buildQuery(state);
  const next = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
  window.history.replaceState(null, "", next);
}

export function shareUrl(state) {
  if (typeof window === "undefined") return "";
  const qs = buildQuery(state);
  return `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ""}`;
}
