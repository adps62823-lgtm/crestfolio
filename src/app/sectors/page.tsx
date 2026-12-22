"use client";

import { Compass, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";

export const dynamic = "force-dynamic";

type SectorRow = { name: string; change1D: number; change1M: number; change3M: number; status: string };
const sectors: SectorRow[] = [];

export default function SectorsPage() {
  return (
    <main className="fade-up stack">
      <div className="panel">
        <div className="toolbar">
          <div>
            <h3>Sector Rotation & Institutional Money-Flow Radar</h3>
            <p className="muted">Track sector relative strength, 1D/1M/3M momentum shifts, and capital rotation.</p>
          </div>
        </div>

        <p className="text-warning" style={{ marginTop: 12 }}>No sector index history is currently ingested. This radar will remain empty until source-backed sector bars are available.</p>

        <div className="cards" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))", marginTop: 12 }}>
          {sectors.map((sector) => (
            <div
              key={sector.name}
              className="asset-card"
              style={{
                borderColor: sector.change1M > 4 ? "var(--primary)" : sector.change1M < 0 ? "var(--danger)" : "var(--border)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{sector.name}</strong>
                <span
                  className="pill"
                  style={{
                    color: sector.change1D >= 0 ? "var(--primary)" : "var(--danger)",
                  }}
                >
                  {sector.change1D >= 0 ? "+" : ""}{sector.change1D}% 1D
                </span>
              </div>

              <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span className="muted">1-Month Momentum</span>
                <strong style={{ color: sector.change1M >= 0 ? "var(--primary)" : "var(--danger)" }}>
                  {sector.change1M >= 0 ? "+" : ""}{sector.change1M}%
                </strong>
              </div>

              <div style={{ marginTop: 4, display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span className="muted">3-Month Momentum</span>
                <strong>{sector.change3M >= 0 ? "+" : ""}{sector.change3M}%</strong>
              </div>

              <div style={{ marginTop: 10 }}>
                <span className="pill pill-active" style={{ fontSize: "0.75rem" }}>
                  {sector.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
