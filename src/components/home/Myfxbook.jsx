"use client";
import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  X,
  ShieldCheck,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import TradingRiskCalculator from "@/components/TradingRiskCalculator";

const PORTFOLIOS = [
  {
    key: "01",
    tabLabel: "Live Gold",
    buttonLabel: "Myfxbook | Verify Live Gold",
    badgeText: "Live Audited Account",
    titlePrefix: "Black Diamond Ea V9.5 |",
    highlightText: "Gold",
    myfxbookUrl:
      "https://www.myfxbook.com/members/kimdorex/black-diamond-ea-v95-/12367460",
    items: Array.from({ length: 4 }, (_, i) => {
      const num = String(i + 1).padStart(2, "0");
      return {
        id: `p1-${i + 1}`,
        item: `/assets/home/myfxbook-01/BlackDiamond-EaV8-00-Pro-Myfxbook-${num}.webp`,
        alt: `Black Diamond Ea V9.5 Gold Verified Portfolio - ${num}`,
      };
    }),
  },
  {
    key: "02",
    tabLabel: "Low Risk",
    buttonLabel: "Myfxbook | Verify Low Risk",
    badgeText: "Live Audited Account",
    titlePrefix: "BlackDiamond EaV9.5 |",
    highlightText: "Low Risk Unlimited Gold",
    myfxbookUrl:
      "https://www.myfxbook.com/members/kimdorex/blackdiamond-eav95--low-risk/12353199",
    items: Array.from({ length: 4 }, (_, i) => {
      const num = String(i + 1).padStart(2, "0");
      return {
        id: `p2-${i + 1}`,
        item: `/assets/home/myfxbook-02/Black-Diamond-Special-Ea-${num}.webp`,
        alt: `BlackDiamond EaV9.5 Low Risk Unlimited Gold Verified Portfolio - ${num}`,
      };
    }),
  },
  {
    key: "03",
    tabLabel: "Multipair",
    buttonLabel: "Myfxbook | Verify MultiPlayer",
    badgeText: "Live Audited Account",
    titlePrefix: "BlackDiamond Ea |",
    highlightText: "Multipair Trade Unlimited",
    myfxbookUrl:
      "https://www.myfxbook.com/members/kimdorex/blackdiamond-ea--multipair-trade/12366825",
    items: Array.from({ length: 4 }, (_, i) => {
      const num = String(i + 1).padStart(2, "0");
      return {
        id: `p3-${i + 1}`,
        item: `/assets/home/myfxbook-03/Black-Diamond-Special-Ea-${num}.webp`,
        alt: `BlackDiamond Ea Multipair Trade Unlimited Verified Portfolio - ${num}`,
      };
    }),
  },
];

