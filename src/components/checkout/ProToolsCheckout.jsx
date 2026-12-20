"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Zap,
  Layers,
  ShieldCheck,
  Send,
  ArrowLeft,
  Sparkles,
  User,
  Mail,
  Hash,
  Lock,
  Wallet,
  LayoutGrid,
  CreditCard,
  X,
  Copy,
  Check,
  Receipt,
  AlertTriangle,
} from "lucide-react";

const SINGLE_TOOLS = [
  {
    id: "aura-trading-panel-pro",
    name: "Aura Trading Panel Pro",
    price: 59,
    platform: "MT4 & MT5",
    points: [
      "Instant Auto Lot Calculator by % Risk or Fixed USD",
      "1-Click Buy & Sell Execution with Preset Hidden SL & TP",
      "Smart Trailing Stop, Auto Break-Even & Partial Close",
      "Prop Firm Daily Drawdown & Max Loss Guard (FTMO Ready)",
      "Standard Setup & Technical Bug-Fix Support",
    ],
  },
  {
    id: "bd-sniper-ai-indicator",
    name: "BlackDiamond Sniper AI Indicator",
    price: 49,
    platform: "MT4 & MT5",
    points: [
      "100% Non-Repainting Buy & Sell Confirmation Signals",
      "Auto-Plotted Entry, Stop Loss & TP1 / TP2 / TP3 Zones",
      "Instant Chart, Sound, Push & Telegram Signal Alerts",
      "Optimized for XAUUSD, Major Forex Pairs & Indices",
      "Standard Setup & Technical Bug-Fix Support",
    ],
  },
  {
    id: "diamond-trend-sr-pro",
    name: "Diamond Trend SR Pro",
    price: 49,
    platform: "MT4 & MT5",
    points: [
      "Captures Major Trend Moves & Big Impulses",
      "Live Trend Line & Instant Bullish / Bearish Market Bias",
      "Double-Confirmed Entries with Closed-Candle Locked Signals",
      "Resistance 1–3, Support 1–3 & Auto Daily Pivot Point",
      "Clean Glass HUD Panel for Bias, Pivot & SR Clarity",
      "Standard Setup & Technical Bug-Fix Support",
    ],
  },
  {
    id: "mbs-breakout-matrix",
    name: "MBS Breakout & Trend Matrix",
    price: 39,
    platform: "MT4 & MT5",
    points: [
      "Live Multi-Timeframe Trend Matrix Dashboard",
      "Filters Out Ranging Markets & False Breakouts",
      "Auto Support, Resistance & Breakout Level Detection",
      "Built-in Historical Win-Rate & Signal Accuracy Tracker",
      "Standard Setup & Technical Bug-Fix Support",
    ],
  },
  {
    id: "gold-scalper-momentum",
    name: "XAUUSD Momentum Pulse Scanner",
    price: 39,
    platform: "MT4 & MT5",
    points: [
      "Ultra-Fast M1 & M5 Gold Momentum Shift Detection",
      "Dynamic Volatility Bands & Overbought/Oversold Alerts",
      "Color-Coded Trend Candles for Stress-Free Reading",
      "Plug & Play Presets Included for Instant Setup",
      "Standard Setup & Technical Bug-Fix Support",
    ],
  },
];

const PAYMENT_METHODS = [
  {
    id: "paypal",
    label: "PayPal",
    detailTitle: "PayPal Account Email",
    detailValue: "guardiansgo.com@gmail.com",
    warningNote:
      "Send payment as Friends and Family option only. We do not allow Goods and Services payments.",
    note: "Send the exact plan amount to the PayPal address above, copy your Transaction ID, and paste it below before sending to Telegram.",
  },
  {
    id: "visa-mastercard",
    label: "Visa / Mastercard",
    detailTitle: "Card Payment Reference",
    detailValue: "Card Invoice via Official Support (@bdeaspecial)",
    note: "Copy the support reference or paste your completed card transaction ID below before sending to Telegram.",
  },
  {
    id: "stripe",
    label: "Stripe",
    detailTitle: "Stripe Payment Reference",
    detailValue: "Instant Stripe Link via @bdeaspecial",
    note: "After completing your Stripe checkout, paste your receipt or transaction ID below and confirm on Telegram.",
  },
  {
    id: "usdt-trc20",
    label: "USDT TRC20",
    detailTitle: "USDT Wallet Address (TRC20)",
    detailValue: "TMTf1rcuKLSf3p6cVq5DNEGKkPETQTwpzL",
    note: "Make sure you select the TRC20 network before sending USDT, then copy and paste your TxID / hash below.",
  },
];

