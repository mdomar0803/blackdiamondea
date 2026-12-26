"use client";

import React, { useEffect, useRef, useState } from "react";

/* ================= চালু/বন্ধ সুইচ (এখান থেকেই true / false করুন) ================= */
const SHOW_TREE = false;      // ক্রিসমাস ট্রি ও গিফট: চালু করতে true, বন্ধ করতে false
const SHOW_SNOW = true;       // তুষারপাত (বরফ): চালু করতে true, বন্ধ করতে false
const SHOW_NEW_YEAR = true;   // 3D ফ্লিপ নিউ ইয়ার কাউন্টডাউন + আতশবাজি: চালু করতে true, বন্ধ করতে false

// চাইলে টেস্ট করার জন্য true করে আগে থেকেই আতশবাজি দেখতে পারেন (পরে false করে দেবেন)
const TEST_FIREWORKS = false;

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
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  if (month === 0 && date <= 3) {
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

/* ---------------- 3D সাদা স্টোন ফ্লিপ-কার্ড কম্পোনেন্ট ---------------- */
function FlipUnit({ value, label }) {
  const [prev, setPrev] = useState(value);
  const [curr, setCurr] = useState(value);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (value === curr) return;
    setPrev(curr);
    setCurr(value);
    setFlipping(true);
    const timer = setTimeout(() => setFlipping(false), 620);
    return () => clearTimeout(timer);
  }, [value, curr]);

  const cardBase =
    "relative flex h-[54px] w-[52px] sm:h-[68px] sm:w-[66px] items-center justify-center rounded-xl";

  return (
    <div className="flex flex-col items-center gap-1.5">
      {/* 3D সাদা স্টোন বক্স (তুষার জমার জন্য bd-snow-ledge) */}
      <div
        className="bd-snow-ledge bd-flip-card relative rounded-xl"
        style={{ perspective: "650px" }}
      >
        <div
          className={`${cardBase} bg-gradient-to-b from-white via-[#f3f5f8] to-[#dde3eb] border border-white/90 shadow-[0_10px_22px_rgba(0,0,0,0.45),0_3px_0_#b8c2d0,0_5px_0_#94a3b8,inset_0_2px_2px_rgba(255,255,255,0.95)]`}
        >
          {/* ওপরের স্থির অর্ধেক (নতুন সংখ্যা) */}
          <div className="bd-flip-half bd-flip-top">
            <span>{curr}</span>
          </div>

          {/* নিচের স্থির অর্ধেক (আগের সংখ্যা ফ্লিপ করার সময়) */}
          <div className="bd-flip-half bd-flip-bottom">
            <span>{flipping ? prev : curr}</span>
          </div>

          {/* ফ্লিপ হওয়া ওপরের পাতা (উল্টে নিচে পড়ে) */}
          {flipping && (
            <div key={`top-${curr}-${prev}`} className="bd-flip-leaf bd-flip-leaf-top">
              <span>{prev}</span>
            </div>
          )}

          {/* ফ্লিপ হওয়া নিচের পাতা (নতুন সংখ্যা হয়ে বসে) */}
          {flipping && (
            <div key={`bot-${curr}-${prev}`} className="bd-flip-leaf bd-flip-leaf-bottom">
              <span>{curr}</span>
            </div>
          )}

          {/* মাঝখানের বাস্তবসম্মত ফ্লিপ ভাঁজ / শ্যাডো লাইন */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[1.5px] -translate-y-1/2 bg-black/20 shadow-[0_1px_1px_rgba(255,255,255,0.85)]" />
        </div>
      </div>

      {/* নিচের লেবেল */}
      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.16em] text-amber-300/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
        {label}
      </span>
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

    const fwColors = ["#fde047", "#f59e0b", "#fb7185", "#60a5fa", "#4ade80", "#c084fc", "#ffffff"];
    let sparks = [];
    let lastBurst = 0;

    const spawnFirework = () => {
      const x = width * (0.12 + Math.random() * 0.76);
      const y = height * (0.12 + Math.random() * 0.42);
      const color = fwColors[Math.floor(Math.random() * fwColors.length)];
      const count = 34 + Math.floor(Math.random() * 20);
      for (let i = 0; i < count; i++) {
        const angle = (TAU * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 70 + Math.random() * 165;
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

    const drawFireworks = (now, dt) => {
      if (!snow || calm) return;
      const shouldBurst = TEST_FIREWORKS || getNextYearState().isNewYear;

      if (shouldBurst && now - lastBurst > 750) {
        spawnFirework();
        if (Math.random() > 0.55) spawnFirework();
        lastBurst = now;
      }

      if (sparks.length === 0) return;

      snow.save();
      snow.globalCompositeOperation = "lighter";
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
        if (SHOW_NEW_YEAR) drawFireworks(now, dt);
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
      {/* 3D ফ্লিপ-ক্লক অ্যানিমেশন স্টাইল */}
      <style jsx global>{`
        .bd-flip-half,
        .bd-flip-leaf {
          position: absolute;
          left: 0;
          width: 100%;
          height: 50%;
          overflow: hidden;
          display: flex;
          justify-content: center;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-weight: 900;
          font-size: 1.7rem;
          color: #111827;
          letter-spacing: -0.03em;
          backface-visibility: hidden;
        }
        @media (min-width: 640px) {
          .bd-flip-half,
          .bd-flip-leaf {
            font-size: 2.25rem;
          }
        }
        .bd-flip-half span,
        .bd-flip-leaf span {
          display: block;
          line-height: 1;
        }
        .bd-flip-top,
        .bd-flip-leaf-top {
          top: 0;
          align-items: flex-end;
          border-radius: 11px 11px 0 0;
          background: linear-gradient(180deg, #ffffff 0%, #eef2f7 100%);
        }
        .bd-flip-top span,
        .bd-flip-leaf-top span {
          transform: translateY(50%);
        }
        .bd-flip-bottom,
        .bd-flip-leaf-bottom {
          bottom: 0;
          align-items: flex-start;
          border-radius: 0 0 11px 11px;
          background: linear-gradient(180deg, #e7ecf3 0%, #d4dce7 100%);
        }
        .bd-flip-bottom span,
        .bd-flip-leaf-bottom span {
          transform: translateY(-50%);
        }
        .bd-flip-leaf-top {
          z-index: 15;
          transform-origin: 50% 100%;
          animation: bdFlipDown 0.3s ease-in forwards;
        }
        .bd-flip-leaf-bottom {
          z-index: 16;
          transform-origin: 50% 0%;
          transform: rotateX(90deg);
          animation: bdFlipUp 0.32s 0.28s ease-out forwards;
        }
        @keyframes bdFlipDown {
          0% {
            transform: rotateX(0deg);
            filter: brightness(1);
          }
          100% {
            transform: rotateX(-90deg);
            filter: brightness(0.72);
          }
        }
        @keyframes bdFlipUp {
          0% {
            transform: rotateX(90deg);
            filter: brightness(0.75);
          }
          100% {
            transform: rotateX(0deg);
            filter: brightness(1);
          }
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

      {/* 3D সাদা স্টোন ফ্লিপ-ক্লক নিউ ইয়ার কাউন্টডাউন (বাম নিচের কোণা) */}
      {SHOW_NEW_YEAR && nyState && (
        <div
          className="fixed bottom-4 left-4 select-none sm:bottom-6 sm:left-6"
          style={{ zIndex: SCENE_Z + 2 }}
          aria-live="polite"
        >
          {nyState.isNewYear ? (
            <div className="bd-snow-ledge rounded-2xl border border-white/80 bg-gradient-to-b from-white via-[#f1f5f9] to-[#dbe3ed] px-5 py-3.5 shadow-[0_14px_32px_rgba(0,0,0,0.5),0_4px_0_#94a3b8]">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🎉</span>
                <span className="text-base font-black tracking-wide text-slate-900 sm:text-lg">
                  Happy New Year {nyState.targetYear}!
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-2.5">
              {/* উপরের শিরোনাম */}
              <div className="bd-snow-ledge inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-[#0B0B10]/85 px-3.5 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.5)] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.18em] text-amber-300">
                  Happy New Year {nyState.targetYear} In
                </span>
              </div>

              {/* ৪টি বড় 3D সাদা স্টোন ফ্লিপ বক্স */}
              <div className="flex items-center gap-2 sm:gap-2.5">
                <FlipUnit value={pad(nyState.days)} label="Days" />
                <FlipUnit value={pad(nyState.hours)} label="Hours" />
                <FlipUnit value={pad(nyState.minutes)} label="Min" />
                <FlipUnit value={pad(nyState.seconds)} label="Sec" />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}