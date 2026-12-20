"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { CheckCircle2, Sparkles, ChevronDown } from "lucide-react";
import articleImage01 from "../../../public/assets/home/articles/01_Best Forex EA.webp";
import articleImage02 from "../../../public/assets/home/articles/02_No_emotion_trading_accuracy.webp";
import articleImage03 from "../../../public/assets/home/articles/03_AI‑Powered-Automated-Forex-Trading.webp";
import articleImage04 from "../../../public/assets/home/articles/04_Low-Drawdown-Risk-Management-Focus.webp";
import articleImage05 from "../../../public/assets/home/articles/05_Verified_Results_Transparent_Performance.webp";
import articleImage06 from "../../../public/assets/home/articles/06_Easy-MT4-Setup-User‑Friendly.webp";
import articleImage07 from "../../../public/assets/home/articles/07_Who Is BlackDiamond Special EA.webp";
import articleImage08 from "../../../public/assets/home/articles/08_Automated-Trading-with-Confidence.webp";

const ARTICLES_DATA = [
  {
    id: "01",
    tag: "Flagship EA",
    title: "Best Forex EA – BlackDiamond Special EA",
    shortLine: "AI-driven MT4 & MT5 automation for Forex & Gold.",
    image: articleImage01,
    summary:
      "Engineered for disciplined, automated trade execution with strict risk boundaries and zero emotional bias.",
    highlights: [
      "Intelligent algorithmic market analysis & entries",
      "Built for steady, long-term account growth",
    ],
  },
  {
    id: "02",
    tag: "Core Edge",
    title: "Why Choose BlackDiamond Special EA",
    shortLine: "Selective high-probability entries over over-trading.",
    image: articleImage02,
    summary:
      "Protects capital by filtering low-quality noise and focusing on structured setups in live markets.",
    highlights: [
      "Low-drawdown logic with disciplined risk control",
      "Ready for personal & prop firm accounts",
    ],
  },
  {
    id: "03",
    tag: "AI Engine",
    title: "AI-Powered Automated Forex Trading",
    shortLine: "Real-time momentum, trend & volatility scanning.",
    image: articleImage03,
    summary:
      "Continuously evaluates price action and market conditions to execute rule-based trades automatically.",
    highlights: [
      "Multi-timeframe trend & volatility filtering",
      "Eliminates manual guesswork & hesitation",
    ],
  },
  {
    id: "04",
    tag: "Capital Safety",
    title: "Low Drawdown & Risk Management Focus",
    shortLine: "Safe non-martingale, non-grid architecture.",
    image: articleImage04,
    summary:
      "Prioritizes account preservation with built-in risk rules instead of dangerous grid recovery.",
    highlights: [
      "Zero Martingale & Zero Grid exposure",
      "Dynamic stop-loss & volatility protection",
    ],
  },
  {
    id: "05",
    tag: "Audited Proof",
    title: "Verified Results & Transparent Performance",
    shortLine: "Live account track records verifiable on Myfxbook.",
    image: articleImage05,
    summary:
      "Built around real live-market accountability and transparent performance metrics without hype.",
    highlights: [
      "Publicly verifiable live account tracking",
      "Focused on realistic, repeatable growth",
    ],
  },
  {
    id: "06",
    tag: "Quick Setup",
    title: "Easy MT4/MT5 Setup & User-Friendly",
    shortLine: "Attach to chart, load preset, and enable Auto-Trading.",
    image: articleImage06,
    summary:
      "Streamlined plug-and-play setup with ready-made preset files for effortless daily operation.",
    highlights: [
      "Optimized .set preset files included",
      "Smooth 24/7 execution on MT4 & MT5",
    ],
  },
  {
    id: "07",
    tag: "Trader Fit",
    title: "Who Is BlackDiamond Special EA For?",
    shortLine: "Ideal for prop firm traders & hands-free investors.",
    image: articleImage07,
    summary:
      "Designed for traders who want consistent automation backed by clear risk management.",
    highlights: [
      "FTMO & Prop Firm challenge compatibility",
      "Suitable for both beginners & active traders",
    ],
  },
  {
    id: "08",
    tag: "VIP Access",
    title: "Start Automated Trading with Confidence",
    shortLine: "Instant delivery, free updates & dedicated support.",
    image: articleImage08,
    summary:
      "Upgrade your trading desk with reliable automation, ongoing preset improvements, and support.",
    highlights: [
      "Free lifetime algorithm & preset updates",
      "Dedicated technical support & setup guide",
    ],
  },
];

