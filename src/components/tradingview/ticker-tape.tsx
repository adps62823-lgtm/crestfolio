"use client";

import { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";

function LegacyTradingViewTickerTape() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [region, setRegion] = useState<"india" | "world">("india");

  const indiaSymbols = [
    { proName: "NSE:NIFTY", title: "Nifty 50" },
    { proName: "NSE:BANKNIFTY", title: "Bank Nifty" },
    { proName: "NSE:RELIANCE", title: "Reliance" },
    { proName: "NSE:HDFCBANK", title: "HDFC Bank" },
    { proName: "NSE:TCS", title: "TCS" },
    { proName: "NSE:INFY", title: "Infosys" },
    { proName: "NSE:ITC", title: "ITC" },
    { proName: "NSE:INDIAVIX", title: "India VIX" },
    { proName: "MCX:GOLD1!", title: "Gold MCX" },
    { proName: "FX_IDC:USDINR", title: "USD / INR" },
  ];

  const worldSymbols = [
    { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
    { proName: "NASDAQ:NDX", title: "Nasdaq 100" },
    { proName: "TVC:DXY", title: "US Dollar Index" },
    { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
    { proName: "FOREXCOM:EURUSD", title: "EUR / USD" },
    { proName: "TVC:US10Y", title: "US 10Y Yield" },
    { proName: "TVC:UKOIL", title: "Brent Crude" },
  ];

  const currentSymbols = region === "india" ? indiaSymbols : worldSymbols;

  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.innerHTML = "";
    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbols: currentSymbols,
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: "adaptive",
      colorTheme: "dark",
      locale: "en",
    });

    containerRef.current.appendChild(widgetDiv);
    containerRef.current.appendChild(script);
  }, [region]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        background: "rgba(10, 16, 26, 0.95)",
        borderBottom: "1px solid var(--border)",
        padding: "0 12px",
        overflow: "hidden",
      }}
    >
      <div style={{ flex: 1, overflow: "hidden" }} ref={containerRef} />
      <button
        className="button button-subtle"
        style={{
          padding: "4px 8px",
          fontSize: "0.75rem",
          marginLeft: 8,
          whiteSpace: "nowrap",
          border: "1px solid var(--border-accent)",
          background: "var(--bg-subtle)",
        }}
        onClick={() => setRegion(region === "india" ? "world" : "india")}
      >
        <Globe size={12} style={{ marginRight: 4 }} />
        {region === "india" ? "🇮🇳 India Info" : "🌐 World Info"}
      </button>
    </div>
  );
}

type NativeQuote = {
  symbol: string;
  name: string;
  assetClass: string;
  exchange: string;
  lastPrice: number;
  changePct: number;
  updatedAt: string;
  dataSource: string;
};

function formatNativePrice(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);
}

export function TradingViewTickerTape() {
  const [quotes, setQuotes] = useState<NativeQuote[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadQuotes() {
    setLoading(true);
    try {
      const response = await fetch("/api/market/ticker", { cache: "no-store" });
      const payload = (await response.json()) as { quotes?: NativeQuote[] };
      setQuotes(payload.quotes ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadQuotes();
    const timer = window.setInterval(() => void loadQuotes(), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="market-ribbon" aria-label="Crestfolio live market ribbon">
      <div className="market-ribbon__label">LIVE MARKET</div>
      <div className="market-ribbon__track">
        {loading && quotes.length === 0 ? (
          <span className="market-ribbon__empty">Loading source-backed quotes...</span>
        ) : quotes.length === 0 ? (
          <span className="market-ribbon__empty">No live quotes available. Run a source sync.</span>
        ) : (
          quotes.map((quote) => (
            <div className="market-ribbon__quote" key={`${quote.exchange}:${quote.symbol}`}>
              <span className="market-ribbon__symbol">{quote.symbol}</span>
              <span className="market-ribbon__price">₹{formatNativePrice(quote.lastPrice)}</span>
              <span className={quote.changePct >= 0 ? "text-positive" : "text-negative"}>
                {quote.changePct >= 0 ? "+" : ""}{quote.changePct.toFixed(2)}%
              </span>
            </div>
          ))
        )}
      </div>
      <button className="button button-subtle market-ribbon__refresh" onClick={() => void loadQuotes()} aria-label="Refresh market ribbon">
        ↻
      </button>
    </div>
  );
}
