# BTC/USDT Live Dashboard

A real-time Bitcoin dashboard built with Next.js that streams live BTC/USDT market data from the Bybit WebSocket API, renders a responsive stat-focused interface, and embeds a TradingView advanced chart with synchronized light/dark theme support.

## Overview

This project is a production-ready React dashboard focused on live BTC/USDT market monitoring. It connects directly to Bybit's public linear WebSocket stream, subscribes to `tickers.BTCUSDT`, and updates the UI in real time as new ticker data arrives.

The dashboard highlights:

- Last traded BTC price
- Mark price
- 24h high
- 24h low
- 24h turnover
- 24h percentage change
- WebSocket connection status
- Sparkline view of the latest short-term price movement
- TradingView advanced chart with theme-aware rendering

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- CSS with custom properties for theming
- Bybit V5 Public WebSocket API
- TradingView Advanced Chart Widget
- ESLint

## Features

- Real-time BTC/USDT ticker updates from Bybit
- Auto-reconnect logic when the WebSocket drops
- Light mode / dark mode toggle
- Theme persistence using `localStorage`
- TradingView advanced chart integration
- Live sparkline mini-chart built with SVG
- Responsive card-based layout for desktop and mobile
- Dynamic green/red price direction feedback
- Clean production build and lint setup for deployment

## How It Works

### 1. Theme initialization

The root layout sets the initial theme before React hydration so the UI avoids flicker and stays hydration-safe.

### 2. Live data connection

The custom hook in `lib/use-btc-ticker.ts` opens a WebSocket connection to:

`wss://stream.bybit.com/v5/public/linear`

Then it subscribes to:

`tickers.BTCUSDT`

Incoming ticker messages are parsed and merged into the current snapshot. Since Bybit can send partial `delta` updates, missing fields are preserved from the previous state instead of being reset.

### 3. UI rendering

The dashboard component consumes the live ticker state and renders:

- A hero panel with the current BTC price and 24h change
- Stat cards for mark price, 24h high, 24h low, turnover, theme mode, and connection state
- A sparkline based on the latest 60 price points
- A TradingView advanced chart for deeper analysis

### 4. Chart integration

The advanced chart is embedded using TradingView's widget script rather than a React chart library. The widget is recreated when the theme changes so the chart always matches the active light/dark mode.

## Project Structure

```text
app/
  globals.css
  layout.tsx
  page.tsx
components/
  dashboard.tsx
  sparkline.tsx
  theme-provider.tsx
  tradingview-widget.tsx
lib/
  use-btc-ticker.ts
```

## Local Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

`http://localhost:3000`

## Production Build

```bash
npm run lint
npm run build
```

## Deployment

This project is a strong fit and deployed on Vercel because it is built with Next.js, but it can also be deployed on other platforms that support Node-based Next.js apps.

## Notes

- The TradingView chart is powered by TradingView's external widget script.
- Live stat cards are powered directly by Bybit's WebSocket ticker feed.
- No backend server or API key is required for the current public market-data dashboard.

