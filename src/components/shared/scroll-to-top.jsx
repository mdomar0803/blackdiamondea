"use client";

import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > window.innerHeight / 4) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <>
      <style jsx>{`
        .bd-scroll-top-btn {
          background: rgba(255, 255, 255, 0.96);
          color: #0284c7;
          border: 2px solid rgba(2, 132, 199, 0.55);
          box-shadow: 0 6px 22px rgba(2, 132, 199, 0.22);
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .bd-scroll-top-btn:hover {
          background: linear-gradient(135deg, #0ea5e9, #0284c7, #2563eb);
          color: #ffffff;
          border-color: #38bdf8;
          box-shadow: 0 10px 28px rgba(2, 132, 199, 0.55);
          transform: translateY(-4px);
        }

        :global(.dark) .bd-scroll-top-btn {
          background: rgba(11, 11, 16, 0.95);
          color: #fcd34d;
          border: 2px solid rgba(251, 191, 36, 0.6);
          box-shadow: 0 6px 25px rgba(0, 0, 0, 0.75);
        }
        :global(.dark) .bd-scroll-top-btn:hover {
          background: linear-gradient(135deg, #fcd34d, #f59e0b, #d97706);
          color: #000000;
          border-color: #fde68a;
          box-shadow: 0 0 28px rgba(251, 191, 36, 0.65);
          transform: translateY(-4px);
        }
      `}</style>

      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        title="Back to Top"
        className="bd-scroll-top-btn group fixed bottom-36 right-5 z-50 w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-xl cursor-pointer"
      >
        <ArrowUp className="w-5 h-5 stroke-[2.75] transition-transform duration-300 group-hover:-translate-y-0.5" />
      </button>
    </>
  );
}