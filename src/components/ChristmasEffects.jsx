"use client";

import React, { useEffect, useRef, useState } from "react";

/* ================= চালু/বন্ধ সুইচ (এখান থেকেই true / false করুন) ================= */
const SHOW_TREE = false;      // ক্রিসমাস ট্রি ও গিফট: চালু করতে true, বন্ধ করতে false
const SHOW_SNOW = true;       // তুষারপাত (বরফ): চালু করতে true, বন্ধ করতে false
const SHOW_NEW_YEAR = true;   // নিউ ইয়ার সাজ (3D ক্যালেন্ডার, আলোর মালা, কনফেটি, আতশবাজি): চালু করতে true, বন্ধ করতে false

// টেস্ট করার জন্য (দেখা শেষ হলে আগের মতো করে দেবেন)
const TEST_PARTY = false;     // true করলে ৩১ ডিসেম্বরের চিকচিক ও আতশবাজি এখনই দেখা যাবে
const TEST_MIDNIGHT = false;  // true করলে রাত ১২টার পরের দৃশ্য এখনই দেখা যাবে
const TEST_YEAR = 0;          // যেমন 2028 লিখলে 2028-এর রং ও সাজ দেখা যাবে, স্বাভাবিক অবস্থায় 0

/* ================= উৎসব কবে থেকে কবে ================= */
// ৩১ ডিসেম্বর (দিনের শুরু) থেকে চিকচিক ও আতশবাজি শুরু, জানুয়ারির এই তারিখ পর্যন্ত চলবে
const NEW_YEAR_LAST_DAY = 2;

/* ================= প্রতি বছরের থিম (সাল দেখে নিজে নিজে বদলায়) =================
   main/dark = ক্যালেন্ডারের রং, glow = আভা, lights = মালা/কনফেটি/আতশবাজির রং */
const YEAR_THEMES = [
  { main: "#1d4ed8", dark: "#0b1f66", glow: "#60a5fa", lights: ["#fde047", "#60a5fa", "#ffffff", "#f59e0b"] }, // নীল-সোনালি (2027)
  { main: "#be123c", dark: "#5f0820", glow: "#fb7185", lights: ["#fde047", "#fb7185", "#ffffff", "#f97316"] }, // লাল-সোনালি (2028)
  { main: "#047857", dark: "#022c22", glow: "#34d399", lights: ["#fde047", "#34d399", "#ffffff", "#22d3ee"] }, // পান্না সবুজ (2029)
  { main: "#7e22ce", dark: "#2e0a4f", glow: "#c084fc", lights: ["#f0abfc", "#a78bfa", "#ffffff", "#fde047"] }, // রাজকীয় বেগুনি (2030)
  { main: "#0e7490", dark: "#083344", glow: "#22d3ee", lights: ["#67e8f9", "#fde047", "#ffffff", "#f472b6"] }, // বরফ-ফিরোজা (2031)
  { main: "#c2410c", dark: "#561a05", glow: "#fb923c", lights: ["#fde047", "#fb923c", "#ffffff", "#f43f5e"] }, // কমলা আগুন (2032)
];
const themeFor = (year) => YEAR_THEMES[(((year - 2027) % YEAR_THEMES.length) + YEAR_THEMES.length) % YEAR_THEMES.length];

/* ================= সেটিংস (দরকার হলে এখান থেকে বদলান) ================= */
const MOBILE_BREAKPOINT = 768;
const SETTINGS = {
  desktop: {
    treeHeight: (vh) => Math.min(430, Math.max(260, vh * 0.6)),
    hidden: 0.12,
    flakes: 170,
  },
  mobile: {
    treeHeight: (vh) => Math.min(200, Math.max(130, vh * 0.25)),
    hidden: 0.16,
    flakes: 70,
  },
};
const SNOW_REST_MS = 10000;
const SNOW_MELT_MS = 4000;
const SCENE_Z = 9990;
const SNOW_Z = 99990;

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const makeCanvas = (w, h, dpr) => {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * dpr);
  c.height = Math.ceil(h * dpr);
  const g = c.getContext("2d");
  g.scale(dpr, dpr);
  return [c, g];
};

const TAU = Math.PI * 2;
const pad = (n) => String(n).padStart(2, "0");

/* ---------------- নিউ ইয়ার কাউন্টডাউন হেল্পার ---------------- */
function getNextYearState(now = new Date()) {
  if (TEST_YEAR || TEST_MIDNIGHT) {
    const real = realYearState(now);
    const targetYear = TEST_YEAR || real.targetYear;
    return TEST_MIDNIGHT
      ? { isNewYear: true, targetYear, days: 0, hours: 0, minutes: 0, seconds: 0 }
      : { ...real, targetYear };
  }
  return realYearState(now);
}

