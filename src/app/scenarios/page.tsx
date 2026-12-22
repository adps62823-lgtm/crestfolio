"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, ArrowUpRight, ArrowDownRight } from "lucide-react";

export const dynamic = "force-dynamic";

function LegacyScenariosPage() {
  const [crudeChange, setCrudeChange] = useState(15);
  const [rateCut, setRateCut] = useState(-50);
  const [usdinrChange, setUsdinrChange] = useState(2);

  return (
    <main className="fade-up stack">
      <div className="panel">
        <div className="toolbar">
          <div>
            <h3>"What-If" Macro Scenario Simulator</h3>
            <p className="muted">Simulate macro shock variables and map impacted stock sectors.</p>
          </div>
        </div>

        <div className="cards" style={{ marginTop: 12 }}>
          <div>
            <label className="footer-note">Crude Oil Shock: {crudeChange > 0 ? `+${crudeChange}` : crudeChange}%</label>
            <input
              className="input"
              type="range"
              min={-30}
              max={50}
              value={crudeChange}
              onChange={(e) => setCrudeChange(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="footer-note">RBI Repo Rate Cut: {rateCut} bps</label>
            <input
              className="input"
              type="range"
              min={-100}
              max={100}
              step={25}
              value={rateCut}
              onChange={(e) => setRateCut(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="footer-note">USD/INR Movement: {usdinrChange > 0 ? `+${usdinrChange}` : usdinrChange}%</label>
            <input
              className="input"
              type="range"
              min={-5}
              max={10}
              value={usdinrChange}
              onChange={(e) => setUsdinrChange(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="section-grid">
        <div className="panel">
          <h3 style={{ color: "var(--primary)" }}>Beneficiary Sectors & Assets</h3>
          <p className="muted">Sectors gaining pricing power or margin expansion under this scenario.</p>

          <div className="stack" style={{ marginTop: 14 }}>
            <div className="asset-card">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>IT Services (TCS, INFY)</strong>
                <span className="pill pill-active">+2.4% EBITDA expansion</span>
              </div>
              <p className="muted" style={{ marginTop: 4 }}>USD appreciation boosts rupee-denominated export revenues.</p>
            </div>

            <div className="asset-card">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>Realty & Financials (DLF, HDFC Bank)</strong>
                <span className="pill pill-active">+3.1% demand boost</span>
              </div>
              <p className="muted" style={{ marginTop: 4 }}>50bps rate cut lowers home loan EMI costs, spurring housing sales.</p>
            </div>
          </div>
        </div>

        <div className="panel">
          <h3 style={{ color: "var(--danger)" }}>Impacted / Margin Compression Sectors</h3>
          <p className="muted">Sectors facing raw material inflation or higher debt costs.</p>

          <div className="stack" style={{ marginTop: 14 }}>
            <div className="asset-card">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>Paints & Tyres (Asian Paints, MRF)</strong>
                <span className="pill" style={{ color: "var(--danger)" }}>-4.5% margin squeeze</span>
              </div>
              <p className="muted" style={{ marginTop: 4 }}>Crude derivatives account for 50%+ of input costs.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ScenariosPage() {
  const [crudeChange, setCrudeChange] = useState(15);
  const [rateCut, setRateCut] = useState(-50);
  const [usdinrChange, setUsdinrChange] = useState(2);
  const [impacts, setImpacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    const requests = [
      fetch("/api/scenario", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ variable: "crude_oil_pct", delta: crudeChange }) }).then((response) => response.json()),
      fetch("/api/scenario", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ variable: "repo_rate_bps", delta: rateCut }) }).then((response) => response.json()),
      fetch("/api/scenario", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ variable: "usd_inr_pct", delta: usdinrChange }) }).then((response) => response.json()),
    ];
    const payloads = await Promise.all(requests);
    setImpacts(payloads.flatMap((payload) => payload.impacts ?? []));
    setLoading(false);
  }

  useEffect(() => { void refresh(); }, []);

  return (
    <main className="fade-up stack">
      <div className="panel">
        <div className="toolbar"><div><h3>Macro Scenario Engine</h3><p className="muted">Transparent sensitivity analysis using current universe sectors. Outputs are directional, not investment advice.</p></div><button className="button button-primary" onClick={() => void refresh()}>{loading ? "Calculating..." : "Recalculate"}</button></div>
        <div className="cards" style={{ marginTop: 12 }}>
          <div><label className="footer-note">Crude oil shock: {crudeChange >= 0 ? "+" : ""}{crudeChange}%</label><input className="input" type="range" min={-30} max={50} value={crudeChange} onChange={(event) => setCrudeChange(Number(event.target.value))} /></div>
          <div><label className="footer-note">Repo rate change: {rateCut} bps</label><input className="input" type="range" min={-100} max={100} step={25} value={rateCut} onChange={(event) => setRateCut(Number(event.target.value))} /></div>
          <div><label className="footer-note">USD/INR movement: {usdinrChange >= 0 ? "+" : ""}{usdinrChange}%</label><input className="input" type="range" min={-5} max={10} value={usdinrChange} onChange={(event) => setUsdinrChange(Number(event.target.value))} /></div>
        </div>
      </div>
      <div className="panel"><h3>Universe-linked sensitivities</h3><div className="table-wrap" style={{ marginTop: 12 }}><table className="table"><thead><tr><th>Sector</th><th>Direction</th><th>Magnitude</th><th>Rationale</th><th>Current universe names</th></tr></thead><tbody>{impacts.map((impact, index) => <tr key={`${impact.sector}-${index}`}><td><strong>{impact.sector}</strong></td><td className={impact.direction === "positive" ? "text-positive" : "text-negative"}>{impact.direction}</td><td><span className="pill">{impact.magnitude}</span></td><td>{impact.rationale}</td><td>{impact.affectedNames?.length ? impact.affectedNames.join(", ") : "No matching live equity rows"}</td></tr>)}</tbody></table></div></div>
    </main>
  );
}
