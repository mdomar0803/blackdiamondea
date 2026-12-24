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
        {/* পুরো ওয়েবসাইটে হালকা তুষারপাত ও নিচে বাম কর্নারে গিফট বক্স */}
        <ChristmasEffects />

        {/* ওয়েবসাইটের মূল পেজগুলোর কনটেন্ট */}
        {children}

        {/* 3D ব্ল্যাক ডায়মন্ড চ্যাটবট */}
        <AIChatWidget />
      </body>
    </html>
  );
}