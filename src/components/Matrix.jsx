import { useCallback, useEffect, useRef, useState } from "react";
import { ACTIONS } from "../data/drugs.js";
import { REFERENCES, BIND_NOTES } from "../data/references.js";
import CHEMBL_CHECK from "../data/chembl-check.json";
import { cellStyle, formatKi, formatPKi } from "../lib/viz.js";
import { pick } from "../i18n.js";

const actionText = (action, lang) => (lang === "ja" ? ACTIONS[action].abbr : ACTIONS[action].abbrEn);

export default function Matrix({ drugs, columns, familyLabel, normFor, lang, s }) {
  const [detail, setDetail] = useState(null);
  const [atEnd, setAtEnd] = useState(true);
  const scrollRef = useRef(null);

  const measure = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);
  const onScroll = measure;

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, columns, drugs]);

  if (!drugs.length) return <Empty>{s.emptySelection}</Empty>;
  if (!columns.length) return <Empty>{s.emptyColumns}</Empty>;

  return (
    <div>
      <div className="relative">
        {atEnd === false && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 rounded-r-lg bg-gradient-to-l from-white to-transparent"
          />
        )}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="overflow-x-auto rounded-lg border border-slate-200 bg-white"
      >
        <table className="border-collapse text-sm" style={{ fontFeatureSettings: '"tnum" 1' }}>
          <thead>
            <tr>
              <th className="sticky left-0 z-10 min-w-[150px] bg-white px-3 pt-2 text-left" />
              {groupRuns(columns).map((run) => (
                <th
                  key={run.family}
                  colSpan={run.count}
                  className="border-l border-slate-200 px-2 pt-2 text-left text-[10px] font-normal whitespace-nowrap text-slate-400"
                >
                  {familyLabel(run.family)}
                </th>
              ))}
            </tr>
            <tr>
              <th className="sticky left-0 z-10 border-b border-slate-200 bg-white px-3 pb-2 text-left text-xs font-medium text-slate-500">
                {s.drug}
              </th>
              {columns.map((t, i) => {
                const first = i === 0 || columns[i - 1].family !== t.family;
                return (
                  <th
                    key={t.id}
                    className={
                      "border-b border-slate-200 px-2 pb-2 text-center align-bottom " +
                      (first ? "border-l border-slate-200" : "")
                    }
                  >
                    <div className="whitespace-nowrap font-mono text-xs font-semibold text-slate-700">
                      {t.label}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {drugs.map((d) => {
              const bm = Object.fromEntries(d.binds.map((b) => [b.target, b]));
              const norm = normFor(d);
              return (
                <tr key={d.name} className="border-b border-slate-100 last:border-0">
                  <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-3 py-1.5">
                    <div className="text-sm font-medium leading-tight">{d.name}</div>
                    <div className="text-[10px] leading-tight text-slate-400">{d.jp}</div>
                  </td>
                  {columns.map((t, i) => {
                    const first = i === 0 || columns[i - 1].family !== t.family;
                    const hit = bm[t.id];
                    const edge = first ? "border-l border-slate-200" : "";
                    if (!hit)
                      return (
                        <td key={t.id} className={`px-2 py-1.5 text-center text-slate-200 ${edge}`}>
                          ·
                        </td>
                      );
                    const muted = !norm.ids.has(t.id);
                    const st = cellStyle(hit.ki, hit.action, muted);
                    const isOpen = detail && detail.drug === d.name && detail.target === t.id;
                    return (
                      <td key={t.id} className={`p-1 text-center ${edge}`}>
                        <button
                          onClick={() => setDetail(isOpen ? null : { drug: d.name, target: t.id, d, t, hit, muted })}
                          className={
                            "w-full min-w-[54px] rounded px-1.5 py-1 font-mono text-[11px] leading-none transition-shadow " +
                            (isOpen ? "ring-2 ring-slate-900 ring-offset-1" : "hover:ring-2 hover:ring-slate-300")
                          }
                          style={st}
                        >
                          <span className="block font-semibold">{formatKi(hit.ki)}</span>
                          <span className="mt-0.5 block text-[9px] opacity-85">
                            {actionText(hit.action, lang)}
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>

      {detail && <CellDetail detail={detail} lang={lang} s={s} onClose={() => setDetail(null)} />}

      <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{s.matrixFoot}</p>
    </div>
  );
}

function CellDetail({ detail, lang, s, onClose }) {
  const { d, t, hit, muted } = detail;
  const action = ACTIONS[hit.action];
  const refId = hit.src || d.ref;
  const ref = REFERENCES[refId];
  const note = hit.note ? BIND_NOTES[hit.note] : null;
  const check = CHEMBL_CHECK.entries[`${d.name}|${t.id}`];

  return (
    <div className="mt-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-medium">
            {d.name} <span className="text-slate-400">×</span> {t.label}
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-xs text-slate-600">
            <span>Ki = {formatKi(hit.ki)} nM</span>
            <span>pKi = {formatPKi(hit.ki)}</span>
            <span className="font-sans">
              {lang === "ja" ? action.ja : action.en}
              {lang === "ja" && <span className="text-slate-400">（{action.en}）</span>}
            </span>
            {muted && <span className="font-sans text-slate-400">{s.thresholdHelp}</span>}
          </div>
        </div>
        <button onClick={onClose} aria-label="close" className="shrink-0 text-slate-400 hover:text-slate-900">
          ×
        </button>
      </div>

      {check && (
        <p
          className={
            "mt-2 rounded px-2 py-1.5 text-[11px] leading-relaxed " +
            (check.flagged ? "bg-amber-50 text-amber-900" : "bg-white text-slate-500")
          }
        >
          <span className="font-medium">{s.chemblCheck}</span>{" "}
          <span className="font-mono">
            {check.median} nM
            {check.n > 1 ? ` [${check.min}–${check.max}, n=${check.n}]` : ` [n=1]`}
          </span>
          {check.docs != null && <> · {s.chemblDocs(check.docs)}</>}
          {check.flagged && <> — {s.chemblDiffers}</>}
          {check.panelOnly && <> {s.chemblPanelOnly}</>}
        </p>
      )}
      {note && <p className="mt-2 text-xs leading-relaxed text-slate-600">{pick(note, lang)}</p>}
      {t.clinical && (
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          {action.dir > 0
            ? t.clinical.activate && `${s.clinicalActivate}: ${pick(t.clinical.activate, lang)}`
            : t.clinical.block && `${s.clinicalBlock}: ${pick(t.clinical.block, lang)}`}
        </p>
      )}
      {ref && (
        <p className="mt-2 text-[11px] text-slate-500">
          {ref.label}
          {ref.pmid && (
            <>
              {" · "}
              <a
                className="text-teal-700 underline-offset-2 hover:underline"
                href={`https://pubmed.ncbi.nlm.nih.gov/${ref.pmid}/`}
                target="_blank"
                rel="noreferrer"
              >
                PMID {ref.pmid}
              </a>
            </>
          )}
          {ref.unverified && <span className="ml-1 text-amber-700">（{s.unverified}）</span>}
        </p>
      )}
    </div>
  );
}

/** 連続する同じ族の列をまとめる */
function groupRuns(columns) {
  const runs = [];
  columns.forEach((t) => {
    const last = runs[runs.length - 1];
    if (last && last.family === t.family) last.count += 1;
    else runs.push({ family: t.family, count: 1 });
  });
  return runs;
}

export function Empty({ children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-400">
      {children}
    </div>
  );
}
