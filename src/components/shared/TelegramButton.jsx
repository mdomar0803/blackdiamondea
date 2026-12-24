"use client";

import React, { useEffect, useRef } from "react";

export default function TelegramButton() {
  const shakeRef = useRef(null);

  // ৫ থেকে ৭ সেকেন্ড পরপর (এলোমেলো সময়ে) ছোট্ট একটা ভাইব্রেশন
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;

    const schedule = () => {
      timer = window.setTimeout(
        () => {
          shakeRef.current?.animate?.(
            [0, -9, 8, -7, 6, -3, 2, 0].map((deg) => ({
              transform: `rotate(${deg}deg)`,
            })),
            { duration: 650, easing: "ease-in-out" },
          );
          schedule();
        },
        5000 + Math.random() * 2000,
      );
    };

    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div ref={shakeRef}>
        {/* Glass Circle Telegram Button: White/Black Glass by default, Blue/Gold on Hover */}
        <a
          href="https://t.me/bdeaspecial"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join our Telegram"
          className="bd-tg-btn relative flex h-12 w-12 origin-center items-center justify-center rounded-full backdrop-blur-xl"
          style={{ animation: "none" }}
        >
          {/* SVG Paper Plane Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            className="bd-tg-icon -ml-0.5 h-5 w-5"
          >
            <path d="M41.4193 7.30899C41.4193 7.30899 45.3046 5.79399 44.9808 9.47328C44.8729 10.9883 43.9016 16.2908 43.1461 22.0262L40.5559 39.0159C40.5559 39.0159 40.3401 41.5048 38.3974 41.9377C36.4547 42.3705 33.5408 40.4227 33.0011 39.9898C32.5694 39.6652 24.9068 34.7955 22.2086 32.4148C21.4531 31.7655 20.5897 30.4669 22.3165 28.9519L33.6487 18.1305C34.9438 16.8319 36.2389 13.8019 30.8426 17.4812L15.7331 27.7616C15.7331 27.7616 14.0063 28.8437 10.7686 27.8698L3.75342 25.7055C3.75342 25.7055 1.16321 24.0823 5.58815 22.459C16.3807 17.3729 29.6555 12.1786 41.4193 7.30899Z" />
          </svg>

          {/* Compact Red Notification Badge */}
          <div className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-[#D92222] shadow-sm dark:border-[#0B0B10]">
            <span className="text-[10px] font-extrabold leading-none text-white">1</span>
          </div>
        </a>
      </div>
    </div>
  );
}
