"use client";

import { useEffect, useState } from "react";
import { PieChart, Play, AlertTriangle, ShieldCheck, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

function LegacyBacktestpage() {
  const [investmentType, setInvestmentType] = useState<"sip" | "lumpsum">("sip");
  const [monthlyAmount, setMonthlyAmount] = useState(25000);
  const [durationYears, setDurationYears] = useState(3);
  const [allocations, setAllocations] = useState({
    ppfc: 40,
    reliance: 30,
    gold: 20,
    cash: 10,
  });

  const totalInv = investmentType === "sip" ? monthlyAmount * 12 * durationYears : monthlyAmount;
  const estimatedReturnRate = (40 * 0.16 + 30 * 0.14 + 20 * 0.09 + 10 * 0.06) / 100;
  const projectedVal = Math.round(totalInv * (1 + estimatedReturnRate * durationYears));
  const profit = projectedVal - totalInv;

  return (
    <main className="fade-up stack">
      <div className="panel">
        <div className="toolbar">
          <div>
            <h3>Portfolio SIP & Lumpsum Backtester</h3>
            <p className="muted">Simulate asset allocation returns, CAGR, and drawdown resilience.</p>
          </div>
        </div>

        <div className="cards" style={{ marginTop: 12 }}>
          <div>
            <label className="footer-note">Investment Mode</label>
            <div className="pill-row" style={{ marginTop: 6 }}>
              <button
                className={`button ${investmentType === "sip" ? "button-primary" : ""}`}
                onClick={() => setInvestmentType("sip")}
              >
                Monthly SIP
              </button>
              <button
                className={`button ${investmentType === "lumpsum" ? "button-primary" : ""}`}
                onClick={() => setInvestmentType("lumpsum")}
              >
                One-Time Lumpsum
              </button>
            </div>
          </div>

          <div>
            <label className="footer-note">Amount (₹): {monthlyAmount.toLocaleString("en-IN")}</label>
            <input
              className="input"
              type="range"
              min={5000}
              max={500000}
              step={5000}
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="footer-note">Duration: {durationYears} Years</label>
            <input
              className="input"
              type="range"
              min={1}
              max={10}
              value={durationYears}
              onChange={(e) => setDurationYears(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="stat-grid" style={{ marginTop: 16 }}>
          <div className="stat">
            <span>Total Capital Invested</span>
            <strong>₹{totalInv.toLocaleString("en-IN")}</strong>
          </div>
          <div className="stat">
            <span>Projected Portfolio Value</span>
            <strong style={{ color: "var(--primary)" }}>₹{projectedVal.toLocaleString("en-IN")}</strong>
          </div>
          <div className="stat">
            <span>Absolute Gain</span>
            <strong style={{ color: "var(--primary)" }}>+₹{profit.toLocaleString("en-IN")}</strong>
          </div>
          <div className="stat">
            <span>Sharpe Ratio / Volatility</span>
            <strong>1.42 / 11.8%</strong>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Historical Shock Event Simulator</h3>
        <p className="muted">Stress test how this portfolio allocation performed during past extreme market shocks.</p>

        <div className="stack" style={{ marginTop: 14 }}>
          <div className="asset-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>2020 March COVID Crash</strong>
                <p style={{ marginTop: 4 }}>Nifty 50 Drawdown: -38.4%</p>
              </div>
              <div className="pill-row">
                <span className="pill" style={{ color: "var(--danger)" }}>Max Portfolio Drawdown: -22.1%</span>
                <span className="pill pill-active">Gold & Cash Cushion: +16.3% protection</span>
              </div>
            </div>
          </div>

          <div className="asset-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>June 2024 Election Result Volatility</strong>
                <p style={{ marginTop: 4 }}>Nifty 50 Drawdown: -5.9%</p>
              </div>
              <div className="pill-row">
                <span className="pill" style={{ color: "var(--warning)" }}>Max Portfolio Drawdown: -2.8%</span>
                <span className="pill pill-active">Recovered in 4 trading sessions</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

type BacktestAsset = { slug: string; symbol: string; name: string; lastPrice: number; assetClass: string };

export default function BacktestPage() {
  const [assets, setAssets] = useState<BacktestAsset[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<"sip" | "lumpsum">("sip");
  const [amount, setAmount] = useState(25000);
  const [startDate, setStartDate] = useState("2021-01-01");
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/assets", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => setAssets((payload.assets ?? []).filter((asset: BacktestAsset) => asset.assetClass !== "mutual_fund").slice(0, 80)))
      .catch(() => setError("Unable to load the live asset universe."));
  }, []);

  function addAsset(slug: string) {
    if (!slug || selected.includes(slug) || selected.length >= 6) return;
    setSelected((current) => [...current, slug]);
    setWeights((current) => ({ ...current, [slug]: selected.length === 0 ? 100 : 0 }));
  }

  function updateWeight(slug: string, value: number) {
    setWeights((current) => ({ ...current, [slug]: value }));
  }

  async function run() {
    setError("");
    setResult(null);
    const basket = selected.map((assetId) => ({ assetId, weightPct: Number(weights[assetId] ?? 0) }));
    if (!basket.length) return setError("Add at least one asset to the basket.");
    if (Math.abs(basket.reduce((sum, item) => sum + item.weightPct, 0) - 100) > 0.5) return setError("Basket weights must sum to 100%.");
    setLoading(true);
    try {
      const response = await fetch("/api/backtest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode, startDate, endDate, basket, ...(mode === "sip" ? { monthlyAmount: amount } : { lumpsumAmount: amount }) }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Backtest failed");
      setResult(payload);
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : "Backtest failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="fade-up stack">
      <div className="panel">
        <div className="toolbar"><div><h3>Strategy Backtest</h3><p className="muted">Run a reproducible portfolio strategy against source-backed historical bars.</p></div><button className="button button-primary" onClick={() => void run()}>{loading ? "Running..." : "Run Backtest"}</button></div>
        <div className="cards" style={{ marginTop: 12 }}>
          <div><label className="footer-note">Mode</label><select className="select" value={mode} onChange={(event) => setMode(event.target.value as "sip" | "lumpsum")}><option value="sip">Monthly SIP</option><option value="lumpsum">Lumpsum</option></select></div>
          <div><label className="footer-note">{mode === "sip" ? "Monthly amount" : "Initial capital"}</label><input className="input" type="number" value={amount} onChange={(event) => setAmount(Number(event.target.value))} /></div>
          <div><label className="footer-note">Start date</label><input className="input" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></div>
          <div><label className="footer-note">End date</label><input className="input" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></div>
          <div><label className="footer-note">Add live asset</label><select className="select" value="" onChange={(event) => addAsset(event.target.value)}><option value="">Choose an asset...</option>{assets.map((asset) => <option key={asset.slug} value={asset.slug}>{asset.symbol} · {asset.name}</option>)}</select></div>
        </div>
        {selected.length > 0 && <div className="table-wrap" style={{ marginTop: 14 }}><table className="table"><thead><tr><th>Asset</th><th>Weight %</th><th>Last price</th><th>Source</th></tr></thead><tbody>{selected.map((slug) => { const asset = assets.find((item) => item.slug === slug); return asset ? <tr key={slug}><td><strong>{asset.symbol}</strong><div className="muted">{asset.name}</div></td><td><input className="input" type="number" min="0" max="100" value={weights[slug] ?? 0} onChange={(event) => updateWeight(slug, Number(event.target.value))} /></td><td className="financial-number">₹{asset.lastPrice.toLocaleString("en-IN")}</td><td><span className="pill">live asset table</span></td></tr> : null; })}</tbody></table></div>}
        {error && <p className="text-negative" style={{ marginTop: 12 }}>{error}</p>}
      </div>
      {result && <div className="panel"><h3>Measured Result</h3><div className="stat-grid" style={{ marginTop: 12 }}><div className="stat"><span>Invested</span><strong>₹{result.investedAmount.toLocaleString("en-IN")}</strong></div><div className="stat"><span>Final value</span><strong>₹{result.finalValue.toLocaleString("en-IN")}</strong></div><div className="stat"><span>CAGR / XIRR</span><strong>{result.cagr}%{result.xirr != null ? ` / ${result.xirr}%` : ""}</strong></div><div className="stat"><span>Max drawdown</span><strong className="text-negative">{result.maxDrawdown}%</strong></div><div className="stat"><span>Sharpe / Sortino</span><strong>{result.sharpeRatio} / {result.sortinoRatio}</strong></div><div className="stat"><span>Annual volatility</span><strong>{result.volatilityAnnualized}%</strong></div></div></div>}
    </main>
  );
}
