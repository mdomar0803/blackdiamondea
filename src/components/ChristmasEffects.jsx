"use client";

import React, { useEffect, useState } from "react";

export default function ChristmasEffects() {
  const [snowflakes, setSnowflakes] = useState([]);

  useEffect(() => {
    const flakeCount = 75;
    const flakes = Array.from({ length: flakeCount }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * -22,
      duration: 9 + Math.random() * 13,
      size: 2 + Math.random() * 5,
      opacity: 0.35 + Math.random() * 0.6,
      drift: 18 + Math.random() * 55,
    }));
    setSnowflakes(flakes);

    const targets = Array.from(document.querySelectorAll("h1, h2, h3"));
    if (targets.length === 0) return;

    const triggerSnowCover = () => {
      const available = targets.filter((el) => !el.classList.contains("bd-snow-covered"));
      if (!available.length) return;
      const randomEl = available[Math.floor(Math.random() * available.length)];
      randomEl.classList.add("bd-snow-covered");
      window.setTimeout(() => randomEl.classList.remove("bd-snow-covered"), 4200);
    };

    const interval = window.setInterval(triggerSnowCover, 4200);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <>
      <style>{`
        @keyframes bdSnowfall {
          0% { transform: translate3d(0,-8vh,0) rotate(0deg); }
          25% { transform: translate3d(18px,25vh,0) rotate(90deg); }
          50% { transform: translate3d(-12px,52vh,0) rotate(180deg); }
          75% { transform: translate3d(22px,78vh,0) rotate(270deg); }
          100% { transform: translate3d(-8px,112vh,0) rotate(360deg); }
        }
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
          50% { filter:drop-shadow(0 0 10px #fff7ae) drop-shadow(0 0 25px #facc15); transform:scale(1.2) rotate(5deg); }
        }
        @keyframes bdGrassSway {
          0%,100% { transform:rotate(-5deg) scaleY(1); }
          50% { transform:rotate(6deg) scaleY(1.04); }
        }
        @keyframes bdTreeSway {
          0%,100% { transform:rotate(-1deg); }
          50% { transform:rotate(1.2deg); }
        }
        @keyframes bdGiftFloat {
          0%,100% { transform:translateY(0); }
          50% { transform:translateY(-3px); }
        }
        @keyframes bdMelt {
          0% { opacity:0; transform:scaleY(.2); }
          22% { opacity:.95; transform:scaleY(1.15); }
          70% { opacity:.85; transform:scaleY(1); }
          100% { opacity:0; transform:scaleY(.1); }
        }
        .bd-snow-covered {
          position:relative;
          transition:all 1.2s ease-in-out !important;
          text-shadow:0 -3px 6px rgba(255,255,255,.92),0 0 14px rgba(186,230,253,.85) !important;
          filter:brightness(1.18);
        }
        .bd-snow-covered::after {
          content:""; position:absolute; left:0; right:0; top:-4px; height:8px;
          border-radius:999px;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,.95) 20%,rgba(224,242,254,.98) 50%,rgba(255,255,255,.95) 80%,transparent);
          filter:blur(1.5px); pointer-events:none; animation:bdMelt 4.2s ease-in-out forwards;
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

      {/* Soft, layered snowfall across the page */}
      <div aria-hidden="true" style={{ position:"fixed", inset:0, width:"100vw", height:"100vh", pointerEvents:"none", zIndex:99990, overflow:"hidden" }}>
        {snowflakes.map((flake) => (
          <span key={flake.id} style={{
            position:"absolute", top:"-8vh", left:`${flake.left}%`, width:`${flake.size}px`, height:`${flake.size}px`,
            borderRadius:"50%", backgroundColor:"#fff", opacity:flake.opacity,
            boxShadow:"0 0 7px rgba(255,255,255,.9),0 0 14px rgba(186,230,253,.45)",
            animation:`bdSnowfall ${flake.duration}s ease-in-out ${flake.delay}s infinite`,
          }} />
        ))}
      </div>

      {/* Christmas scene: tree, stacked presents and wind-swaying grass */}
      <div title="Merry Christmas & Happy New Year!" aria-label="Merry Christmas decoration" style={{
        position:"fixed", bottom:"10px", left:"14px", zIndex:99991, display:"flex", alignItems:"flex-end", gap:"0px",
        pointerEvents:"none", userSelect:"none", isolation:"isolate", padding:"12px 12px 0 4px",
        filter:"drop-shadow(0 7px 12px rgba(0,0,0,.22))",
      }}>
        {/* Christmas tree */}
        <div className="bd-tree-wrap" style={{ position:"relative", display:"flex", flexDirection:"column", alignItems:"center", marginRight:"-5px", zIndex:2 }}>
          <span className="bd-tree-star" style={{ fontSize:"30px", lineHeight:1, marginBottom:"-8px", zIndex:4 }}>⭐</span>
          <svg width="112" height="142" viewBox="0 0 112 142" fill="none" style={{ overflow:"visible" }}>
            <defs>
              <linearGradient id="bdTreeTop" x1="20" y1="10" x2="85" y2="58" gradientUnits="userSpaceOnUse"><stop stopColor="#34d399"/><stop offset=".48" stopColor="#15803d"/><stop offset="1" stopColor="#064e3b"/></linearGradient>
              <linearGradient id="bdTreeMid" x1="8" y1="38" x2="101" y2="98" gradientUnits="userSpaceOnUse"><stop stopColor="#22c55e"/><stop offset=".5" stopColor="#166534"/><stop offset="1" stopColor="#052e16"/></linearGradient>
              <linearGradient id="bdTreeBottom" x1="2" y1="70" x2="108" y2="126" gradientUnits="userSpaceOnUse"><stop stopColor="#16a34a"/><stop offset=".5" stopColor="#14532d"/><stop offset="1" stopColor="#064e3b"/></linearGradient>
              <linearGradient id="bdSnowLine" x1="12" y1="0" x2="96" y2="0"><stop stopColor="#fff"/><stop offset=".5" stopColor="#bae6fd"/><stop offset="1" stopColor="#fff"/></linearGradient>
            </defs>
            {/* layered, fuller evergreen branches */}
            <polygon points="56,5 23,51 89,51" fill="url(#bdTreeTop)" stroke="#4ade80" strokeWidth="1.5"/>
            <polygon points="56,29 11,88 101,88" fill="url(#bdTreeMid)" stroke="#22c55e" strokeWidth="1.6"/>
            <polygon points="56,55 3,124 109,124" fill="url(#bdTreeBottom)" stroke="#16a34a" strokeWidth="1.8"/>
            {/* branch highlights */}
            <path d="M56 13L35 46M56 39L20 82M56 63L13 116" stroke="#86efac" strokeOpacity=".34" strokeWidth="2" strokeLinecap="round"/>
            <path d="M56 13L77 46M56 39L92 82M56 63L99 116" stroke="#052e16" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round"/>
            {/* snow resting on the branches */}
            <path d="M29 46Q42 53 55 46Q69 54 83 46" stroke="url(#bdSnowLine)" strokeWidth="4" strokeLinecap="round"/>
            <path d="M18 79Q37 88 55 79Q75 88 94 79" stroke="url(#bdSnowLine)" strokeWidth="4.5" strokeLinecap="round"/>
            <path d="M10 113Q32 124 55 113Q79 124 102 113" stroke="url(#bdSnowLine)" strokeWidth="5" strokeLinecap="round"/>
            <rect x="47" y="121" width="18" height="18" rx="3" fill="#78350f" stroke="#92400e"/>
            <path d="M56 122V138" stroke="#b45309" strokeWidth="3"/>
            {/* colourful glowing ornaments */}
            <circle cx="56" cy="31" r="4" fill="#fde047" className="bd-sparkle"/><circle cx="39" cy="48" r="3.8" fill="#fb7185" className="bd-sparkle" style={{animationDelay:".4s"}}/><circle cx="73" cy="48" r="3.8" fill="#38bdf8" className="bd-sparkle" style={{animationDelay:".8s"}}/>
            <circle cx="28" cy="72" r="4.2" fill="#fde047" className="bd-sparkle" style={{animationDelay:"1.1s"}}/><circle cx="55" cy="65" r="4.3" fill="#f43f5e" className="bd-sparkle" style={{animationDelay:".2s"}}/><circle cx="82" cy="73" r="4.2" fill="#c084fc" className="bd-sparkle" style={{animationDelay:"1.5s"}}/>
            <circle cx="21" cy="101" r="4.3" fill="#38bdf8" className="bd-sparkle" style={{animationDelay:".6s"}}/><circle cx="55" cy="94" r="4.8" fill="#fde047" className="bd-sparkle" style={{animationDelay:"1.3s"}}/><circle cx="89" cy="101" r="4.3" fill="#fb7185" className="bd-sparkle" style={{animationDelay:".9s"}}/>
            <circle cx="42" cy="112" r="2.4" fill="#fff" opacity=".9"/><circle cx="70" cy="112" r="2.4" fill="#fff" opacity=".9"/>
          </svg>
        </div>

        {/* Gift stack: large red box at the base, green box above, gold box to the side */}
        <div style={{ position:"relative", width:"126px", height:"94px", marginLeft:"-2px", marginBottom:"3px" }}>
          {/* base red present */}
          <div className="bd-gift-shimmer" style={{ position:"absolute", left:8, bottom:0, width:68, height:57, border:"2px solid #fcd34d", borderRadius:10, backgroundImage:"linear-gradient(120deg,#9f1239 0%,#f43f5e 38%,#ffe4e6 50%,#e11d48 62%,#881337 100%)", boxShadow:"0 8px 16px rgba(127,29,29,.38),inset 0 2px 5px rgba(255,255,255,.45)" }}>
            <span style={{ position:"absolute", left:"42%", top:0, bottom:0, width:12, background:"linear-gradient(90deg,#b45309,#fde68a,#f59e0b,#92400e)" }}/>
            <span style={{ position:"absolute", left:0, right:0, top:"43%", height:12, background:"linear-gradient(180deg,#fef3c7,#f59e0b,#92400e)" }}/>
            <span style={{ position:"absolute", top:-19, left:"34%", fontSize:25, filter:"drop-shadow(0 2px 2px rgba(0,0,0,.25))" }}>🎀</span>
            <span className="bd-sparkle" style={{ position:"absolute", right:-9, top:-9, fontSize:16 }}>✨</span>
          </div>
          {/* green present stacked on the red one */}
          <div className="bd-gift-shimmer" style={{ position:"absolute", left:38, bottom:49, width:55, height:43, border:"2px solid #a7f3d0", borderRadius:8, backgroundImage:"linear-gradient(120deg,#065f46 0%,#10b981 38%,#d1fae5 50%,#059669 62%,#064e3b 100%)", boxShadow:"0 6px 13px rgba(6,78,59,.35),inset 0 2px 4px rgba(255,255,255,.4)", animationDelay:".5s" }}>
            <span style={{ position:"absolute", left:"43%", top:0, bottom:0, width:9, background:"linear-gradient(90deg,#be123c,#fda4af,#e11d48)" }}/>
            <span style={{ position:"absolute", left:0, right:0, top:"42%", height:9, background:"linear-gradient(180deg,#fda4af,#e11d48,#881337)" }}/>
            <span className="bd-sparkle" style={{ position:"absolute", top:-17, left:"40%", fontSize:17, animationDelay:".7s" }}>⭐</span>
          </div>
          {/* small golden present */}
          <div className="bd-gift-shimmer" style={{ position:"absolute", right:0, bottom:0, width:43, height:39, border:"2px solid #fef3c7", borderRadius:7, backgroundImage:"linear-gradient(120deg,#92400e 0%,#fbbf24 38%,#fef9c3 50%,#f59e0b 62%,#78350f 100%)", boxShadow:"0 6px 14px rgba(120,53,15,.35),inset 0 2px 4px rgba(255,255,255,.5)", animationDelay:"1s" }}>
            <span style={{ position:"absolute", left:"42%", top:0, bottom:0, width:8, background:"linear-gradient(90deg,#be123c,#fda4af,#9f1239)" }}/>
            <span style={{ position:"absolute", left:0, right:0, top:"42%", height:8, background:"linear-gradient(180deg,#fda4af,#e11d48,#881337)" }}/>
            <span className="bd-sparkle" style={{ position:"absolute", right:-7, top:-14, fontSize:14, animationDelay:"1.2s" }}>✨</span>
          </div>
        </div>

        {/* lush grass tufts, gently swaying in the breeze */}
        <div aria-hidden="true" style={{ position:"absolute", left:-2, right:-8, bottom:0, height:23, overflow:"hidden", zIndex:4, pointerEvents:"none" }}>
          {Array.from({length:19}).map((_,i)=>(
            <span key={i} className="bd-grass-blade" style={{ position:"absolute", left:`${i*5.3}%`, bottom:-5, width: i%3===0?"5px":"4px", height:`${12+(i%5)*3}px`, borderRadius:"100% 0 100% 0", background:i%3===0?"linear-gradient(0deg,#064e3b,#4ade80)":"linear-gradient(0deg,#065f46,#86efac)", animationDelay:`${i*.13}s`, opacity:.95 }}/>
          ))}
          <div style={{ position:"absolute", left:0, right:0, bottom:0, height:7, borderRadius:"50%", background:"linear-gradient(90deg,#064e3b,#16a34a,#4ade80,#166534)", boxShadow:"0 -2px 7px rgba(74,222,128,.3)" }}/>
        </div>
      </div>
    </>
  );
}
