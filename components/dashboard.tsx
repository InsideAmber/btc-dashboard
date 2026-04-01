"use client";

import { Sparkline } from "@/components/sparkline";
import { TradingViewWidget } from "@/components/tradingview-widget";
import { useTheme } from "@/components/theme-provider";
import { useBtcTicker } from "@/lib/use-btc-ticker";

function formatCurrency(value: number | null, digits = 2) {
  if (value === null) {
    return "--";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function formatCompact(value: number | null) {
  if (value === null) {
    return "--";
  }

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatPercent(value: number | null) {
  if (value === null) {
    return "--";
  }

  return `${(value * 100).toFixed(2)}%`;
}

function formatTime(timestamp: number | null) {
  if (!timestamp) {
    return "Awaiting first market payload";
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(timestamp);
}

export function Dashboard() {
  const { theme, mounted, toggleTheme } = useTheme();
  const {
    lastPrice,
    markPrice,
    high24h,
    low24h,
    turnover24h,
    price24hPcnt,
    sparkline,
    lastUpdated,
    connectionState,
    lastDirection,
  } = useBtcTicker();

  const priceTone =
    lastDirection === "up" ? "trend-up" : lastDirection === "down" ? "trend-down" : "trend-flat";
  const deltaTone =
    price24hPcnt === null ? "neutral" : price24hPcnt > 0 ? "positive" : price24hPcnt < 0 ? "negative" : "neutral";

  return (
    <main className="shell">
      <div className="top-actions">
        <button className="theme-toggle" type="button" onClick={toggleTheme}>
          {mounted && theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        </button>
      </div>

      <section className="hero">
        <article className="panel hero-card">
          <span className="eyebrow">
            <span
              className={`status-dot ${connectionState === "connected" ? "connected" : ""} ${
                connectionState === "disconnected" ? "disconnected" : ""
              }`}
            />
            {connectionState === "connected"
              ? "Connected to Bybit WebSocket"
              : connectionState === "connecting"
                ? "Connecting to Bybit WebSocket"
                : "Disconnected, retrying automatically"}
          </span>

          <h1>BTC/USDT Live Pulse</h1>
          <p>
            A responsive real-time Bitcoin dashboard built with Next.js, streaming directly from Bybit and
            paired with a TradingView advanced chart that follows your theme automatically.
          </p>

          <div className="price-strip">
            <div className="price-row">
              <div className="price-stack">
                <span className="price-label">Last traded price</span>
                <strong className={`price-value ${priceTone}`}>{formatCurrency(lastPrice)}</strong>
              </div>
              <span className={`delta-pill ${deltaTone}`}>24h change {formatPercent(price24hPcnt)}</span>
            </div>

            <div className="small-note">Last market update: {formatTime(lastUpdated)}</div>
          </div>
        </article>

        <article className="panel sparkline-card">
          <div className="section-title">
            <h2>Micro Trend</h2>
            <span>Latest 60 ticks</span>
          </div>
          <div className="small-note">
            This sparkline gives a quick visual feel for short-term movement while the full TradingView chart
            handles deeper analysis.
          </div>
          <div className="sparkline-wrap">
            <Sparkline data={sparkline} direction={lastDirection} />
          </div>
        </article>
      </section>

      <section className="stat-grid">
        <article className="panel stat-card">
          <div className="stat-label">Mark price</div>
          <div className="stat-value">{formatCurrency(markPrice)}</div>
          <div className="stat-caption">Fair-value reference from Bybit&apos;s ticker feed.</div>
        </article>

        <article className="panel stat-card">
          <div className="stat-label">24h high</div>
          <div className="stat-value trend-up">{formatCurrency(high24h)}</div>
          <div className="stat-caption">Highest traded level over the rolling 24-hour session.</div>
        </article>

        <article className="panel stat-card">
          <div className="stat-label">24h low</div>
          <div className="stat-value trend-down">{formatCurrency(low24h)}</div>
          <div className="stat-caption">Lowest traded level over the rolling 24-hour session.</div>
        </article>

        <article className="panel stat-card">
          <div className="stat-label">24h turnover</div>
          <div className="stat-value">{formatCompact(turnover24h)}</div>
          <div className="stat-caption">Compact view of the ticker turnover value from the exchange.</div>
        </article>

        <article className="panel stat-card">
          <div className="stat-label">Connection</div>
          <div className={`stat-value ${priceTone}`}>
            {connectionState === "connected"
              ? "Online"
              : connectionState === "connecting"
                ? "Syncing"
                : "Retrying"}
          </div>
          <div className="stat-caption">Reconnects automatically if the WebSocket drops.</div>
        </article>

        <article className="panel stat-card">
          <div className="stat-label">Theme mode</div>
          <div className="stat-value">{mounted ? theme : "light"}</div>
          <div className="stat-caption">Stats cards, background, and TradingView chart stay in sync.</div>
        </article>
      </section>

      <section className="layout-grid">
        <article className="panel chart-card">
          <div className="section-title">
            <h2>TradingView Advanced Chart</h2>
            <span>Bybit perpetual BTC/USDT pair</span>
          </div>
          <TradingViewWidget theme={mounted ? theme : "light"} />
        </article>

        <aside className="panel insight-card">
          <div className="section-title">
            <h2>Live Readout</h2>
            <span>Fast market context</span>
          </div>

          <div className="insight-grid">
            <div className="insight-item">
              <h3>Price momentum</h3>
              <p>
                The dashboard highlights immediate direction changes with green and red accents so short-term
                movement is visible at a glance.
              </p>
            </div>

            <div className="insight-item">
              <h3>24h range</h3>
              <p>
                BTC has traded between <strong>{formatCurrency(low24h)}</strong> and{" "}
                <strong>{formatCurrency(high24h)}</strong> over the last 24 hours.
              </p>
            </div>

            <div className="insight-item">
              <h3>Spread check</h3>
              <p>
                The last traded price is <strong>{formatCurrency(lastPrice)}</strong>, while the mark price is{" "}
                <strong>{formatCurrency(markPrice)}</strong>.
              </p>
            </div>

          </div>
        </aside>
      </section>
    </main>
  );
}
