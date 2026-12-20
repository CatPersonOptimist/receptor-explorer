import { ACTIONS } from "../data/drugs.js";
import { REFERENCES } from "../data/references.js";
import { fillFor, formatKi, inkFor } from "../lib/viz.js";
import { pick } from "../i18n.js";
import { Empty } from "./Matrix.jsx";

export default function ClinicalPanel({ drugs, columns, normFor, lang, s }) {
  if (!drugs.length) return <Empty>{s.emptySelection}</Empty>;

  const entries = columns
    .map((t) => {
      if (!t.clinical) return null;
      const hits = drugs
        .map((d) => {
          const b = d.binds.find((x) => x.target === t.id);
          if (!b || !normFor(d).ids.has(t.id)) return null;
          return { drug: d, ...b };
        })
        .filter(Boolean)
        .sort((a, b) => a.ki - b.ki);
      return hits.length ? { target: t, hits } : null;
    })
    .filter(Boolean);

  if (!entries.length) return <Empty>{s.noClinical}</Empty>;

  return (
    <section>
      <p className="mb-3 max-w-3xl text-xs leading-relaxed text-slate-500">{s.clinicalIntro}</p>
      <div className="grid items-start gap-3 sm:grid-cols-2">
        {entries.map(({ target, hits }) => {
          let anyUp = hits.some((h) => ACTIONS[h.action].dir > 0);
          let anyDown = hits.some((h) => ACTIONS[h.action].dir < 0);
          // 当該方向の記載がない標的では、反対方向の記載を手がかりとして示す
          if (anyDown && !target.clinical.block && target.clinical.activate) anyUp = true;
          if (anyUp && !target.clinical.activate && target.clinical.block) anyDown = true;
          const ref = target.clinical.ref ? REFERENCES[target.clinical.ref] : null;
          return (
            <article key={target.id} className="rounded-lg border border-slate-200 bg-white p-3">
              <h3 className="font-mono text-sm font-semibold text-slate-800">{target.label}</h3>

              <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                {anyDown && target.clinical.block && (
                  <p>
                    <span className="font-medium text-slate-800">{s.clinicalBlock}:</span>{" "}
                    {pick(target.clinical.block, lang)}
                  </p>
                )}
                {anyUp && target.clinical.activate && (
                  <p>
                    <span className="font-medium text-slate-800">{s.clinicalActivate}:</span>{" "}
                    {pick(target.clinical.activate, lang)}
                  </p>
                )}
              </div>

              <ul className="mt-2.5 space-y-1">
                {hits.map((h) => {
                  const bg = fillFor(h.ki, h.action);
                  return (
                    <li key={h.drug.name} className="flex items-center gap-2 text-xs">
                      <span
                        className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                        style={{ background: bg, color: inkFor(bg) }}
                      >
                        {formatKi(h.ki)}
                      </span>
                      <span className="min-w-0 truncate font-medium text-slate-700">{h.drug.name}</span>
                      <span className="shrink-0 text-slate-400">
                        {lang === "ja" ? ACTIONS[h.action].ja : ACTIONS[h.action].en}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {ref && (
                <p className="mt-2 text-[10px] text-slate-400">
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
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
