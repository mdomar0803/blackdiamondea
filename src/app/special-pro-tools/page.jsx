"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  ShieldCheck,
  Cpu,
  SlidersHorizontal,
  TrendingUp,
  ShoppingCart,
  CheckCircle2,
  Zap,
  Crosshair,
  Layers,
  Activity,
  Compass,
  BellRing,
  Lock,
  ImageIcon,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Crown,
  ArrowRight,
} from "lucide-react";

const TRADING_PANEL = {
  id: "aura-trading-panel-pro",
  badge: "Flagship Trading Panel • MT4 & MT5",
  platform: "MT4 & MT5",
  title: "Aura Trading Panel Pro",
  price: 59,
  originalPrice: 99,
  images: [
    "/assets/pro-tools/trading-panel-1.mp4",
    "/assets/pro-tools/trading-panel-2.mp4",
    "/assets/pro-tools/trading-panel-3.mp4",
    "/assets/pro-tools/trading-panel-4.mp4",
    "/assets/pro-tools/trading-panel-5.mp4",
    "/assets/pro-tools/trading-panel-6.webp",
  ],
  icon: SlidersHorizontal,
  features: [
    "Institutional 1-Click Buy & Sell Order Execution",
    "Instant Auto Lot-Size Calculator by % Risk or Fixed USD",
    "Preset Hidden Stop Loss & Take Profit Management",
    "Smart Trailing Stop, Auto Break-Even & Partial Close",
    "One-Click Close All, Close Profit & Partial Profit Controls",
    "Prop Firm Daily Drawdown & Max Loss Guard (FTMO Ready)",
    "Draggable Glassmorphism Panel with Dark & Light Themes",
  ],
};

const BUNDLE_TOOLS_ROW_1 = [
  { name: "Aura Panel Pro", icon: SlidersHorizontal },
  { name: "Sniper AI Indicator", icon: Crosshair },
];

const BUNDLE_TOOLS_ROW_2 = [
  { name: "Diamond Trend SR Pro", icon: Layers },
  { name: "MBS Breakout & Trend Matrix", icon: TrendingUp },
  { name: "XAUUSD Momentum Pulse Scanner", icon: Activity },
];

