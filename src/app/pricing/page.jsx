"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Check,
  Crown,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";

const plans = [
  {
    name: "BlackDiamond Essential",
    subtitle: "For Individual Live Traders",
    price: 299,
    popular: false,
    features: [
      "Unlimited Licence (For 1 User)",
      "Trade Only EURUSD & GBPUSD Pairs",
      "5 Special Indicator",
      "Inside code more powerful",
      "Specially use for Live Account",
      "Fixed & Percentage Both Trading system",
      "Demo Licence Activation",
      "1 special set file with low-risk settings",
      "Special Set File for day Trader",
      "Special set file for Live Account",
      "70% to 80% trading ACCURACY",
      "Max Profit return limited 15% to 20%",
      "Max DD 10 to 15%",
      "Free Update for Life Time",
      "EndLess lifetime support",
    ],
  },
  {
    name: "BlackDiamond Duo",
    subtitle: "Best for Prop Firms & FTMO",
    price: 699,
    popular: true,
    features: [
      "Unlimited Licence (For 3 User)",
      "Trade 5 Major Pairs (EURUSD, GBPUSD, USDJPY, USDCHF, AUDUSD — Excludes Gold)",
      "20 Special Indicator",
      "Inside code more upgraded & Powerful",
      "Specially for Live & Prop/FTMO CHALLENGE",
      "Fixed & Percentage Both Trading system",
      "Unlimited demo account",
      "2 special set file with low-risk settings",
      "Special set file for Day, swing, scalping, Long Trader",
      "Special Set File for LONG & SHORT Trade",
      "Special secnce for activated trade",
      "85% to 95% trading ACCURACY",
      "Market tracker enable fully",
      "Every time change open trading POSITION",
      "Max profit return 20% to 50%",
      "Max DD 3 to 4% for prop/FTMO CHALLENGE",
      "Max dd 7 to 12% for live account",
      "Lifetime free upgrade",
      "EndLess lifetime Support",
    ],
  },
  {
    name: "BlackDiamond Ultra",
    subtitle: "Institutional & Multi-Account Desk",
    price: 2499,
    popular: false,
    features: [
      "Unlimited Licence (For Unlimited USER)",
      "Trade on Gold (XAUUSD) & All Any Pairs",
      "40 Special Indicator",
      "Inside code more upgraded, Powerful more ELEGANT",
      "Specially for any types of Live & Prop/FTMO CHALLENGE or other account",
      "Fixed & Percentage Both Trading system",
      "unlimited demo account",
      "7 special set file with low-risk settings",
      "Special set file for Day, swing, scalping, Long Trader",
      "Special Set File for LONG & SHORT Trade",
      "special secnce for activated trade",
      "95% trading ACCURACY mostly",
      "Market tracker enable fully",
      "Every time change open trading POSITION",
      "Max profit return 80% to 120%",
      "Max DD 3 to 4% for prop/FTMO CHALLENGE",
      "Max dd 7 to 12% for live account",
      "Lifetime free upgrade",
      "EndLess lifetime Support",
    ],
  },
];