function AnimatedModal({
  isOpen,
  onClose,
  images,
  currentIndex,
  setCurrentIndex,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight")
        setCurrentIndex((prev) => (prev + 1) % images.length);
      if (e.key === "ArrowLeft")
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose, images.length, setCurrentIndex]);

  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prevImage = () =>
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dark Blurred Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/92 backdrop-blur-md z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Fullscreen Image Viewer */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="relative w-full max-w-5xl flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <Button
                size="icon"
                className="absolute -top-12 right-0 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-400/50 z-50 cursor-pointer rounded-full transition-all"
                onClick={onClose}
              >
                <X className="h-6 w-6" />
              </Button>

              {/* Previous Image */}
              <button
                onClick={prevImage}
                aria-label="Previous image"
                className="absolute left-2 sm:-left-12 p-2.5 rounded-full bg-zinc-900/90 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-400/40 z-50 cursor-pointer transition-all"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="max-h-[85vh] rounded-2xl p-1.5 bg-gradient-to-b from-amber-400/50 to-amber-600/30 shadow-[0_0_50px_rgba(245,158,11,0.3)]"
              >
                <Image
                  src={images[currentIndex]}
                  alt="Full Verified Statement"
                  width={1200}
                  height={1600}
                  className="max-h-[82vh] w-auto object-contain rounded-xl bg-[#0B0B10]"
                />
              </motion.div>

              {/* Next Image */}
              <button
                onClick={nextImage}
                aria-label="Next image"
                className="absolute right-2 sm:-right-12 p-2.5 rounded-full bg-zinc-900/90 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-400/40 z-50 cursor-pointer transition-all"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function GorgeousPortfolioHub() {
  const [activeKey, setActiveKey] = useState("01");
  const [open, setOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const activePortfolio =
    PORTFOLIOS.find((p) => p.key === activeKey) || PORTFOLIOS[0];
  const images = activePortfolio.items.map((item) => item.item);

  const plugin = useRef(
    Autoplay({
      delay: 3500,
      stopOnInteraction: false,
    })
  );

  const handleTabChange = (key) => {
    setActiveKey(key);
    setCurrentIndex(0);
  };

  return (
    <div className="w-full max-w-6xl mx-auto rounded-3xl p-[1.5px] bg-gradient-to-r from-amber-500/55 via-amber-300/80 to-amber-500/55 dark:from-amber-400/55 dark:via-amber-300/75 dark:to-amber-500/55 shadow-[0_14px_45px_rgba(245,158,11,0.14)] dark:shadow-[0_16px_50px_rgba(245,158,11,0.18)]">
      <div className="rounded-[23px] bg-white/95 dark:bg-[#0B0B10]/95 backdrop-blur-xl p-5 sm:p-7 space-y-6">
        {/* Top Bar: Title + Live Account Switcher Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-500/20 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100/90 dark:bg-emerald-950/75 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-900 dark:text-emerald-300">
                {activePortfolio.badgeText}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
              {activePortfolio.titlePrefix}{" "}
              <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-amber-400 dark:to-yellow-500 bg-clip-text text-transparent">
                {activePortfolio.highlightText}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-3 sm:inline-flex p-1.5 rounded-2xl bg-slate-100/95 dark:bg-[#14120B] border border-amber-500/35 shadow-inner w-full md:w-auto">
            {PORTFOLIOS.map((portfolio) => (
              <button
                key={portfolio.key}
                type="button"
                onClick={() => handleTabChange(portfolio.key)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  activeKey === portfolio.key
                    ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-[0_0_18px_rgba(245,158,11,0.35)]"
                    : "text-slate-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                {portfolio.tabLabel}
              </button>
            ))}
          </div>
        </div>

        <AnimatedModal
          isOpen={open}
          onClose={() => setOpen(false)}
          images={images}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
        />

        {/* Balanced Larger Slide Carousel */}
        <div className="flex justify-center mx-8 sm:mx-12 md:mx-14">
          <Carousel
            key={activeKey}
            plugins={[plugin.current]}
            className="w-full"
          >
            <CarouselContent>
              {activePortfolio.items.map((feedback, index) => (
                <CarouselItem
                  key={feedback.id}
                  className="basis-full md:basis-1/2"
                >
                  <div className="p-1.5">
                    <Card className="group relative overflow-hidden rounded-2xl p-[1.5px] bg-gradient-to-b from-amber-400/60 via-amber-500/20 to-amber-500/55 hover:from-amber-300 hover:to-yellow-500 border-0 shadow-md hover:shadow-[0_0_32px_rgba(245,158,11,0.3)] transition-all duration-300">
                      <CardContent className="rounded-2xl bg-white/95 dark:bg-[#0B0B10]/95 p-3.5 flex flex-col justify-between space-y-2.5">
                        {/* Subtle Proof Header Strip */}
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-amber-300/80 px-1">
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            Statement #{String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300">
                            Verified Proof
                          </span>
                        </div>

                        <div
                          onClick={() => {
                            setCurrentIndex(index);
                            setOpen(true);
                          }}
                          className="relative w-full overflow-hidden rounded-xl cursor-pointer bg-slate-950/5 dark:bg-black/40 border border-amber-500/15"
                        >
                          <Image
                            src={feedback.item}
                            alt={feedback.alt}
                            width={700}
                            height={650}
                            className="w-full object-contain rounded-xl group-hover:scale-[1.02] transition-transform duration-300 h-[235px] sm:h-[285px] md:h-[320px]"
                          />

                          {/* Hover Zoom Trigger */}
                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 text-black font-extrabold text-xs shadow-xl">
                              <ZoomIn className="w-4 h-4" />
                              Click to Zoom
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>

            <CarouselPrevious className="-left-8 sm:-left-11 bg-white/95 hover:bg-amber-400 text-zinc-900 hover:text-black dark:bg-[#14120D] dark:hover:bg-amber-400 dark:text-amber-300 dark:hover:text-black border border-amber-500/50 shadow-md cursor-pointer transition-all" />
            <CarouselNext className="-right-8 sm:-right-11 bg-white/95 hover:bg-amber-400 text-zinc-900 hover:text-black dark:bg-[#14120D] dark:hover:bg-amber-400 dark:text-amber-300 dark:hover:text-black border border-amber-500/50 shadow-md cursor-pointer transition-all" />
          </Carousel>
        </div>

        {/* Bottom Footer: All 3 Verified Myfxbook Links Side-by-Side */}
        <div className="pt-5 border-t border-amber-500/20 space-y-3">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-slate-600 dark:text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              Click below to verify any live audited account directly on{" "}
              <strong className="text-zinc-900 dark:text-white">
                Myfxbook
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PORTFOLIOS.map((portfolio) => {
              const isActive = activeKey === portfolio.key;
              return (
                <a
                  key={portfolio.key}
                  href={portfolio.myfxbookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                    isActive
                      ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:brightness-105"
                      : "bg-slate-100/90 dark:bg-[#14120B] text-zinc-800 dark:text-amber-200 border-amber-500/30 hover:border-amber-400 hover:bg-amber-500/15"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <ShieldCheck
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-black" : "text-emerald-500"
                      }`}
                    />
                    <span className="truncate">{portfolio.buttonLabel}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Myfxbook() {
  return (
    <section className="relative w-full overflow-hidden bg-[#FAF7F0] text-zinc-900 dark:bg-[#050507] dark:text-white py-10 md:py-12 transition-colors duration-300">
      {/* Subtle Cyber Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-35"
        style={{
          backgroundSize: "48px 48px",
          backgroundImage:
            "linear-gradient(to right, rgba(217, 119, 6, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 119, 6, 0.06) 1px, transparent 1px)",
        }}
      />

      {/* Ambient Top Center Gold Glow */}
      <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-2/3 h-36 bg-amber-500/10 blur-3xl rounded-full" />

      <div className="relative z-10 space-y-9 md:space-y-11">
        {/* Top Risk Calculator Block (Matched to max-w-6xl) */}
        <div className="container mx-auto px-4">
          <TradingRiskCalculator />
        </div>

        {/* Soft Full-Width Gold Divider Matching Bottom Border */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />

        {/* Gorgeous Balanced Verified Myfxbook Hub (Matched to max-w-6xl) */}
        <div className="container mx-auto px-4">
          <GorgeousPortfolioHub />
        </div>
      </div>

      {/* Bottom Subtle Gold Border */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />
    </section>
  );
}