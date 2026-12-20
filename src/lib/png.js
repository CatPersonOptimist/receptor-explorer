/**
 * 薬剤ビューを PNG として書き出す。
 * スライドや抄読会の資料にそのまま貼れるように、外部依存なしで canvas に描く。
 */

import { cellStyle, formatKi } from "./viz.js";

const FONT = '"Hiragino Sans", "Noto Sans JP", system-ui, -apple-system, "Segoe UI", sans-serif';

const NAME_W = 200;
const COL_W = 82;
const ROW_H = 50;
const HEAD_H = 56;
const PAD = 28;
const TITLE_H = 72;
const FOOT_H = 56;

const INK = "#17202a";
const INK_SOFT = "#5b6673";
const INK_FAINT = "#98a2b0";
const HAIRLINE = "#e4e8ec";

export function renderMatrixPng({ title, subtitle, columns, rows, footer, actionLabel }) {
  const scale = 2;
  const w = PAD * 2 + NAME_W + COL_W * columns.length;
  const h = PAD * 2 + TITLE_H + HEAD_H + ROW_H * rows.length + FOOT_H;

  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const c = canvas.getContext("2d");
  c.scale(scale, scale);
  c.textBaseline = "middle";

  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, w, h);

  // --- 見出し ---
  let y = PAD;
  c.fillStyle = INK;
  c.font = `600 21px ${FONT}`;
  c.fillText(title, PAD, y + 14);
  c.fillStyle = INK_SOFT;
  c.font = `13px ${FONT}`;
  c.fillText(subtitle, PAD, y + 40);
  y += TITLE_H;

  // --- 列見出し ---
  const gridLeft = PAD + NAME_W;
  columns.forEach((col, i) => {
    const x = gridLeft + i * COL_W;
    const first = i === 0 || columns[i - 1].family !== col.family;
    if (first) {
      c.fillStyle = INK_FAINT;
      c.font = `10px ${FONT}`;
      c.fillText(col.family, x + 6, y + 12);
      c.strokeStyle = HAIRLINE;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 0.5, y);
      c.lineTo(x + 0.5, y + HEAD_H + ROW_H * rows.length);
      c.stroke();
    }
    c.fillStyle = INK;
    c.font = `600 13px ${FONT}`;
    c.fillText(col.label, x + 6, y + 36);
  });
  c.strokeStyle = HAIRLINE;
  c.beginPath();
  c.moveTo(PAD, y + HEAD_H - 0.5);
  c.lineTo(w - PAD, y + HEAD_H - 0.5);
  c.stroke();
  y += HEAD_H;

  // --- 行 ---
  rows.forEach((row, r) => {
    const top = y + r * ROW_H;
    c.fillStyle = INK;
    c.font = `600 14px ${FONT}`;
    c.fillText(row.name, PAD, top + ROW_H / 2 - 8);
    if (row.jp) {
      c.fillStyle = INK_FAINT;
      c.font = `11px ${FONT}`;
      c.fillText(row.jp, PAD, top + ROW_H / 2 + 10);
    }

    row.cells.forEach((cell, i) => {
      const x = gridLeft + i * COL_W;
      if (!cell) {
        c.fillStyle = "#d7dce2";
        c.font = `12px ${FONT}`;
        c.fillText("·", x + COL_W / 2 - 2, top + ROW_H / 2);
        return;
      }
      const st = cellStyle(cell.ki, cell.action, cell.muted);
      roundRect(c, x + 3, top + 4, COL_W - 6, ROW_H - 8, 5);
      c.fillStyle = st.background;
      c.fill();
      c.fillStyle = st.color;
      c.font = `600 13px ${FONT}`;
      c.textAlign = "center";
      c.fillText(formatKi(cell.ki), x + COL_W / 2, top + ROW_H / 2 - 7);
      c.font = `10px ${FONT}`;
      c.globalAlpha = 0.85;
      c.fillText(actionLabel(cell.action), x + COL_W / 2, top + ROW_H / 2 + 9);
      c.globalAlpha = 1;
      c.textAlign = "left";
    });

    c.strokeStyle = HAIRLINE;
    c.beginPath();
    c.moveTo(PAD, top + ROW_H - 0.5);
    c.lineTo(w - PAD, top + ROW_H - 0.5);
    c.stroke();
  });

  // --- 脚注 ---
  const footY = y + ROW_H * rows.length + 22;
  c.fillStyle = INK_FAINT;
  c.font = `11px ${FONT}`;
  footer.forEach((line, i) => c.fillText(line, PAD, footY + i * 16));

  return canvas;
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function downloadCanvas(canvas, filename) {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, "image/png");
}