function SubtleForexChartBg() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45 dark:opacity-55">
      <style jsx>{`
        @keyframes forexWaveDrift {
          0% {
            transform: translate3d(0, 0, 0) scaleY(1);
          }
          50% {
            transform: translate3d(-24px, -14px, 0) scaleY(1.06);
          }
          100% {
            transform: translate3d(0, 0, 0) scaleY(1);
          }
        }
        @keyframes forexWaveSecondary {
          0% {
            transform: translate3d(0, 0, 0) scaleY(1);
          }
          50% {
            transform: translate3d(20px, 12px, 0) scaleY(0.95);
          }
          100% {
            transform: translate3d(0, 0, 0) scaleY(1);
          }
        }
        @keyframes candleFloat {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .forex-wave-main {
          animation: forexWaveDrift 9s ease-in-out infinite;
          transform-origin: center;
        }
        .forex-wave-sub {
          animation: forexWaveSecondary 12s ease-in-out infinite;
          transform-origin: center;
        }
        .forex-candle-float {
          animation: candleFloat 6s ease-in-out infinite;
        }
      `}</style>

      <svg
        viewBox="0 0 1440 700"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="forexGoldLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.05" />
            <stop offset="35%" stopColor="#f59e0b" stopOpacity="0.32" />
            <stop offset="70%" stopColor="#fbbf24" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="forexAreaFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
          </linearGradient>

          <linearGradient id="forexCyanLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.02" />
            <stop offset="50%" stopColor="#eab308" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle Horizontal Price Levels */}
        <g stroke="#d97706" strokeOpacity="0.08" strokeDasharray="6 8">
          <line x1="0" y1="160" x2="1440" y2="160" />
          <line x1="0" y1="310" x2="1440" y2="310" />
          <line x1="0" y1="460" x2="1440" y2="460" />
          <line x1="0" y1="590" x2="1440" y2="590" />
        </g>

        {/* Subtle Background Candles */}
        <g className="forex-candle-float" opacity="0.22">
          <line x1="180" y1="360" x2="180" y2="470" stroke="#f59e0b" strokeWidth="1.5" />
          <rect x="174" y="390" width="12" height="45" rx="2" fill="#f59e0b" />

          <line x1="360" y1="260" x2="360" y2="395" stroke="#eab308" strokeWidth="1.5" />
          <rect x="354" y="290" width="12" height="65" rx="2" fill="#eab308" />

          <line x1="590" y1="310" x2="590" y2="440" stroke="#f59e0b" strokeWidth="1.5" />
          <rect x="584" y="340" width="12" height="55" rx="2" fill="#f59e0b" />

          <line x1="840" y1="210" x2="840" y2="350" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="834" y="240" width="12" height="70" rx="2" fill="#fbbf24" />

          <line x1="1090" y1="280" x2="1090" y2="420" stroke="#f59e0b" strokeWidth="1.5" />
          <rect x="1084" y="310" width="12" height="60" rx="2" fill="#f59e0b" />

          <line x1="1290" y1="190" x2="1290" y2="330" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="1284" y="220" width="12" height="68" rx="2" fill="#fbbf24" />
        </g>

        {/* Secondary Moving Trend Line */}
        <path
          className="forex-wave-sub"
          d="M-40 430 Q 180 310, 360 390 T 760 320 T 1160 380 T 1480 260"
          fill="none"
          stroke="url(#forexCyanLine)"
          strokeWidth="2"
        />

        {/* Primary Up & Down Forex Price Curve + Soft Gradient Fill */}
        <g className="forex-wave-main">
          <path
            d="M-40 480 L 140 370 L 300 435 L 470 250 L 640 355 L 820 195 L 990 310 L 1170 175 L 1340 275 L 1480 185 L 1480 700 L -40 700 Z"
            fill="url(#forexAreaFill)"
          />
          <path
            d="M-40 480 L 140 370 L 300 435 L 470 250 L 640 355 L 820 195 L 990 310 L 1170 175 L 1340 275 L 1480 185"
            fill="none"
            stroke="url(#forexGoldLine)"
            strokeWidth="2.5"
          />
          {/* Subtle Price Nodes */}
          <circle cx="470" cy="250" r="3.5" fill="#fbbf24" fillOpacity="0.45" />
          <circle cx="820" cy="195" r="4" fill="#fbbf24" fillOpacity="0.5" />
          <circle cx="1170" cy="175" r="4" fill="#fbbf24" fillOpacity="0.5" />
        </g>
      </svg>
    </div>
  );
}