function ProToolsCheckoutContent() {
  const searchParams = useSearchParams();
  const initialPlanParam = searchParams.get("plan");

  // null = show all 3 plans; "single" | "bundle-1year" | "bundle-lifetime" = focused mode (other 2 hidden)
  const [selectedTier, setSelectedTier] = useState(null);
  const [selectedSingleId, setSelectedSingleId] = useState(SINGLE_TOOLS[0].id);
  const [terminalType, setTerminalType] = useState("MT5");
  const [selectedPaymentId, setSelectedPaymentId] = useState("paypal");
  const [agreedTerms, setAgreedTerms] = useState(true);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [copiedDetail, setCopiedDetail] = useState(false);
  const [transactionId, setTransactionId] = useState("");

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

  useEffect(() => {
    setCopiedDetail(false);
  }, [selectedPaymentId, isPaymentModalOpen]);

  const handleMouseMove = (e) => {
    setMousePos({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    accountNumber: "",
  });

  useEffect(() => {
    if (!initialPlanParam) return;
    if (initialPlanParam === "bundle-1year") {
      setSelectedTier("bundle-1year");
    } else if (initialPlanParam === "bundle-lifetime") {
      setSelectedTier("bundle-lifetime");
    } else {
      const matchedSingle = SINGLE_TOOLS.find((t) => t.id === initialPlanParam);
      if (matchedSingle) {
        setSelectedTier("single");
        setSelectedSingleId(matchedSingle.id);
      }
    }
  }, [initialPlanParam]);

  const activeSingle =
    SINGLE_TOOLS.find((t) => t.id === selectedSingleId) || SINGLE_TOOLS[0];

  const activePlan =
    selectedTier === "single"
      ? {
          key: "single",
          code: "SINGLE-TOOL",
          badge: "Single Software License",
          title: activeSingle.name,
          price: activeSingle.price,
          compareAt: activeSingle.price + 25,
          duration: `Single Tool • ${activeSingle.platform}`,
          features: activeSingle.points,
        }
      : selectedTier === "bundle-1year"
      ? {
          key: "bundle-1year",
          code: "BUNDLE-1YR-99",
          badge: "5 Tools • 1-Year Access",
          title: "All 5 Pro Tools (1-Year)",
          price: 99,
          compareAt: 235,
          duration: "12 Months Full Access + Updates",
          features: [
            "Aura Trading Panel Pro Included",
            "BlackDiamond Sniper AI Indicator Included",
            "Diamond Trend SR Pro Included",
            "MBS Breakout & Trend Matrix Included",
            "XAUUSD Momentum Pulse Scanner Included",
            "12 Months Free Updates & Prop Ready",
          ],
        }
      : {
          key: "bundle-lifetime",
          code: "BUNDLE-LIFE-149",
          badge: "5 Tools • Lifetime VIP",
          title: "All 5 Pro Tools (Lifetime)",
          price: 149,
          compareAt: 235,
          duration: "Lifetime Unlimited • Zero Renewal",
          features: [
            "Aura Trading Panel Pro Included Forever",
            "BlackDiamond Sniper AI Indicator Included Forever",
            "Diamond Trend SR Pro Included Forever",
            "MBS Breakout & Trend Matrix Included Forever",
            "XAUUSD Momentum Pulse Scanner Included Forever",
            "Lifetime Free Upgrades & 24/7 VIP Support",
          ],
        };

  const activePayment =
    PAYMENT_METHODS.find((m) => m.id === selectedPaymentId) ||
    PAYMENT_METHODS[0];

  const fullName =
    `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();

  const handleOpenPaymentPopup = (e) => {
    e.preventDefault();
    if (!agreedTerms) {
      alert("Please accept the Software License Agreement before continuing.");
      return;
    }
    setCopiedDetail(false);
    setIsPaymentModalOpen(true);
  };

  const handleCopyPaymentDetail = async () => {
    const textToCopy = String(activePayment.detailValue || "");
    if (!textToCopy) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = textToCopy;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "absolute";
        tempInput.style.left = "-9999px";
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      setCopiedDetail(true);
      setTimeout(() => setCopiedDetail(false), 2000);
    } catch {
      setCopiedDetail(false);
    }
  };

  const handleSendToTelegram = () => {
    const message = encodeURIComponent(
      `Hello BlackDiamondEA Team,\n\n` +
        `I would like to complete my Pro Tools license activation:\n\n` +
        `• Plan: ${activePlan.title}\n` +
        `• Plan Code: ${activePlan.code}\n` +
        `• Amount: $${activePlan.price} (${activePlan.duration})\n` +
        `• Payment Method: ${activePayment.label}\n` +
        `• Payment Detail: ${activePayment.detailValue}\n` +
        `• Transaction ID: ${transactionId.trim() || "Not provided yet"}\n` +
        `• First Name: ${formData.firstName}\n` +
        `• Last Name: ${formData.lastName}\n` +
        `• Full Name: ${fullName}\n` +
        `• Email Address: ${formData.email}\n` +
        `• Trading Platform: ${terminalType}\n` +
        `• ${terminalType} Account Number: ${
          formData.accountNumber || "Will provide after payment"
        }`
    );

    window.open(`https://t.me/bdeaspecial?text=${message}`, "_blank");
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative min-h-screen w-full overflow-hidden bg-white text-slate-900 dark:bg-[#050507] dark:text-white pt-28 sm:pt-36 lg:pt-44 pb-20 transition-colors duration-500 ease-out"
    >
      {/* One-Way Forward Graph Draw + Continuous Chart Movement + Heartbeat Icon Beat + Best Value Glow CSS */}
      <style>{`
        @keyframes checkoutChartStageDrift {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        @keyframes checkoutGraphDrawOneWayFade {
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
        @keyframes checkoutCandleBobEven {
          0%, 100% {
            transform: translateY(-5px);
          }
          50% {
            transform: translateY(5px);
          }
        }
        @keyframes checkoutCandleBobOdd {
          0%, 100% {
            transform: translateY(5px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        @keyframes checkoutHudContinuousFloat {
          0%, 100% {
            transform: translateY(-6px);
          }
          50% {
            transform: translateY(6px);
          }
        }
        @keyframes iconBackbeatPulse {
          0% {
            transform: scale(1);
            opacity: 0.75;
          }
          45% {
            transform: scale(1.48);
            opacity: 0.25;
          }
          70% {
            transform: scale(1.18);
            opacity: 0.45;
          }
          100% {
            transform: scale(1.65);
            opacity: 0;
          }
        }
        @keyframes bestValueContinuousGlow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(2, 132, 199, 0.5), 0 0 38px rgba(14, 165, 233, 0.28);
            transform: translateX(-50%) scale(1);
          }
          50% {
            box-shadow: 0 0 28px rgba(251, 191, 36, 0.9), 0 0 50px rgba(245, 158, 11, 0.55);
            transform: translateX(-50%) scale(1.04);
          }
        }

        .checkout-chart-stage-drift {
          animation: checkoutChartStageDrift 8s ease-in-out infinite;
        }
        .checkout-graph-one-way-draw {
          stroke-dasharray: 1850;
          stroke-dashoffset: 1850;
          animation: checkoutGraphDrawOneWayFade 9s cubic-bezier(0.25, 0.1, 0.25, 1) infinite;
        }
        .checkout-candle-bob-even {
          transform-box: fill-box;
          transform-origin: center;
          animation: checkoutCandleBobEven 4.2s ease-in-out infinite;
        }
        .checkout-candle-bob-odd {
          transform-box: fill-box;
          transform-origin: center;
          animation: checkoutCandleBobOdd 4.8s ease-in-out infinite;
        }
        .checkout-hud-continuous-move {
          animation: checkoutHudContinuousFloat 5.2s ease-in-out infinite;
        }
        .icon-backbeat-wave {
          animation: iconBackbeatPulse 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .best-value-glow-badge {
          animation: bestValueContinuousGlow 2.8s ease-in-out infinite;
        }
      `}</style>

      {/* =====================================================================
          FIXED FULL-SCREEN ANIMATED TRADING CHART & MOUSE SPOTLIGHT LAYER
         ===================================================================== */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 opacity-65 dark:opacity-40"
          style={{
            backgroundSize: "48px 48px",
            backgroundImage: isDark
              ? "linear-gradient(to right, rgba(245, 158, 11, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(245, 158, 11, 0.06) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(2, 132, 199, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(2, 132, 199, 0.06) 1px, transparent 1px)",
          }}
        />

        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0.55,
            background: isDark
              ? `radial-gradient(620px circle at ${mousePos.x}px ${mousePos.y}px, rgba(251, 191, 36, 0.18), transparent 72%)`
              : `radial-gradient(620px circle at ${mousePos.x}px ${mousePos.y}px, rgba(2, 132, 199, 0.16), rgba(14, 165, 233, 0.06) 45%, transparent 72%)`,
          }}
        />

        <div className="checkout-chart-stage-drift absolute inset-0 opacity-[0.24] dark:opacity-[0.25]">
          <svg
            className="w-full h-full"
            viewBox="0 0 1440 900"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              className="checkout-graph-one-way-draw"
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
                className={
                  idx % 2 === 0
                    ? "checkout-candle-bob-even"
                    : "checkout-candle-bob-odd"
                }
                x={x}
                y={y}
                width="28"
                height={h}
                rx="5"
                fill={bull ? "#10B981" : "#F43F5E"}
              />
            ))}
          </svg>

          <div className="checkout-hud-continuous-move hidden sm:flex items-center gap-2 absolute bottom-[22%] left-[10%] px-4 py-2 rounded-full bg-white/90 dark:bg-emerald-950/90 border border-sky-300/90 dark:border-emerald-400/50 text-sky-900 dark:text-emerald-300 font-mono text-xs font-bold shadow-lg backdrop-blur-md">
            <span>▲ AI INDICATOR: BUY XAUUSD</span>
          </div>

          <div
            style={{ animationDelay: "1.2s" }}
            className="checkout-hud-continuous-move hidden md:block absolute top-[24%] right-[5%] w-64 p-4 rounded-2xl bg-white/90 dark:bg-[#12100B]/90 border border-sky-200/90 dark:border-amber-400/45 font-mono text-[11px] text-slate-800 dark:text-amber-200 space-y-1.5 shadow-xl backdrop-blur-md"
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
            className="checkout-hud-continuous-move hidden sm:flex items-center gap-2 absolute top-[18%] left-[44%] px-4 py-2 rounded-full bg-white/90 dark:bg-amber-950/90 border border-sky-300/90 dark:border-amber-400/60 text-sky-900 dark:text-amber-300 font-mono text-xs font-black shadow-lg backdrop-blur-md"
          >
            <span>+$4,850.00 PROFIT SECURED</span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          ENHANCED FLOATING PAYMENT POPUP CARD (HOVER FLOAT + TXID BOX)
         ===================================================================== */}
      {isPaymentModalOpen && (
        <div
          onClick={() => setIsPaymentModalOpen(false)}
          className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl p-[1.5px] bg-gradient-to-br from-sky-400 via-blue-500 to-cyan-400 dark:from-amber-300 dark:via-amber-400/80 dark:to-yellow-500 shadow-[0_20px_50px_rgba(2,132,199,0.28)] dark:shadow-[0_20px_55px_rgba(245,158,11,0.22)] hover:-translate-y-1.5 hover:shadow-[0_28px_65px_rgba(2,132,199,0.38)] dark:hover:shadow-[0_28px_65px_rgba(245,158,11,0.34)] transition-all duration-300 ease-out"
          >
            <div className="rounded-[22px] bg-white/98 dark:bg-[#111015]/98 backdrop-blur-2xl overflow-hidden border border-white/60 dark:border-amber-400/20">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/90 dark:border-amber-500/20 bg-gradient-to-r from-sky-50/90 via-white to-cyan-50/90 dark:from-[#19160E] dark:via-[#14121A] dark:to-[#19160E]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-amber-400/15 border border-sky-300 dark:border-amber-400/40 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-sky-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                      {activePayment.label} Payment Details
                    </h4>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                      Copy payment detail &amp; add Transaction ID below
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  aria-label="Close payment popup"
                  className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-rose-500 dark:bg-zinc-800 dark:hover:bg-rose-500 text-slate-700 hover:text-white dark:text-zinc-200 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Plan & Trader Summary */}
                <div className="rounded-2xl p-4 bg-sky-50/75 dark:bg-[#181510]/90 border border-sky-200/80 dark:border-amber-500/25 space-y-1.5 shadow-xs">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
                    <span>Selected Plan</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {activePlan.title}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
                    <span>Amount Payable</span>
                    <span className="text-lg font-black text-sky-600 dark:text-amber-300">
                      ${activePlan.price}
                    </span>
                  </div>
                  {fullName && (
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
                      <span>Trader</span>
                      <span className="font-semibold text-slate-800 dark:text-zinc-200">
                        {fullName} ({formData.email})
                      </span>
                    </div>
                  )}
                </div>

                {/* Red Warning Banner for PayPal Friends & Family */}
                {activePayment.warningNote && (
                  <div className="rounded-2xl p-3.5 bg-rose-50 dark:bg-rose-950/65 border border-rose-300 dark:border-rose-500/50 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300 leading-relaxed">
                      {activePayment.warningNote}
                    </p>
                  </div>
                )}

                {/* Payment Address / Email + Copy Button */}
                <div className="rounded-2xl p-4 bg-slate-50/95 dark:bg-[#17161E]/95 border border-slate-200/90 dark:border-amber-500/20 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-amber-300">
                      {activePayment.detailTitle}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPaymentDetail}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-zinc-800 border border-slate-200 dark:border-amber-500/30 text-xs font-bold text-slate-700 dark:text-amber-200 hover:border-sky-500 dark:hover:border-amber-400 shadow-2xs transition-all cursor-pointer"
                    >
                      {copiedDetail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm font-mono font-bold text-slate-900 dark:text-amber-200 break-all bg-white/80 dark:bg-black/30 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-zinc-800">
                    {activePayment.detailValue}
                  </p>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed pt-0.5">
                    {activePayment.note}
                  </p>
                </div>

                {/* Transaction ID Input Box Below Copy Section */}
                <div className="rounded-2xl p-4 bg-emerald-50/50 dark:bg-[#121917]/85 border border-emerald-200/80 dark:border-emerald-500/25 space-y-2">
                  <label
                    htmlFor="popupTransactionId"
                    className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300"
                  >
                    <Receipt className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>Transaction ID / Payment Reference</span>
                  </label>
                  <input
                    id="popupTransactionId"
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Paste your PayPal / TxID / reference number here"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0D1110] border border-emerald-300/80 dark:border-emerald-500/35 text-sm font-mono font-semibold text-slate-900 dark:text-white placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-400 transition-all"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsPaymentModalOpen(false)}
                    className="sm:w-1/3 py-3 px-4 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Edit Info
                  </button>
                  <button
                    type="button"
                    onClick={handleSendToTelegram}
                    className="sm:w-2/3 py-3 px-5 rounded-xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 dark:from-amber-300 dark:via-amber-400 dark:to-yellow-600 hover:brightness-110 text-white dark:text-black font-black text-xs sm:text-sm shadow-lg hover:shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Confirm &amp; Send to Telegram</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container relative z-10 mx-auto px-4 max-w-7xl space-y-8">
        {/* Clean Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 dark:border-zinc-800/80 pb-5">
          <div className="flex items-center gap-3.5">
            <Link
              href="/special-pro-tools"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100/90 hover:bg-slate-200 dark:bg-zinc-900/90 dark:hover:bg-zinc-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-zinc-200 shadow-sm backdrop-blur-md transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Link>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Pro Tools{" "}
                <span className="bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-500 dark:from-amber-200 dark:via-amber-400 dark:to-yellow-500 bg-clip-text text-transparent">
                  Checkout
                </span>
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-50/90 dark:bg-amber-500/10 border border-sky-200 dark:border-amber-500/35 text-xs sm:text-sm font-bold text-sky-800 dark:text-amber-300 shadow-sm backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Instant License Activation</span>
          </div>
        </div>

        {/* ===============================================================
            MODE A: SHOW ALL 3 PLANS SIDE-BY-SIDE
           =============================================================== */}
        {!selectedTier ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch transition-all duration-500 ease-out pt-3">
            {/* 1. SINGLE SOFTWARE */}
            <div className="rounded-3xl p-6 sm:p-7 bg-white/92 dark:bg-[#0B0B10]/90 backdrop-blur-xl border border-slate-200/90 dark:border-zinc-800 hover:border-sky-400 dark:hover:border-amber-400/70 shadow-[0_10px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] hover:shadow-[0_16px_40px_rgba(2,132,199,0.14)] dark:hover:shadow-[0_16px_44px_rgba(245,158,11,0.16)] flex flex-col justify-between transition-all duration-500 ease-out">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 text-xs font-extrabold uppercase">
                    Single Tool
                  </span>

                  <div className="relative w-9 h-9 flex items-center justify-center">
                    <span className="icon-backbeat-wave absolute inset-0 rounded-2xl bg-sky-400/40 dark:bg-amber-400/40" />
                    <div className="relative z-10 w-9 h-9 rounded-2xl bg-sky-50 dark:bg-amber-500/15 border border-sky-200 dark:border-amber-400/40 flex items-center justify-center shadow-sm">
                      <Zap className="w-4 h-4 text-sky-600 dark:text-amber-400" />
                    </div>
                  </div>
                </div>

                <h2 className="text-xl font-black">Single Software</h2>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 mb-1.5">
                    Select Tool / Indicator:
                  </label>
                  <select
                    value={selectedSingleId}
                    onChange={(e) => setSelectedSingleId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#14120B] border border-slate-300 dark:border-amber-500/35 text-sm font-bold text-slate-900 dark:text-amber-100 focus:outline-none cursor-pointer transition-all duration-300"
                  >
                    {SINGLE_TOOLS.map((tool) => (
                      <option key={tool.id} value={tool.id}>
                        {tool.name} — ${tool.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-baseline gap-2 pt-1 pb-3 border-b border-slate-200/70 dark:border-zinc-800">
                  <span className="text-4xl font-black">${activeSingle.price}</span>
                  <span className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                    / Single Tool • {activeSingle.platform}
                  </span>
                </div>

                <ul className="space-y-2.5 text-sm text-slate-700 dark:text-zinc-300">
                  {activeSingle.points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTier("single")}
                className="mt-6 w-full py-3.5 rounded-xl bg-slate-900 hover:bg-sky-600 text-white dark:bg-zinc-900 dark:hover:bg-amber-400 dark:text-amber-200 dark:hover:text-black font-extrabold text-sm shadow-md transition-all duration-300 cursor-pointer"
              >
                Continue with Single (${activeSingle.price})
              </button>
            </div>

            {/* 2. 5 TOOLS FOR 1 YEAR ($99) */}
            <div className="rounded-3xl p-6 sm:p-7 bg-white/92 dark:bg-[#0B0B10]/90 backdrop-blur-xl border-2 border-sky-300/80 dark:border-amber-500/45 hover:border-sky-500 dark:hover:border-amber-400 shadow-[0_12px_34px_rgba(2,132,199,0.1)] dark:shadow-[0_12px_38px_rgba(0,0,0,0.7)] hover:shadow-[0_18px_44px_rgba(2,132,199,0.18)] dark:hover:shadow-[0_16px_46px_rgba(245,158,11,0.2)] flex flex-col justify-between transition-all duration-500 ease-out">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-sky-100 dark:bg-amber-500/15 text-sky-700 dark:text-amber-300 text-xs font-extrabold uppercase">
                    5 Tools • 1 Year
                  </span>

                  <div className="relative w-9 h-9 flex items-center justify-center">
                    <span
                      style={{ animationDelay: "0.5s" }}
                      className="icon-backbeat-wave absolute inset-0 rounded-2xl bg-sky-400/40 dark:bg-amber-400/40"
                    />
                    <div className="relative z-10 w-9 h-9 rounded-2xl bg-sky-100 dark:bg-amber-500/15 border border-sky-300 dark:border-amber-400/40 flex items-center justify-center shadow-sm">
                      <Layers className="w-4 h-4 text-sky-600 dark:text-amber-400" />
                    </div>
                  </div>
                </div>

                <h2 className="text-xl font-black">All 5 Tools (1-Year)</h2>

                <div className="flex items-baseline gap-2 pt-2 pb-3 border-b border-slate-200/70 dark:border-zinc-800">
                  <span className="text-4xl font-black text-sky-600 dark:text-amber-300">
                    $99
                  </span>
                  <span className="text-sm line-through text-slate-400">$235</span>
                  <span className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                    / 1 Year
                  </span>
                </div>

                <ul className="space-y-2.5 text-sm text-slate-700 dark:text-zinc-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Aura Trading Panel Pro Included</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>BlackDiamond Sniper AI Indicator Included</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Diamond Trend SR Pro Included</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>MBS Breakout &amp; Trend Matrix Included</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>XAUUSD Momentum Pulse Scanner Included</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>12 Months Free Updates &amp; Prop Ready</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTier("bundle-1year")}
                className="mt-6 w-full py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white dark:bg-amber-500/20 dark:hover:bg-amber-400 dark:text-amber-200 dark:hover:text-black font-extrabold text-sm shadow-md transition-all duration-300 cursor-pointer"
              >
                Continue with 1-Year ($99)
              </button>
            </div>

            {/* 3. 5 TOOLS FOR LIFETIME ($149) — LARGE CENTER GLOWING BEST VALUE BADGE */}
            <div className="relative rounded-3xl p-[1.5px] bg-gradient-to-br from-sky-500 via-blue-600 to-cyan-400 dark:from-amber-300 dark:via-amber-500 dark:to-yellow-600 shadow-[0_14px_38px_rgba(2,132,199,0.16)] dark:shadow-[0_14px_44px_rgba(245,158,11,0.22)] transition-all duration-500 ease-out">
              <span className="best-value-glow-badge absolute -top-4 left-1/2 z-20 inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-500 dark:from-amber-300 dark:via-amber-400 dark:to-yellow-500 text-white dark:text-black text-xs sm:text-sm font-black uppercase tracking-wider whitespace-nowrap border border-white/40 dark:border-amber-200/70">
                <Crown className="w-4 h-4 shrink-0" />
                <span>Best Value</span>
              </span>

              <div className="h-full rounded-[22px] p-6 sm:p-7 pt-8 bg-white/95 dark:bg-[#0B0B10]/95 backdrop-blur-xl flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-sky-100 dark:bg-amber-400/20 text-sky-800 dark:text-amber-300 text-xs font-extrabold uppercase">
                      5 Tools • Lifetime
                    </span>

                    <div className="relative w-9 h-9 flex items-center justify-center">
                      <span
                        style={{ animationDelay: "1s" }}
                        className="icon-backbeat-wave absolute inset-0 rounded-2xl bg-sky-400/40 dark:bg-amber-400/40"
                      />
                      <div className="relative z-10 w-9 h-9 rounded-2xl bg-sky-100 dark:bg-amber-400/20 border border-sky-300 dark:border-amber-400/50 flex items-center justify-center shadow-sm">
                        <Sparkles className="w-4 h-4 text-sky-600 dark:text-amber-400" />
                      </div>
                    </div>
                  </div>

                  <h2 className="text-xl font-black">All 5 Tools (Lifetime)</h2>

                  <div className="flex items-baseline gap-2 pt-2 pb-3 border-b border-slate-200/70 dark:border-zinc-800">
                    <span className="text-4xl font-black text-sky-600 dark:text-amber-300">
                      $149
                    </span>
                    <span className="text-sm line-through text-slate-400">
                      $235
                    </span>
                    <span className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                      / Once
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-zinc-300">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Aura Trading Panel Pro Included Forever</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>BlackDiamond Sniper AI Indicator Included Forever</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Diamond Trend SR Pro Included Forever</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>MBS Breakout &amp; Trend Matrix Included Forever</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>XAUUSD Momentum Pulse Scanner Included Forever</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Lifetime Free Upgrades &amp; 24/7 VIP Support</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedTier("bundle-lifetime")}
                  className="mt-6 w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 dark:from-amber-300 dark:to-amber-500 text-white dark:text-black font-extrabold text-sm shadow-md hover:brightness-110 transition-all duration-300 cursor-pointer"
                >
                  Continue with Lifetime ($149)
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ===============================================================
              MODE B: CLEAR SIDE SWITCHER + SELECTED PLAN + FORM
             =============================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch transition-all duration-500 ease-out">
            {/* SIDE SWITCHER (3 COLS ON DESKTOP, 2-COL GRID ON MOBILE) */}
            <aside className="lg:col-span-3 rounded-3xl p-4 sm:p-5 bg-slate-50/92 dark:bg-[#0B0B10]/90 border border-slate-200/90 dark:border-zinc-800/90 shadow-[0_10px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl flex flex-col justify-between gap-4 transition-all duration-500 ease-out">
              <div className="space-y-2.5">
                <span className="block px-1 text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Switch Plan
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedTier("single")}
                    className={`w-full px-4 py-3 rounded-2xl text-left transition-all duration-300 cursor-pointer ${
                      selectedTier === "single"
                        ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black shadow-md"
                        : "bg-white dark:bg-zinc-900/90 text-slate-800 dark:text-zinc-200 hover:bg-sky-50 dark:hover:bg-zinc-800 border border-slate-200/80 dark:border-zinc-800 shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold">
                        Single Tool
                      </span>
                      <span className="text-sm font-black font-mono">
                        ${activeSingle.price}
                      </span>
                    </div>
                    <p className="text-xs opacity-80 mt-0.5">
                      1 individual tool
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedTier("bundle-1year")}
                    className={`w-full px-4 py-3 rounded-2xl text-left transition-all duration-300 cursor-pointer ${
                      selectedTier === "bundle-1year"
                        ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black shadow-md"
                        : "bg-white dark:bg-zinc-900/90 text-slate-800 dark:text-zinc-200 hover:bg-sky-50 dark:hover:bg-zinc-800 border border-slate-200/80 dark:border-zinc-800 shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold">
                        1-Year Bundle
                      </span>
                      <span className="text-sm font-black font-mono">$99</span>
                    </div>
                    <p className="text-xs opacity-80 mt-0.5">
                      All 5 tools • 1 year
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedTier("bundle-lifetime")}
                    className={`w-full px-4 py-3 rounded-2xl text-left transition-all duration-300 cursor-pointer ${
                      selectedTier === "bundle-lifetime"
                        ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black shadow-md"
                        : "bg-white dark:bg-zinc-900/90 text-slate-800 dark:text-zinc-200 hover:bg-sky-50 dark:hover:bg-zinc-800 border border-slate-200/80 dark:border-zinc-800 shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold">
                        Lifetime VIP
                      </span>
                      <span className="text-sm font-black font-mono">$149</span>
                    </div>
                    <p className="text-xs opacity-80 mt-0.5">
                      All 5 tools • Forever
                    </p>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTier(null)}
                className="w-full px-4 py-3 rounded-2xl bg-sky-50 hover:bg-sky-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-sky-700 dark:text-amber-300 border border-sky-200 dark:border-amber-500/35 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs transition-all duration-300 cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span>Show All 3 Plans</span>
              </button>
            </aside>

            {/* SELECTED PLAN CARD (4 COLS): ONLY THE ACTIVE PLAN */}
            <div className="lg:col-span-4 rounded-3xl p-[1.5px] bg-gradient-to-br from-sky-400 via-blue-500 to-cyan-400 dark:from-amber-400 dark:via-amber-500/80 dark:to-yellow-600 shadow-[0_14px_38px_rgba(2,132,199,0.15)] dark:shadow-[0_14px_42px_rgba(245,158,11,0.2)] transition-all duration-500 ease-out">
              <div className="h-full rounded-3xl bg-white/92 dark:bg-[#0B0B10]/90 backdrop-blur-xl p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-sky-100 dark:bg-amber-400/20 text-sky-800 dark:text-amber-300 text-xs font-extrabold uppercase tracking-wider">
                      {activePlan.badge}
                    </span>
                    <span className="font-mono text-xs text-slate-400 dark:text-zinc-500">
                      {activePlan.code}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {activePlan.title}
                  </h2>

                  {selectedTier === "single" && (
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 mb-1.5">
                        Change Single Tool:
                      </label>
                      <select
                        value={selectedSingleId}
                        onChange={(e) => setSelectedSingleId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#14120B] border border-slate-200 dark:border-amber-500/35 text-sm font-bold text-slate-900 dark:text-amber-100 cursor-pointer transition-all duration-300"
                      >
                        {SINGLE_TOOLS.map((tool) => (
                          <option key={tool.id} value={tool.id}>
                            {tool.name} — ${tool.price}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#13110B] border border-slate-200/80 dark:border-amber-500/25 shadow-xs flex items-baseline justify-between">
                    <div>
                      <span className="text-xs uppercase font-bold text-slate-500 dark:text-zinc-400 block">
                        Selected Price
                      </span>
                      <span className="text-xs text-slate-500 dark:text-zinc-400">
                        {activePlan.duration}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs line-through text-slate-400">
                        ${activePlan.compareAt}
                      </span>
                      <span className="text-3xl sm:text-4xl font-black text-sky-600 dark:text-amber-300">
                        ${activePlan.price}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-1 text-sm text-slate-700 dark:text-zinc-300">
                    {activePlan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 space-y-2 text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                  <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-zinc-300">
                    <Wallet className="w-4 h-4 text-sky-600 dark:text-amber-400 shrink-0" />
                    <span>{activePayment.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                    <span>256-Bit SSL • Instant Activation</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE (5 COLS): PAYMENT METHOD DROPDOWN + TRADER FORM */}
            <div className="lg:col-span-5 rounded-3xl p-[1px] bg-gradient-to-b from-sky-200 via-slate-200 to-sky-200 dark:from-amber-500/35 dark:via-zinc-800/80 dark:to-amber-500/35 shadow-[0_12px_36px_rgba(15,23,42,0.08)] dark:shadow-[0_12px_38px_rgba(0,0,0,0.7)] transition-all duration-500 ease-out">
              <form
                onSubmit={handleOpenPaymentPopup}
                className="h-full rounded-3xl bg-white/92 dark:bg-[#0B0B10]/90 backdrop-blur-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Payment Method Dropdown Only (4 Options) */}
                  <div className="rounded-2xl p-4 bg-slate-50/90 dark:bg-[#12100B]/90 border border-slate-200/90 dark:border-amber-500/30 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="paymentMethodSelect"
                        className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-amber-300 flex items-center gap-1.5"
                      >
                        <CreditCard className="w-4 h-4 shrink-0" />
                        <span>Select Your Payment Method</span>
                      </label>
                      <span className="text-[11px] font-bold text-emerald-500 dark:text-emerald-400">
                        {activePayment.label}
                      </span>
                    </div>

                    <select
                      id="paymentMethodSelect"
                      value={selectedPaymentId}
                      onChange={(e) => setSelectedPaymentId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#17140D] border border-slate-300 dark:border-amber-500/35 text-sm font-bold text-slate-900 dark:text-amber-100 focus:outline-none focus:border-sky-500 dark:focus:border-amber-400 cursor-pointer"
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <option key={method.id} value={method.id}>
                          {method.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="border-b border-slate-100 dark:border-zinc-800 pb-2.5">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-amber-400">
                      License Activation Details
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                      Enter Your Trader Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="firstName"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 mb-1.5"
                      >
                        First Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="firstName"
                          type="text"
                          required
                          value={formData.firstName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              firstName: e.target.value,
                            })
                          }
                          placeholder="First name"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-[#13110B] border border-slate-200 dark:border-amber-500/30 text-sm shadow-2xs focus:outline-none focus:border-sky-500 dark:focus:border-amber-400 transition-all duration-300"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="lastName"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 mb-1.5"
                      >
                        Last Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="lastName"
                          type="text"
                          required
                          value={formData.lastName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              lastName: e.target.value,
                            })
                          }
                          placeholder="Last name"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-[#13110B] border border-slate-200 dark:border-amber-500/30 text-sm shadow-2xs focus:outline-none focus:border-sky-500 dark:focus:border-amber-400 transition-all duration-300"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            email: e.target.value,
                          })
                        }
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-[#13110B] border border-slate-200 dark:border-amber-500/30 text-sm shadow-2xs focus:outline-none focus:border-sky-500 dark:focus:border-amber-400 transition-all duration-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-7">
                      <label
                        htmlFor="accountNumber"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 mb-1.5"
                      >
                        {terminalType} Account Number
                      </label>
                      <div className="relative">
                        <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="accountNumber"
                          type="text"
                          value={formData.accountNumber}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              accountNumber: e.target.value,
                            })
                          }
                          placeholder={`${terminalType} ID (optional)`}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-[#13110B] border border-slate-200 dark:border-amber-500/30 text-sm font-mono shadow-2xs focus:outline-none focus:border-sky-500 dark:focus:border-amber-400 transition-all duration-300"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-5">
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 mb-1.5">
                        Terminal
                      </span>
                      <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-[#13110B] border border-slate-200 dark:border-amber-500/30">
                        {["MT4", "MT5"].map((platform) => (
                          <button
                            key={platform}
                            type="button"
                            onClick={() => setTerminalType(platform)}
                            className={`py-2 rounded-lg text-xs font-black transition-all duration-300 cursor-pointer ${
                              terminalType === platform
                                ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black shadow-xs"
                                : "text-slate-600 dark:text-zinc-400"
                            }`}
                          >
                            {platform}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-zinc-800">
                  <div className="flex items-start gap-2.5">
                    <input
                      id="agreeTerms"
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-sky-600 dark:accent-amber-400 cursor-pointer shrink-0"
                    />
                    <label
                      htmlFor="agreeTerms"
                      className="text-xs text-slate-600 dark:text-zinc-300 cursor-pointer"
                    >
                      I agree to the{" "}
                      <Link
                        href="/software-license-agreement"
                        className="font-bold underline text-sky-600 dark:text-amber-300"
                      >
                        Software License Agreement
                      </Link>
                      .
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 dark:from-amber-300 dark:via-amber-400 dark:to-yellow-600 hover:brightness-110 text-white dark:text-black font-black text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Complete Order — ${activePlan.price}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ProToolsCheckout() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#050507] text-slate-700 dark:text-amber-300 font-bold">
          Loading Pro Tools Checkout...
        </div>
      }
    >
      <ProToolsCheckoutContent />
    </Suspense>
  );
}