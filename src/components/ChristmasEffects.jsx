"use client";

import React, { useEffect, useRef } from "react";

export default function ChristmasEffects() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // তুষারকণা আটকে থাকার জন্য পেজের হেডিং ও বাটনগুলোর পজিশন সংগ্রহ
    let ledges = [];
    const updateLedges = () => {
      const elements = Array.from(
        document.querySelectorAll("h1, h2, h3, button, .bd-snow-ledge")
      );
      ledges = elements
        .map((el, idx) => {
          const rect = el.getBoundingClientRect();
          if (
            rect.width < 40 ||
            rect.height < 14 ||
            rect.bottom < 0 ||
            rect.top > height
          ) {
            return null;
          }
          return {
            id: idx,
            left: rect.left + 4,
            right: rect.right - 4,
            top: rect.top,
          };
        })
        .filter(Boolean);
    };

    updateLedges();
    window.addEventListener("scroll", updateLedges, { passive: true });
    const ledgeTimer = window.setInterval(updateLedges, 2200);

    // ৯৫টি ছোট ও সূক্ষ্ম তুষারকণা
    const flakeCount = 95;
    const createFlake = (randomY = false) => {
      const r = 1.2 + Math.random() * 1.9; // আরও ছোট সাইজ
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10 - Math.random() * 40,
        r,
        baseR: r,
        vx: (Math.random() - 0.5) * 0.65,
        vy: 0.8 + Math.random() * 1.25,
        opacity: 0.4 + Math.random() * 0.55,
        baseOpacity: 0.4 + Math.random() * 0.55,
        stuck: false,
        stuckAt: 0,
        melting: false,
        ledgeId: null,
        wobble: Math.random() * Math.PI * 2,
      };
    };

    const flakes = Array.from({ length: flakeCount }, () => createFlake(true));

    let rafId = 0;
    const render = (now) => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        if (!f.stuck) {
          f.wobble += 0.03;
          f.x += f.vx + Math.sin(f.wobble) * 0.4;
          f.y += f.vy;

          // কোনো লেখার বা বাটনের ওপর পড়ে আটকে যাওয়ার চেক
          for (const ledge of ledges) {
            if (
              f.x >= ledge.left &&
              f.x <= ledge.right &&
              f.y >= ledge.top - f.r &&
              f.y <= ledge.top + 5
            ) {
              f.stuck = true;
              f.stuckAt = now;
              f.melting = false;
              f.y = ledge.top - f.r + 1;
              f.ledgeId = ledge.id;
              break;
            }
          }
        } else {
          const ledge = ledges.find((l) => l.id === f.ledgeId);
          if (!ledge) {
            f.stuck = false;
            f.ledgeId = null;
          } else {
            f.y = ledge.top - f.r + 1;
            const stuckDuration = now - f.stuckAt;

            // ১০ সেকেন্ড (10000ms) পর আস্তে আস্তে গলতে শুরু করবে
            if (stuckDuration >= 10000) {
              f.melting = true;
            }

            if (f.melting) {
              f.opacity -= 0.008;
              f.r = Math.max(0.2, f.r - 0.012);
              // পুরো গলে গেলে নতুন করে ওপর থেকে পড়বে
              if (f.opacity <= 0.02) {
                Object.assign(f, createFlake(false));
                continue;
              }
            }
          }
        }

        // নিচে বা পাশে চলে গেলে নতুন করে ওপর থেকে পড়বে
        if (f.y > height + 12 || f.x < -20 || f.x > width + 20) {
          Object.assign(f, createFlake(false));
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, f.opacity);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(186, 230, 253, 0.85)";
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", updateLedges);
      window.clearInterval(ledgeTimer);
    };
  }, []);

  return (
    <>
      <style>{`
        @keyframes bdShimmer {
          0% { background-position: 180% 0; }
          100% { background-position: -180% 0; }
        }
        @keyframes bdTwinkle {
          0%,100% { opacity:.45; transform:scale(.78); }
          50% { opacity:1; transform:scale(1.3); }
        }
        @keyframes bdStarGlow {
          0%,100% { filter:drop-shadow(0 0 5px #facc15) drop-shadow(0 0 12px #f59e0b); transform:scale(1) rotate(-5deg); }
          50% { filter:drop-shadow(0 0 12px #fff7ae) drop-shadow(0 0 28px #facc15); transform:scale(1.2) rotate(5deg); }
        }
        @keyframes bdGrassSway {
          0%,100% { transform:rotate(-5deg) scaleY(1); }
          50% { transform:rotate(6deg) scaleY(1.04); }
        }
        @keyframes bdTreeSway {
          0%,100% { transform:rotate(-0.8deg); }
          50% { transform:rotate(1deg); }
        }
        @keyframes bdGiftFloat {
          0%,100% { transform:translateY(0); }
          50% { transform:translateY(-3px); }
        }
        .bd-gift-shimmer {
          background-size:220% 100%;
          animation:bdShimmer 4s ease-in-out infinite,bdGiftFloat 4.5s ease-in-out infinite;
          transform-style:preserve-3d;
        }
        .bd-sparkle { animation:bdTwinkle 2s ease-in-out infinite; }
        .bd-tree-star { animation:bdStarGlow 2.2s ease-in-out infinite; transform-origin:center; }
        .bd-tree-wrap { animation:bdTreeSway 5.5s ease-in-out infinite; transform-origin:50% 100%; }
        .bd-grass-blade { transform-origin:50% 100%; animation:bdGrassSway 2.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .bd-gift-shimmer,.bd-sparkle,.bd-tree-star,.bd-tree-wrap,.bd-grass-blade { animation:none !important; }
        }
      `}</style>

      {/* তুষারপাত ও ১০ সেকেন্ড পর গলে যাওয়ার Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 99990,
        }}
      />

      {/* Christmas scene: একদম বাম সাইডে গাছ (১/৩ বাইরে, ২/৩ ভেতরে), ৬টি গিফট বক্স ও ঘাস */}
      <div
        title="Merry Christmas & Happy New Year!"
        aria-label="Merry Christmas decoration"
        style={{
          position: "fixed",
          bottom: "8px",
          left: "0px",
          zIndex: 99991,
          display: "flex",
          alignItems: "flex-end",
          gap: "0px",
          pointerEvents: "none",
          userSelect: "none",
          isolation: "isolate",
          padding: "12px 12px 0 0",
          filter: "drop-shadow(0 7px 14px rgba(0,0,0,.28))",
        }}
      >
        {/* ক্রিসমাস ট্রি (এক-তৃতীয়াংশ স্ক্রিনের বাইরে, দুই-তৃতীয়াংশ ভেতরে) */}
        <div
          className="bd-tree-wrap"
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginLeft: "-11.5vh", // গাছের প্রায় ১/৩ অংশ স্ক্রিনের বাম পাশে মিশে থাকবে
            marginRight: "-18px",
            zIndex: 2,
          }}
        >
          <span
            className="bd-tree-star"
            style={{
              fontSize: "38px",
              lineHeight: 1,
              marginBottom: "-14px",
              zIndex: 4,
            }}
          >
            ⭐
          </span>
          <svg
            viewBox="0 0 112 142"
            fill="none"
            style={{
              height: "44vh",
              maxHeight: "48vh",
              minHeight: "220px",
              width: "auto",
              overflow: "visible",
            }}
          >
            <defs>
              <linearGradient id="bdTreeTop" x1="20" y1="10" x2="85" y2="58" gradientUnits="userSpaceOnUse">
                <stop stopColor="#34d399" />
                <stop offset=".48" stopColor="#15803d" />
                <stop offset="1" stopColor="#064e3b" />
              </linearGradient>
              <linearGradient id="bdTreeMid" x1="8" y1="38" x2="101" y2="98" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22c55e" />
                <stop offset=".5" stopColor="#166534" />
                <stop offset="1" stopColor="#052e16" />
              </linearGradient>
              <linearGradient id="bdTreeBottom" x1="2" y1="70" x2="108" y2="126" gradientUnits="userSpaceOnUse">
                <stop stopColor="#16a34a" />
                <stop offset=".5" stopColor="#14532d" />
                <stop offset="1" stopColor="#064e3b" />
              </linearGradient>
              <linearGradient id="bdSnowLine" x1="12" y1="0" x2="96" y2="0">
                <stop stopColor="#fff" />
                <stop offset=".5" stopColor="#bae6fd" />
                <stop offset="1" stopColor="#fff" />
              </linearGradient>
            </defs>
            <polygon points="56,5 23,51 89,51" fill="url(#bdTreeTop)" stroke="#4ade80" strokeWidth="1.5" />
            <polygon points="56,29 11,88 101,88" fill="url(#bdTreeMid)" stroke="#22c55e" strokeWidth="1.6" />
            <polygon points="56,55 3,124 109,124" fill="url(#bdTreeBottom)" stroke="#16a34a" strokeWidth="1.8" />
            <path d="M56 13L35 46M56 39L20 82M56 63L13 116" stroke="#86efac" strokeOpacity=".34" strokeWidth="2" strokeLinecap="round" />
            <path d="M56 13L77 46M56 39L92 82M56 63L99 116" stroke="#052e16" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
            <path d="M29 46Q42 53 55 46Q69 54 83 46" stroke="url(#bdSnowLine)" strokeWidth="4" strokeLinecap="round" />
            <path d="M18 79Q37 88 55 79Q75 88 94 79" stroke="url(#bdSnowLine)" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M10 113Q32 124 55 113Q79 124 102 113" stroke="url(#bdSnowLine)" strokeWidth="5" strokeLinecap="round" />
            <rect x="47" y="121" width="18" height="18" rx="3" fill="#78350f" stroke="#92400e" />
            <path d="M56 122V138" stroke="#b45309" strokeWidth="3" />
            <circle cx="56" cy="31" r="4" fill="#fde047" className="bd-sparkle" />
            <circle cx="39" cy="48" r="3.8" fill="#fb7185" className="bd-sparkle" style={{ animationDelay: ".4s" }} />
            <circle cx="73" cy="48" r="3.8" fill="#38bdf8" className="bd-sparkle" style={{ animationDelay: ".8s" }} />
            <circle cx="28" cy="72" r="4.2" fill="#fde047" className="bd-sparkle" style={{ animationDelay: "1.1s" }} />
            <circle cx="55" cy="65" r="4.3" fill="#f43f5e" className="bd-sparkle" style={{ animationDelay: ".2s" }} />
            <circle cx="82" cy="73" r="4.2" fill="#c084fc" className="bd-sparkle" style={{ animationDelay: "1.5s" }} />
            <circle cx="21" cy="101" r="4.3" fill="#38bdf8" className="bd-sparkle" style={{ animationDelay: ".6s" }} />
            <circle cx="55" cy="94" r="4.8" fill="#fde047" className="bd-sparkle" style={{ animationDelay: "1.3s" }} />
            <circle cx="89" cy="101" r="4.3" fill="#fb7185" className="bd-sparkle" style={{ animationDelay: ".9s" }} />
            <circle cx="42" cy="112" r="2.4" fill="#fff" opacity=".9" />
            <circle cx="70" cy="112" r="2.4" fill="#fff" opacity=".9" />
          </svg>
        </div>

        {/* ৬টি বড় ও কালারফুল গিফট বক্সের সেট */}
        <div style={{ position: "relative", width: "212px", height: "128px", marginBottom: "3px", zIndex: 3 }}>
          {/* ১. বড় লাল বক্স (নিচে বামে) */}
          <div className="bd-gift-shimmer" style={{ position: "absolute", left: 0, bottom: 0, width: 68, height: 57, border: "2px solid #fcd34d", borderRadius: 10, backgroundImage: "linear-gradient(120deg,#9f1239 0%,#f43f5e 38%,#ffe4e6 50%,#e11d48 62%,#881337 100%)", boxShadow: "0 8px 16px rgba(127,29,29,.38),inset 0 2px 5px rgba(255,255,255,.45)" }}>
            <span style={{ position: "absolute", left: "42%", top: 0, bottom: 0, width: 12, background: "linear-gradient(90deg,#b45309,#fde68a,#f59e0b,#92400e)" }} />
            <span style={{ position: "absolute", left: 0, right: 0, top: "43%", height: 12, background: "linear-gradient(180deg,#fef3c7,#f59e0b,#92400e)" }} />
            <span style={{ position: "absolute", top: -19, left: "34%", fontSize: 25, filter: "drop-shadow(0 2px 2px rgba(0,0,0,.25))" }}>🎀</span>
            <span className="bd-sparkle" style={{ position: "absolute", right: -9, top: -9, fontSize: 16 }}>✨</span>
          </div>

          {/* ২. সবুজ বক্স (লাল বক্সের ওপর) */}
          <div className="bd-gift-shimmer" style={{ position: "absolute", left: 22, bottom: 52, width: 54, height: 42, border: "2px solid #a7f3d0", borderRadius: 8, backgroundImage: "linear-gradient(120deg,#065f46 0%,#10b981 38%,#d1fae5 50%,#059669 62%,#064e3b 100%)", boxShadow: "0 6px 13px rgba(6,78,59,.35),inset 0 2px 4px rgba(255,255,255,.4)", animationDelay: ".5s" }}>
            <span style={{ position: "absolute", left: "43%", top: 0, bottom: 0, width: 9, background: "linear-gradient(90deg,#be123c,#fda4af,#e11d48)" }} />
            <span style={{ position: "absolute", left: 0, right: 0, top: "42%", height: 9, background: "linear-gradient(180deg,#fda4af,#e11d48,#881337)" }} />
            <span className="bd-sparkle" style={{ position: "absolute", top: -17, left: "38%", fontSize: 17, animationDelay: ".7s" }}>⭐</span>
          </div>

          {/* ৩. গোল্ডেন বক্স (মাঝখানে নিচে) */}
          <div className="bd-gift-shimmer" style={{ position: "absolute", left: 66, bottom: 0, width: 56, height: 48, border: "2px solid #fef3c7", borderRadius: 9, backgroundImage: "linear-gradient(120deg,#92400e 0%,#fbbf24 38%,#fef9c3 50%,#f59e0b 62%,#78350f 100%)", boxShadow: "0 6px 14px rgba(120,53,15,.35),inset 0 2px 4px rgba(255,255,255,.5)", animationDelay: "1s" }}>
            <span style={{ position: "absolute", left: "42%", top: 0, bottom: 0, width: 9, background: "linear-gradient(90deg,#be123c,#fda4af,#9f1239)" }} />
            <span style={{ position: "absolute", left: 0, right: 0, top: "42%", height: 9, background: "linear-gradient(180deg,#fda4af,#e11d48,#881337)" }} />
            <span className="bd-sparkle" style={{ position: "absolute", right: -7, top: -14, fontSize: 14, animationDelay: "1.2s" }}>✨</span>
          </div>

          {/* ৪. নীল বক্স (মাঝখানে ওপরে) */}
          <div className="bd-gift-shimmer" style={{ position: "absolute", left: 82, bottom: 44, width: 46, height: 38, border: "2px solid #bae6fd", borderRadius: 8, backgroundImage: "linear-gradient(120deg,#0369a1 0%,#38bdf8 38%,#e0f2fe 50%,#0284c7 62%,#0c4a6e 100%)", boxShadow: "0 6px 13px rgba(3,105,161,.35),inset 0 2px 4px rgba(255,255,255,.45)", animationDelay: ".8s" }}>
            <span style={{ position: "absolute", left: "42%", top: 0, bottom: 0, width: 8, background: "linear-gradient(90deg,#b45309,#fde68a,#f59e0b)" }} />
            <span style={{ position: "absolute", left: 0, right: 0, top: "42%", height: 8, background: "linear-gradient(180deg,#fef3c7,#f59e0b,#92400e)" }} />
          </div>

          {/* ৫. বেগুনি বক্স (ডানে নিচে) */}
          <div className="bd-gift-shimmer" style={{ position: "absolute", left: 120, bottom: 0, width: 52, height: 44, border: "2px solid #e9d5ff", borderRadius: 8, backgroundImage: "linear-gradient(120deg,#6b21a8 0%,#a855f7 38%,#f3e8ff 50%,#9333ea 62%,#4c1d95 100%)", boxShadow: "0 6px 14px rgba(88,28,135,.35),inset 0 2px 4px rgba(255,255,255,.45)", animationDelay: "1.4s" }}>
            <span style={{ position: "absolute", left: "42%", top: 0, bottom: 0, width: 8, background: "linear-gradient(90deg,#fef08a,#facc15,#ca8a04)" }} />
            <span style={{ position: "absolute", left: 0, right: 0, top: "42%", height: 8, background: "linear-gradient(180deg,#fef08a,#facc15,#ca8a04)" }} />
            <span className="bd-sparkle" style={{ position: "absolute", top: -15, left: "34%", fontSize: 16, animationDelay: ".3s" }}>✨</span>
          </div>

          {/* ৬. ছোট রোজ বক্স (একদম ডানে) */}
          <div className="bd-gift-shimmer" style={{ position: "absolute", left: 166, bottom: 0, width: 42, height: 34, border: "2px solid #fecdd3", borderRadius: 7, backgroundImage: "linear-gradient(120deg,#9d174d 0%,#f472b6 38%,#fce7f3 50%,#db2777 62%,#831843 100%)", boxShadow: "0 6px 12px rgba(157,23,77,.35),inset 0 2px 4px rgba(255,255,255,.45)", animationDelay: "1.8s" }}>
            <span style={{ position: "absolute", left: "42%", top: 0, bottom: 0, width: 7, background: "linear-gradient(90deg,#ffffff,#e0f2fe,#bae6fd)" }} />
            <span style={{ position: "absolute", left: 0, right: 0, top: "42%", height: 7, background: "linear-gradient(180deg,#ffffff,#e0f2fe,#bae6fd)" }} />
            <span className="bd-sparkle" style={{ position: "absolute", top: -14, right: -4, fontSize: 14, animationDelay: ".9s" }}>⭐</span>
          </div>
        </div>

        {/* বাতাসে দোল খাওয়া সবুজ ঘাস */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -2,
            right: -8,
            bottom: 0,
            height: 23,
            overflow: "hidden",
            zIndex: 4,
            pointerEvents: "none",
          }}
        >
          {Array.from({ length: 28 }).map((_, i) => (
            <span
              key={i}
              className="bd-grass-blade"
              style={{
                position: "absolute",
                left: `${i * 3.6}%`,
                bottom: -5,
                width: i % 3 === 0 ? "5px" : "4px",
                height: `${12 + (i % 5) * 3}px`,
                borderRadius: "100% 0 100% 0",
                background:
                  i % 3 === 0
                    ? "linear-gradient(0deg,#064e3b,#4ade80)"
                    : "linear-gradient(0deg,#065f46,#86efac)",
                animationDelay: `${i * 0.13}s`,
                opacity: 0.95,
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 7,
              borderRadius: "50%",
              background:
                "linear-gradient(90deg,#064e3b,#16a34a,#4ade80,#166534)",
              boxShadow: "0 -2px 7px rgba(74,222,128,.3)",
            }}
          />
        </div>
      </div>
    </>
  );
}