function realYearState(now) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  if (month === 0 && date <= NEW_YEAR_LAST_DAY) {
    return {
      isNewYear: true,
      targetYear: year,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const nextYear = year + 1;
  const targetMs = new Date(nextYear, 0, 1, 0, 0, 0).getTime();
  const diff = Math.max(0, targetMs - now.getTime());

  if (diff === 0) {
    return {
      isNewYear: true,
      targetYear: nextYear,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  return {
    isNewYear: false,
    targetYear: nextYear,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

// চিকচিক ও আতশবাজির সময় কিনা: ৩১ ডিসেম্বর থেকে ২ জানুয়ারি
function isPartyTime(state, now = new Date()) {
  return TEST_PARTY || state.isNewYear || (now.getMonth() === 11 && now.getDate() === 31);
}

/* ---------------- বরফের টুপি (ঝুরি সহ) ---------------- */
function SnowCap() {
  return (
    <svg className="ny-cap" viewBox="0 0 200 46" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="nyCapFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f1f8ff" />
          <stop offset="1" stopColor="#bfdbf7" />
        </linearGradient>
      </defs>
      <path
        fill="url(#nyCapFill)"
        d="M2 22 C2 10 16 12 24 8 C36 0 52 4 62 7 C76 1 96 0 110 6 C124 2 142 1 152 8 C168 3 198 8 198 22
           C196 28 190 26 187 26 L184 38 L181 26 C174 23 168 31 160 28 L156 45 L151 28 C142 24 134 30 126 27
           L123 36 L119 27 C108 22 98 33 86 27 L82 43 L77 27 C68 24 60 31 52 27 L49 35 L45 27 C36 23 28 32 20 27
           L17 40 L13 26 C9 25 3 28 2 22 Z"
      />
    </svg>
  );
}

/* ---------------- বরফে ঢাকা 3D সাল ---------------- */
function SnowYear({ year }) {
  const textProps = { x: 100, y: 62, textAnchor: "middle", className: "ny-year-text" };
  return (
    <svg className="ny-year bd-snow-ledge" viewBox="0 0 200 76" aria-hidden="true">
      <defs>
        <linearGradient id="nyGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="#fff7c2" />
          <stop offset="0.55" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <clipPath id="nyFrost">
          <path d="M0 0 H200 V23 Q190 30 180 23 T160 25 T140 22 T120 27 T100 22 T80 26 T60 21 T40 28 T20 22 T0 26 Z" />
        </clipPath>
      </defs>
      {SHOW_SNOW ? null : <title>{year}</title>}
      {[6, 5, 4, 3, 2, 1].map((d) => (
        <text key={d} {...textProps} x={100 + d * 0.7} y={62 + d} fill="#6b3408">
          {year}
        </text>
      ))}
      <text {...textProps} fill="url(#nyGold)" stroke="#fff3b0" strokeWidth="0.8">
        {year}
      </text>
      {SHOW_SNOW && (
        <text {...textProps} fill="#ffffff" stroke="#e0f2fe" strokeWidth="3.5" strokeLinejoin="round" clipPath="url(#nyFrost)">
          {year}
        </text>
      )}
    </svg>
  );
}

/* ---------------- ক্যালেন্ডারের এক একটা পাতা ---------------- */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function pageContent(kind, state, today) {
  if (state.isNewYear) {
    return kind === 1
      ? { head: `Welcome ${state.targetYear}`, big: "🎉", foot: "Best wishes to you" }
      : { head: `January ${state.targetYear}`, big: "Happy", foot: "New Year!", word: true };
  }
  if (kind === 1) {
    return { head: "Countdown", big: state.days, foot: state.days === 1 ? "day to go" : "days to go" };
  }
  if (kind === 2) {
    return { head: `January ${state.targetYear}`, big: 1, foot: "New Year's Day" };
  }
  return {
    head: `${MONTHS[today.getMonth()]} ${today.getFullYear()}`,
    big: today.getDate(),
    foot: WEEKDAYS[today.getDay()],
  };
}

function Page({ data }) {
  return (
    <>
      <div className="ny-head">{data.head}</div>
      <div className="ny-body">
        <span className={data.word ? "ny-big ny-word" : "ny-big"}>{data.big}</span>
        <span className="ny-foot">{data.foot}</span>
      </div>
    </>
  );
}

/* ---------------- 3D ডেস্ক ক্যালেন্ডার ---------------- */
function Calendar3D({ state }) {
  // turn.n = কত নম্বর পাতা চলছে
  const [turn, setTurn] = useState(0);
  const [closed, setClosed] = useState(false);
  const count = state.isNewYear ? 2 : 3;

  useEffect(() => {
    const timer = window.setInterval(() => setTurn((n) => n + 1), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const today = new Date();
  const current = pageContent(turn % count, state, today);
  const previous = turn > 0 ? pageContent((turn - 1) % count, state, today) : null;
  const theme = themeFor(state.targetYear);

  return (
    <div
      className={`ny-dock ${SHOW_TREE ? "ny-right" : "ny-left"}`}
      style={{ "--ny-main": theme.main, "--ny-dark": theme.dark, "--ny-glow": theme.glow }}
    >
      {closed ? (
        <button type="button" className="ny-mini" onClick={() => setClosed(false)} aria-label="Show New Year calendar">
          🎆 {state.targetYear}
        </button>
      ) : (
        <div className="ny-wrap">
          <button type="button" className="ny-close" onClick={() => setClosed(true)} aria-label="Hide New Year calendar">
            ×
          </button>
          <SnowYear year={state.targetYear} />
          <div className="ny-stage">
            <div className="ny-calendar">
              <div className="ny-layer ny-layer-3" />
              <div className="ny-layer ny-layer-2" />
              <div className="ny-layer ny-layer-1" />

              <div className="ny-page bd-snow-ledge">
                <Page data={current} />
              </div>

              {/* যে পাতাটা উল্টে যাচ্ছে */}
              {previous && (
                <div key={turn} className="ny-page ny-leaf" aria-hidden="true">
                  <Page data={previous} />
                </div>
              )}

              <span className="ny-ring ny-ring-l" />
              <span className="ny-ring ny-ring-r" />
              {SHOW_SNOW && <SnowCap />}
            </div>
          </div>

          {state.isNewYear ? (
            <div className="ny-banner">✨ Happy New Year {state.targetYear}! ✨</div>
          ) : (
            <div className="ny-timer" role="timer" aria-label={`Time left until ${state.targetYear}`}>
              {[
                [state.days, "Days"],
                [state.hours, "Hrs"],
                [state.minutes, "Min"],
                [state.seconds, "Sec"],
              ].map(([value, label]) => (
                <div key={label} className="ny-unit">
                  <b>{pad(value)}</b>
                  <small>{label}</small>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- গাছ ---------------- */
const halfWidthAt = (k) => 0.015 + 0.33 * Math.pow(k, 0.92);
const treeY = (k, T) => T * (0.12 + 0.76 * k);

function paintTree(g, cx, T) {
  const rand = seeded(20261225);
  const unit = T / 400;

  const trunk = g.createLinearGradient(cx - T * 0.045, 0, cx + T * 0.045, 0);
  trunk.addColorStop(0, "#3b2112");
  trunk.addColorStop(0.45, "#7a4a28");
  trunk.addColorStop(1, "#2a170c");
  g.fillStyle = trunk;
  g.fillRect(cx - T * 0.04, T * 0.82, T * 0.08, T * 0.13);

  g.fillStyle = "#062a1a";
  g.beginPath();
  g.moveTo(cx, treeY(0, T));
  g.lineTo(cx + T * 0.24, treeY(0.93, T));
  g.lineTo(cx - T * 0.24, treeY(0.93, T));
  g.fill();

  const shades = ["#0a3d24", "#0f5130", "#14653a", "#1c7a44", "#2b9156"];
  const needleBranch = (x0, y0, x1, y1, bend, light) => {
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 + bend;
    const length = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(8, Math.round(length / (2.6 * unit)));
    g.lineCap = "round";
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
      const dir = Math.atan2(y1 - y0, x1 - x0);
      for (const side of [-1, 1]) {
        const a = dir + side * (0.7 + rand() * 0.7);
        const len = (6 + rand() * 8) * unit * (1 - t * 0.35);
        const shade = Math.min(4, Math.floor(rand() * 3) + (side < 0 ? light : 0));
        g.strokeStyle = shades[shade];
        g.lineWidth = (1 + rand() * 0.8) * unit;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len + 2 * unit);
        g.stroke();
      }
    }
  };

  const tiers = 13;
  for (let tier = tiers; tier >= 1; tier--) {
    const k = tier / tiers;
    const y = treeY(k, T);
    const w = halfWidthAt(k) * T;
    const count = 5 + Math.round(k * 9);
    for (let i = 0; i < count; i++) {
      const f = (i / (count - 1)) * 2 - 1;
      const endX = cx + f * w * (0.9 + rand() * 0.18);
      const endY = y + (1 - Math.abs(f)) * T * 0.022 + rand() * T * 0.018;
      const startY = y - T * (0.075 + rand() * 0.02);
      needleBranch(cx + f * w * 0.12, startY, endX, endY, T * 0.012, tier < 6 ? 2 : 1);
      if (rand() < 0.42) {
        g.strokeStyle = "rgba(240,249,255,0.85)";
        g.lineWidth = (2.2 + rand() * 1.8) * unit;
        g.beginPath();
        g.moveTo(endX - f * 14 * unit, endY - 5 * unit);
        g.quadraticCurveTo(endX - f * 6 * unit, endY - 5 * unit, endX, endY - unit);
        g.stroke();
      }
    }
  }
  needleBranch(cx, treeY(0.1, T), cx, treeY(-0.02, T), 0, 2);

  const garland = (k0, k1, beads, color) => {
    const x0 = cx - halfWidthAt(k0) * T * 0.9;
    const x1 = cx + halfWidthAt(k1) * T * 0.9;
    const y0 = treeY(k0, T);
    const y1 = treeY(k1, T);
    const sag = T * 0.065;
    const total = Math.round(Math.abs(x1 - x0) / (beads * unit));
    for (let i = 0; i <= total; i++) {
      const t = i / total;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t * t * y1;
      if (color === "tinsel") {
        for (let j = 0; j < 7; j++) {
          const a = rand() * TAU;
          g.strokeStyle = ["#fde68a", "#f59e0b", "#fff7d1", "#d97706"][j % 4];
          g.lineWidth = 0.9 * unit;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(a) * 7 * unit, y + Math.sin(a) * 5 * unit);
          g.stroke();
        }
      } else {
        const bead = g.createRadialGradient(x - unit, y - unit, 0, x, y, 3.4 * unit);
        bead.addColorStop(0, "#ffffff");
        bead.addColorStop(1, color);
        g.fillStyle = bead;
        g.beginPath();
        g.arc(x, y, 3 * unit, 0, TAU);
        g.fill();
      }
    }
  };
  garland(0.22, 0.36, 3, "tinsel");
  garland(0.56, 0.42, 7, "#dc2626");
  garland(0.63, 0.82, 3, "tinsel");
  garland(0.93, 0.76, 7, "#cbd5e1");
}

const ORNAMENTS = [
  ["ball", 0.2, -0.2, "#dc2626"], ["ball", 0.27, 0.55, "#eab308"],
  ["bell", 0.36, -0.62, "#f59e0b"], ["ball", 0.4, 0.1, "#2563eb"],
  ["cane", 0.47, 0.66, ""], ["ball", 0.52, -0.34, "#eab308"],
  ["bow", 0.55, 0.3, "#dc2626"], ["ball", 0.66, -0.74, "#94a3b8"],
  ["ball", 0.67, 0.72, "#dc2626"], ["stocking", 0.7, -0.16, "#b91c1c"],
  ["ball", 0.73, 0.28, "#9333ea"], ["cane", 0.79, -0.54, ""],
  ["bell", 0.86, 0.54, "#f59e0b"], ["ball", 0.87, -0.3, "#2563eb"],
  ["ball", 0.91, 0.84, "#eab308"], ["ball", 0.92, -0.86, "#dc2626"],
  ["bow", 0.86, 0.06, "#eab308"],
];

function drawOrnament(g, type, x, y, s, color, swing) {
  g.save();
  g.translate(x, y - s * 1.4);
  g.rotate(swing);
  g.strokeStyle = "rgba(253,230,138,0.9)";
  g.lineWidth = Math.max(0.7, s * 0.09);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, s * 0.6);
  g.stroke();
  g.translate(0, s * 1.4);
  const shine = (r) => {
    const fill = g.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.05, 0, 0, r * 1.15);
    fill.addColorStop(0, "#ffffff");
    fill.addColorStop(0.28, color);
    fill.addColorStop(1, "#1c0a0a");
    return fill;
  };
  if (type === "ball") {
    g.fillStyle = shine(s);
    g.beginPath();
    g.arc(0, 0, s, 0, TAU);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.5)";
    g.beginPath();
    g.ellipse(0, s * 0.1, s * 0.95, s * 0.3, 0, 0.1, Math.PI - 0.1);
    g.stroke();
    g.fillStyle = "#fcd34d";
    g.fillRect(-s * 0.3, -s * 1.25, s * 0.6, s * 0.36);
  } else if (type === "bell") {
    g.fillStyle = shine(s * 1.2);
    g.beginPath();
    g.moveTo(-s, s * 0.7);
    g.quadraticCurveTo(-s * 0.65, s * 0.4, -s * 0.6, -s * 0.2);
    g.bezierCurveTo(-s * 0.55, -s * 1.3, s * 0.55, -s * 1.3, s * 0.6, -s * 0.2);
    g.quadraticCurveTo(s * 0.65, s * 0.4, s, s * 0.7);
    g.closePath();
    g.fill();
    g.fillStyle = "#b45309";
    g.beginPath();
    g.arc(0, s * 0.9, s * 0.24, 0, TAU);
    g.fill();
  } else if (type === "cane") {
    const cane = () => {
      g.beginPath();
      g.moveTo(s * 0.4, s * 1.4);
      g.lineTo(s * 0.4, -s * 0.5);
      g.arc(-s * 0.1, -s * 0.5, s * 0.5, 0, Math.PI, true);
    };
    g.lineCap = "round";
    g.lineWidth = s * 0.48;
    g.strokeStyle = "#ffffff";
    cane();
    g.stroke();
    g.setLineDash([s * 0.35, s * 0.45]);
    g.lineCap = "butt";
    g.strokeStyle = "#dc2626";
    cane();
    g.stroke();
  } else if (type === "stocking") {
    g.fillStyle = shine(s * 1.6);
    g.beginPath();
    g.moveTo(-s * 0.5, -s);
    g.lineTo(s * 0.45, -s);
    g.lineTo(s * 0.45, s * 0.5);
    g.quadraticCurveTo(s * 0.4, s * 1.3, -s * 0.5, s * 1.25);
    g.quadraticCurveTo(-s * 1.25, s * 1.1, -s * 0.95, s * 0.55);
    g.lineTo(-s * 0.5, s * 0.35);
    g.closePath();
    g.fill();
    g.fillStyle = "#f8fafc";
    g.fillRect(-s * 0.65, -s * 1.15, s * 1.25, s * 0.45);
  } else {
    drawBow(g, 0, 0, s * 1.25, color);
  }
  g.restore();
}

function drawBow(g, x, y, s, color) {
  g.save();
  g.translate(x, y);
  g.fillStyle = color;
  g.strokeStyle = "rgba(0,0,0,0.3)";
  g.lineWidth = Math.max(0.6, s * 0.08);
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(d * s * 0.5, -s, d * s * 1.4, -s * 0.6, d * s, 0);
    g.bezierCurveTo(d * s * 1.2, s * 0.45, d * s * 0.4, s * 0.4, 0, 0);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(d * s * 0.75, s * 0.95);
    g.lineTo(d * s * 0.4, s * 0.82);
    g.lineTo(d * s * 0.18, s);
    g.closePath();
    g.fill();
  }
  g.beginPath();
  g.arc(0, 0, s * 0.24, 0, TAU);
  g.fill();
  g.stroke();
  g.restore();
}

/* ---------------- গিফট বক্স ---------------- */
const GIFTS_DESKTOP = [
  [0.1, 0, 0.19, 0.15, "#e11d48", "#881337", "#fcd34d", "dots"],
  [0.3, 0, 0.15, 0.12, "#f59e0b", "#92400e", "#be123c", "stripes"],
  [0.135, 0.165, 0.12, 0.09, "#10b981", "#065f46", "#fecdd3", "plain"],
  [0.46, 0, 0.14, 0.17, "#7c3aed", "#4c1d95", "#fde047", "stripes"],
  [0.61, 0, 0.11, 0.09, "#0ea5e9", "#075985", "#f8fafc", "dots"],
  [0.325, 0.135, 0.09, 0.075, "#ec4899", "#9d174d", "#f8fafc", "plain"],
];
const GIFTS_MOBILE = [
  [0.07, 0, 0.21, 0.165, "#e11d48", "#881337", "#fcd34d", "dots"],
  [0.29, 0, 0.16, 0.125, "#f59e0b", "#92400e", "#be123c", "stripes"],
  [0.11, 0.18, 0.13, 0.095, "#10b981", "#065f46", "#fecdd3", "plain"],
];

function paintGift(g, cx, floor, T, [left, up, wr, hr, color, dark, ribbon, pattern]) {
  const x = cx + left * T;
  const w = wr * T;
  const h = hr * T;
  const y = floor - up * T - h;
  const side = w * 0.14;

  g.fillStyle = dark;
  g.beginPath();
  g.moveTo(x + w, y);
  g.lineTo(x + w + side, y - side * 0.7);
  g.lineTo(x + w + side, y + h - side * 0.7);
  g.lineTo(x + w, y + h);
  g.fill();

  const front = g.createLinearGradient(x, y, x + w, y + h);
  front.addColorStop(0, color);
  front.addColorStop(1, dark);
  g.fillStyle = front;
  g.fillRect(x, y, w, h);

  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = "rgba(255,255,255,0.22)";
  g.strokeStyle = "rgba(255,255,255,0.18)";
  g.lineWidth = w * 0.07;
  if (pattern === "dots") {
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.arc(x + (i + (j % 2) * 0.5) * w * 0.2, y + j * h * 0.24 + h * 0.08, w * 0.028, 0, TAU);
        g.fill();
      }
  } else if (pattern === "stripes") {
    for (let i = -5; i < 8; i++) {
      g.beginPath();
      g.moveTo(x + i * w * 0.22, y + h);
      g.lineTo(x + i * w * 0.22 + h, y);
      g.stroke();
    }
  }
  g.restore();

  g.fillStyle = color;
  g.fillRect(x - w * 0.03, y, w * 1.06, h * 0.2);
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.beginPath();
  g.moveTo(x - w * 0.03, y);
  g.lineTo(x - w * 0.03 + side, y - side * 0.7);
  g.lineTo(x + w * 1.03 + side, y - side * 0.7);
  g.lineTo(x + w * 1.03, y);
  g.fill();
  g.fillStyle = "rgba(0,0,0,0.25)";
  g.fillRect(x, y + h * 0.2, w, h * 0.04);

  g.fillStyle = ribbon;
  g.fillRect(x + w * 0.43, y, w * 0.14, h);
  g.fillRect(x, y + h * 0.52, w, h * 0.13);
  drawBow(g, x + w * 0.5 + side * 0.4, y - side * 0.9, w * 0.2, ribbon);
}

function paintGround(g, cx, floor, T, width) {
  const rand = seeded(77);
  const snow = g.createLinearGradient(0, floor - T * 0.04, 0, floor + T * 0.04);
  snow.addColorStop(0, "#ffffff");
  snow.addColorStop(1, "#b9d3ee");
  g.fillStyle = snow;
  g.beginPath();
  g.moveTo(0, floor + T * 0.06);
  g.lineTo(0, floor - T * 0.012);
  const bumps = 9;
  for (let i = 0; i < bumps; i++) {
    const a = (i / bumps) * width;
    const b = ((i + 1) / bumps) * width;
    const fade = i > bumps - 3 ? 0.4 : 1;
    g.quadraticCurveTo((a + b) / 2, floor - T * (0.012 + rand() * 0.028) * fade, b, floor);
  }
  g.quadraticCurveTo(width * 0.6, floor + T * 0.06, 0, floor + T * 0.06);
  g.fill();
}

/* ---------------- তুষারকণার ছবি ---------------- */
function makeFlakeSprites(dpr) {
  const [soft, g] = makeCanvas(32, 32, dpr);
  const glow = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.45, "rgba(240,249,255,0.85)");
  glow.addColorStop(1, "rgba(186,230,253,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 32, 32);

  const [crystal, c] = makeCanvas(48, 48, dpr);
  c.translate(24, 24);
  c.lineCap = "round";
  c.shadowColor = "rgba(96,165,250,0.9)";
  c.shadowBlur = 4 * dpr;
  c.strokeStyle = "#ffffff";
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -20);
    c.stroke();
    c.lineWidth = 1.7;
    for (const [at, len] of [[8, 6], [14, 5]]) {
      c.beginPath();
      c.moveTo(-len, -at - len * 0.7);
      c.lineTo(0, -at);
      c.lineTo(len, -at - len * 0.7);
      c.stroke();
    }
  }
  return { soft, crystal };
}

export default function ChristmasEffects() {
  const snowRef = useRef(null);
  const sceneRef = useRef(null);
  const [nyState, setNyState] = useState(null);

  useEffect(() => {
    if (!SHOW_NEW_YEAR) return;

    const update = () => setNyState(getNextYearState());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!SHOW_TREE && !SHOW_SNOW && !SHOW_NEW_YEAR) return;

    const needOverlayCanvas = SHOW_SNOW || SHOW_NEW_YEAR;
    const snowCanvas = needOverlayCanvas ? snowRef.current : null;
    const sceneCanvas = SHOW_TREE ? sceneRef.current : null;
    const snow = snowCanvas ? snowCanvas.getContext("2d") : null;
    const scene = sceneCanvas ? sceneCanvas.getContext("2d") : null;

    if ((needOverlayCanvas && !snow) || (SHOW_TREE && !scene)) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let config = SETTINGS.desktop;
    let art = null;
    let sprites = null;
    let flakes = [];
    let lights = [];

    let sparks = [];
    let rockets = [];
    let confetti = [];
    let nextBurst = 0;

    const createConfetti = (anywhere) => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -15,
      w: 4 + Math.random() * 4,
      h: 7 + Math.random() * 6,
      speed: 28 + Math.random() * 40,
      phase: Math.random() * TAU,
      flip: 2 + Math.random() * 4,
      color: Math.floor(Math.random() * 4),
    });

    const explode = (x, y, color, big) => {
      const count = (big ? 40 : 24) + Math.floor(Math.random() * 16);
      for (let i = 0; i < count; i++) {
        const angle = (TAU * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (big ? 70 : 45) + Math.random() * (big ? 165 : 95);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.45 + Math.random() * 0.45,
          size: 1.8 + Math.random() * 2.2,
          color,
        });
      }
    };

    // নিচ থেকে রকেট উঠে ওপরে গিয়ে ফাটে
    const launchRocket = (big) => {
      const colors = themeFor(getNextYearState().targetYear).lights;
      const x = width * (0.1 + Math.random() * 0.8);
      const top = height * (0.12 + Math.random() * 0.3);
      rockets.push({
        x,
        y: height,
        top,
        vy: -(height - top) / 0.9,
        color: colors[Math.floor(Math.random() * colors.length)],
        big,
      });
    };

    const createFlake = (anywhere = false) => {
      const depth = Math.random();
      const crystal = depth > 0.88;
      const size = crystal ? 10 + Math.random() * 8 : 2 + depth * depth * 5;
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -20 - Math.random() * 60,
        depth,
        crystal,
        size,
        speed: 22 + depth * 55 + Math.random() * 14,
        sway: 8 + Math.random() * 22,
        phase: Math.random() * TAU,
        swayRate: 0.5 + Math.random() * 1.1,
        angle: Math.random() * TAU,
        spin: (Math.random() - 0.5) * 1.2,
        opacity: 0.35 + depth * 0.6,
        ledge: null,
        offset: 0,
        restedAt: 0,
      };
    };

    const build = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const mobile = width < MOBILE_BREAKPOINT;
      config = mobile ? SETTINGS.mobile : SETTINGS.desktop;

      sprites = makeFlakeSprites(dpr);
      confetti = SHOW_NEW_YEAR && !calm ? Array.from({ length: mobile ? 16 : 36 }, () => createConfetti(true)) : [];

      if (needOverlayCanvas && snowCanvas && snow) {
        snowCanvas.width = width * dpr;
        snowCanvas.height = height * dpr;
        snow.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (SHOW_SNOW) {
          flakes = Array.from({ length: config.flakes }, () => createFlake(true));
        }
      }

      if (SHOW_TREE && sceneCanvas && scene) {
        const T = config.treeHeight(height);
        const gifts = mobile ? GIFTS_MOBILE : GIFTS_DESKTOP;
        const cx = T * (0.36 - config.hidden * 0.72);
        const rightEdge = Math.max(0.38, ...gifts.map((gift) => gift[0] + gift[2] * 1.2));
        const sceneW = Math.ceil(cx + rightEdge * T + 8);
        const sceneH = Math.ceil(T * 1.02);
        const floor = T * 0.955;

        sceneCanvas.width = sceneW * dpr;
        sceneCanvas.height = sceneH * dpr;
        sceneCanvas.style.width = `${sceneW}px`;
        sceneCanvas.style.height = `${sceneH}px`;
        scene.setTransform(dpr, 0, 0, dpr, 0, 0);

        const [tree, treeCtx] = makeCanvas(sceneW, sceneH, dpr);
        paintTree(treeCtx, cx, T);
        const [front, frontCtx] = makeCanvas(sceneW, sceneH, dpr);
        paintGround(frontCtx, cx, floor, T, sceneW);
        gifts.forEach((gift) => paintGift(frontCtx, cx, floor, T, gift));
        art = { tree, front, cx, T, sceneW, sceneH, floor, gifts };

        const rand = seeded(9);
        const colors = ["#fde047", "#fb7185", "#60a5fa", "#4ade80", "#fff7d6"];
        lights = Array.from({ length: mobile ? 34 : 60 }, (_, i) => {
          const k = 0.1 + Math.sqrt(rand()) * 0.84;
          return {
            x: cx + (rand() * 2 - 1) * halfWidthAt(k) * T * 0.88,
            y: treeY(k, T),
            color: colors[i % colors.length],
            phase: rand() * TAU,
            rate: 1.2 + rand() * 2.2,
          };
        });
      }
    };

    let ledges = new Map();
    const updateLedges = () => {
      if (!SHOW_SNOW) return;
      const next = new Map();
      document.querySelectorAll("h1, h2, h3, button, .bd-snow-ledge").forEach((el) => {
        let rect = el.getBoundingClientRect();
        const heading = /^H[1-3]$/.test(el.tagName);
        if (heading) {
          const range = document.createRange();
          range.selectNodeContents(el);
          rect = range.getBoundingClientRect();
        }
        if (rect.width < 36 || rect.height < 14 || rect.bottom < 0 || rect.top > height) return;
        next.set(el, {
          left: rect.left + 4,
          right: rect.right - 4,
          top: rect.top + (heading ? rect.height * 0.14 : 0),
        });
      });
      ledges = next;
    };

    let scrollFrame = 0;
    const handleScroll = () => {
      if (scrollFrame || !SHOW_SNOW) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateLedges();
      });
    };

    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 120) return;
        build();
        updateLedges();
      }, 150);
    };

    build();
    updateLedges();
    window.addEventListener("resize", handleResize);
    if (SHOW_SNOW) {
      window.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    }
    const ledgeTimer = SHOW_SNOW ? window.setInterval(updateLedges, 1200) : 0;

    const drawSnow = (now, dt, t) => {
      if (!snow || !sprites) return;
      const wind = Math.sin(t * 0.17) * 14 + Math.sin(t * 0.53 + 2) * 7;

      for (const f of flakes) {
        let melt = 0;
        if (f.ledge) {
          const ledge = ledges.get(f.ledge);
          if (!ledge) {
            f.ledge = null;
          } else {
            f.x = ledge.left + f.offset;
            f.y = ledge.top - Math.min(f.size, 4) * 0.4;
            melt = Math.max(0, (now - f.restedAt - SNOW_REST_MS) / SNOW_MELT_MS);
            if (melt >= 1) {
              Object.assign(f, createFlake());
              continue;
            }
          }
        }

        if (!f.ledge) {
          const before = f.y;
          f.phase += f.swayRate * dt;
          f.angle += f.spin * dt;
          f.x += (wind * (0.3 + f.depth) + Math.cos(f.phase) * f.sway) * dt;
          f.y += f.speed * dt;

          if (f.depth > 0.4 && !f.crystal) {
            for (const [el, ledge] of ledges) {
              if (before < ledge.top && f.y >= ledge.top && f.x >= ledge.left && f.x <= ledge.right) {
                f.ledge = el;
                f.offset = f.x - ledge.left;
                f.restedAt = now;
                break;
              }
            }
          }
          if (f.y > height + 20) Object.assign(f, createFlake());
          if (f.x < -25) f.x = width + 20;
          if (f.x > width + 25) f.x = -20;
        }

        const size = f.size * (1 - melt * 0.6);
        snow.globalAlpha = f.opacity * (1 - melt);
        if (f.ledge) {
          const r = Math.min(size, 4);
          snow.drawImage(
            sprites.soft,
            f.x - r * (1 + melt),
            f.y - r * 0.7,
            r * 2 * (1 + melt),
            r * 1.4 * (1 - melt * 0.6)
          );
        } else if (f.crystal) {
          snow.save();
          snow.translate(f.x, f.y);
          snow.rotate(f.angle);
          snow.drawImage(sprites.crystal, -size / 2, -size / 2, size, size);
          snow.restore();
        } else {
          snow.drawImage(sprites.soft, f.x - size, f.y - size, size * 2, size * 2);
        }
      }
      snow.globalAlpha = 1;
    };

    // ওপরের ঝুলন্ত আলোর মালা
    const drawGarland = (t, colors) => {
      if (!snow) return;
      const span = width < MOBILE_BREAKPOINT ? 130 : 240;
      const loops = Math.max(2, Math.round(width / span));
      const loopW = width / loops;
      snow.save();
      for (let i = 0; i < loops; i++) {
        const x0 = i * loopW;
        snow.globalAlpha = 0.75;
        snow.strokeStyle = "#64748b";
        snow.lineWidth = 1.4;
        snow.beginPath();
        snow.moveTo(x0, 2);
        snow.quadraticCurveTo(x0 + loopW / 2, 34, x0 + loopW, 2);
        snow.stroke();
        for (let j = 1; j < 6; j++) {
          const p = j / 6;
          const x = x0 + loopW * p;
          const y = 2 + 2 * (1 - p) * p * 32 + 6;
          const color = colors[(i * 5 + j) % colors.length];
          const on = calm ? 0.9 : 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7 + j * 2.1), 2);
          snow.fillStyle = color;
          snow.globalAlpha = on * 0.28;
          snow.beginPath();
          snow.arc(x, y, 10, 0, TAU);
          snow.fill();
          snow.globalAlpha = 0.45 + on * 0.55;
          snow.beginPath();
          snow.ellipse(x, y, 3.2, 5, 0, 0, TAU);
          snow.fill();
        }
      }
      snow.restore();
    };

    const drawConfetti = (dt, t, colors) => {
      if (!snow) return;
      snow.save();
      snow.globalAlpha = 0.85;
      for (const c of confetti) {
        c.y += c.speed * dt;
        c.x += Math.sin(t * 1.3 + c.phase) * 18 * dt;
        if (c.y > height + 15) Object.assign(c, createConfetti(false));
        const turnW = c.w * Math.abs(Math.cos(t * c.flip + c.phase));
        snow.fillStyle = colors[c.color % colors.length];
        snow.fillRect(c.x - turnW / 2, c.y, turnW + 0.5, c.h);
      }
      snow.restore();
    };

    const drawFireworks = (now, dt, isNewYear) => {
      if (!snow || calm) return;

      // রাত ১২টার পর ঘন ঘন বড় আতশবাজি, ৩১ তারিখ দিনে মাঝে মাঝে ছোট
      if (now > nextBurst) {
        launchRocket(isNewYear);
        if (isNewYear && Math.random() > 0.5) launchRocket(true);
        nextBurst = now + (isNewYear ? 650 : 3500 + Math.random() * 3000);
      }

      snow.save();
      snow.globalCompositeOperation = "source-over";

      rockets = rockets.filter((r) => {
        r.y += r.vy * dt;
        if (r.y <= r.top) {
          explode(r.x, r.y, r.color, r.big);
          return false;
        }
        snow.globalAlpha = 0.9;
        snow.fillStyle = r.color;
        snow.fillRect(r.x - 1.2, r.y, 2.4, 14);
        return true;
      });

      const nextSparks = [];
      for (const s of sparks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + 95 * dt;
        s.life -= s.decay * dt;
        if (s.life <= 0) continue;

        snow.globalAlpha = s.life;
        snow.fillStyle = s.color;
        snow.beginPath();
        snow.arc(s.x, s.y, s.size * s.life, 0, TAU);
        snow.fill();
        nextSparks.push(s);
      }
      sparks = nextSparks;
      snow.restore();
    };

    const drawScene = (t) => {
      if (!scene || !art || !sprites) return;
      const { tree, front, cx, T, sceneW, sceneH, floor, gifts } = art;
      scene.clearRect(0, 0, sceneW, sceneH);

      scene.save();
      scene.translate(cx, floor);
      scene.rotate(calm ? 0 : Math.sin(t * 0.9) * 0.008 + Math.sin(t * 2.1) * 0.003);
      scene.translate(-cx, -floor);
      scene.drawImage(tree, 0, 0, sceneW, sceneH);

      scene.globalCompositeOperation = "lighter";
      for (const l of lights) {
        const on = calm ? 0.8 : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * l.rate + l.phase), 2);
        const r = T * 0.022 * (0.7 + on * 0.5);
        scene.globalAlpha = on * 0.45;
        scene.fillStyle = l.color;
        scene.beginPath();
        scene.arc(l.x, l.y, r, 0, TAU);
        scene.fill();
        scene.globalAlpha = on;
        scene.beginPath();
        scene.arc(l.x, l.y, r * 0.36, 0, TAU);
        scene.fill();
      }
      scene.globalAlpha = 1;
      scene.globalCompositeOperation = "source-over";

      ORNAMENTS.forEach(([type, k, side, color], i) => {
        const swing = calm ? 0 : Math.sin(t * 1.6 + i * 1.9) * 0.11;
        drawOrnament(scene, type, cx + side * halfWidthAt(k) * T * 0.82, treeY(k, T), T * 0.026, color, swing);
      });

      const sy = T * 0.095;
      const pulse = calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.2);
      const halo = scene.createRadialGradient(cx, sy, 0, cx, sy, T * 0.092);
      halo.addColorStop(0, `rgba(255,236,150,${0.55 + 0.3 * pulse})`);
      halo.addColorStop(1, "rgba(250,204,21,0)");
      scene.fillStyle = halo;
      scene.beginPath();
      scene.arc(cx, sy, T * 0.092, 0, TAU);
      scene.fill();
      const star = scene.createLinearGradient(cx - T * 0.06, sy - T * 0.06, cx + T * 0.06, sy + T * 0.06);
      star.addColorStop(0, "#fffbe0");
      star.addColorStop(0.5, "#facc15");
      star.addColorStop(1, "#d97706");
      scene.fillStyle = star;
      scene.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = T * (i % 2 ? 0.028 : 0.066) * (1 + 0.05 * pulse);
        scene.lineTo(cx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      scene.closePath();
      scene.fill();
      scene.restore();

      scene.drawImage(front, 0, 0, sceneW, sceneH);

      if (!calm) {
        const [left, up, w, h] = gifts[Math.floor(t / 1.6) % gifts.length];
        const glint = Math.sin(((t % 1.6) / 1.6) * Math.PI);
        const gx = cx + (left + w * 0.2) * T;
        const gy = floor - (up + h * 0.82) * T;
        scene.globalAlpha = glint;
        scene.drawImage(sprites.crystal, gx - T * 0.022, gy - T * 0.022, T * 0.044, T * 0.044);
        scene.globalAlpha = 1;
      }
    };

    let rafId = 0;
    let last = performance.now();
    const render = (now) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (needOverlayCanvas && snow) {
        snow.clearRect(0, 0, width, height);
        if (SHOW_SNOW) drawSnow(now, dt, now / 1000);
        if (SHOW_NEW_YEAR) {
          const ny = getNextYearState();
          const colors = themeFor(ny.targetYear).lights;
          drawGarland(now / 1000, colors);
          if (isPartyTime(ny)) {
            drawConfetti(dt, now / 1000, colors);
            drawFireworks(now, dt, ny.isNewYear);
          } else if (rockets.length || sparks.length) {
            rockets = [];
            sparks = [];
          }
        }
      }
      if (SHOW_TREE) drawScene(now / 1000);
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(scrollFrame);
      window.clearTimeout(resizeTimer);
      if (ledgeTimer) window.clearInterval(ledgeTimer);
      window.removeEventListener("resize", handleResize);
      if (SHOW_SNOW) {
        window.removeEventListener("scroll", handleScroll, { capture: true });
      }
    };
  }, []);

  if (!SHOW_TREE && !SHOW_SNOW && !SHOW_NEW_YEAR) return null;

  return (
    <>
      {/* 3D ক্যালেন্ডারের স্টাইল */}
      <style jsx global>{`
        .ny-dock {
          position: fixed;
          bottom: 16px;
          z-index: ${SCENE_Z + 2};
          user-select: none;
        }
        .ny-left { left: 16px; }
        .ny-right { right: 16px; }
        .ny-wrap {
          position: relative;
          width: 210px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .ny-year {
          width: 100%;
          overflow: visible;
          filter: drop-shadow(0 0 10px var(--ny-glow)) drop-shadow(0 6px 8px rgba(0, 0, 0, 0.45));
        }
        .ny-year-text {
          font: 900 62px/1 "Arial Black", Impact, system-ui, sans-serif;
          letter-spacing: 1px;
        }
        .ny-stage {
          width: 172px;
          height: 168px;
          perspective: 700px;
        }
        .ny-calendar {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          animation: nyFloat 6s ease-in-out infinite;
        }
        .ny-right .ny-calendar { animation-name: nyFloatRight; }
        .ny-layer,
        .ny-page {
          position: absolute;
          inset: 0;
          border-radius: 14px;
        }
        .ny-layer-1 { background: #e2e8f0; transform: translate3d(3px, 4px, -6px); }
        .ny-layer-2 { background: #cbd5e1; transform: translate3d(6px, 8px, -12px); }
        .ny-layer-3 {
          background: var(--ny-dark);
          transform: translate3d(9px, 12px, -18px);
          box-shadow: 0 18px 34px rgba(0, 0, 0, 0.55);
        }
        .ny-page {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: linear-gradient(180deg, #ffffff, #e8eef7);
          box-shadow: 0 0 18px -2px var(--ny-glow);
        }
        .ny-leaf {
          transform-origin: 50% 0;
          backface-visibility: hidden;
          pointer-events: none;
          animation: nyTear 1.1s cubic-bezier(0.45, 0.05, 0.55, 0.95) forwards;
        }
        .ny-head {
          padding: 27px 6px 8px;
          background: linear-gradient(180deg, var(--ny-main), var(--ny-dark));
          color: #fff;
          font: 800 11px/1.2 system-ui, sans-serif;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          text-align: center;
        }
        .ny-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .ny-big {
          font: 900 66px/1 system-ui, sans-serif;
          color: var(--ny-dark);
          text-shadow: 0 1px 0 #cbd5e1, 0 2px 0 #b8c4d4, 0 3px 0 #a5b4c8, 0 6px 8px rgba(15, 23, 42, 0.3);
        }
        .ny-word { font-size: 42px; }
        .ny-foot {
          font: 800 12px/1.2 system-ui, sans-serif;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--ny-main);
        }
        .ny-ring {
          position: absolute;
          top: -10px;
          width: 10px;
          height: 30px;
          border-radius: 8px;
          background: linear-gradient(90deg, #64748b, #f8fafc 45%, #475569);
          box-shadow: 0 3px 4px rgba(0, 0, 0, 0.4);
          transform: translateZ(22px);
        }
        .ny-ring-l { left: 30px; }
        .ny-ring-r { right: 30px; }
        .ny-cap {
          position: absolute;
          left: -8px;
          top: -13px;
          width: calc(100% + 18px);
          height: 40px;
          transform: translateZ(14px);
          filter: drop-shadow(0 3px 3px rgba(15, 23, 42, 0.35));
          pointer-events: none;
        }
        .ny-timer {
          display: flex;
          gap: 5px;
          padding: 6px 8px;
          border-radius: 14px;
          background: rgba(11, 11, 16, 0.86);
          border: 1px solid var(--ny-glow);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
        }
        .ny-unit {
          min-width: 38px;
          text-align: center;
          color: #fff;
          font-family: system-ui, sans-serif;
        }
        .ny-unit b { display: block; font-size: 17px; font-variant-numeric: tabular-nums; }
        .ny-unit small { font-size: 8px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #fcd34d; }
        .ny-banner {
          padding: 8px 12px;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--ny-dark), var(--ny-main), var(--ny-dark));
          color: #fff;
          font: 900 12px/1.3 system-ui, sans-serif;
          text-align: center;
          border: 1px solid #fde68a;
        }
        .ny-close,
        .ny-mini {
          cursor: pointer;
          border: 1px solid rgba(255, 255, 255, 0.5);
          background: rgba(11, 11, 16, 0.85);
          color: #fff;
          font-family: system-ui, sans-serif;
        }
        .ny-close {
          position: absolute;
          top: 0;
          right: 0;
          z-index: 2;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          font-size: 15px;
          line-height: 1;
        }
        .ny-mini {
          padding: 9px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 800;
        }
        @media (max-width: ${MOBILE_BREAKPOINT - 1}px) {
          .ny-dock { bottom: 10px; }
          .ny-left { left: 8px; }
          .ny-right { right: 8px; }
          .ny-wrap { zoom: 0.62; }
          .ny-close { width: 34px; height: 34px; font-size: 20px; }
        }
        @keyframes nyFloat {
          0%, 100% { transform: rotateX(6deg) rotateY(16deg); }
          50% { transform: rotateX(2deg) rotateY(7deg) translateY(-4px); }
        }
        @keyframes nyFloatRight {
          0%, 100% { transform: rotateX(6deg) rotateY(-16deg); }
          50% { transform: rotateX(2deg) rotateY(-7deg) translateY(-4px); }
        }
        @keyframes nyTear {
          0% { transform: translateZ(1px) rotateX(0deg); opacity: 1; }
          70% { opacity: 1; }
          100% { transform: translateZ(1px) rotateX(125deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ny-calendar { animation: none; }
          .ny-leaf { display: none; }
        }
      `}</style>

      {/* ক্রিসমাস ট্রি ও গিফট: বাম নিচের কোণা */}
      {SHOW_TREE && (
        <canvas
          ref={sceneRef}
          role="img"
          aria-label="Merry Christmas and Happy New Year decoration"
          style={{
            position: "fixed",
            left: 0,
            bottom: 0,
            pointerEvents: "none",
            userSelect: "none",
            zIndex: SCENE_Z,
          }}
        />
      )}

      {/* তুষারপাত ও রাত ১২টার আতশবাজি */}
      {(SHOW_SNOW || SHOW_NEW_YEAR) && (
        <canvas
          ref={snowRef}
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            width: "100vw",
            height: "100vh",
            pointerEvents: "none",
            zIndex: SNOW_Z,
          }}
        />
      )}

      {/* বরফে ঢাকা 3D নিউ ইয়ার ক্যালেন্ডার (ট্রি চালু থাকলে ডান নিচে, না থাকলে বাম নিচে) */}
      {SHOW_NEW_YEAR && nyState && <Calendar3D state={nyState} />}
    </>
  );
}