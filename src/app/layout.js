import "./globals.css";
import ChristmasEffects from "@/components/ChristmasEffects";
import AIChatWidget from "@/components/AIChatWidget";

export const metadata = {
  title: "BlackDiamond Special EA | Automated Forex & Gold Trading System",
  description:
    "Institutional-grade automated Forex and Gold (XAUUSD) Expert Advisors for MetaTrader 4 & MetaTrader 5.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#050507] text-white antialiased">
        {/* पूरी वेबसाइट पर हल्की बर्फबारी और नीचे बाएँ कोने में गिफ्ट बॉक्स */}
        <ChristmasEffects />

        {/* वेबसाइट के मुख्य पेज का कंटेंट */}
        {children}

        {/* 3D ब्लैक डायमंड चैटबॉट */}
        <AIChatWidget />
      </body>
    </html>
  );
}