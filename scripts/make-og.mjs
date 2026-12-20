/**
 * OGP 画像（public/og.png, 1200×630）を実データから生成する。
 *
 *   npm run og
 *
 * 装飾ではなく、実際の結合データのミニマトリクスを描く。配色はアプリ本体と
 * 同じ src/lib/viz.js の規則に従うため、Ki を改訂すれば画像にも反映される。
 *
 * Playwright が必要。見つからない場合はインストール先を PLAYWRIGHT_PATH で指定する。
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { DRUGS } from "../src/data/drugs.js";
import { fillFor, inkFor } from "../src/lib/viz.js";

/** 表に載せる薬剤。親和性の幅と作用の方向が両方見えるように選ぶ。 */
const DRUG_ROWS = [
  ["Quetiapine", "クエチアピン"],
  ["Aripiprazole", "アリピプラゾール"],
  ["Olanzapine", "オランザピン"],
  ["Clozapine", "クロザピン"],
];
const TARGET_COLS = ["D2", "5-HT1A", "5-HT2A", "5-HT2C", "H1", "M1", "alpha1"];
const COL_LABEL = { alpha1: "α1" };

const fmtKi = (k) =>
  k < 1 ? k.toFixed(2) : k < 10 ? String(Math.round(k * 10) / 10) : String(Math.round(k));

function buildHtml() {
  const rows = DRUG_ROWS.map(([name, jp]) => {
    const d = DRUGS.find((x) => x.name === name);
    if (!d) throw new Error(`薬剤が見つかりません: ${name}`);
    const cells = TARGET_COLS.map((t) => {
      const b = d.binds.find((b) => b[0] === t);
      if (!b) return `<td class="cell empty">·</td>`;
      const bg = fillFor(b[1], b[2]);
      return `<td class="cell" style="background:${bg};color:${inkFor(bg)}">${fmtKi(b[1])}</td>`;
    }).join("");
    return `<tr><th class="rowlab">${jp}</th>${cells}</tr>`;
  });

  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#f8fafc;font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;
  display:flex;flex-direction:column;justify-content:center;padding:0 72px;color:#0f172a}
.kicker{font-family:"DejaVu Sans Mono",monospace;font-size:17px;letter-spacing:.22em;color:#0f766e;font-weight:600}
h1{font-size:53px;font-weight:700;letter-spacing:-.01em;margin:14px 0 12px;white-space:nowrap}
.sub{font-size:21px;line-height:1.65;color:#475569}
table{border-collapse:separate;border-spacing:6px;margin:30px 0 0 -6px}
.collab{font-size:16px;color:#64748b;font-weight:600;padding-bottom:4px;text-align:center}
.rowlab{font-size:18px;color:#1e293b;font-weight:600;text-align:right;padding-right:14px;white-space:nowrap}
.cell{width:104px;height:50px;border-radius:7px;text-align:center;vertical-align:middle;
  font-family:"DejaVu Sans Mono",monospace;font-size:17px;font-weight:600}
.empty{background:#eef2f7;color:#cbd5e1;font-size:15px}
.foot{margin-top:26px;font-size:16px;color:#64748b;display:flex;gap:26px;align-items:center}
.sw{display:inline-block;width:15px;height:15px;border-radius:4px;vertical-align:-2px;margin-right:7px}
</style></head><body>
<div class="kicker">RECEPTOR PROFILE EXPLORER</div>
<h1>受容体プロファイル・エクスプローラー</h1>
<div class="sub">向精神薬の受容体・トランスポーター結合プロファイルを、出典つきで比較する。</div>
<table>
<tr><th></th>${TARGET_COLS.map((t) => `<th class="collab">${COL_LABEL[t] || t}</th>`).join("")}</tr>
${rows.join("\n")}
</table>
<div class="foot">
  <span>数値 = Ki (nM)　濃いほど高親和性</span>
  <span><i class="sw" style="background:#1f62b4"></i>作用を抑える</span>
  <span><i class="sw" style="background:#dd6b25"></i>作用を動かす</span>
  <span style="color:#94a3b8">· = 該当データなし</span>
</div>
</body></html>`;
}

function loadPlaywright() {
  const require = createRequire(import.meta.url);
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    "playwright",
    "/opt/node-tools/node_modules/playwright/index.js",
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      return require(c);
    } catch {
      /* 次の候補へ */
    }
  }
  throw new Error(
    "playwright が見つかりません。npm i -D playwright するか、PLAYWRIGHT_PATH を指定してください。"
  );
}

const tmp = path.join(process.cwd(), ".og-tmp.html");
fs.writeFileSync(tmp, buildHtml());
try {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(`file://${tmp}`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: "public/og.png" });
  await browser.close();
  console.log("public/og.png を生成しました（1200×630）。");
} finally {
  fs.rmSync(tmp, { force: true });
}
