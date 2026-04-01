"use client";

import { useEffect, useId } from "react";

type TradingViewWidgetProps = {
  theme: "light" | "dark";
};

declare global {
  interface Window {
    TradingView?: {
      widget: new (config: Record<string, unknown>) => unknown;
    };
  }
}

const SCRIPT_ID = "tradingview-advanced-chart";

export function TradingViewWidget({ theme }: TradingViewWidgetProps) {
  const containerId = `tradingview_${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const renderWidget = () => {
      if (!window.TradingView) {
        return;
      }

      const container = document.getElementById(containerId);
      if (!container) {
        return;
      }

      container.innerHTML = "";

      new window.TradingView.widget({
        autosize: true,
        symbol: "BYBIT:BTCUSDT.P",
        interval: "15",
        timezone: "Asia/Kolkata",
        theme,
        style: "1",
        locale: "en",
        enable_publishing: false,
        allow_symbol_change: false,
        hide_top_toolbar: false,
        hide_legend: false,
        save_image: false,
        details: true,
        studies: ["Volume@tv-basicstudies"],
        container_id: containerId,
      });
    };

    const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existingScript) {
      renderWidget();
      return;
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    script.onload = renderWidget;
    document.body.appendChild(script);
  }, [containerId, theme]);

  return (
    <div className="tv-shell">
      <div id={containerId} className="tv-frame" />
    </div>
  );
}
