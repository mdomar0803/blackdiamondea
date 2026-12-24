"use client";

import React, { useEffect, useState } from "react";

export default function ChristmasEffects() {
  const [snowflakes, setSnowflakes] = useState([]);

  useEffect(() => {
    // 1. স্নোফ্লেক তৈরি
    const flakeCount = 42;
    const flakes = Array.from({ length: flakeCount }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * -15,
      duration: 7 + Math.random() * 10,
      size: 3 + Math.random() * 6,
      opacity: 0.45 + Math.random() * 0.55,
    }));
    setSnowflakes(flakes);

    // 2. লেখার/হেডিংয়ের ওপর মাঝে মাঝে বরফ জমে আবার আস্তে আস্তে গলে যাওয়ার ইফেক্ট
    const targets = Array.from(document.querySelectorAll("h1, h2, h3"));
    if (targets.length === 0) return;

    const triggerSnowCover = () => {
      const randomEl = targets[Math.floor(Math.random() * targets.length)];
      if (!randomEl || randomEl.classList.contains("bd-snow-covered")) return;

      randomEl.classList.add("bd-snow-covered");
      setTimeout(() => {
        randomEl.classList.remove("bd-snow-covered");
      }, 4200); // ৪.২ সেকেন্ড পর বরফ গলে স্বাভাবিক হবে
    };

    const interval = setInterval(triggerSnowCover, 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <style>{`
        @keyframes bdSnowfall {
          0% {
            transform: translateY(-20px) translateX(0px) rotate(0deg);
          }
          50% {
            transform: translateY(50vh) translateX(20px) rotate(180deg);
          }
          100% {
            transform: translateY(108vh) translateX(-20px) rotate(360deg);
          }
        }

        @keyframes bdShimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        @keyframes bdTwinkle {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.25);
          }
        }

        @keyframes bdStarGlow {
          0%, 100% {
            filter: drop-shadow(0 0 6px #fde047);
            transform: scale(1);
          }
          50% {
            filter: drop-shadow(0 0 16px #f59e0b);
            transform: scale(1.12);
          }
        }

        /* লেখার ওপর বরফ জমে আবার গলে যাওয়ার CSS */
        .bd-snow-covered {
          position: relative;
          transition: all 1.2s ease-in-out !important;
          text-shadow:
            0 -3px 6px rgba(255, 255, 255, 0.92),
            0 0 14px rgba(186, 230, 253, 0.85) !important;
          filter: brightness(1.18);
        }

        .bd-snow-covered::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: -4px;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.95) 20%,
            rgba(224, 242, 254, 0.98) 50%,
            rgba(255, 255, 255, 0.95) 80%,
            transparent
          );
          filter: blur(1.5px);
          pointer-events: none;
          animation: bdMelt 4.2s ease-in-out forwards;
        }

        @keyframes bdMelt {
          0% {
            opacity: 0;
            transform: scaleY(0.2);
          }
          22% {
            opacity: 0.95;
            transform: scaleY(1.15);
          }
          70% {
            opacity: 0.85;
            transform: scaleY(1);
          }
          100% {
            opacity: 0;
            transform: scaleY(0.1);
          }
        }

        .bd-gift-shimmer {
          background-size: 200% 100%;
          animation: bdShimmer 3.2s linear infinite;
        }

        .bd-sparkle {
          animation: bdTwinkle 2s ease-in-out infinite;
        }

        .bd-tree-star {
          animation: bdStarGlow 2.4s ease-in-out infinite;
        }
      `}</style>

      {/* পুরো স্ক্রিনে হালকা তুষারপাত */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 99990,
          overflow: "hidden",
        }}
      >
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            style={{
              position: "absolute",
              top: "-15px",
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              borderRadius: "50%",
              backgroundColor: "#ffffff",
              opacity: flake.opacity,
              boxShadow: "0 0 8px rgba(255, 255, 255, 0.9)",
              animation: `bdSnowfall ${flake.duration}s linear ${flake.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* নিচে বাম কর্নারে ক্রিসমাস গাছ ও বড় চিকচিক গিফট বক্স */}
      <div
        title="Merry Christmas & Happy New Year!"
        style={{
          position: "fixed",
          bottom: "10px",
          left: "14px",
          zIndex: 99991,
          display: "flex",
          alignItems: "flex-end",
          gap: "6px",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {/* ক্রিসমাস ট্রি */}
        <div className="relative flex flex-col items-center -mr-3">
          {/* মাথার গোল্ডেন স্টার */}
          <span
            className="bd-tree-star"
            style={{
              fontSize: "24px",
              lineHeight: 1,
              marginBottom: "-8px",
              zIndex: 2,
            }}
          >
            ⭐
          </span>
          <svg width="92" height="122" viewBox="0 0 92 122" fill="none">
            {/* গাছের পাতা (৩ লেয়ার) */}
            <polygon points="46,8 14,50 78,50" fill="#15803d" stroke="#22c55e" strokeWidth="1.5" />
            <polygon points="46,32 8,82 84,82" fill="#166534" stroke="#22c55e" strokeWidth="1.5" />
            <polygon points="46,56 4,108 88,108" fill="#14532d" stroke="#22c55e" strokeWidth="1.5" />
            {/* গাছের কাণ্ড */}
            <rect x="38" y="108" width="16" height="14" rx="2" fill="#78350f" />
            {/* হালকা তুষারের রেখা */}
            <path d="M22 44 Q34 52 46 44 Q58 52 70 44" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
            <path d="M14 76 Q30 85 46 76 Q62 85 78 76" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
            {/* জ্বলজ্বল করা আলোর বল */}
            <circle cx="46" cy="30" r="3.5" fill="#fde047" className="bd-sparkle" />
            <circle cx="30" cy="44" r="3.5" fill="#fb7185" className="bd-sparkle" style={{ animationDelay: "0.4s" }} />
            <circle cx="62" cy="44" r="3.5" fill="#38bdf8" className="bd-sparkle" style={{ animationDelay: "0.8s" }} />
            <circle cx="28" cy="70" r="4" fill="#fde047" className="bd-sparkle" style={{ animationDelay: "1.1s" }} />
            <circle cx="46" cy="66" r="4" fill="#f43f5e" className="bd-sparkle" style={{ animationDelay: "0.2s" }} />
            <circle cx="64" cy="72" r="4" fill="#a855f7" className="bd-sparkle" style={{ animationDelay: "1.5s" }} />
            <circle cx="22" cy="96" r="4.2" fill="#38bdf8" className="bd-sparkle" style={{ animationDelay: "0.6s" }} />
            <circle cx="46" cy="94" r="4.5" fill="#fde047" className="bd-sparkle" style={{ animationDelay: "1.3s" }} />
            <circle cx="70" cy="96" r="4.2" fill="#fb7185" className="bd-sparkle" style={{ animationDelay: "0.9s" }} />
          </svg>
        </div>

        {/* বড় গিফট বক্স ১: লাল ও সোনালী চিকচিক */}
        <div
          className="bd-gift-shimmer relative h-16 w-16 rounded-xl border-2 border-amber-300 shadow-[0_0_22px_rgba(244,63,94,0.65)]"
          style={{
            backgroundImage:
              "linear-gradient(120deg, #be123c 0%, #f43f5e 40%, #ffe4e6 50%, #f43f5e 60%, #9f1239 100%)",
          }}
        >
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3.5 bg-gradient-to-b from-amber-200 via-amber-400 to-yellow-600" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3.5 bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-600" />
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-2xl leading-none drop-shadow">
            🎀
          </span>
          <span className="bd-sparkle absolute -top-2 -right-2 text-sm">✨</span>
        </div>

        {/* বড় গিফট বক্স ২: সবুজ ও লাল-গোল্ডেন চিকচিক */}
        <div
          className="bd-gift-shimmer relative h-13 w-13 rounded-lg border-2 border-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.6)]"
          style={{
            height: "52px",
            width: "52px",
            backgroundImage:
              "linear-gradient(120deg, #047857 0%, #10b981 40%, #d1fae5 50%, #10b981 60%, #065f46 100%)",
          }}
        >
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-gradient-to-b from-rose-300 via-rose-500 to-red-700" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 bg-gradient-to-r from-rose-300 via-rose-500 to-red-700" />
          <span className="bd-sparkle absolute -top-3 left-1/2 -translate-x-1/2 text-base" style={{ animationDelay: "0.7s" }}>
            ⭐
          </span>
        </div>

        {/* গিফট বক্স ৩: গোল্ডেন চিকচিক */}
        <div
          className="bd-gift-shimmer relative rounded-lg border-2 border-yellow-100 shadow-[0_0_20px_rgba(251,191,36,0.75)]"
          style={{
            height: "42px",
            width: "42px",
            backgroundImage:
              "linear-gradient(120deg, #b45309 0%, #fbbf24 40%, #fef9c3 50%, #fbbf24 60%, #92400e 100%)",
          }}
        >
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2.5 bg-rose-600" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2.5 bg-rose-600" />
          <span className="bd-sparkle absolute -top-3 -right-1 text-sm" style={{ animationDelay: "1.2s" }}>
            ✨
          </span>
        </div>
      </div>
    </>
  );
}