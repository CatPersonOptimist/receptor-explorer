/**
 * 配色と親和性の計算。
 *
 * 配色の方針:
 *   - 濃淡（明度）… 親和性 pKi の大きさ。連続量は一つの軸だけで表す。
 *   - 寒色／暖色 … 標的を「抑える」作用か「動かす」作用か。2 分類のみなので
 *                   P 型・D 型色覚でも判別しやすい青／オレンジの対を用いる。
 *   - 作用の正確な種別（拮抗・逆作動・部分作動…）は必ず文字でも表示し、
 *     色だけに意味を持たせない。
 */

import { ACTIONS } from "../data/drugs.js";

/** Ki (nM) → pKi */
export const pKi = (ki) => 9 - Math.log10(ki);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** 表示上の親和性スケール（pKi） */
export const PKI_MIN = 5.0; // Ki = 10 µM
export const PKI_MAX = 10.0; // Ki = 0.1 nM

/** 抑制方向（青）のランプ。淡 → 濃 */
const RAMP_DOWN = ["#e3effc", "#c0daf9", "#93bef4", "#5c9bee", "#2f7fdd", "#1f62b4", "#17487f"];
/** 活性化方向（橙）のランプ。淡 → 濃 */
const RAMP_UP = ["#fdeadb", "#fbd2b4", "#f7b183", "#f28a4c", "#dd6b25", "#b4521a", "#853c13"];

const MUTED_BG = "#f1f3f5";
const MUTED_FG = "#9aa3ad";
const INK_DARK = "#17202a";
const INK_LIGHT = "#ffffff";

/** 相対輝度（WCAG）。インクの色を自動で決めるために使う。 */
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** 背景に対して十分な対比を持つインクを選ぶ */
export function inkFor(bg) {
  return contrast(bg, INK_DARK) >= contrast(bg, INK_LIGHT) ? INK_DARK : INK_LIGHT;
}

export const directionOf = (action) => (ACTIONS[action]?.dir ?? -1);

/** pKi を 0〜1 に正規化 */
export function affinityT(ki) {
  return clamp((pKi(ki) - PKI_MIN) / (PKI_MAX - PKI_MIN), 0, 1);
}

/** 当該結合の塗り色 */
export function fillFor(ki, action) {
  const ramp = directionOf(action) > 0 ? RAMP_UP : RAMP_DOWN;
  const i = Math.round(affinityT(ki) * (ramp.length - 1));
  return ramp[i];
}

/** セル（マトリクス 1 マス）の見た目 */
export function cellStyle(ki, action, muted) {
  if (muted) return { background: MUTED_BG, color: MUTED_FG, borderColor: "transparent" };
  const bg = fillFor(ki, action);
  return { background: bg, color: inkFor(bg), borderColor: "transparent" };
}

/** 凡例用のランプ */
export const LEGEND_RAMPS = { down: RAMP_DOWN, up: RAMP_UP };

/**
 * 受容体ビューのバー色。長さが親和性を表すので、色は方向だけを担わせる
 * （同じ量を二重に符号化しない）。
 */
export const barColor = (action) => (directionOf(action) > 0 ? RAMP_UP[4] : RAMP_DOWN[4]);

/** 受容体ビューのバー長（%）。pKi に比例し、対数軸であることを保つ。 */
export const barWidth = (ki) => clamp(affinityT(ki) * 100, 2.5, 100);

/** Ki の表示 */
export function formatKi(ki) {
  if (ki < 0.01) return ki.toExponential(1);
  if (ki < 1) return String(Number(ki.toPrecision(2)));
  if (ki < 10) return String(Math.round(ki * 10) / 10);
  return Math.round(ki).toLocaleString("en-US");
}

/** pKi の表示 */
export const formatPKi = (ki) => pKi(ki).toFixed(1);
