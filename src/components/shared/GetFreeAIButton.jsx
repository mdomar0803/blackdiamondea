"use client";

import React, { useState } from "react";
import { CloudDownload, Sparkles } from "lucide-react";
import FreeOfferPopup from "../popup/FreeOfferPopup";

export default function GetFreeAIButton() {
  const [isFreePopupOpen, setIsFreePopupOpen] = useState(false);

  const handleOpenFreePopup = () => {
    setIsFreePopupOpen(true);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("open-free-offer-popup"));
    }
  };

  return (
    <>
      <div className="relative w-full">
        <FreeOfferPopup
          isOpen={isFreePopupOpen}
          setIsOpen={setIsFreePopupOpen}
        />
      </div>

      <div className="fixed bottom-20 right-5 z-50 flex items-center">
        {/* External Speech Bubble ("Get Free AI") */}
        <button
          type="button"
          onClick={handleOpenFreePopup}
          aria-label="Get Free AI"
          className="bd-free-ai-bubble-wrap group relative mr-2.5 hidden lg:flex items-center transition-transform duration-300 hover:-translate-x-0.5 cursor-pointer"
        >
          <div className="bd-free-ai-bubble relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-xl text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-amber-400 shrink-0 animate-pulse" />
            <span className="leading-none whitespace-nowrap">Get Free AI</span>

            {/* Speech Bubble Pointer / Arrow */}
            <div
              className="
                bd-free-ai-pointer
                absolute 
                top-1/2 -right-1.5 -translate-y-1/2 
                w-0 h-0 
                border-t-[5px] border-t-transparent 
                border-b-[5px] border-b-transparent 
                border-l-[6px]
              "
            />
          </div>
        </button>

        {/* Glass Circle Button: White/Black Glass by default, Blue/Gold on Hover */}
        <button
          type="button"
          onClick={handleOpenFreePopup}
          aria-label="Get Free AI"
          title="Get Free AI"
          className="
            bd-free-ai-btn
            relative
            flex items-center justify-center 
            w-12 h-12 
            rounded-full 
            backdrop-blur-xl
            origin-center
            animate-zoom-shake
            cursor-pointer
          "
        >
          <CloudDownload className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>
    </>
  );
}