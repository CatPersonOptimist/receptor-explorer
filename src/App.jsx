import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ACTIONS, DATA_VERSION } from "./data/drugs.js";
import { PRESETS } from "./data/presets.js";
import {
  defaultDataset, exportShape, loadDataset, saveDataset, validateDataset,
} from "./lib/dataset.js";
import { readState, shareUrl, syncUrl } from "./lib/urlState.js";
import { downloadCanvas, renderMatrixPng } from "./lib/png.js";
import { t, pick } from "./i18n.js";

import DrugPicker from "./components/DrugPicker.jsx";
import Legend from "./components/Legend.jsx";
import Matrix from "./components/Matrix.jsx";
import ReceptorView from "./components/ReceptorView.jsx";
import ClinicalPanel from "./components/ClinicalPanel.jsx";
import About from "./components/About.jsx";

const DEFAULT_SELECTION = ["Quetiapine", "Aripiprazole", "Prazosin"];

export default function App() {
  const initial = useRef(readState()).current;
  const loaded = useRef(loadDataset()).current;

  const [dataset, setDataset] = useState(loaded.dataset);
  const [stale, setStale] = useState(loaded.staleCustom);
  const [selected, setSelected] = useState(initial.selected ?? DEFAULT_SELECTION);
  const [thresholdLog, setThresholdLog] = useState(initial.thresholdLog ?? 2);
  const [view, setView] = useState(initial.view ?? "matrix");
  const [receptorId, setReceptorId] = useState(initial.receptorId ?? "5-HT2A");
  const [lang, setLang] = useState(initial.lang ?? "ja");
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);

  const s = t(lang);

  const flash = useCallback((message, tone = "info") => {
    setNotice({ message, tone });
    window.clearTimeout(flash._id);
    flash._id = window.setTimeout(() => setNotice(null), 6000);
  }, []);

  useEffect(() => {
    syncUrl({ selected, thresholdLog, view, receptorId, lang });
  }, [selected, thresholdLog, view, receptorId, lang]);

  const familyLabel = useCallback(
    (id) => {
      const f = dataset.families.find((x) => x.id === id);
      return f ? pick(f, lang) : id;
    },
    [dataset, lang]
  );

  const selectedDrugs = useMemo(
    () => selected.map((n) => dataset.drugs.find((d) => d.name === n)).filter(Boolean),
    [selected, dataset]
  );

  /** 各薬剤の「主たる標的」= 最高親和性から thresholdLog 桁以内 */
  const normFor = useCallback(
    (drug) => {
      if (!drug?.binds?.length) return { cutoff: 0, ids: new Set() };
      const minKi = Math.min(...drug.binds.map((b) => b.ki));
      const cutoff = thresholdLog >= 99 ? Infinity : minKi * 10 ** thresholdLog;
      return { cutoff, ids: new Set(drug.binds.filter((b) => b.ki <= cutoff).map((b) => b.target)) };
    },
    [thresholdLog]
  );

  const columns = useMemo(() => {
    const keep = new Set();
    selectedDrugs.forEach((d) => normFor(d).ids.forEach((id) => keep.add(id)));
    return dataset.targets.filter((tt) => keep.has(tt.id));
  }, [selectedDrugs, normFor, dataset]);

  const addDrug = (name) => setSelected((prev) => (prev.includes(name) ? prev : [...prev, name]));
  const removeDrug = (name) => setSelected((prev) => prev.filter((n) => n !== name));

  // ---- データ入出力 ----
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(exportShape(dataset), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "receptor_dataset.json";
    a.click();
    URL.revokeObjectURL(url);
    flash(s.exportDone);
  };

  const exportPNG = () => {
    if (!selectedDrugs.length || !columns.length) return;
    const canvas = renderMatrixPng({
      title: s.title,
      subtitle: `${selectedDrugs.map((d) => d.name).join(" · ")} — Ki (nM), ${
        thresholdLog >= 99 ? s.thresholdAll : s.thresholdDigits(thresholdLog)
      }`,
      columns: columns.map((c) => ({ label: c.label, family: familyLabel(c.family) })),
      rows: selectedDrugs.map((d) => {
        const bm = Object.fromEntries(d.binds.map((b) => [b.target, b]));
        const norm = normFor(d);
        return {
          name: d.name,
          jp: lang === "ja" ? d.jp : "",
          cells: columns.map((c) =>
            bm[c.id] ? { ki: bm[c.id].ki, action: bm[c.id].action, muted: !norm.ids.has(c.id) } : null
          ),
        };
      }),
      footer: [s.matrixFoot, s.disclaimer],
      actionLabel: (a) => (lang === "ja" ? ACTIONS[a].abbr : ACTIONS[a].abbrEn),
    });
    downloadCanvas(canvas, "receptor_profile.png");
    flash(s.pngDone);
  };

  const importJSON = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try {
        parsed = JSON.parse(String(reader.result));
      } catch (e) {
        return flash(`${s.importFail}: ${e.message}`, "error");
      }
      const res = validateDataset(parsed);
      if (!res.ok) {
        return flash(`${s.importFail} — ${res.errors.slice(0, 4).join(" / ")}`, "error");
      }
      setDataset(res.dataset);
      saveDataset(res.dataset);
      setStale(res.dataset.dataVersion < DATA_VERSION);
      setSelected((prev) => {
        const keep = prev.filter((n) => res.dataset.drugs.some((d) => d.name === n));
        return keep.length ? keep : res.dataset.drugs.slice(0, 3).map((d) => d.name);
      });
      flash(
        `${s.importOk(res.dataset.drugs.length)}${res.warnings.length ? ` · ${s.importWarn(res.warnings.length)}` : ""}`
      );
    };
    reader.readAsText(file);
  };

  const reset = () => {
    const ds = defaultDataset();
    setDataset(ds);
    saveDataset(ds);
    setStale(false);
    setSelected(DEFAULT_SELECTION);
    flash(s.resetDone);
  };

  const copyShare = async () => {
    const url = shareUrl({ selected, thresholdLog, view, receptorId, lang });
    try {
      await navigator.clipboard.writeText(url);
      flash(s.shareDone);
    } catch {
      flash(url);
    }
  };

  const activePreset = PRESETS.find(
    (p) => p.drugs.length === selected.length && p.drugs.every((n) => selected.includes(n))
  );

  const tabs = [
    ["matrix", s.tabMatrix, s.tabMatrixSub],
    ["receptor", s.tabReceptor, s.tabReceptorSub],
    ["clinical", s.tabClinical, s.tabClinicalSub],
  ];

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
        <header className="border-b border-slate-200 pb-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal-700">{s.kicker}</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">{s.lede}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Btn onClick={copyShare} primary>{s.share}</Btn>
            <Btn onClick={exportPNG} disabled={!selectedDrugs.length || !columns.length}>
              {s.exportPng}
            </Btn>
            <span className="mx-1 h-5 w-px bg-slate-200" />
            <Btn onClick={exportJSON}>{s.exportJson}</Btn>
            <Btn onClick={() => fileRef.current?.click()}>{s.import}</Btn>
            <Btn onClick={reset}>{s.reset}</Btn>
            <span className="mx-1 h-5 w-px bg-slate-200" />
            <Btn onClick={() => setLang(lang === "ja" ? "en" : "ja")}>{s.lang}</Btn>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importJSON(f);
                e.target.value = "";
              }}
            />
          </div>
        </header>

        {stale && (
          <Banner tone="warn" onDismiss={() => setStale(false)}>
            {s.staleData}
          </Banner>
        )}
        {notice && <Banner tone={notice.tone}>{notice.message}</Banner>}

        <DrugPicker
          dataset={dataset}
          selected={selected}
          lang={lang}
          s={s}
          onAdd={addDrug}
          onRemove={removeDrug}
          onSet={setSelected}
        />

        {activePreset && (
          <p className="mt-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-600">
            {lang === "ja" ? activePreset.noteJa : activePreset.noteEn}
          </p>
        )}

        <div className="mt-7 flex gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map(([id, label, sub]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={
                "-mb-px shrink-0 border-b-2 px-3 py-2.5 text-left transition-colors " +
                (view === id
                  ? "border-teal-700 text-teal-800"
                  : "border-transparent text-slate-500 hover:text-slate-800")
              }
            >
              <span className={"block text-sm " + (view === id ? "font-medium" : "")}>{label}</span>
              <span className="block text-[10px] text-slate-400">{sub}</span>
            </button>
          ))}
        </div>

        {view !== "receptor" && <Legend s={s} />}

        {view !== "receptor" && (
          <div className="mt-4 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
            <label htmlFor="threshold" className="text-xs text-slate-600">
              {s.threshold}:{" "}
              <span className="font-mono text-slate-800">
                {thresholdLog >= 99 ? s.thresholdAll : s.thresholdDigits(thresholdLog)}
              </span>
            </label>
            <input
              id="threshold"
              type="range"
              min={1}
              max={4}
              step={1}
              value={thresholdLog === 99 ? 4 : thresholdLog}
              onChange={(e) => {
                const v = Number(e.target.value);
                setThresholdLog(v === 4 ? 99 : v);
              }}
              className="w-56 accent-teal-700"
            />
            <span className="text-[11px] text-slate-400">{s.thresholdHelp}</span>
          </div>
        )}

        <div className="mt-4">
          {view === "matrix" && (
            <Matrix
              drugs={selectedDrugs}
              columns={columns}
              familyLabel={familyLabel}
              normFor={normFor}
              lang={lang}
              s={s}
            />
          )}
          {view === "receptor" && (
            <ReceptorView
              dataset={dataset}
              receptorId={receptorId}
              setReceptorId={setReceptorId}
              selected={selected}
              onAdd={addDrug}
              familyLabel={familyLabel}
              lang={lang}
              s={s}
            />
          )}
          {view === "clinical" && (
            <ClinicalPanel drugs={selectedDrugs} columns={columns} normFor={normFor} lang={lang} s={s} />
          )}
        </div>

        {selectedDrugs.some((d) => d.note || d.metabolite || d.jpApproved === false) && view !== "receptor" && (
          <section className="mt-6 space-y-2">
            {selectedDrugs.map((d) =>
              d.note || d.metabolite || d.jpApproved === false ? (
                <div key={d.name} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-medium">{d.name}</span>
                    <span className="text-slate-400">{d.jp}</span>
                    {d.jpApproved === false && (
                      <span className="rounded-sm bg-amber-100 px-1.5 py-px text-[10px] font-medium text-amber-800">
                        {s.notApproved}
                      </span>
                    )}
                  </div>
                  {d.note && <p className="mt-1 leading-relaxed text-slate-600">{pick(d.note, lang)}</p>}
                  {d.metabolite && (
                    <p className="mt-1.5 leading-relaxed text-slate-600">
                      <span className="font-medium text-slate-800">
                        {s.metabolite}: {d.metabolite.name}
                        {lang === "ja" && d.metabolite.jp ? `（${d.metabolite.jp}）` : ""}
                      </span>{" "}
                      {pick(d.metabolite.note, lang)}
                    </p>
                  )}
                </div>
              ) : null
            )}
            <p className="text-[11px] text-slate-400">{s.approvalNote}</p>
          </section>
        )}

        <About lang={lang} s={s} />

        <footer className="mt-10 border-t border-slate-200 pt-4 text-[11px] text-slate-400">
          <a
            className="text-teal-700 underline-offset-2 hover:underline"
            href="https://github.com/CatPersonOptimist/receptor-explorer"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <span className="mx-2">·</span>
          <span className="font-mono">dataset v{DATA_VERSION}</span>
        </footer>
      </div>
    </div>
  );
}

function Btn({ children, onClick, disabled, primary }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={
        "rounded-md border px-3 py-1.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 " +
        (primary
          ? "border-teal-700 bg-teal-700 text-white hover:bg-teal-800"
          : "border-slate-300 bg-white hover:bg-slate-100")
      }
    >
      {children}
    </button>
  );
}

function Banner({ children, tone = "info", onDismiss }) {
  const style =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : tone === "warn"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-teal-200 bg-teal-50 text-teal-900";
  return (
    <div className={`mt-3 flex items-start justify-between gap-3 rounded-md border px-3 py-2 text-xs ${style}`}>
      <span className="leading-relaxed">{children}</span>
      {onDismiss && (
        <button onClick={onDismiss} aria-label="dismiss" className="shrink-0 opacity-60 hover:opacity-100">
          ×
        </button>
      )}
    </div>
  );
}
