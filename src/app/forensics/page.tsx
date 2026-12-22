"use client";

import { CheckCircle, AlertTriangle } from "lucide-react";


export const dynamic = "force-dynamic";
type ForensicsRow = {
  name: string;
  symbol: string;
  zScore: number;
  mScore: number;
  pledgePct: number;
  workingCapDays: number;
  flag: string;
  summary: string;
};
const forensicsRows: ForensicsRow[] = [];

export default function ForensicsPage() {
  return (
    <main className="fade-up stack">
      <div className="panel">
        <div className="toolbar">
          <div>
            <h3>Financial Accounting Forensics & Red-Flag Scanner</h3>
            <p className="muted">
              Altman Z-Score (bankruptcy solvency), Beneish M-Score (earnings manipulation), Promoter Pledging %, and Working Capital cycle audit.
            </p>
          </div>
        </div>

        <p className="text-warning" style={{ marginTop: 12 }}>
          No source-backed financial statement feed is configured for this module. No forensic scores are shown until annual reports, shareholding disclosures, and balance-sheet data are ingested.
        </p>

        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Company Symbol</th>
                <th>Altman Z-Score</th>
                <th>Beneish M-Score</th>
                <th>Promoter Pledge</th>
                <th>Working Cap Days</th>
                <th>Risk Audit Summary</th>
              </tr>
            </thead>
            <tbody>
              {forensicsRows.map((row) => (
                <tr key={row.symbol}>
                  <td>
                    <strong>{row.name}</strong>
                    <div className="muted">{row.symbol}</div>
                  </td>
                  <td>
                    <span className="pill" style={{ color: row.zScore > 2.9 ? "var(--primary)" : "var(--warning)" }}>
                      Z = {row.zScore} ({row.zScore > 2.9 ? "Safe Zone" : "Gray Zone"})
                    </span>
                  </td>
                  <td>
                    <span className="pill">
                      M = {row.mScore} (Unlikely Manipulation)
                    </span>
                  </td>
                  <td>
                    <span className="pill" style={{ color: row.pledgePct > 20 ? "var(--danger)" : "var(--text)" }}>
                      {row.pledgePct}%
                    </span>
                  </td>
                  <td>{row.workingCapDays} days</td>
                  <td style={{ maxWidth: 320 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {row.flag === "clean" ? (
                        <CheckCircle size={14} style={{ color: "var(--primary)" }} />
                      ) : (
                        <AlertTriangle size={14} style={{ color: "var(--warning)" }} />
                      )}
                      <span className="muted">{row.summary}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
