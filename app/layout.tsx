import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const themeBootScript = `
(() => {
  const storageKey = "btc-dashboard-theme";
  const storedTheme = window.localStorage.getItem(storageKey);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const theme = storedTheme ?? systemTheme;
  document.documentElement.dataset.theme = theme;
})();
`;

export const metadata: Metadata = {
  title: "BTC/USDT Live Dashboard",
  description: "Real-time Bitcoin dashboard powered by Bybit WebSocket data.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
