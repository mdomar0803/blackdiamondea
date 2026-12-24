"use client";

import React, { useEffect, useState } from "react";

export default function ChristmasEffects() {
  const [snowflakes, setSnowflakes] = useState([]);

  useEffect(() => {
    // ২৫-৩৫টি হালকা তুষারকণা র্যান্ডমলি জেনারেট করা হচ্ছে (পারফরম্যান্স ঠিক রেখে)
    const flakeCount = 30;
    const flakes = Array.from({ length: flakeCount }).map((_, i) => ({
      id: i,
      left: Math.random() * 100, // স্ক্রিনের যেকোনো জায়গায়
      delay: Math.random() * -15, // র্যান্ডম ডিলে
      duration: 8 + Math.random() * 12, // পড়ার গতি
      size: 2 + Math.random() * 5, // তুষারের সাইজ
      opacity: 0.3 + Math.random() * 0.6,
    }));
    setSnowflakes(flakes);
  }, []);

  return (
    <>
      <style jsx global>{`
        @keyframes bdSnowfall {
          0% {
            transform: translateY(-10px) translateX(0px);
          }
          50% {
            transform: translateY(50vh) translateX(15px);
          }
          100% {
            transform: translateY(105vh) translateX(-15px);
          }
        }
        .bd-snow-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9998; /* চ্যাটবটের সামান্য নিচে, কনটেন্টের ওপরে */
          overflow: hidden;
        }
        .bd-snowflake {
          position: absolute;
          top: -10px;
          background: #ffffff;
          border-radius: 50%;
          animation: bdSnowfall linear infinite;
          filter: blur(0.5px);
        }
      `}</style>

      {/* হালকা তুষারপাত */}
      <div className="bd-snow-container">
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            className="bd-snowflake"
            style={{
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
            }}
          />
        ))}
      </div>

      {/* ওয়েবসাইটের নিচে বাম কর্নারে গিফট বক্স ও উৎসবের ডেকোরেশন */}
      <div 
        className="fixed bottom-4 left-4 z-[9995] flex items-end gap-2 pointer-events-auto select-none transition-all hover:scale-105 duration-300"
        title="Merry Christmas!"
      >
        {/* গিফট ১: লাল ও সোনালী ফিতা */}
        <div className="relative h-12 w-12 rounded-lg bg-rose-600 shadow-lg flex items-center justify-center border border-rose-500">
          <div className="absolute top-0 h-full w-2.5 bg-amber-400 left-1/2 -translate-x-1/2" />
          <div className="absolute left-0 w-full h-2.5 bg-amber-400 top-1/2 -translate-y-1/2" />
          <div className="absolute -top-2.5 h-3 w-5 bg-amber-400 rounded-sm transform rotate-12 flex items-center justify-center">🎁</div>
        </div>

        {/* গিফট ২: সবুজ ও লাল ফিতা (সামান্য ছোট) */}
        <div className="relative h-9 w-9 rounded-md bg-emerald-600 shadow-md flex items-center justify-center border border-emerald-500 mb-0.5">
          <div className="absolute top-0 h-full w-2 bg-rose-500 left-1/2 -translate-x-1/2" />
          <div className="absolute left-0 w-full h-2 bg-rose-500 top-1/2 -translate-y-1/2" />
        </div>

        {/* গিফট ৩: গোল্ডেন বক্স */}
        <div className="relative h-7 w-7 rounded-md bg-amber-400 shadow-sm flex items-center justify-center border border-amber-300 mb-0.5">
          <div className="absolute top-0 h-full w-1.5 bg-rose-600 left-1/2 -translate-x-1/2" />
          <div className="absolute left-0 w-full h-1.5 bg-rose-600 top-1/2 -translate-y-1/2" />
        </div>

        {/* হালকা ক্রিসমাস টুপির ইমোজি */}
        <span className="absolute -top-4 -left-2 text-base rotate-[-12deg]">🎅</span>
      </div>
    </>
  );
}