// src/app/layout.jsx
import "./globals.css";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import RootLayoutClient from "@/components/shared/RootLayoutClient";
import ChristmasEffects from "@/components/ChristmasEffects";

const siteUrl = "https://app.blackdiamondea.info";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BlackDiamond Special EA | Trade Smarter on MT4 & MT5",
    template: "%s | BlackDiamond Special EA",
  },
  description:
    "Automated Forex & Gold (XAUUSD) trading system with free risk planning tools, verified Myfxbook links, and multi-pair support. Ideal for traders seeking a professional, long-term MT4 & MT5 robot for Gold and major pairs.",
  keywords: [
    "BlackDiamond Special EA",
    "BlackDiamond AI V9.5",
    "Forex strategy",
    "make money online",
    "automated Forex trading system",
    "Gold trading robot",
    "XAUUSD Gold trading robot",
    "verified Myfxbook link",
    "MT4 Expert Advisor",
    "MT5 Expert Advisor",
    "best Forex EA",
    "Forex robot for Gold",
    "free Forex risk planning tool",
    "non-martingale Forex EA",
    "no grid Forex robot",
    "low drawdown Forex EA",
    "FTMO prop firm EA",
    "prop firm trading bot",
    "automated Gold scalping",
    "EURUSD GBPUSD trading robot",
    "algorithmic Forex trading",
    "long-term Forex robot",
    "Forex trading automation",
    "passive income Forex trading",
    "MetaTrader 4 automated trading",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "BlackDiamond Special EA",
    title: "BlackDiamond Special EA | Trade Smarter on MT4 & MT5",
    description:
      "Verified Myfxbook-backed automated Forex & Gold Expert Advisor with free risk planning tools. Built for Gold (XAUUSD) and other pairs—ideal for a professional, long-term trading robot.",
    images: [
      {
        url: "/assets/home/og-blackdiamond.webp",
        width: 1200,
        height: 630,
        alt: "BlackDiamond Special EA - Trade Smarter on MT4 & MT5",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BlackDiamond Special EA | Trade Smarter on MT4 & MT5",
    description:
      "Automated Forex & Gold robot with free risk planning tools and verified Myfxbook links for Gold and other pairs.",
    images: ["/assets/home/og-blackdiamond.webp"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "BlackDiamond Special EA",
  applicationCategory: "FinanceApplication",
  operatingSystem: "MetaTrader 4, MetaTrader 5",
  url: siteUrl,
  description:
    "Automated Forex and Gold (XAUUSD) trading robot with free risk planning tools and verified Myfxbook links, suitable for Gold and other currency pairs for long-term professional trading.",
  publisher: {
    "@type": "Organization",
    name: "BlackDiamond Special EA",
    url: siteUrl,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${jetbrains.variable}`}
    >
      <body
        suppressHydrationWarning
        style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
        className="antialiased transition-colors duration-300 selection:bg-sky-500 selection:text-white dark:selection:bg-amber-400 dark:selection:text-black bg-white text-slate-900 dark:bg-[#050507] dark:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <ChristmasEffects />
        <RootLayoutClient>{children}</RootLayoutClient>
      </body>
    </html>
  );
}