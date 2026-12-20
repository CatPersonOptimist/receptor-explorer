import { useEffect, useMemo, useRef, useState } from "react";
import { pick } from "../i18n.js";
import { PRESETS } from "../data/presets.js";

export default function DrugPicker({ dataset, selected, lang, s, onAdd, onRemove, onSet }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const classLabel = useMemo(() => {
    const m = {};
    dataset.classes.forEach((c) => (m[c.id] = pick(c, lang)));
    return m;
  }, [dataset, lang]);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups = new Map();
    dataset.drugs
      .filter((d) => !selected.includes(d.name))
      .filter((d) => {
        if (!q) return true;
        const label = classLabel[d.cls] || d.cls || "";
        return (
          d.name.toLowerCase().includes(q) ||
          (d.jp || "").includes(query.trim()) ||
          label.toLowerCase().includes(q)
        );
      })
      .forEach((d) => {
        const k = d.cls || "other";
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(d);
      });
    return [...groups.entries()];
  }, [dataset, selected, query, classLabel, lang]);

  const chips = selected.map((n) => dataset.drugs.find((d) => d.name === n)).filter(Boolean);

  return (
    <section className="mt-6">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-slate-700">
          {s.drugsLabel}
          <span className="ml-2 text-xs font-normal text-slate-400">{s.selectedCount(selected.length)}</span>
        </h2>
        <span className="font-mono text-[11px] text-slate-400">{s.totalCount(dataset.drugs.length)}</span>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {chips.map((d) => (
          <span
            key={d.name}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white py-1 pl-3 pr-1.5 text-sm"
          >
            <span className="font-medium">{d.name}</span>
            <span className="text-[11px] text-slate-400">{d.jp}</span>
            {d.jpApproved === false && (
              <span className="rounded-sm bg-amber-100 px-1 py-px text-[9px] font-medium text-amber-800">
                {s.notApproved}
              </span>
            )}
            <button
              onClick={() => onRemove(d.name)}
              aria-label={s.remove(d.name)}
              className="ml-0.5 grid h-6 w-6 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-900"
            >
              ×
            </button>
          </span>
        ))}
        {chips.length > 0 && (
          <button onClick={() => onSet([])} className="text-xs text-slate-400 underline-offset-2 hover:text-slate-700 hover:underline">
            {s.clear}
          </button>
        )}
        {chips.length === 0 && <span className="py-1 text-sm text-slate-400">{s.emptySelection}</span>}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative w-full sm:max-w-sm" ref={boxRef}>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={s.addDrug}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/25 sm:text-sm"
          />
          {open && (
            <div className="absolute z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg">
              {grouped.length === 0 && <div className="px-3 py-3 text-sm text-slate-400">{s.noMatch}</div>}
              {grouped.map(([cls, drugs]) => (
                <div key={cls}>
                  <div className="sticky top-0 bg-slate-50 px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    {classLabel[cls] || cls}
                  </div>
                  {drugs.map((d) => (
                    <button
                      key={d.name}
                      onClick={() => {
                        onAdd(d.name);
                        setQuery("");
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-teal-50"
                    >
                      <span className="min-w-0">
                        <span className="font-medium">{d.name}</span>{" "}
                        <span className="text-xs text-slate-400">{d.jp}</span>
                      </span>
                      <span className="shrink-0 text-xs text-teal-700">{s.add}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 text-[11px] font-medium text-slate-500">{s.presets}</div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => {
              const active =
                p.drugs.length === selected.length && p.drugs.every((n) => selected.includes(n));
              return (
                <button
                  key={p.id}
                  onClick={() => onSet(p.drugs.filter((n) => dataset.drugs.some((d) => d.name === n)))}
                  title={lang === "ja" ? p.noteJa : p.noteEn}
                  className={
                    "rounded-full border px-2.5 py-1 text-xs transition-colors " +
                    (active
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50")
                  }
                >
                  {lang === "ja" ? p.ja : p.en}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
