"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import DiamondIcon from "../../../public/assets/icons/diamond.png";
import {
  Cpu,
  ShieldCheck,
  Globe,
  Headphones,
  Sparkles,
  ChevronDown,
} from "lucide-react";

const SPECIALTY_PARTS = [
  {
    id: "algo",
    title: "Algorithmic Core & Execution",
    subtitle: "Multi-strategy precision & fast logic",
    icon: Cpu,
    items: [
      "Auto Market Analysis with Advanced Algorithm",
      "Smart Entry & Exit System",
      "Scalping & Swing Trading Combined",
      "5 Premium Indicators Included Inside EA",
      "Optimized for M30 Timeframe",
      "Fast Trade Execution Logic",
      "Consistent Monthly Growth Strategy",
      "Regular Performance Optimization",
      "Real Account Tested Strategy",
    ],
  },
  {
    id: "prop",
    title: "Capital & Prop Firm Protection",
    subtitle: "Zero grid or martingale exposure",
    icon: ShieldCheck,
    items: [
      "No Martingale Strategy",
      "No Grid Trading",
      "News Filter Protection System",
      "Auto Profit Lock & Dynamic Stop Loss Protection",
      "Built-in Risk Management System",
      "Low Drawdown Strategy & Low Risk Mode",
      "Multi-Layer Trade Protection System",
      "Smart Recovery & Capital Protection Features",
      "Advanced Money Management System",
      "Stable Performance During Market Volatility",
    ],
  },
  {
    id: "broker",
    title: "Account & Broker Freedom",
    subtitle: "Live, Demo, Prop Firm & FTMO ready",
    icon: Globe,
    items: [
      "Any Broker & Any Account Type Support",
      "Works on Live, Demo, Prop Firm & FTMO Accounts",
      "Any Currency Pair Trading",
      "Minimum Recommended Deposit: $100",
      "Suitable for Small and Large Accounts",
      "Fixed Lot & Custom Lot Options",
      "Maximum Supported Spread Up to 20 Pips",
      "Professional Trade Management",
      "Detailed Trading Reports & Statistics",
    ],
  },
  {
    id: "vip",
    title: "Hands-Free Automation & VIP Care",
    subtitle: "24/7 VPS friendly with lifetime support",
    icon: Headphones,
    items: [
      "Fully Automated Trading Solution",
      "No Signal Service Required",
      "Emotion-Free Trading Decisions",
      "24/7 Market Monitoring System",
      "VPS Friendly & Low Resource Usage",
      "Beginner Friendly – No Trading Experience Needed",
      "Easy Installation & Setup",
      "Free Lifetime Updates",
      "One-Time Payment with Lifetime VIP Support",
    ],
  },
];

function SpecialtyAccordionCard({
  part,
  isOpen,
  onHoverOpen,
  onHoverClose,
  onToggle,
}) {
  const IconComponent = part.icon;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      onMouseEnter={onHoverOpen}
      onMouseLeave={onHoverClose}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      className={`rounded-2xl p-[1px] transition-all duration-300 cursor-pointer select-none ${
        isOpen
          ? "bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 shadow-[0_0_30px_rgba(245,158,11,0.24)]"
          : "bg-gradient-to-b from-amber-500/40 via-amber-400/15 to-amber-500/40 dark:from-amber-500/35 dark:via-zinc-800/70 dark:to-amber-500/25 shadow-sm hover:from-amber-400/70 hover:to-yellow-500/70"
      }`}
    >
      <div className="rounded-[15px] bg-white/95 dark:bg-[#0B0B10]/95 backdrop-blur-xl p-4 sm:p-5">
        {/* Full-Card Header */}
        <div className="w-full flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-600 flex items-center justify-center shrink-0 transition-transform duration-300 ${
                isOpen ? "scale-105 shadow-[0_0_16px_rgba(245,158,11,0.4)]" : ""
              }`}
            >
              <IconComponent className="w-4 h-4 text-black stroke-[2.3]" />
            </div>

            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white truncate">
                {part.title}
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {part.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border transition-colors ${
                isOpen
                  ? "bg-amber-400/20 border-amber-400/50 text-amber-700 dark:text-amber-300"
                  : "bg-slate-100 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400"
              }`}
            >
              {isOpen ? `${part.items.length} Open` : `${part.items.length} Items`}
            </span>

            <span
              className={`w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-300 transition-transform duration-300 ${
                isOpen ? "rotate-180 bg-amber-400/20" : ""
              }`}
            >
              <ChevronDown className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* Expandable Feature List */}
        <div
          className={`grid transition-all duration-300 ease-out ${
            isOpen
              ? "grid-rows-[1fr] opacity-100 mt-3.5 pt-3.5 border-t border-amber-500/20"
              : "grid-rows-[0fr] opacity-0 mt-0 pt-0 border-t-0"
          }`}
        >
          <ul className="overflow-hidden space-y-1.5">
            {part.items.map((feature, fIdx) => (
              <li
                key={fIdx}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-amber-500/[0.04] hover:bg-amber-500/12 transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Image
                    className="w-3.5 h-3.5 object-contain shrink-0"
                    src={DiamondIcon}
                    alt="Diamond Icon"
                  />
                  <span className="text-xs sm:text-[13px] font-medium text-zinc-700 dark:text-zinc-200 truncate sm:whitespace-normal">
                    {feature}
                  </span>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400/80 shrink-0" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function OurSpecialty() {
  const [activeId, setActiveId] = useState(null);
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
          background: `radial-gradient(650px circle at ${mousePos.x}px ${mousePos.y}px, rgba(245, 158, 11, 0.14), transparent 70%)`,
        }}
      />

      <div className="container relative z-10 mx-auto px-4 space-y-6">
        {/* Compact Header */}
        <div className="max-w-2xl mx-auto text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/90 dark:bg-amber-500/10 border border-amber-500/40">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-900 dark:text-amber-300">
              37+ Trading Capabilities
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Our{" "}
            <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-amber-400 dark:to-yellow-500 bg-clip-text text-transparent">
              Specialty
            </span>
          </h2>
        </div>

        {/* 2x2 Hover-Open / Leave-Close on Desktop & Tap-Toggle on Mobile */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {SPECIALTY_PARTS.map((part) => (
            <SpecialtyAccordionCard
              key={part.id}
              part={part}
              isOpen={activeId === part.id}
              onHoverOpen={() => setActiveId(part.id)}
              onHoverClose={() =>
                setActiveId((prev) => (prev === part.id ? null : prev))
              }
              onToggle={() => handleToggle(part.id)}
            />
          ))}
        </div>
      </div>

      {/* Bottom Subtle Gold Border */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />
    </section>
  );
}