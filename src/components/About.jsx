import { useState } from "react";
import { REFERENCES } from "../data/references.js";

export default function About({ lang, s }) {
  const [open, setOpen] = useState(false);
  const ja = lang === "ja";

  return (
    <section className="mt-10 border-t border-slate-200 pt-5">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-700"
      >
        <span className="text-teal-700">{open ? "▾" : "▸"}</span> {s.about}
      </button>

      {open && (
        <div className="mt-4 max-w-3xl space-y-4 text-xs leading-relaxed text-slate-600">
          {ja ? <JaBody /> : <EnBody />}

          <div>
            <h3 className="mb-1.5 font-medium text-slate-800">{s.sources}</h3>
            <ul className="space-y-1">
              {Object.entries(REFERENCES).map(([id, r]) => (
                <li key={id} className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-slate-700">{r.label}</span>
                  {r.detail && <span className="text-slate-400">— {r.detail}</span>}
                  {r.pmid && (
                    <a
                      className="text-teal-700 underline-offset-2 hover:underline"
                      href={`https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      PMID {r.pmid}
                    </a>
                  )}
                  {r.url && (
                    <a
                      className="text-teal-700 underline-offset-2 hover:underline"
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {new URL(r.url).hostname}
                    </a>
                  )}
                  {r.unverified && <span className="text-amber-700">（{s.unverified}）</span>}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-slate-400">{s.disclaimer}</p>
        </div>
      )}
    </section>
  );
}

function Row({ head, children }) {
  return (
    <p>
      <span className="font-medium text-slate-800">{head}</span> {children}
    </p>
  );
}

function JaBody() {
  return (
    <>
      <Row head="値の性格:">
        Ki（nM）は公表値にもとづく参照値である。アッセイ系・標識リガンド・細胞種・動物種によって数倍の幅で変動するため、
        桁のオーダーを比較する道具として用い、小数点以下の差に意味を読み取らないこと。
      </Row>
      <Row head="Ki は占拠率ではない:">
        Ki は用量に依存しない結合親和性であり、臨床で実際にどれだけ受容体が占拠されるかは、
        その用量での脳内遊離濃度・蛋白結合・血液脳関門の通過性に依存する。本ツールの比較は PET による占拠率とは一致しない。
      </Row>
      <Row head="表示範囲の意味:">
        薬剤ビューは、各薬剤の最高親和性標的を基準に既定で 2 桁（×100）以内の標的を「主たる標的」として濃く表示する。
        ミルタザピンの H1 のように一つの標的が突出する薬剤では、臨床的に重要な標的が範囲の外に出ることがある。
        範囲を広げて確認すること。
      </Row>
      <Row head="機能方向:">
        作動／拮抗／部分作動／逆作動の別は IUPHAR/BPS Guide to PHARMACOLOGY と一次文献にもとづく。
        抗精神病薬の 5-HT2A「拮抗」の多くは、恒常活性をもつ受容体に対しては逆作動として働く。
        本データでは、原著が逆作動と明示しているものだけを逆作動として記載した。
      </Row>
      <Row head="親化合物と代謝物:">
        臨床効果が活性代謝物に由来する薬剤がある（クエチアピン → ノルクエチアピン、クロザピン → N-デスメチルクロザピン、
        ブプロピオン → ヒドロキシブプロピオン）。マトリクスは親化合物の値であり、代謝物の性質は各薬剤の注記に記した。
      </Row>
      <Row head="比較できない値:">
        リスデキサンフェタミンの値はトランスポーターからの遊離能（EC50）、ケタミンの値はチャネル内の非競合的拮抗であり、
        いずれも他剤の Ki と同じ軸では比較できない。GABA-A はアロステリック部位への結合である。
      </Row>
      <Row head="非収載:">
        気分安定薬（リチウム＝GSK-3β・イノシトール枯渇、バルプロ酸／ラモトリギン／カルバマゼピン＝電位依存性 Na チャネル等）は
        モノアミン受容体パネルに乗らないため収載していない。
      </Row>
      <Row head="承認状況:">
        「国内未承認」の表示および適応外使用に関する注記は参考情報である。承認状況・適応・用法用量は
        各製剤の添付文書で必ず確認すること。
      </Row>
      <Row head="データの更新:">
        「書き出し → JSON」で現在のデータを取得し、編集して「読み込み」で反映できる（ブラウザに保存される）。
        形式が不正な項目は読み込まれず、理由が表示される。配布データ自体を差し替える場合は
        <code className="mx-1 rounded bg-slate-100 px-1 font-mono">src/data/drugs.js</code>
        を編集し、<code className="mx-1 rounded bg-slate-100 px-1 font-mono">DATA_VERSION</code> を上げて再デプロイする。
      </Row>
    </>
  );
}

function EnBody() {
  return (
    <>
      <Row head="What the numbers are:">
        Ki values (nM) are reference figures taken from published work. They vary several-fold with the assay,
        radioligand, cell type and species, so use them to compare orders of magnitude, not decimals.
      </Row>
      <Row head="Ki is not occupancy:">
        Ki is a dose-independent binding affinity. Actual receptor occupancy depends on free brain concentration
        at the dose given, so these comparisons do not match PET occupancy figures.
      </Row>
      <Row head="Display range:">
        The drug view treats targets within two log units (×100) of each drug's strongest target as primary.
        Where one target dominates — H1 for mirtazapine — clinically important targets can fall outside; widen the range to see them.
      </Row>
      <Row head="Functional direction:">
        Agonist / antagonist / partial / inverse assignments follow the IUPHAR/BPS Guide to PHARMACOLOGY and
        primary literature. Much antipsychotic 5-HT2A "antagonism" is inverse agonism at constitutively active receptors;
        only sources that state inverse agonism explicitly are recorded as such here.
      </Row>
      <Row head="Parent compounds and metabolites:">
        For several drugs the clinical effect owes much to an active metabolite (quetiapine → norquetiapine,
        clozapine → N-desmethylclozapine, bupropion → hydroxybupropion). The matrix shows the parent compound;
        metabolite properties are given in each drug's note.
      </Row>
      <Row head="Values that are not comparable:">
        Lisdexamfetamine values are release EC50; ketamine's is non-competitive channel block; GABA-A binding is allosteric.
        None sits on the same axis as the Ki of the other entries.
      </Row>
      <Row head="Not included:">
        Mood stabilisers (lithium, valproate, lamotrigine, carbamazepine) do not act on the monoamine receptor panel
        and are not listed.
      </Row>
      <Row head="Updating the data:">
        Export the current dataset as JSON, edit it and import it back; invalid entries are rejected with a reason.
        To change the bundled data, edit <code className="mx-1 rounded bg-slate-100 px-1 font-mono">src/data/drugs.js</code>,
        raise <code className="mx-1 rounded bg-slate-100 px-1 font-mono">DATA_VERSION</code> and redeploy.
      </Row>
    </>
  );
}
