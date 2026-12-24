"use client";

import React, { useEffect, useState } from "react";

export default function ChristmasEffects() {
  const [snowflakes, setSnowflakes] = useState([]);

  useEffect(() => {
    const flakeCount = 35;
    const flakes = Array.from({ length: flakeCount }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * -12,
      duration: 7 + Math.random() * 10,
      size: 3 + Math.random() * 5,
      opacity: 0.45 + Math.random() * 0.5,
    }));
    setSnowflakes(flakes);
  }, []);

  return (
    <>
      <style>{`
        @keyframes bdSnowfall {
          0% {
            transform: translateY(-20px) translateX(0px);
          }
          50% {
            transform: translateY(50vh) translateX(18px);
          }
          100% {
            transform: translateY(105vh) translateX(-18px);
          }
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
              boxShadow: "0 0 6px rgba(255,255,255,0.8)",
              animation: `bdSnowfall ${flake.duration}s linear ${flake.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* নিচে বাম কর্নারে গিফট বক্স */}
      <div
        title="Merry Christmas!"
        style={{
          position: "fixed",
          bottom: "16px",
          left: "16px",
          zIndex: 99991,
          display: "flex",
          alignItems: "flex-end",
          gap: "8px",
          pointerEvents: "auto",
          userSelect: "none",
        }}
      >
        {/* গিফট ১: লাল ও সোনালী */}
        <div className="relative h-12 w-12 rounded-lg bg-rose-600 shadow-lg border border-rose-400">
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2.5 bg-amber-400" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2.5 bg-amber-400" />
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-lg leading-none">
            🎀
          </span>
        </div>

        {/* গিফট ২: সবুজ ও লাল */}
        <div className="relative h-9 w-9 rounded-md bg-emerald-600 shadow-md border border-emerald-400">
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-rose-500" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-rose-500" />
        </div>

        {/* গিফট ৩: গোল্ডেন */}
        <div className="relative h-7 w-7 rounded-md bg-amber-400 shadow-sm border border-amber-200">
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 bg-rose-600" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-rose-600" />
        </div>
      </div>
    </>
  );
}