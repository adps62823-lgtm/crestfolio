import Link from "next/link";
import { ArrowRight, BellRing, Sparkles } from "lucide-react";
import { getDashboardSummary } from "@/server/repository";
import { AiAssistant } from "@/components/ai-assistant";
import { WatchlistManager } from "@/components/watchlist-manager";
import { NativeMarketOverview } from "@/components/native-market-overview";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const dashboard = await getDashboardSummary();

  const watchlistItems = dashboard.watchlist.map((w) => ({
    slug: w.slug,
    name: w.name,
    symbol: w.symbol,
    assetClass: w.assetClass,
    sector: w.sector,
    convictionScore: w.convictionScore,
  }));

  return (
    <main className="fade-up stack">
      {/* Hero Header */}
      <section className="hero">
        <div className="hero-card" style={{ width: "100%" }}>
          <div className="hero-kicker">
            <Sparkles size={14} />
            <span>Single-user institutional research desk</span>
          </div>
          <h1>{dashboard.marketPulse.headline}</h1>
          <p className="hero-copy">{dashboard.marketPulse.note}</p>
          <div style={{ marginTop: 18 }} className="pill-row">
            <Link className="button button-primary" href="/screener">
              Open TradingView Screener
              <ArrowRight size={16} />
            </Link>
            <Link className="button" href="/matrix">
              <BellRing size={16} />
              <span>Multi-Chart Matrix</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Grid: native market overview + watchlist manager */}
      <section className="section-grid" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <NativeMarketOverview assets={dashboard.spotlight} />

        <div className="stack">
          <WatchlistManager initialItems={watchlistItems} />
          <AiAssistant
            contextLabel="Consult CrestBot (Google Gemini AI) for market regime briefs or thesis risk audits."
          />
        </div>
      </section>

      <section className="section-grid">
        <div className="panel"><h3>Recent source events</h3><div className="stack" style={{ marginTop: 12 }}>{dashboard.recentEvents.slice(0, 5).map((event) => <div className="asset-card" key={event.id}><strong>{event.title}</strong><p>{event.detail}</p><span className="pill">{event.source}</span></div>)}</div></div>
        <div className="panel"><h3>Research queue</h3><div className="stack" style={{ marginTop: 12 }}>{dashboard.researchQueue.slice(0, 5).map((note) => <div className="asset-card" key={note.id}><strong>{note.title}</strong><p>{note.status}</p></div>)}</div></div>
      </section>
    </main>
  );
}
