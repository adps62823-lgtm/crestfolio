"use client";

import { Activity, TrendingUp, TrendingDown } from "lucide-react";

export const dynamic = "force-dynamic";

type RatioRow = { name: string; value: string; change1M: string; status: string; insight: string };
const ratios: RatioRow[] = [];

export default function RatiosPage() {
  return (
    <main className="fade-up stack">
      <div className="panel">
        <div className="toolbar">
          <div>
            <h3>Multi-Asset Inter-Market Macro Ratio Radar</h3>
            <p className="muted">Track inter-market asset relationships to detect structural regime shifts.</p>
          </div>
        </div>

        <p className="text-warning" style={{ marginTop: 12 }}>No source-backed multi-asset history is currently available for ratio calculations. No fabricated ratios are shown.</p>

        <div className="cards" style={{ marginTop: 12 }}>
          {ratios.map((item) => (
            <div key={item.name} className="asset-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{item.name}</strong>
                <span className="pill pill-active">{item.change1M} 1M</span>
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "2.4rem", fontWeight: 700, margin: "10px 0" }}>
                {item.value}
              </div>
              <div className="pill-row">
                <span className="pill">{item.status}</span>
              </div>
              <p className="muted" style={{ marginTop: 10, fontSize: "0.85rem" }}>
                {item.insight}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
