"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import RobotIcon from "@/components/chat/RobotIcon";

export default function GetFreeAIButton() {
  const handleOpenChat = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("open-ai-chat"));
    }
  };

  return (
    <div className="fixed bottom-20 right-5 z-50 flex items-center">
      {/* External Speech Bubble ("BlackDiamond Assistant") */}
      <button
        type="button"
        onClick={handleOpenChat}
        aria-label="BlackDiamond Assistant"
        aria-haspopup="dialog"
        className="bd-free-ai-bubble-wrap group relative mr-2.5 hidden lg:flex items-center transition-transform duration-300 hover:-translate-x-0.5 cursor-pointer"
      >
        <div className="bd-free-ai-bubble relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-xl text-xs font-bold tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-amber-400 shrink-0 animate-pulse" />
          <span className="leading-none whitespace-nowrap">BlackDiamond Assistant</span>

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
        onClick={handleOpenChat}
        aria-label="BlackDiamond Assistant"
        aria-haspopup="dialog"
        title="BlackDiamond Assistant"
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
        <RobotIcon className="w-6 h-6" />
      </button>
    </div>
  );
}
