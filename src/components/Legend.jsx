import { LEGEND_RAMPS, PKI_MIN, PKI_MAX } from "../lib/viz.js";

function Ramp({ steps }) {
  return (
    <span className="inline-flex overflow-hidden rounded-sm ring-1 ring-black/5">
      {steps.map((s) => (
        <span key={s} className="block h-3 w-4" style={{ background: s }} />
      ))}
    </span>
  );
}

export default function Legend({ s }) {
  return (
    <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs sm:px-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="font-medium text-slate-700">{s.legendAffinity}</span>
        <span className="inline-flex items-center gap-2">
          <Ramp steps={LEGEND_RAMPS.down} />
          <span className="text-slate-500">{s.legendDown}</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <Ramp steps={LEGEND_RAMPS.up} />
          <span className="text-slate-500">{s.legendUp}</span>
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          pKi {PKI_MIN.toFixed(0)} → {PKI_MAX.toFixed(0)}（{s.legendWeak} → {s.legendStrong}）
        </span>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{s.legendNote}</p>
    </div>
  );
}