function GorgeousArticleCard({ item, isExpanded, onHoverOpen, onHoverClose, onToggle }) {
  return (
    <article
      onMouseEnter={onHoverOpen}
      onMouseLeave={onHoverClose}
      onClick={onToggle}
      className={`group rounded-2xl p-[1.5px] transition-all duration-300 cursor-pointer select-none ${
        isExpanded
          ? "bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 shadow-[0_0_32px_rgba(245,158,11,0.28)] -translate-y-0.5"
          : "bg-gradient-to-b from-amber-500/45 via-amber-400/15 to-amber-500/40 dark:from-amber-500/40 dark:via-zinc-800/75 dark:to-amber-500/30 hover:from-amber-400 hover:to-yellow-500 shadow-sm"
      }`}
    >
      <div className="h-full rounded-[15px] bg-white/95 dark:bg-[#0B0B10]/95 backdrop-blur-xl overflow-hidden flex flex-col">
        {/* Compact Gorgeous Image Frame */}
        <div className="relative w-full h-28 sm:h-32 overflow-hidden bg-zinc-950 border-b border-amber-500/20">
          <Image
            src={item.image}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B10]/70 via-transparent to-transparent" />
        </div>

        {/* Compact Header + Hidden Expandable Details */}
        <div className="p-3.5 sm:p-4 flex flex-col space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              {item.tag}
            </span>

            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-300/90">
              <span>{isExpanded ? "Details" : "More"}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-black text-zinc-900 dark:text-white leading-snug">
            {item.title}
          </h3>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">
            {item.shortLine}
          </p>

          {/* Hidden Details (Reveals on Desktop Hover or Mobile Tap) */}
          <div
            className={`grid transition-all duration-300 ease-out ${
              isExpanded
                ? "grid-rows-[1fr] opacity-100 pt-2.5 mt-1 border-t border-amber-500/20"
                : "grid-rows-[0fr] opacity-0 pt-0 mt-0 border-t-0"
            }`}
          >
            <div className="overflow-hidden space-y-2">
              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {item.summary}
              </p>

              <ul className="space-y-1.5">
                {item.highlights.map((point, pIdx) => (
                  <li
                    key={pIdx}
                    className="flex items-start gap-2 text-xs font-medium text-zinc-800 dark:text-amber-100/90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Articles() {
  const [activeId, setActiveId] = useState(null);
  const sectionRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 500, y: 300 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleToggle = (id) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setActiveId(null);
      }}
      className="relative w-full overflow-hidden bg-[#FAF7F0] text-zinc-900 dark:bg-[#050507] dark:text-white py-8 md:py-10 transition-colors duration-300"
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

      {/* Interactive Cursor Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isHovered ? 1 : 0.35,
          background: `radial-gradient(650px circle at ${mousePos.x}px ${mousePos.y}px, rgba(245, 158, 11, 0.15), transparent 70%)`,
        }}
      />

      <div className="container relative z-10 mx-auto px-4 space-y-6">
        {/* Clean Section Header */}
        <div className="max-w-2xl mx-auto text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100/90 dark:bg-amber-500/10 border border-amber-500/40 shadow-[0_0_16px_rgba(245,158,11,0.16)]">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-900 dark:text-amber-300">
              System Architecture &amp; Insights
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Inside{" "}
            <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-amber-400 dark:to-yellow-500 bg-clip-text text-transparent">
              BlackDiamond Special EA
            </span>
          </h2>
        </div>

        {/* Gorgeous Compact 2-Column Grid with Hover Expand */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {ARTICLES_DATA.map((item) => (
            <GorgeousArticleCard
              key={item.id}
              item={item}
              isExpanded={activeId === item.id}
              onHoverOpen={() => setActiveId(item.id)}
              onHoverClose={() =>
                setActiveId((prev) => (prev === item.id ? null : prev))
              }
              onToggle={() => handleToggle(item.id)}
            />
          ))}
        </div>
      </div>

      {/* Bottom Subtle Gold Border */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />
    </section>
  );
}