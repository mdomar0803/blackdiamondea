"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import BlackDiamondEaV9_eurusd_Fix__no_01 from "../../../public/assets/home/backtest-result/BlackDiamondEaV9_eurusd_Fix_ no 01.png";
import BlackDiamondEaV9_eurusd_Fix__no_02 from "../../../public/assets/home/backtest-result/BlackDiamondEaV9_eurusd_Per_no 02.png";
import BlackDiamondEaV9_eurusd_Fix__no_03 from "../../../public/assets/home/backtest-result/BlackDiamondEaV9_gbpusd_no 03.png";
import BlackDiamondEaV9_eurusd_Fix__no_04 from "../../../public/assets/home/backtest-result/BlackDiamondEaV9_usdjpy_no 04.png";
import BlackDiamondEaV9_eurusd_Fix__no_05 from "../../../public/assets/home/backtest-result/BlackDiamondEaV9_usdchf_no 05.png";
import BlackDiamondEaV9_eurusd_Fix__no_06 from "../../../public/assets/home/backtest-result/BlackDiamondEaV9_audusd_no 06.png";
import PerformanceCover from "../../../public/assets/home/backtest-result/blackdiamond back test result.webp";
import { X, ChevronLeft, ChevronRight, Award, ZoomIn, RotateCw } from "lucide-react";

