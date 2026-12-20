import { ACTIONS } from "../data/drugs.js";
import { barColor, barWidth, formatKi, formatPKi, inkFor } from "../lib/viz.js";
import { pick } from "../i18n.js";
import { Empty } from "./Matrix.jsx";

export default function ReceptorView({
  dataset, receptorId, setReceptorId, selected, onAdd, familyLabel, lang, s,
}) {
  const target = dataset.targets.find((t) => t.id === receptorId);
  const rows = dataset.drugs
    .map((d) => {
      const b = d.binds.find((x) => x.target === receptorId);
      return b ? { ...d, ki: b.ki, action: b.action } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.ki - b.ki);

  const byFamily = new Map();
  dataset.targets.forEach((t) => {
    const k = t.family || "other";
    if (!byFamily.has(k)) byFamily.set(k, []);
    byFamily.get(k).push(t);
  });

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label htmlFor="target-select" className="text-xs font-medium text-slate-600">
          {s.target}
        </label>
        <select
          id="target-select"
          value={receptorId}
          onChange={(e) => setReceptorId(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-base focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/25 sm:text-sm"
        >
          {[...byFamily.entries()].map(([fam, ts]) => (
            <optgroup key={fam} label={familyLabel(fam)}>
              {ts.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {target?.gene && (
          <span className="font-mono text-[11px] text-slate-400">
            {target.gene}
            {target.uniprot ? ` · ${target.uniprot}` : ""}
          </span>
        )}
      </div>

      {target?.clinical && (
        <div className="mb-3 space-y-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs leading-relaxed text-slate-600">
          {target.clinical.block && (
            <p>
              <span className="font-medium text-slate-800">{s.clinicalBlock}:</span>{" "}
              {pick(target.clinical.block, lang)}
            </p>
          )}
          {target.clinical.activate && (
            <p>
              <span className="font-medium text-slate-800">{s.clinicalActivate}:</span>{" "}
              {pick(target.clinical.activate, lang)}
            </p>
          )}
        </div>
      )}

      {rows.length === 0 ? (
        <Empty>{s.emptyReceptor}</Empty>
      ) : (
        <ol className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
          {rows.map((r, idx) => {
            const inSel = selected.includes(r.name);
            const bg = barColor(r.action);
            const w = barWidth(r.ki);
            const label = lang === "ja" ? ACTIONS[r.action].ja : ACTIONS[r.action].en;
            return (
              <li
                key={r.name}
                className={
                  "flex items-center gap-2 border-l-2 px-2 py-2 sm:gap-3 sm:px-3 " +
                  (inSel ? "border-teal-600 bg-teal-50/50" : "border-transparent")
                }
              >
                <span className="w-5 shrink-0 text-right font-mono text-[11px] text-slate-400">{idx + 1}</span>
                <div className="w-28 shrink-0 sm:w-40">
                  <div className="truncate text-sm font-medium leading-tight">{r.name}</div>
                  <div className="truncate text-[10px] leading-tight text-slate-400">{r.jp}</div>
                </div>
                <div className="relative h-7 min-w-0 flex-1 overflow-hidden rounded bg-slate-100">
                  <div
                    className="flex h-full items-center rounded px-2"
                    style={{ width: `${w}%`, background: bg, color: inkFor(bg) }}
                  >
                    <span className="truncate text-[10px] font-medium">{w > 22 ? label : ""}</span>
                  </div>
                </div>
                <span className="w-16 shrink-0 text-right font-mono text-[11px] text-slate-600 sm:w-24 sm:text-xs">
                  {formatKi(r.ki)}
                  <span className="hidden text-slate-400 sm:inline"> nM</span>
                </span>
                <span className="hidden w-10 shrink-0 text-right font-mono text-[11px] text-slate-400 sm:inline">
                  {formatPKi(r.ki)}
                </span>
                <span className="w-12 shrink-0 text-right">
                  {inSel ? (
                    <span className="text-[11px] text-slate-300">{s.selected}</span>
                  ) : (
                    <button onClick={() => onAdd(r.name)} className="text-[11px] text-teal-700 hover:text-teal-900">
                      {s.add}
                    </button>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{s.receptorFoot}</p>
    </section>
  );
}
