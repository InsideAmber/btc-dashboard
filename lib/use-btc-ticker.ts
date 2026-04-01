"use client";

import { useEffect, useRef, useState } from "react";

const WS_URL = "wss://stream.bybit.com/v5/public/linear";
const TOPIC = "tickers.BTCUSDT";
const MAX_SPARKLINE_POINTS = 60;
const RETRY_DELAY_MS = 3000;

export type ConnectionState = "connecting" | "connected" | "disconnected";

export type BtcTickerSnapshot = {
  lastPrice: number | null;
  markPrice: number | null;
  high24h: number | null;
  low24h: number | null;
  turnover24h: number | null;
  price24hPcnt: number | null;
  sparkline: number[];
  lastUpdated: number | null;
  connectionState: ConnectionState;
  lastDirection: "up" | "down" | "flat";
};

type BybitTickerPayload = {
  lastPrice?: string;
  markPrice?: string;
  highPrice24h?: string;
  lowPrice24h?: string;
  turnover24h?: string;
  price24hPcnt?: string;
};

type BybitTickerMessage = {
  topic?: string;
  type?: string;
  ts?: number;
  data?: BybitTickerPayload | BybitTickerPayload[];
};

const initialState: BtcTickerSnapshot = {
  lastPrice: null,
  markPrice: null,
  high24h: null,
  low24h: null,
  turnover24h: null,
  price24hPcnt: null,
  sparkline: [],
  lastUpdated: null,
  connectionState: "connecting",
  lastDirection: "flat",
};

function toNumber(value?: string) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function resolveField(currentValue: number | null, incomingValue?: string) {
  if (incomingValue === undefined) {
    return currentValue;
  }

  return toNumber(incomingValue);
}

export function useBtcTicker() {
  const [snapshot, setSnapshot] = useState<BtcTickerSnapshot>(initialState);
  const socketRef = useRef<WebSocket | null>(null);
  const retryRef = useRef<number | null>(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    unmountedRef.current = false;

    const connect = () => {
      if (unmountedRef.current) {
        return;
      }

      setSnapshot((current) => ({
        ...current,
        connectionState: "connecting",
      }));

      const socket = new WebSocket(WS_URL);
      socketRef.current = socket;

      socket.onopen = () => {
        socket.send(
          JSON.stringify({
            op: "subscribe",
            args: [TOPIC],
          }),
        );

        setSnapshot((current) => ({
          ...current,
          connectionState: "connected",
        }));
      };

      socket.onmessage = (event) => {
        const message = JSON.parse(event.data) as BybitTickerMessage;

        if (message.topic !== TOPIC || !message.data) {
          return;
        }

        const payload = Array.isArray(message.data) ? message.data[0] : message.data;

        setSnapshot((current) => {
          const nextPrice = resolveField(current.lastPrice, payload.lastPrice);
          const previousPrice = current.lastPrice;
          const lastDirection =
            nextPrice === null || previousPrice === null
              ? current.lastDirection
              : nextPrice > previousPrice
                ? "up"
                : nextPrice < previousPrice
                  ? "down"
                  : "flat";

          const sparkline =
            nextPrice === null
              ? current.sparkline
              : [...current.sparkline, nextPrice].slice(-MAX_SPARKLINE_POINTS);

          return {
            lastPrice: nextPrice,
            markPrice: resolveField(current.markPrice, payload.markPrice),
            high24h: resolveField(current.high24h, payload.highPrice24h),
            low24h: resolveField(current.low24h, payload.lowPrice24h),
            turnover24h: resolveField(current.turnover24h, payload.turnover24h),
            price24hPcnt: resolveField(current.price24hPcnt, payload.price24hPcnt),
            sparkline,
            lastUpdated: typeof message.ts === "number" ? message.ts : Date.now(),
            connectionState: "connected",
            lastDirection,
          };
        });
      };

      socket.onerror = () => {
        socket.close();
      };

      socket.onclose = () => {
        if (unmountedRef.current) {
          return;
        }

        setSnapshot((current) => ({
          ...current,
          connectionState: "disconnected",
        }));

        retryRef.current = window.setTimeout(connect, RETRY_DELAY_MS);
      };
    };

    connect();

    return () => {
      unmountedRef.current = true;

      if (retryRef.current) {
        window.clearTimeout(retryRef.current);
      }

      socketRef.current?.close();
    };
  }, []);

  return snapshot;
}