export default function BacktestResult() {
  const [activeIndex, setActiveIndex] = useState(null);
  const [flippedMap, setFlippedMap] = useState({});
  const sectionRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 500, y: 300 });
  const [isHovered, setIsHovered] = useState(false);

  const backtestCards = [
    {
      id: 1,
      cover: PerformanceCover,
      result: BlackDiamondEaV9_eurusd_Fix__no_01,
      alt: "EURUSD Fix Result 1",
      label: "EURUSD • Fix Lot",
      tag: "Fix Mode",
    },
    {
      id: 2,
      cover: PerformanceCover,
      result: BlackDiamondEaV9_eurusd_Fix__no_02,
      alt: "EURUSD Per Result 2",
      label: "EURUSD • Auto Risk",
      tag: "Risk %",
    },
    {
      id: 3,
      cover: PerformanceCover,
      result: BlackDiamondEaV9_eurusd_Fix__no_03,
      alt: "GBPUSD Result 3",
      label: "GBPUSD • 99% Quality",
      tag: "Tick Data",
    },
    {
      id: 4,
      cover: PerformanceCover,
      result: BlackDiamondEaV9_eurusd_Fix__no_04,
      alt: "USDJPY Result 4",
      label: "USDJPY • 99% Quality",
      tag: "Tick Data",
    },
    {
      id: 5,
      cover: PerformanceCover,
      result: BlackDiamondEaV9_eurusd_Fix__no_05,
      alt: "USDCHF Result 5",
      label: "USDCHF • 99% Quality",
      tag: "Tick Data",
    },
    {
      id: 6,
      cover: PerformanceCover,
      result: BlackDiamondEaV9_eurusd_Fix__no_06,
      alt: "AUDUSD Result 6",
      label: "AUDUSD • 99% Quality",
      tag: "Tick Data",
    },
  ];

  const handleCardClick = (id) => {
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMouseMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const showNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % backtestCards.length);
  };

  const showPrev = (e) => {
    e.stopPropagation();
    setActiveIndex(
      (prev) => (prev - 1 + backtestCards.length) % backtestCards.length
    );
  };

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight")
        setActiveIndex((prev) => (prev + 1) % backtestCards.length);
      if (e.key === "ArrowLeft")
        setActiveIndex(
          (prev) => (prev - 1 + backtestCards.length) % backtestCards.length
        );
      if (e.key === "Escape") setActiveIndex(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, backtestCards.length]);

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full overflow-hidden bg-[#FAF7F0] text-zinc-900 dark:bg-[#050507] dark:text-white py-8 md:py-10 transition-colors duration-300"
    >
      {/* Subtle Background Image */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          src={PerformanceCover}
          alt="Backtest Background"
          fill
          className="object-cover object-center opacity-10 dark:opacity-15 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F0]/90 via-[#FAF7F0]/75 to-[#FAF7F0]/95 dark:from-[#050507]/90 dark:via-[#050507]/75 dark:to-[#050507]/95" />
      </div>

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

      <div className="container relative z-10 mx-auto px-4 space-y-6 lg:space-y-7">
        {/* Compact Single-Line Header */}
        <div className="max-w-3xl mx-auto text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100/90 dark:bg-amber-500/10 border border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.16)]">
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-900 dark:text-amber-300">
              Real Tick Modeling
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            BlackDiamond Special EA V9.5{" "}
            <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-amber-400 dark:to-yellow-500 bg-clip-text text-transparent">
              • 99.9% Backtest
            </span>
          </h2>
        </div>

        {/* Modern Compact 3D Flip Cards Grid (Hover on Desktop + Click Flip on Mobile) */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {backtestCards.map((card, index) => {
            const isFlipped = !!flippedMap[card.id];

            return (
              <div key={card.id} className="w-full">
                <div
                  onClick={() => handleCardClick(card.id)}
                  className="group h-52 sm:h-56 w-full perspective-[1000px] cursor-pointer"
                >
                  <div
                    className={`relative h-full w-full transition-all duration-700 transform-3d group-hover:transform-[rotateY(180deg)] ${
                      isFlipped ? "transform-[rotateY(180deg)]" : ""
                    }`}
                  >
                    {/* Front Side */}
                    <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-md dark:shadow-[0_10px_28px_rgba(0,0,0,0.75)] backface-hidden border border-amber-500/45 dark:border-amber-400/35 bg-white dark:bg-[#0B0B10]">
                      <Image
                        src={card.cover}
                        alt="Performance Cover"
                        fill
                        className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />

                      {/* Top Modern Badge */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 backdrop-blur-md border border-amber-300/40 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                          {card.tag}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[10px] font-semibold text-zinc-200">
                          <RotateCw className="w-2.5 h-2.5 text-amber-400" />
                          Flip
                        </span>
                      </div>

                      {/* Bottom Compact Label */}
                      <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-xl bg-black/75 backdrop-blur-md border border-amber-400/30 flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                          {card.label}
                        </span>
                        <span className="text-[11px] font-bold text-amber-300">
                          Preview →
                        </span>
                      </div>
                    </div>

                    {/* Back Side */}
                    <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-[0_0_28px_rgba(245,158,11,0.28)] border border-amber-400/70 transform-[rotateY(180deg)] backface-hidden bg-[#0B0B10]">
                      <div
                        className="relative w-full h-full cursor-zoom-in"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(index);
                        }}
                      >
                        <Image
                          src={card.result}
                          alt={card.alt}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex items-end justify-between p-3">
                          <span className="text-xs font-bold text-amber-200 truncate pr-2">
                            {card.label}
                          </span>
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-black font-extrabold text-[11px] shadow-md shrink-0">
                            <ZoomIn className="w-3.5 h-3.5" />
                            Zoom
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Subtle Gold Border */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />

      {/* FULL SCREEN SLIDER LIGHTBOX */}
      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-between bg-black/92 backdrop-blur-md p-4 md:p-10 cursor-zoom-out select-none"
          onClick={() => setActiveIndex(null)}
        >
          {/* Close Button */}
          <button
            className="absolute top-6 right-6 text-amber-300 hover:text-black bg-amber-500/20 hover:bg-amber-400 border border-amber-400/50 p-2.5 rounded-full transition-all cursor-pointer z-50"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(null);
            }}
          >
            <X className="size-6" />
          </button>

          {/* Left Sliding Button */}
          <button
            className="text-amber-300 hover:text-black bg-zinc-900/90 hover:bg-amber-400 border border-amber-400/40 p-3 rounded-full transition-all cursor-pointer ml-2 md:ml-4 z-50"
            onClick={showPrev}
          >
            <ChevronLeft className="size-6 md:size-8" />
          </button>

          {/* Main Active Slide Image Container */}
          <div
            className="relative w-full h-full max-w-4xl max-h-[80vh] mx-4 rounded-2xl border border-amber-400/40 bg-[#0B0B10]/90 p-2 shadow-[0_0_50px_rgba(245,158,11,0.25)] transition-all duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={backtestCards[activeIndex].result}
              alt={backtestCards[activeIndex].alt}
              fill
              className="object-contain rounded-xl p-2"
              priority
            />

            {/* Image Counter */}
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-zinc-900/90 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold">
              {backtestCards[activeIndex].label} ({activeIndex + 1} /{" "}
              {backtestCards.length})
            </div>
          </div>

          {/* Right Sliding Button */}
          <button
            className="text-amber-300 hover:text-black bg-zinc-900/90 hover:bg-amber-400 border border-amber-400/40 p-3 rounded-full transition-all cursor-pointer mr-2 md:mr-4 z-50"
            onClick={showNext}
          >
            <ChevronRight className="size-6 md:size-8" />
          </button>
        </div>
      )}
    </section>
  );
}