const SPECIAL_INDICATORS = [
  {
    id: "bd-sniper-ai-indicator",
    badge: "Flagship Indicator • Non-Repainting",
    platform: "MT4 & MT5",
    title: "BlackDiamond Sniper AI Indicator",
    price: 49,
    originalPrice: 79,
    images: [
      "/assets/pro-tools/indicator-1-a.webp",
      "/assets/pro-tools/indicator-1-b.webp",
      "/assets/pro-tools/indicator-1-c.webp",
    ],
    icon: Crosshair,
    features: [
      "High-Precision Gold (XAUUSD) & Forex Reversal + Trend Signals",
      "100% Non-Repainting Buy & Sell Confirmation Arrows",
      "Exact Entry, Stop Loss & TP1 / TP2 / TP3 Levels",
      "Clear Risk-to-Reward & Signal Strength Highlighting",
      "Instant Mobile Push, Sound & Telegram Signal Alerts",
      "Optimized for XAUUSD, EURUSD, GBPUSD & US30",
    ],
  },
  {
    id: "diamond-trend-sr-pro",
    badge: "Trend & Pivot • Support/Resistance",
    platform: "MT4 & MT5",
    title: "Diamond Trend SR Pro",
    price: 49,
    originalPrice: 79,
    images: [
      "/assets/pro-tools/indicator-2-a.webp",
      "/assets/pro-tools/indicator-2-b.webp",
      "/assets/pro-tools/indicator-2-c.webp",
      "/assets/pro-tools/indicator-2-d.webp",
    ],
    icon: Layers,
    features: [
      "Captures Major Trend Moves & Big Impulses",
      "Live Trend Line & Instant Bullish / Bearish Market Bias",
      "Double-Confirmed Entries: Yellow Warning + Green Buy / Red Sell Arrows",
      "Closed-Candle Locked Signals with Zero Repaint",
      "Resistance 1–3 & Support 1–3 Target & Barrier Zones",
      "Auto Daily Pivot Point for Breakout & Rejection Clarity",
      "Clean Glass HUD Panel with Bias, Pivot & SR Levels",
    ],
  },
  {
    id: "mbs-breakout-matrix",
    badge: "Multi-Timeframe • Trend AI",
    platform: "MT4 & MT5",
    title: "MBS Breakout & Trend Matrix",
    price: 39,
    originalPrice: 69,
    images: [
      "/assets/pro-tools/indicator-3-a.webp",
      "/assets/pro-tools/indicator-3-b.webp",
      "/assets/pro-tools/indicator-3-c.webp",
    ],
    icon: TrendingUp,
    features: [
      "Multi-Timeframe Trend Scanner Combining EMA, ATR, RSI & ADX",
      "Filters Out Ranging Markets & False Breakouts",
      "Live Multi-Timeframe Trend Matrix (M1 to MN1)",
      "Breakout Zone & Momentum Confirmation Signals",
      "Auto Support, Resistance & Key Liquidity Zones",
      "Built-in Historical Win-Rate & Accuracy Tracker",
    ],
  },
  {
    id: "gold-scalper-momentum",
    badge: "XAUUSD Scalping • M1 & M5",
    platform: "MT4 & MT5",
    title: "XAUUSD Momentum Pulse Scanner",
    price: 39,
    originalPrice: 69,
    images: [
      "/assets/pro-tools/indicator-4-a.webp",
      "/assets/pro-tools/indicator-4-b.webp",
      "/assets/pro-tools/indicator-4-c.webp",
    ],
    icon: Activity,
    features: [
      "Engineered for M1 & M5 Gold Scalping Momentum Impulses",
      "Ultra-Fast Gold Momentum Shift & Volume Spike Detection",
      "Dynamic Volatility Bands & Overbought/Oversold Alerts",
      "Color-Coded Trend Candles for Stress-Free Reading",
      "Session & Spread Filter for Cleaner Scalping Entries",
      "Plug & Play Presets Included for Instant Setup",
    ],
  },
];

