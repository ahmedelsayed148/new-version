import type { AppProps } from "next/app";
import Head from "next/head";
import "@/index.css";
import { AppearanceProvider } from "@/context/AppearanceContext";

export default function TrygcApp({ Component, pageProps }: AppProps) {
  return (
    <AppearanceProvider>
      <div className="app-fonts">
        <Head>
          <title>Trygc Dashboard</title>
          <meta name="application-name" content="Trygc Dashboard" />
          <meta name="apple-mobile-web-app-title" content="Trygc Dashboard" />
          <meta name="theme-color" content="#100B1C" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800;900&family=Barlow+Condensed:wght@700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet" />
          <link rel="icon" type="image/png" href="/trygc-favicon.png" />
          <link rel="apple-touch-icon" href="/trygc-favicon.png" />
        </Head>
        <Component {...pageProps} />
      </div>
    </AppearanceProvider>
  );
}
