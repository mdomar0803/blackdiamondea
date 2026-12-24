from pathlib import Path

content = r''' "use client";

import React, { useEffect, useState } from "react";

export default function ChristmasEffects() {
  const [snowflakes, setSnowflakes] = useState([]);

  useEffect(() => {
    const flakes = Array.from({ length: 110 }, (_, id) => ({
      id,
      left: Math.random() * 100,
      delay: Math.random() * -24,
      duration: 8 + Math.random() * 14,
      size: 2 + Math.random() * 6,
      opacity: 0.35 + Math.random() * 0.6,
      drift: 20 + Math.random() * 70,
    }));
    setSnowflakes(flakes);

    const targets = Array.from(document.querySelectorAll("h1, h2, h3"));
    const triggerSnowCover = () => {
      const available = targets.filter((el) => !el.classList.contains("bd-snow-covered"));
      if (!available.length) return;
      const el = available[Math.floor(Math.random() * available.length)];
      el.classList.add("bd-snow-covered");
      window.setTimeout(() => el.classList.remove("bd-snow-covered"), 4200);
    };
    const interval = window.setInterval(triggerSnowCover, 4200);
    return () => window.clearInterval(interval);
  }, []);

  const gifts = [
    { x: "1%", bottom: "0%", w: "clamp(92px, 11vw, 150px)", h: "clamp(75px, 9vh, 112px)", color: "red", delay: "0s", bow: "🎀" },
    { x: "17%", bottom: "0%", w: "clamp(100px, 12vw, 164px)", h: "clamp(88px, 11vh, 135px)", color: "gold", delay: ".6s", bow: "🎁" },
    { x: "39%", bottom: "0%", w: "clamp(90px, 10vw, 140px)", h: "clamp(70px, 8vh, 105px)", color: "green", delay: "1.1s", bow: "🎀" },
    { x: "61%", bottom: "0%", w: "clamp(105px, 12vw, 160px)", h: "clamp(92px, 11vh, 138px)", color: "red", delay: ".3s", bow: "🎁" },
    { x: "80%", bottom: "0%", w: "clamp(82px, 9vw, 125px)", h: "clamp(68px, 8vh, 100px)", color: "green", delay: "1.4s", bow: "🎀" },
    { x: "12%", bottom: "clamp(66px, 8vh, 105px)", w: "clamp(78px, 9vw, 122px)", h: "clamp(65px, 7vh, 92px)", color: "green", delay: ".9s", bow: "🎁" },
    { x: "65%", bottom: "clamp(72px, 9vh, 112px)", w: "clamp(88px, 10vw, 136px)", h: "clamp(70px, 8vh, 102px)", color: "gold", delay: "1.7s", bow: "🎀" },
  ];

  const palette = {
    red: { bg: "linear-gradient(135deg,#7f1029 0%,#e11d48 35%,#fff1f2 49%,#e11d48 62%,#881337 100%)", ribbon: "linear-gradient(90deg,#b45309,#fff0a6,#fbbf24,#92400e)", edge: "#fcd34d", shadow: "rgba(190,24,93,.42)" },
    green: { bg: "linear-gradient(135deg,#064e3b 0%,#059669 35%,#d1fae5 49%,#10b981 62%,#064e3b 100%)", ribbon: "linear-gradient(90deg,#9f1239,#fda4af,#e11d48,#881337)", edge: "#a7f3d0", shadow: "rgba(5,150,105,.4)" },
    gold: { bg: "linear-gradient(135deg,#78350f 0%,#d97706 35%,#fff7cc 49%,#fbbf24 62%,#78350f 100%)", ribbon: "linear-gradient(90deg,#991b1b,#fecaca,#dc2626,#7f1d1d)", edge: "#fef3c7", shadow: "rgba(217,119,6,.42)" },
  };

  return (
    <>
      <style>{`
        @keyframes bdSnowfall {
          0% { transform:translate3d(0,-8vh,0) rotate(0deg); }
          25% { transform:translate3d(24px,25vh,0) rotate(90deg); }
          50% { transform:translate3d(-18px,52vh,0) rotate(180deg); }
          75% { transform:translate3d(28px,78vh,0) rotate(270deg); }
          100% { transform:translate3d(-10px,112vh,0) rotate(360deg); }
        }
        @keyframes bdTwinkle {
          0%,100% { opacity:.45; transform:scale(.78); }
          50% { opacity:1; transform:scale(1.32); }
        }
        @keyframes bdStarGlow {
          0%,100% { filter:drop-shadow(0 0 7px #facc15) drop-shadow(0 0 18px #f59e0b); transform:scale(1) rotate(-6deg); }
          50% { filter:drop-shadow(0 0 16px #fff7ae) drop-shadow(0 0 36px #facc15); transform:scale(1.18) rotate(6deg); }
        }
        @keyframes bdTreeSway {
          0%,100% { transform:rotate(-.7deg); }
          50% { transform:rotate(.7deg); }
        }
        @keyframes bdGarlandGlow { 0%,100% { opacity:.55; } 50% { opacity:1; } }
        @keyframes bdGrassSway {
          0%,100% { transform:rotate(-7deg) scaleY(1); }
          50% { transform:rotate(8deg) scaleY(1.05); }
        }
        @keyframes bdGiftFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-5px); } }
        @keyframes bdShimmer { 0% { background-position:180% 0; } 100% { background-position:-180% 0; } }
        @keyframes bdMelt { 0%{opacity:0;transform:scaleY(.2)} 22%{opacity:.95;transform:scaleY(1.15)} 70%{opacity:.85;transform:scaleY(1)} 100%{opacity:0;transform:scaleY(.1)} }
        .bd-snow-covered { position:relative; transition:all 1.2s ease-in-out!important; text-shadow:0 -3px 6px rgba(255,255,255,.92),0 0 14px rgba(186,230,253,.85)!important; filter:brightness(1.18); }
        .bd-snow-covered::after { content:"";position:absolute;left:0;right:0;top:-4px;height:8px;border-radius:999px;background:linear-gradient(90deg,transparent,#fff 20%,#e0f2fe 50%,#fff 80%,transparent);filter:blur(1.5px);pointer-events:none;animation:bdMelt 4.2s ease-in-out forwards; }
        .bd-tree-wrap { animation:bdTreeSway 6s ease-in-out infinite; transform-origin:50% 100%; }
        .bd-tree-star { display:inline-block;animation:bdStarGlow 2.1s ease-in-out infinite;transform-origin:center; }
        .bd-ornament { transform-box:fill-box;transform-origin:50% 0%;animation:bdTwinkle 2.4s ease-in-out infinite; }
        .bd-garland { animation:bdGarlandGlow 2s ease-in-out infinite; }
        .bd-gift { background-size:220% 100%;animation:bdShimmer 4.2s ease-in-out infinite,bdGiftFloat 4.8s ease-in-out infinite; }
        .bd-grass-blade { transform-origin:50% 100%;animation:bdGrassSway 2.8s ease-in-out infinite; }
        @media (max-width:600px) {
          .bd-xmas-scene { left:0!important; bottom:4px!important; transform:scale(.82); transform-origin:bottom left; }
          .bd-xmas-tree { width:58vw!important; height:48vh!important; }
          .bd-gift-area { width:46vw!important; }
        }
        @media (prefers-reduced-motion:reduce) {
          .bd-tree-wrap,.bd-tree-star,.bd-ornament,.bd-garland,.bd-gift,.bd-grass-blade { animation:none!important; }
        }
      `}</style>

      <div aria-hidden="true" style={{ position:"fixed", inset:0, width:"100vw", height:"100vh", pointerEvents:"none", zIndex:99990, overflow:"hidden" }}>
        {snowflakes.map((flake) => (
          <span key={flake.id} style={{
            position:"absolute", top:"-8vh", left:`${flake.left}%`, width:`${flake.size}px`, height:`${flake.size}px`,
            borderRadius:"50%", background:"#fff", opacity:flake.opacity,
            boxShadow:"0 0 8px rgba(255,255,255,.95),0 0 16px rgba(186,230,253,.5)",
            animation:`bdSnowfall ${flake.duration}s ease-in-out ${flake.delay}s infinite`,
          }} />
        ))}
      </div>

      <div className="bd-xmas-scene" title="Merry Christmas & Happy New Year!" aria-label="Large decorated Christmas tree and seven gift boxes" style={{
        position:"fixed", left:"12px", bottom:"8px", zIndex:99991, width:"min( min(68vw, 900px), 900px )",
        height:"min(76vh, 760px)", display:"flex", alignItems:"flex-end", pointerEvents:"none",
        userSelect:"none", isolation:"isolate", filter:"drop-shadow(0 10px 18px rgba(0,0,0,.2))",
      }}>
        {/* Large three-tier Christmas tree: roughly half the viewport height */}
        <div className="bd-tree-wrap" style={{ position:"absolute", left:"4%", bottom:"clamp(105px, 14vh, 175px)", width:"min(47vw, 590px)", height:"min(57vh, 590px)", zIndex:2 }}>
          <span className="bd-tree-star" style={{ position:"absolute", top:"-5%", left:"45%", zIndex:8, fontSize:"clamp(48px, 6vw, 82px)", lineHeight:1 }}>🌟</span>
          <svg className="bd-xmas-tree" viewBox="0 0 440 560" width="100%" height="100%" style={{ overflow:"visible", position:"absolute", inset:0 }}>
            <defs>
              <linearGradient id="bdTier1" x1="80" y1="20" x2="350" y2="190" gradientUnits="userSpaceOnUse"><stop stopColor="#4ade80"/><stop offset=".45" stopColor="#15803d"/><stop offset="1" stopColor="#064e3b"/></linearGradient>
              <linearGradient id="bdTier2" x1="30" y1="150" x2="400" y2="360" gradientUnits="userSpaceOnUse"><stop stopColor="#22c55e"/><stop offset=".48" stopColor="#166534"/><stop offset="1" stopColor="#022c22"/></linearGradient>
              <linearGradient id="bdTier3" x1="0" y1="300" x2="440" y2="530" gradientUnits="userSpaceOnUse"><stop stopColor="#16a34a"/><stop offset=".5" stopColor="#14532d"/><stop offset="1" stopColor="#052e16"/></linearGradient>
              <linearGradient id="bdSnow" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff"/><stop offset=".5" stopColor="#bae6fd"/><stop offset="1" stopColor="#fff"/></linearGradient>
              <filter id="bdGlow"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            {/* Three distinct full, layered tiers */}
            <path d="M220 28 L122 174 Q220 194 318 174 Z" fill="url(#bdTier1)" stroke="#4ade80" strokeWidth="4"/>
            <path d="M220 118 L54 350 Q220 382 386 350 Z" fill="url(#bdTier2)" stroke="#22c55e" strokeWidth="4"/>
            <path d="M220 238 L8 520 Q220 556 432 520 Z" fill="url(#bdTier3)" stroke="#16a34a" strokeWidth="5"/>
            {/* Needle-like branch detail */}
            <g stroke="#86efac" strokeOpacity=".32" strokeWidth="3" strokeLinecap="round">
              <path d="M220 45L164 151M220 45L276 151M220 145L91 325M220 145L349 325M220 270L47 493M220 270L393 493"/>
              <path d="M220 80L190 145M220 80L250 145M220 190L145 322M220 190L295 322M220 320L105 500M220 320L335 500"/>
            </g>
            {/* Snow caps on all three tiers */}
            <path d="M130 163Q175 183 220 164Q265 184 310 163" stroke="url(#bdSnow)" strokeWidth="13" strokeLinecap="round" fill="none"/>
            <path d="M65 337Q140 366 220 337Q300 366 375 337" stroke="url(#bdSnow)" strokeWidth="16" strokeLinecap="round" fill="none"/>
            <path d="M18 504Q115 538 220 505Q325 538 422 504" stroke="url(#bdSnow)" strokeWidth="18" strokeLinecap="round" fill="none"/>
            {/* Flowing golden garlands */}
            <path className="bd-garland" d="M157 135Q220 190 283 135M93 278Q220 390 347 278M43 430Q220 555 397 430" fill="none" stroke="#facc15" strokeWidth="6" strokeLinecap="round" filter="url(#bdGlow)"/>
            <path d="M157 135Q220 190 283 135M93 278Q220 390 347 278M43 430Q220 555 397 430" fill="none" stroke="#fff7ae" strokeWidth="2" strokeDasharray="3 13" strokeLinecap="round"/>
            {/* Hanging baubles with visible strings */}
            <g stroke="#fef3c7" strokeWidth="2" fill="none">
              <path d="M170 100V126M268 100V126M116 226V255M220 220V250M325 226V255M75 382V414M160 398V430M278 398V430M365 382V414"/>
            </g>
            <g filter="url(#bdGlow)">
              <circle className="bd-ornament" cx="170" cy="133" r="12" fill="#ef4444"/>
              <circle className="bd-ornament" cx="268" cy="133" r="12" fill="#facc15" style={{animationDelay:".5s"}}/>
              <circle className="bd-ornament" cx="116" cy="263" r="14" fill="#38bdf8" style={{animationDelay:".8s"}}/>
              <circle className="bd-ornament" cx="220" cy="258" r="15" fill="#f43f5e" style={{animationDelay:"1.1s"}}/>
              <circle className="bd-ornament" cx="325" cy="263" r="14" fill="#c084fc" style={{animationDelay:".3s"}}/>
              <circle className="bd-ornament" cx="75" cy="421" r="15" fill="#facc15" style={{animationDelay:".7s"}}/>
              <circle className="bd-ornament" cx="160" cy="437" r="14" fill="#fb7185" style={{animationDelay:"1.4s"}}/>
              <circle className="bd-ornament" cx="278" cy="437" r="14" fill="#38bdf8" style={{animationDelay:".9s"}}/>
              <circle className="bd-ornament" cx="365" cy="421" r="15" fill="#facc15" style={{animationDelay:"1.2s"}}/>
            </g>
            {/* Extra hanging Christmas decorations */}
            <g fontSize="34" textAnchor="middle">
              <text x="215" y="190">❄</text>
              <text x="55" y="300">🔔</text>
              <text x="385" y="300">⭐</text>
              <text x="220" y="480">🎀</text>
              <text x="120" y="475">❄</text>
              <text x="320" y="475">❄</text>
            </g>
            <rect x="194" y="520" width="52" height="39" rx="5" fill="#78350f" stroke="#b45309" strokeWidth="3"/>
          </svg>
        </div>

        {/* Seven oversized, layered presents */}
        <div className="bd-gift-area" style={{ position:"absolute", left:"0%", bottom:"clamp(12px, 2vh, 24px)", width:"min(68vw, 850px)", height:"clamp(170px, 24vh, 260px)", zIndex:5 }}>
          {gifts.map((gift, index) => {
            const p = palette[gift.color];
            return (
              <div key={index} className="bd-gift" style={{
                position:"absolute", left:gift.x, bottom:gift.bottom, width:gift.w, height:gift.h,
                border:`3px solid ${p.edge}`, borderRadius:"12px",
                backgroundImage:p.bg, boxShadow:`0 12px 22px ${p.shadow}, inset 0 3px 8px rgba(255,255,255,.45), inset 0 -8px 12px rgba(0,0,0,.16)`,
                animationDelay:gift.delay, overflow:"visible",
              }}>
                <span style={{ position:"absolute", left:"42%", top:0, bottom:0, width:"16%", background:p.ribbon, boxShadow:"0 0 5px rgba(255,255,255,.35)" }}/>
                <span style={{ position:"absolute", left:0, right:0, top:"42%", height:"16%", background:p.ribbon, boxShadow:"0 0 5px rgba(255,255,255,.35)" }}/>
                <span style={{ position:"absolute", left:"28%", top:"-28px", fontSize:"clamp(25px, 3vw, 42px)", filter:"drop-shadow(0 3px 3px rgba(0,0,0,.35))" }}>{gift.bow}</span>
                <span className="bd-tree-star" style={{ position:"absolute", right:"-13px", top:"-17px", fontSize:"clamp(17px, 2vw, 26px)" }}>✨</span>
                <span style={{ position:"absolute", right:"8%", bottom:"8%", color:"rgba(255,255,255,.65)", fontSize:"clamp(13px,1.5vw,20px)" }}>✦</span>
              </div>
            );
          })}
        </div>

        {/* Wind-swaying grass and soft snow bank */}
        <div aria-hidden="true" style={{ position:"absolute", left:0, right:0, bottom:0, height:"clamp(28px, 5vh, 54px)", overflow:"hidden", zIndex:7, pointerEvents:"none" }}>
          {Array.from({length:35}).map((_, i) => (
            <span key={i} className="bd-grass-blade" style={{
              position:"absolute", left:`${i*2.9}%`, bottom:-7, width:i%3===0?"8px":"5px",
              height:`${18+(i%6)*5}px`, borderRadius:"100% 0 100% 0",
              background:i%3===0?"linear-gradient(0deg,#064e3b,#4ade80)":"linear-gradient(0deg,#065f46,#86efac)",
              animationDelay:`${i*.11}s`, opacity:.95,
            }}/>
          ))}
          <div style={{ position:"absolute", left:0, right:0, bottom:0, height:"15px", borderRadius:"50% 50% 0 0", background:"linear-gradient(180deg,#f0fdf4 0%,#dcfce7 25%,#16a34a 70%,#064e3b 100%)", boxShadow:"0 -4px 16px rgba(220,252,231,.6)" }}/>
        </div>
      </div>
    </>
  );
}
'''
# remove accidental leading space before directive
content = content.lstrip()
path = Path("/mnt/data/ChristmasEffects.jsx")
path.write_text(content, encoding="utf-8")
print(f"Created {path} ({path.stat().st_size} bytes)")