function ScrollRevealCard({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-10 scale-[0.98]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function ProductImageSlider({
  images,
  alt,
  badgeText,
  isPanel = false,
  onOpenLightbox,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [errorMap, setErrorMap] = useState({});

  useEffect(() => {
    if (images.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [images.length, isPaused]);

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const currentSrc = images[currentIndex];
  const isVideo = /\.(mp4|webm)$/i.test(currentSrc);
  const hasError = !!errorMap[currentIndex];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onClick={() => onOpenLightbox(images, currentIndex, alt)}
      title="Click to enlarge image"
      className={`relative w-full ${
        isPanel ? "h-72 sm:h-80 lg:h-[360px]" : "h-64 sm:h-72"
      } rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 dark:from-zinc-900/90 dark:via-[#12100B]/90 dark:to-zinc-950/90 border border-sky-200/80 group-hover:border-sky-400 dark:border-amber-500/30 dark:group-hover:border-amber-400/70 shadow-md transition-all duration-300 cursor-zoom-in select-none`}
    >
      {!hasError ? (
        isVideo ? (
          <video
            key={currentSrc}
            src={currentSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={`${alt} - Slide ${currentIndex + 1}`}
            onError={() =>
              setErrorMap((prev) => ({ ...prev, [currentIndex]: true }))
            }
            className="w-full h-full object-cover transition-all duration-700 ease-out hover:scale-105"
          />
        ) : (
          <img
            key={currentSrc}
            src={currentSrc}
            alt={`${alt} - Slide ${currentIndex + 1}`}
            onError={() =>
              setErrorMap((prev) => ({ ...prev, [currentIndex]: true }))
            }
            className="w-full h-full object-cover transition-all duration-700 ease-out hover:scale-105"
          />
        )
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundSize: "24px 24px",
              backgroundImage:
                "linear-gradient(to right, rgba(56,189,248,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.2) 1px, transparent 1px)",
            }}
          />
          <div
            className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center mb-3 border ${
              isPanel
                ? "bg-sky-500/15 border-sky-400/40 text-sky-300 dark:bg-amber-500/15 dark:border-amber-400/40 dark:text-amber-400"
                : "bg-emerald-500/15 border-emerald-400/40 text-emerald-300 dark:text-emerald-400"
            }`}
          >
            <ImageIcon className="w-6 h-6" />
          </div>
          <p className="relative z-10 text-xs font-extrabold uppercase tracking-wider text-sky-300 dark:text-amber-300">
            {alt} (Slide {currentIndex + 1}/{images.length})
          </p>
          <p className="relative z-10 text-[11px] text-slate-300 dark:text-zinc-400 mt-1">
            Add screenshot at:{" "}
            <span className="font-mono text-white dark:text-zinc-300">
              {currentSrc}
            </span>
          </p>
        </div>
      )}

      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 dark:bg-black/75 backdrop-blur-md border border-sky-400/35 dark:border-amber-400/30 text-[10px] font-bold uppercase tracking-wider text-sky-300 dark:text-amber-300">
        {badgeText}
      </div>

      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/80 dark:bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-semibold text-white flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-opacity">
        <Maximize2 className="w-3 h-3 text-sky-400 dark:text-amber-400" />
        <span className="hidden sm:inline">Click to Zoom</span>
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-sky-500 dark:hover:bg-amber-500 text-white hover:text-white dark:hover:text-black border border-white/15 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-sky-500 dark:hover:bg-amber-500 text-white hover:text-white dark:hover:text-black border border-white/15 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/10"
          >
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex
                    ? "w-5 bg-sky-400 dark:bg-amber-400"
                    : "w-1.5 bg-zinc-400 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function SpecialProToolsPage() {
  const sectionRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 650, y: 280 });
  const [isHovered, setIsHovered] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const [lightbox, setLightbox] = useState({
    isOpen: false,
    images: [],
    index: 0,
    title: "",
  });

  const openLightbox = (images, index, title) => {
    setLightbox({ isOpen: true, images, index, title });
  };

  const closeLightbox = () => {
    setLightbox((prev) => ({ ...prev, isOpen: false }));
  };

  const handleLightboxPrev = (e) => {
    e?.stopPropagation();
    setLightbox((prev) => ({
      ...prev,
      index: (prev.index - 1 + prev.images.length) % prev.images.length,
    }));
  };

  const handleLightboxNext = (e) => {
    e?.stopPropagation();
    setLightbox((prev) => ({
      ...prev,
      index: (prev.index + 1) % prev.images.length,
    }));
  };

  useEffect(() => {
    if (!lightbox.isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") {
        setLightbox((prev) => ({
          ...prev,
          index: (prev.index + 1) % prev.images.length,
        }));
      }
      if (e.key === "ArrowLeft") {
        setLightbox((prev) => ({
          ...prev,
          index: (prev.index - 1 + prev.images.length) % prev.images.length,
        }));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightbox.isOpen]);

  const handleMouseMove = (e) => {
    setMousePos({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const PanelIcon = TRADING_PANEL.icon;

  return (
    <main
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative min-h-screen w-full mt-16 lg:mt-28 overflow-x-hidden bg-white text-slate-900 dark:bg-[#050507] dark:text-white pt-14 pb-24 md:pt-20 md:pb-28 transition-colors duration-300"
    >
      {/* One-Way Forward Graph Draw + Continuous Gentle Chart Movement CSS */}
      <style>{`
        @keyframes chartStageGentleDrift {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        @keyframes graphDrawOneWayFade {
          0% {
            stroke-dashoffset: 1850;
            opacity: 0.95;
          }
          72% {
            stroke-dashoffset: 0;
            opacity: 0.95;
          }
          88% {
            stroke-dashoffset: 0;
            opacity: 0;
          }
          88.01% {
            stroke-dashoffset: 1850;
            opacity: 0;
          }
          100% {
            stroke-dashoffset: 1850;
            opacity: 0.95;
          }
        }
        @keyframes candleSmoothBobEven {
          0%, 100% {
            transform: translateY(-5px);
          }
          50% {
            transform: translateY(5px);
          }
        }
        @keyframes candleSmoothBobOdd {
          0%, 100% {
            transform: translateY(5px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        @keyframes hudContinuousFloat {
          0%, 100% {
            transform: translateY(-6px);
          }
          50% {
            transform: translateY(6px);
          }
        }

        .chart-stage-drift {
          animation: chartStageGentleDrift 8s ease-in-out infinite;
        }
        .graph-one-way-draw {
          stroke-dasharray: 1850;
          stroke-dashoffset: 1850;
          animation: graphDrawOneWayFade 9s cubic-bezier(0.25, 0.1, 0.25, 1) infinite;
        }
        .candle-bob-even {
          transform-box: fill-box;
          transform-origin: center;
          animation: candleSmoothBobEven 4.2s ease-in-out infinite;
        }
        .candle-bob-odd {
          transform-box: fill-box;
          transform-origin: center;
          animation: candleSmoothBobOdd 4.8s ease-in-out infinite;
        }
        .hud-continuous-move {
          animation: hudContinuousFloat 5.2s ease-in-out infinite;
        }
      `}</style>

      {/* =====================================================================
          FIXED FULL-SCREEN ANIMATED TRADING CHART & MOUSE SPOTLIGHT LAYER
         ===================================================================== */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Subtle Grid */}
        <div
          className="absolute inset-0 opacity-65 dark:opacity-40"
          style={{
            backgroundSize: "52px 52px",
            backgroundImage: isDark
              ? "linear-gradient(to right, rgba(245, 158, 11, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(245, 158, 11, 0.06) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(2, 132, 199, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(2, 132, 199, 0.07) 1px, transparent 1px)",
          }}
        />

        {/* Mouse Hover Spotlight */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0.55,
            background: isDark
              ? `radial-gradient(620px circle at ${mousePos.x}px ${mousePos.y}px, rgba(251, 191, 36, 0.18), transparent 72%)`
              : `radial-gradient(620px circle at ${mousePos.x}px ${mousePos.y}px, rgba(2, 132, 199, 0.16), rgba(14, 165, 233, 0.06) 45%, transparent 72%)`,
          }}
        />

        {/* Animated Chart + One-Way Rising Graph + Continuous Moving Candlesticks & HUDs */}
        <div className="chart-stage-drift absolute inset-0 opacity-[0.26] dark:opacity-[0.27]">
          <svg
            className="w-full h-full"
            viewBox="0 0 1440 900"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              className="graph-one-way-draw"
              d="M40,740 L210,680 L350,710 L510,560 L680,490 L840,520 L1010,330 L1180,220 L1380,130"
              stroke={isDark ? "#F59E0B" : "#0284C7"}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[
              [170, 665, 52, true],
              [330, 690, 42, false],
              [490, 540, 74, true],
              [660, 470, 68, true],
              [820, 500, 40, false],
              [990, 310, 84, true],
              [1160, 200, 78, true],
              [1330, 120, 70, true],
            ].map(([x, y, h, bull], idx) => (
              <rect
                key={idx}
                className={idx % 2 === 0 ? "candle-bob-even" : "candle-bob-odd"}
                x={x}
                y={y}
                width="28"
                height={h}
                rx="5"
                fill={bull ? "#10B981" : "#F43F5E"}
              />
            ))}
          </svg>

          <div className="hud-continuous-move hidden sm:flex items-center gap-2 absolute bottom-[24%] left-[12%] px-4 py-2 rounded-full bg-white/90 dark:bg-emerald-950/90 border border-sky-300/90 dark:border-emerald-400/50 text-sky-900 dark:text-emerald-300 font-mono text-xs font-bold shadow-lg backdrop-blur-md">
            <span>▲ AI INDICATOR: BUY XAUUSD</span>
          </div>

          <div
            style={{ animationDelay: "1.2s" }}
            className="hud-continuous-move hidden md:block absolute top-[26%] right-[6%] w-64 p-4 rounded-2xl bg-white/90 dark:bg-[#12100B]/90 border border-sky-200/90 dark:border-amber-400/45 font-mono text-[11px] text-slate-800 dark:text-amber-200 space-y-1.5 shadow-xl backdrop-blur-md"
          >
            <div className="flex justify-between text-sky-700 dark:text-amber-400 font-extrabold">
              <span>AURA PANEL PRO</span>
              <span>● AUTO EXEC</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-zinc-300">
              <span>RISK: 1.0%</span>
              <span>LOT: 1.50</span>
            </div>
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
              <span>TRAILING SL: ON</span>
              <span>TP1 &amp; TP2 HIT</span>
            </div>
          </div>

          <div
            style={{ animationDelay: "2.4s" }}
            className="hud-continuous-move hidden sm:flex items-center gap-2 absolute top-[18%] left-[44%] px-4 py-2 rounded-full bg-white/90 dark:bg-amber-950/90 border border-sky-300/90 dark:border-amber-400/60 text-sky-900 dark:text-amber-300 font-mono text-xs font-black shadow-lg backdrop-blur-md"
          >
            <span>+$4,850.00 PROFIT SECURED</span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          FULL-SCREEN IMAGE LIGHTBOX WITH MANUAL LEFT/RIGHT ARROWS
         ===================================================================== */}
      {lightbox.isOpen && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-[#0B0B10] border border-sky-300 dark:border-amber-400/50 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-amber-500/20 bg-slate-50 dark:bg-zinc-950/90">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-sky-600 dark:text-amber-400" />
                <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {lightbox.title}
                </span>
                <span className="text-xs font-mono text-sky-700 dark:text-amber-300 bg-sky-100 dark:bg-amber-500/15 px-2 py-0.5 rounded-md">
                  {lightbox.index + 1} / {lightbox.images.length}
                </span>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close zoom view"
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-zinc-800 hover:bg-sky-600 dark:hover:bg-amber-500 text-slate-800 dark:text-zinc-200 hover:text-white dark:hover:text-black flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full h-[55vh] sm:h-[70vh] bg-slate-950 flex items-center justify-center select-none">
              {/\.(mp4|webm)$/i.test(lightbox.images[lightbox.index]) ? (
                <video
                  key={lightbox.images[lightbox.index]}
                  src={lightbox.images[lightbox.index]}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <img
                  key={lightbox.images[lightbox.index]}
                  src={lightbox.images[lightbox.index]}
                  alt={`${lightbox.title} - ${lightbox.index + 1}`}
                  className="max-w-full max-h-full object-contain"
                />
              )}

              {lightbox.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handleLightboxPrev}
                    aria-label="Previous zoomed slide"
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/75 hover:bg-sky-500 dark:hover:bg-amber-400 text-white hover:text-white dark:hover:text-black border border-white/20 flex items-center justify-center shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleLightboxNext}
                    aria-label="Next zoomed slide"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/75 hover:bg-sky-500 dark:hover:bg-amber-400 text-white hover:text-white dark:hover:text-black border border-white/20 flex items-center justify-center shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/15">
                    {lightbox.images.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`View slide ${idx + 1}`}
                        onClick={() =>
                          setLightbox((prev) => ({ ...prev, index: idx }))
                        }
                        className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                          idx === lightbox.index
                            ? "w-6 bg-sky-400 dark:bg-amber-400"
                            : "w-2 bg-zinc-400 hover:bg-white"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FOREGROUND CONTENT CONTAINER
         ===================================================================== */}
      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top Hero Header */}
        <ScrollRevealCard className="text-center max-w-3xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-zinc-900/85 border border-sky-200/90 dark:border-amber-500/40 shadow-sm backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-amber-400" />
              <span className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-sky-800 dark:text-amber-300">
                1 Pro Trading Panel + 4 AI Indicators
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-emerald-950/75 border border-emerald-200/90 dark:border-emerald-500/40 shadow-sm backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-emerald-800 dark:text-emerald-300">
                100% Non-Repainting &amp; Prop Safe
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-sky-950/75 border border-slate-200/90 dark:border-sky-500/40 shadow-sm backdrop-blur-md">
              <Cpu className="w-3.5 h-3.5 text-slate-700 dark:text-sky-400" />
              <span className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-slate-800 dark:text-sky-300">
                Platform MT4 &amp; MT5
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.18] text-slate-900 dark:text-white">
            <span className="block bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-600 dark:from-amber-200 dark:via-amber-400 dark:to-yellow-500 bg-clip-text text-transparent">
              Special Pro Trading Panel
            </span>
            <span className="block mt-1 text-slate-900 dark:text-white">
              AI Indicators
            </span>
          </h1>
        </ScrollRevealCard>

        {/* =========================================================
            SECTION 1: INSTITUTIONAL PRO TRADING PANEL ($59)
           ========================================================= */}
        <ScrollRevealCard delay={80} className="mt-14">
          <div className="mb-4">
            <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-widest text-sky-700 dark:text-amber-300">
              Institutional Pro Trading Panel
            </h2>
          </div>

          <div className="group relative rounded-3xl p-[1.5px] bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300 dark:from-amber-400 dark:via-amber-300/60 dark:to-yellow-600 shadow-[0_14px_38px_rgba(2,132,199,0.12)] dark:shadow-[0_16px_50px_rgba(245,158,11,0.18)]">
            <div className="rounded-3xl bg-white/88 dark:bg-[#0B0B10]/85 backdrop-blur-xl p-6 sm:p-9 lg:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6">
                <ProductImageSlider
                  images={TRADING_PANEL.images}
                  alt={TRADING_PANEL.title}
                  badgeText="Pro Trading Panel • Live UI"
                  isPanel={true}
                  onOpenLightbox={openLightbox}
                />
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40">
                    <Zap className="w-3 h-3" />
                    {TRADING_PANEL.badge}
                  </span>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-900/80 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800">
                    {TRADING_PANEL.platform}
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-2xs">
                    <PanelIcon className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                    {TRADING_PANEL.title}
                  </h3>
                </div>

                <ul className="space-y-2.5 pt-3 border-t border-slate-200/70 dark:border-amber-500/20">
                  {TRADING_PANEL.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-700 dark:text-zinc-300"
                    >
                      <CheckCircle2 className="w-4 h-4 mt-1 shrink-0 text-sky-600 dark:text-amber-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-slate-200/70 dark:border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                      ${TRADING_PANEL.price}
                    </span>
                    <span className="text-sm line-through text-slate-400 font-semibold">
                      ${TRADING_PANEL.originalPrice}
                    </span>
                  </div>

                  <Link href={`/pro-tools-checkout?plan=${TRADING_PANEL.id}`}>
                    <Button className="h-12 px-6 rounded-xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 dark:from-amber-300 dark:via-amber-500 dark:to-yellow-600 hover:brightness-110 text-white dark:text-black font-extrabold text-sm shadow-[0_6px_22px_rgba(2,132,199,0.3)] dark:shadow-[0_0_25px_rgba(245,158,11,0.35)] transition-all duration-300 flex items-center gap-2 cursor-pointer">
                      <span>Buy Panel Now</span>
                      <ShoppingCart className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </ScrollRevealCard>

        {/* =========================================================
            SECTION 2: ALL-IN-ONE 5 TOOLS VIP BUNDLE
           ========================================================= */}
        <ScrollRevealCard delay={120} className="mt-10">
          <div className="relative rounded-3xl overflow-visible border border-sky-300/80 dark:border-amber-400/50 bg-gradient-to-r from-slate-900/95 via-sky-950/95 to-slate-900/95 dark:from-[#0C0A07]/95 dark:via-[#171107]/95 dark:to-[#0C0A07]/95 text-white shadow-[0_18px_50px_rgba(2,132,199,0.2)] dark:shadow-[0_18px_50px_rgba(245,158,11,0.2)] backdrop-blur-xl">
            <div className="h-[2px] w-full rounded-t-3xl bg-gradient-to-r from-transparent via-sky-400 dark:via-amber-400 to-transparent" />

            <div className="p-6 sm:p-8 lg:px-10 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 dark:bg-amber-400/20 border border-sky-400/40 dark:border-amber-400/50 text-sky-300 dark:text-amber-300 text-[11px] font-extrabold uppercase tracking-wider">
                    <Crown className="w-3.5 h-3.5" />
                    Complete 5-in-1 VIP Bundle • Save Over 60%
                  </span>
                  <span className="text-xs font-mono text-slate-300 dark:text-zinc-400 line-through">
                    $235 Total Value
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-snug">
                  Get Pro Trading Panel +{" "}
                  <span className="text-sky-300 dark:text-amber-300">
                    All 4 Special AI Indicators
                  </span>
                </h3>

                {/* 2 Tools on Top Row, 3 Tools on Bottom Row with Unique Icons */}
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BUNDLE_TOOLS_ROW_1.map((item, i) => {
                      const ToolIcon = item.icon;
                      return (
                        <span
                          key={i}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 dark:bg-white/5 border border-white/15 text-xs font-bold text-slate-100"
                        >
                          <ToolIcon className="w-4 h-4 text-sky-400 dark:text-amber-400 shrink-0" />
                          <span>{item.name}</span>
                        </span>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {BUNDLE_TOOLS_ROW_2.map((item, i) => {
                      const ToolIcon = item.icon;
                      return (
                        <span
                          key={i}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 dark:bg-white/5 border border-white/15 text-xs font-bold text-slate-100"
                        >
                          <ToolIcon className="w-4 h-4 text-emerald-400 dark:text-amber-300 shrink-0" />
                          <span>{item.name}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 sm:pt-0">
                <Link
                  href="/pro-tools-checkout?plan=bundle-1year"
                  className="group/btn flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-white/10 hover:bg-white/15 dark:bg-zinc-900/90 dark:hover:bg-zinc-800/90 border border-white/20 hover:border-sky-400 dark:border-amber-500/35 dark:hover:border-amber-400 shadow-lg transition-all duration-300"
                >
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300 dark:text-amber-300">
                      1-Year All-Access
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <span className="text-3xl sm:text-4xl font-black text-white">
                        $99
                      </span>
                      <span className="text-xs sm:text-sm text-slate-300">
                        / Year
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-sky-500/30 group-hover/btn:bg-sky-500 dark:bg-amber-500/20 dark:group-hover/btn:bg-amber-400 text-white dark:text-amber-200 dark:group-hover/btn:text-black text-xs sm:text-sm font-black transition-colors">
                    <span>Buy 1-Year License</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </Link>

                <Link
                  href="/pro-tools-checkout?plan=bundle-lifetime"
                  className="group/btn relative flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-sky-500/25 to-blue-600/25 hover:from-sky-500/35 hover:to-blue-600/35 dark:from-amber-500/25 dark:to-yellow-600/20 border-2 border-sky-400 dark:border-amber-400 shadow-xl transition-all duration-300"
                >
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-sky-400 dark:bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap shadow-md">
                    Best Value
                  </span>

                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-200 dark:text-amber-200">
                      Lifetime Unlimited
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <span className="text-3xl sm:text-4xl font-black text-white">
                        $149
                      </span>
                      <span className="text-xs sm:text-sm text-slate-200">
                        / Once
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-sky-500 group-hover/btn:bg-sky-400 dark:bg-amber-400 dark:group-hover/btn:bg-amber-300 text-white dark:text-black text-xs sm:text-sm font-black transition-colors shadow-sm">
                    <span>Buy Lifetime License</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </ScrollRevealCard>

        {/* =========================================================
            SECTION 3: FOUR SPECIAL AI INDICATORS ($49 & $39)
           ========================================================= */}
        <div className="mt-16">
          <ScrollRevealCard className="mb-5">
            <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
              Four Special AI Indicators ($49 &amp; $39)
            </h2>
          </ScrollRevealCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SPECIAL_INDICATORS.map((indicator, index) => {
              const IndIcon = indicator.icon;
              return (
                <ScrollRevealCard
                  key={indicator.id}
                  delay={(index % 2) * 140}
                  className="h-full"
                >
                  <div className="group relative h-full rounded-3xl p-[1px] bg-slate-200/90 hover:bg-gradient-to-b hover:from-sky-400 hover:to-blue-500 dark:bg-gradient-to-b dark:from-emerald-500/45 dark:via-amber-500/20 dark:to-transparent dark:hover:from-emerald-400/80 shadow-[0_12px_34px_rgba(15,23,42,0.08)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.65)] transition-all duration-300">
                    <div className="h-full rounded-3xl bg-white/88 dark:bg-[#0B0B10]/85 backdrop-blur-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <ProductImageSlider
                          images={indicator.images}
                          alt={indicator.title}
                          badgeText={indicator.badge}
                          isPanel={false}
                          onOpenLightbox={openLightbox}
                        />

                        <div className="flex items-center gap-3.5 pt-1">
                          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 dark:bg-emerald-500/15 dark:border-emerald-500/40 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
                            <IndIcon className="w-5 h-5" />
                          </div>
                          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-emerald-300 transition-colors">
                            {indicator.title}
                          </h3>
                        </div>

                        <ul className="space-y-2.5 pt-3 border-t border-slate-200/70 dark:border-emerald-500/15">
                          {indicator.features.map((feat, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-700 dark:text-zinc-300"
                            >
                              <CheckCircle2 className="w-4 h-4 mt-1 shrink-0 text-emerald-600 dark:text-emerald-400" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-slate-200/70 dark:border-emerald-500/20 flex items-center justify-between gap-3">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                            ${indicator.price}
                          </span>
                          <span className="text-xs line-through text-slate-400 font-semibold">
                            ${indicator.originalPrice}
                          </span>
                        </div>

                        <Link href={`/pro-tools-checkout?plan=${indicator.id}`}>
                          <Button className="h-11 px-5 rounded-xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 dark:from-amber-300 dark:via-amber-500 dark:to-yellow-600 hover:brightness-110 text-white dark:text-black font-extrabold text-sm shadow-md dark:shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all duration-300 flex items-center gap-2 cursor-pointer">
                            <span>Buy Now</span>
                            <ShoppingCart className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </ScrollRevealCard>
              );
            })}
          </div>
        </div>

        {/* Bottom Trust Strip */}
        <ScrollRevealCard
          delay={150}
          className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center"
        >
          <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#0B0B0F]/80 backdrop-blur-xl border border-slate-200/90 dark:border-amber-500/25 shadow-sm flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700 dark:text-zinc-300">
            <Lock className="w-4 h-4 text-sky-600 dark:text-amber-500 shrink-0" />
            <span>Instant License &amp; File Delivery</span>
          </div>
          <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#0B0B0F]/80 backdrop-blur-xl border border-slate-200/90 dark:border-amber-500/25 shadow-sm flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700 dark:text-zinc-300">
            <BellRing className="w-4 h-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
            <span>Free Updates &amp; VIP Setup Included</span>
          </div>
          <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#0B0B0F]/80 backdrop-blur-xl border border-slate-200/90 dark:border-amber-500/25 shadow-sm flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700 dark:text-zinc-300">
            <Compass className="w-4 h-4 text-sky-600 dark:text-amber-500 shrink-0" />
            <span>24/7 Setup Support on Telegram</span>
          </div>
        </ScrollRevealCard>
      </div>
    </main>
  );
}