function PricingCard({ plan }) {
  const cardRef = useRef(null);
  const [cardMouse, setCardMouse] = useState({ x: 200, y: 150 });
  const [cardHovered, setCardHovered] = useState(false);

  const handleCardMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCardMouse({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleCardMouseMove}
      onMouseEnter={() => setCardHovered(true)}
      onMouseLeave={() => setCardHovered(false)}
      className="group relative flex flex-col rounded-3xl p-[1.5px] bg-gradient-to-b from-amber-500/45 via-amber-400/20 to-amber-500/45 dark:from-amber-500/40 dark:via-zinc-800/80 dark:to-amber-500/35 hover:from-amber-300 hover:via-amber-500 hover:to-yellow-500 shadow-lg hover:shadow-[0_0_40px_rgba(245,158,11,0.28)] hover:-translate-y-1.5 transition-all duration-300"
    >
      {/* Floating Popular Crown Badge */}
      {plan.popular && (
        <div className="absolute -top-4 inset-x-0 mx-auto w-fit z-20 flex items-center gap-1.5 px-4 py-1 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 text-black text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(251,191,36,0.6)]">
          <Crown className="w-3.5 h-3.5 fill-black" />
          <span>Most Popular</span>
        </div>
      )}

      <div className="relative flex flex-col h-full rounded-3xl bg-white/95 dark:bg-[#0B0B10]/95 backdrop-blur-2xl p-6 sm:p-7 overflow-hidden transition-colors duration-300">
        {/* Interactive Card Hover Reflection */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: cardHovered ? 1 : 0,
            background: `radial-gradient(380px circle at ${cardMouse.x}px ${cardMouse.y}px, rgba(245, 158, 11, 0.16), transparent 70%)`,
          }}
        />

        {/* Plan Header: Price First -> Name -> Subtitle -> Payment Line */}
        <div className="relative z-10 text-center space-y-1.5 pt-2">
          <div className="py-1.5">
            <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-zinc-900 dark:text-amber-300">
              ${plan.price}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
            {plan.name}
          </h3>

          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
            {plan.subtitle}
          </p>

          <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 pt-0.5">
            One-Time Payment • Lifetime License
          </p>

          {/* Uniform Hover-Activated Gold CTA Button */}
          <div className="pt-3">
            <Button
              asChild
              className="w-full h-11 rounded-xl bg-amber-50 hover:bg-amber-400 group-hover:bg-gradient-to-r group-hover:from-amber-300 group-hover:via-amber-400 group-hover:to-yellow-600 text-zinc-900 group-hover:text-black dark:bg-[#161208] dark:text-amber-200 dark:group-hover:text-black border border-amber-500/50 group-hover:border-amber-300 font-extrabold text-sm group-hover:shadow-[0_0_24px_rgba(245,158,11,0.5)] transition-all duration-300 cursor-pointer"
            >
              <Link
                href={`/checkout?product=${encodeURIComponent(
                  plan.name
                )}&price=${plan.price}`}
                className="flex items-center justify-center gap-2"
              >
                <span>Buy Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative z-10 h-[1px] w-full bg-gradient-to-r from-transparent via-amber-500/35 to-transparent my-6" />

        {/* Features List */}
        <ul className="relative z-10 space-y-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 grow">
          {plan.features.map((item, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3 text-amber-600 dark:text-amber-400 stroke-[3]" />
              </span>
              <span className="leading-snug font-medium">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Pricing() {
  const sectionRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 500, y: 250 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full min-h-screen overflow-hidden bg-[#FAF7F0] text-zinc-900 dark:bg-[#050507] dark:text-white pt-36 sm:pt-40 lg:pt-48 pb-16 transition-colors duration-300"
    >
      {/* Subtle Cyber Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-35"
        style={{
          backgroundSize: "48px 48px",
          backgroundImage:
            "linear-gradient(to right, rgba(217, 119, 6, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 119, 6, 0.06) 1px, transparent 1px)",
        }}
      />

      {/* Subtle Up & Down Animated Forex Chart Background */}
      <SubtleForexChartBg />

      {/* Interactive Cursor Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isHovered ? 1 : 0.35,
          background: `radial-gradient(700px circle at ${mousePos.x}px ${mousePos.y}px, rgba(245, 158, 11, 0.16), transparent 70%)`,
        }}
      />

      <div className="container relative z-10 mx-auto px-4 space-y-10 lg:space-y-12">
        {/* Clean Header Section */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Choose Your{" "}
            <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-amber-400 dark:to-yellow-500 bg-clip-text text-transparent">
              Special System Plan
            </span>
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Instant Digital Delivery</span>
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
              <Zap className="w-4 h-4" />
              <span>MT4 &amp; MT5 Compatible</span>
            </span>
          </div>
        </div>

        {/* 3-Column Pricing Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2">
          {plans.map((plan) => (
            <PricingCard key={plan.name} plan={plan} />
          ))}
        </div>
      </div>
    </section>
  );
}