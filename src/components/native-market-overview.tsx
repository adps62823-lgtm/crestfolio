import Link from "next/link";
import type { AssetRecord } from "@/lib/types";

export function NativeMarketOverview({ assets }: { assets: AssetRecord[] }) {
  return (
    <div className="panel">
      <div className="toolbar">
        <div>
          <h3>Source-backed Market Overview</h3>
          <p className="muted">Latest stored prices and momentum metrics from Crestfolio&apos;s ingestion layer.</p>
        </div>
        <span className="pill pill-active">Native data table</span>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Asset</th><th>Class</th><th>Last price</th><th>1M return</th><th>Trend</th><th>Updated</th></tr></thead>
          <tbody>
            {assets.slice(0, 10).map((asset) => (
              <tr key={asset.slug}>
                <td><Link href={`/asset/${asset.slug}`}><strong>{asset.symbol}</strong><div className="muted">{asset.name}</div></Link></td>
                <td>{asset.assetClass.replace("_", " ")}</td>
                <td className="financial-number">₹{asset.lastPrice.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                <td className={asset.return1M >= 0 ? "text-positive financial-number" : "text-negative financial-number"}>{asset.return1M >= 0 ? "+" : ""}{asset.return1M.toFixed(2)}%</td>
                <td><span className="pill">{asset.trendScore}/100</span></td>
                <td className="muted">{new Date(asset.updatedAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
