"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  SendHorizontal,
  X,
} from "lucide-react";
import { validateLead } from "@/lib/chatValidation";
import RobotIcon from "./RobotIcon";

const MAX_USER_CHARS = 1000;
const REQUEST_TIMEOUT_MS = 60000;
const LEAD_STORAGE_KEY = "bd_chat_lead";

const QUICK_PROMPTS = [
  {
    label: "EA Plans & Pricing",
    prompt: "What are the BlackDiamond Special EA plans and prices?",
  },
  {
    label: "Payment Methods",
    prompt: "Which payment methods do you accept?",
  },
  {
    label: "Special Pro Tools",
    prompt: "What is included in Special Pro Tools?",
  },
  {
    label: "Free Download",
    prompt: "How can I get the free BlackDiamond AI download?",
  },
];

const ASK_ME_LABELS = ["Ask me", "Need EA help?", "Diamond AI ready"];

function createMessageId() {
  try {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }
  } catch {
    // crypto.randomUUID can be unavailable in non-secure contexts.
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createWelcomeMessage(name) {
  const firstName = String(name || "").trim().split(/\s+/)[0] || "there";
  return {
    id: "welcome",
    role: "assistant",
    content: `Hey ${firstName}, thanks for reaching out. What can I help you with today?`,
  };
}

function normalizeUrl(raw) {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return null;

  if (value.startsWith("/")) {
    if (value.startsWith("//") || value.includes("\\")) return null;
    return value;
  }

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const host = url.hostname.toLowerCase();
    const allowed =
      host === "blackdiamondea.info" ||
      host.endsWith(".blackdiamondea.info") ||
      host === "t.me" ||
      host === "telegram.me";
    return allowed ? url.toString() : null;
  } catch {
    return null;
  }
}

function renderInline(text) {
  const pattern =
    /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s<>()]+)/g;
  const nodes = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];

    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      nodes.push(
        <strong
          key={`b-${key++}`}
          className="font-bold text-slate-900 dark:text-white"
        >
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (
      token.startsWith("`") &&
      token.endsWith("`") &&
      token.length > 2
    ) {
      nodes.push(
        <code
          key={`c-${key++}`}
          className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-sky-700 dark:bg-white/10 dark:text-amber-200"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\(([^)\s]+)\)$/);
      const href = linkMatch ? normalizeUrl(linkMatch[2]) : null;
      if (linkMatch && href) {
        const external = /^https?:\/\//i.test(href);
        nodes.push(
          <a
            key={`l-${key++}`}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="font-semibold text-sky-700 underline decoration-sky-400/60 underline-offset-2 transition-colors hover:text-sky-600 dark:text-amber-300 dark:hover:text-amber-200"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    } else {
      const trailingMatch = token.match(/[.,;:!?]+$/);
      const trailing = trailingMatch ? trailingMatch[0] : "";
      const cleanUrl = trailing ? token.slice(0, -trailing.length) : token;
      const href = normalizeUrl(cleanUrl);
      if (href) {
        const external = /^https?:\/\//i.test(href);
        nodes.push(
          <a
            key={`u-${key++}`}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="break-all font-semibold text-sky-700 underline decoration-sky-400/60 underline-offset-2 transition-colors hover:text-sky-600 dark:text-amber-300 dark:hover:text-amber-200"
          >
            {cleanUrl}
          </a>,
        );
        if (trailing) nodes.push(trailing);
      } else {
        nodes.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function FormattedMessage({ text }) {
  const lines = String(text ?? "").split(/\r?\n/);

  return (
    <div className="space-y-1.5">
      {lines.map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return (
            <div key={`gap-${index}`} className="h-1" aria-hidden="true" />
          );
        }

        const bullet = trimmed.match(/^[-*•]\s+(.*)$/);
        if (bullet) {
          return (
            <div key={`li-${index}`} className="flex items-start gap-2 pl-0.5">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500 dark:bg-[#fbbf24]" />
              <span>{renderInline(bullet[1])}</span>
            </div>
          );
        }

        const numbered = trimmed.match(/^(\d+)[.)]\s+(.*)$/);
        if (numbered) {
          return (
            <div key={`ol-${index}`} className="flex items-start gap-2 pl-0.5">
              <span className="shrink-0 font-bold text-sky-600 dark:text-amber-400">
                {numbered[1]}.
              </span>
              <span>{renderInline(numbered[2])}</span>
            </div>
          );
        }

        const heading = trimmed.match(/^#{1,6}\s+(.*)$/);
        if (heading) {
          return (
            <p
              key={`h-${index}`}
              className="font-extrabold text-slate-900 dark:text-white"
            >
              {renderInline(heading[1])}
            </p>
          );
        }

        return <p key={`p-${index}`}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}

function BotAvatar({ compact = false }) {
  return (
    <span
      aria-hidden="true"
      className={`bd-chat-avatar flex shrink-0 items-center justify-center ${
        compact ? "h-7 w-7 rounded-xl" : "h-10 w-10 rounded-2xl"
      }`}
    >
      <RobotIcon className={compact ? "h-4 w-4" : "h-6 w-6"} />
    </span>
  );
}

function DraggableRobotCharacter({
  isOpen,
  isThinking,
  bubbleText,
  showBubble,
  pos,
  onPositionChange,
  onToggleOpen,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const robotRef = useRef(null);

  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const rect = robotRef.current?.getBoundingClientRect();
    if (!rect) return;

    movedRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      startX: event.clientX,
      startY: event.clientY,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 6) {
      movedRef.current = true;
    }

    const width = robotRef.current?.offsetWidth || 104;
    const height = robotRef.current?.offsetHeight || 132;
    const maxX = Math.max(12, window.innerWidth - width - 12);
    const maxY = Math.max(12, window.innerHeight - height - 12);

    const nextX = Math.min(
      maxX,
      Math.max(12, event.clientX - dragRef.current.offsetX),
    );
    const nextY = Math.min(
      maxY,
      Math.max(12, event.clientY - dragRef.current.offsetY),
    );

    onPositionChange({ x: nextX, y: nextY });
  };

  const finishDrag = (event) => {
    if (!dragRef.current) return;
    if (
      event?.pointerId !== undefined &&
      event.pointerId !== dragRef.current.pointerId
    ) {
      return;
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleClick = () => {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    onToggleOpen();
  };

  const style = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px`, right: "auto", bottom: "auto" }
    : undefined;

  return (
    <div
      ref={robotRef}
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={
        isOpen ? "Close BlackDiamond robot chat" : "Open BlackDiamond robot chat"
      }
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggleOpen();
        }
      }}
      className={`fixed bottom-5 right-4 z-[9999] select-none touch-none sm:right-6 ${
        isDragging ? "cursor-grabbing scale-105" : "cursor-grab"
      } transition-transform duration-150`}
    >
      <style jsx>{`
        @keyframes bdRobotWalkBob {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          25% {
            transform: translateY(-4px) rotate(-1.6deg);
          }
          75% {
            transform: translateY(-4px) rotate(1.6deg);
          }
        }
        @keyframes bdHeadNod {
          0%,
          100% {
            transform: rotate(0deg) translateY(0px);
          }
          30% {
            transform: rotate(-5deg) translateY(-1.5px);
          }
          70% {
            transform: rotate(5deg) translateY(-1px);
          }
        }
        @keyframes bdEyeBlinkBig {
          0%,
          86%,
          100% {
            transform: scaleY(1);
          }
          90%,
          94% {
            transform: scaleY(0.08);
          }
        }
        @keyframes bdThinkArmPro {
          0%,
          100% {
            transform: rotate(-48deg) translate(-4px, -9px);
          }
          50% {
            transform: rotate(-58deg) translate(-6px, -12px);
          }
        }
        @keyframes bdWaveArmPro {
          0%,
          100% {
            transform: rotate(-10deg);
          }
          50% {
            transform: rotate(-42deg) translateY(-4px);
          }
        }
        @keyframes bdLegStepL {
          0%,
          100% {
            transform: translate(0px, 0px) rotate(0deg);
          }
          50% {
            transform: translate(-2px, -4px) rotate(-8deg);
          }
        }
        @keyframes bdLegStepR {
          0%,
          100% {
            transform: translate(0px, 0px) rotate(0deg);
          }
          50% {
            transform: translate(2px, -4px) rotate(8deg);
          }
        }
        @keyframes bdDiamondSpin {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.9;
          }
          50% {
            transform: scale(1.18);
            opacity: 1;
          }
        }
        @keyframes bdBubbleFloat {
          0% {
            opacity: 0;
            transform: translate(-50%, 6px) scale(0.92);
          }
          18%,
          82% {
            opacity: 1;
            transform: translate(-50%, 0px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -5px) scale(0.95);
          }
        }
        .bd-robot-walk {
          animation: bdRobotWalkBob 3.2s ease-in-out infinite;
        }
        .bd-head-nod {
          transform-box: fill-box;
          transform-origin: bottom center;
          animation: bdHeadNod 4.8s ease-in-out infinite;
        }
        .bd-eye-big {
          transform-box: fill-box;
          transform-origin: center;
          animation: bdEyeBlinkBig 5s ease-in-out infinite;
        }
        .bd-arm-think {
          transform-box: fill-box;
          transform-origin: top center;
          animation: bdThinkArmPro 2.4s ease-in-out infinite;
        }
        .bd-arm-wave {
          transform-box: fill-box;
          transform-origin: top center;
          animation: bdWaveArmPro 0.95s ease-in-out infinite;
        }
        .bd-leg-l {
          transform-box: fill-box;
          transform-origin: top center;
          animation: bdLegStepL 1.8s ease-in-out infinite;
        }
        .bd-leg-r {
          transform-box: fill-box;
          transform-origin: top center;
          animation: bdLegStepR 1.8s ease-in-out 0.9s infinite;
        }
        .bd-diamond-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: bdDiamondSpin 2.6s ease-in-out infinite;
        }
        .bd-ask-bubble {
          animation: bdBubbleFloat 4.4s ease-in-out infinite;
        }
      `}</style>

      {/* Floating "Ask me" / "Thinking..." Bubble */}
      {(showBubble || isThinking) && (
        <div
          className={`pointer-events-none absolute -top-10 left-1/2 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-300/75 bg-[#0B0B10]/95 px-3.5 py-1 text-[11px] font-black tracking-wide text-amber-300 shadow-[0_0_22px_rgba(245,158,11,0.42)] ${
            isThinking ? "opacity-100 -translate-x-1/2" : "bd-ask-bubble"
          }`}
        >
          <span className="inline-block h-2 w-2 rotate-45 bg-amber-400" />
          <span>{isThinking ? "Thinking..." : bubbleText}</span>
        </div>
      )}

      {/* Stylish Diamond-Themed Robot */}
      <div className="bd-robot-walk relative drop-shadow-[0_14px_28px_rgba(245,158,11,0.34)]">
        <svg
          width="104"
          height="130"
          viewBox="0 0 104 130"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bdGoldLuxury" x1="0" y1="0" x2="104" y2="130">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="bdObsidian" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b18" />
              <stop offset="100%" stopColor="#070709" />
            </linearGradient>
            <radialGradient id="bdEyeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="65%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
          </defs>

          {/* Soft Ground Shadow */}
          <ellipse cx="52" cy="123" rx="26" ry="4.5" fill="#f59e0b" fillOpacity="0.22" />

          {/* Head Group (Nods & Blinks) */}
          <g className="bd-head-nod">
            {/* Diamond Antenna */}
            <line x1="52" y1="13" x2="52" y2="23" stroke="url(#bdGoldLuxury)" strokeWidth="3" strokeLinecap="round" />
            <polygon
              className="bd-diamond-pulse"
              points="52,3 59,10 52,17 45,10"
              fill="url(#bdGoldLuxury)"
              stroke="#fef9c3"
              strokeWidth="1.2"
            />

            {/* Head Shell */}
            <rect
              x="21"
              y="23"
              width="62"
              height="40"
              rx="17"
              fill="url(#bdObsidian)"
              stroke="url(#bdGoldLuxury)"
              strokeWidth="2.5"
            />

            {/* Ear Trim */}
            <rect x="16" y="36" width="5" height="14" rx="2.5" fill="url(#bdGoldLuxury)" />
            <rect x="83" y="36" width="5" height="14" rx="2.5" fill="url(#bdGoldLuxury)" />

            {/* Big Round Blinking Eyes */}
            <g className="bd-eye-big">
              <circle cx="38.5" cy="43" r="8.8" fill="#09090b" stroke="#fbbf24" strokeWidth="1.8" />
              <circle cx="38.5" cy="43" r="6.8" fill="url(#bdEyeGlow)" />
              <circle cx="41.2" cy="40.2" r="2.3" fill="#ffffff" />
            </g>

            <g className="bd-eye-big">
              <circle cx="65.5" cy="43" r="8.8" fill="#09090b" stroke="#fbbf24" strokeWidth="1.8" />
              <circle cx="65.5" cy="43" r="6.8" fill="url(#bdEyeGlow)" />
              <circle cx="68.2" cy="40.2" r="2.3" fill="#ffffff" />
            </g>

            {/* Sleek Smile Visor Line */}
            <path
              d="M46 55.5 Q52 59 58 55.5"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Neck */}
          <rect x="44" y="63" width="16" height="7" rx="3" fill="url(#bdGoldLuxury)" />

          {/* Torso */}
          <path
            d="M27 74 C27 70 31 69 35 69 L69 69 C73 69 77 70 77 74 L73 97 C72 100 69 101 66 101 L38 101 C35 101 32 100 31 97 Z"
            fill="url(#bdObsidian)"
            stroke="url(#bdGoldLuxury)"
            strokeWidth="2.4"
          />

          {/* Glowing Diamond Chest Emblem */}
          <polygon
            className="bd-diamond-pulse"
            points="52,74 62,85 52,96 42,85"
            fill="#f59e0b"
            fillOpacity="0.24"
            stroke="url(#bdGoldLuxury)"
            strokeWidth="2"
          />
          <polygon points="52,79 57,85 52,91 47,85" fill="#fef08a" />

          {/* Left Arm (Thinking on Head / Waving) */}
          <g className={isThinking ? "bd-arm-wave" : "bd-arm-think"}>
            <rect
              x="12"
              y="72"
              width="11"
              height="24"
              rx="5.5"
              fill="url(#bdObsidian)"
              stroke="url(#bdGoldLuxury)"
              strokeWidth="2.1"
            />
            <circle cx="17.5" cy="98" r="5" fill="url(#bdGoldLuxury)" />
          </g>

          {/* Right Arm (Subtle Swing) */}
          <g className="bd-leg-l">
            <rect
              x="81"
              y="72"
              width="11"
              height="24"
              rx="5.5"
              fill="url(#bdObsidian)"
              stroke="url(#bdGoldLuxury)"
              strokeWidth="2.1"
            />
            <circle cx="86.5" cy="98" r="5" fill="url(#bdGoldLuxury)" />
          </g>

          {/* Stylish Walking Legs */}
          <g className="bd-leg-l">
            <rect
              x="35"
              y="101"
              width="10"
              height="16"
              rx="5"
              fill="#18181b"
              stroke="url(#bdGoldLuxury)"
              strokeWidth="1.9"
            />
            <path
              d="M30 116 L47 116 C49.5 116 51 118 51 120.5 L30 120.5 Z"
              fill="url(#bdGoldLuxury)"
            />
          </g>

          <g className="bd-leg-r">
            <rect
              x="59"
              y="101"
              width="10"
              height="16"
              rx="5"
              fill="#18181b"
              stroke="url(#bdGoldLuxury)"
              strokeWidth="1.9"
            />
            <path
              d="M53 116 L70 116 C72.5 116 74 118 74 120.5 L53 120.5 Z"
              fill="url(#bdGoldLuxury)"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

const LEAD_FIELDS = [
  {
    key: "name",
    label: "Full Name",
    type: "text",
    autoComplete: "name",
    placeholder: "John Doe",
    maxLength: 80,
  },
  {
    key: "email",
    label: "Email Address",
    type: "email",
    autoComplete: "email",
    inputMode: "email",
    placeholder: "john@example.com",
    maxLength: 254,
  },
];

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [robotPos, setRobotPos] = useState(null);
  const [session, setSession] = useState(null);
  const [leadForm, setLeadForm] = useState({ name: "", email: "" });
  const [leadErrors, setLeadErrors] = useState({});
  const [leadError, setLeadError] = useState("");
  const [isStarting, setIsStarting] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [bubbleIndex, setBubbleIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(true);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const nameInputRef = useRef(null);
  const abortRef = useRef(null);
  const requestSeqRef = useRef(0);
  const loadingRef = useRef(false);

  // Periodically float "Ask me" above the robot when idle.
  useEffect(() => {
    if (isOpen || isLoading) {
      setShowBubble(false);
      return;
    }

    setShowBubble(true);
    const interval = setInterval(() => {
      setBubbleIndex((prev) => (prev + 1) % ASK_ME_LABELS.length);
      setShowBubble(true);
    }, 6200);

    return () => clearInterval(interval);
  }, [isOpen, isLoading]);

  // Restore the visitor's details for this browser tab only.
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(LEAD_STORAGE_KEY);
      if (!stored) return;
      const validation = validateLead(JSON.parse(stored));
      if (!validation.ok) {
        sessionStorage.removeItem(LEAD_STORAGE_KEY);
        return;
      }
      setLeadForm(validation.lead);
      setSession(validation.lead);
      setMessages([createWelcomeMessage(validation.lead.name)]);
    } catch {
      // Storage can be unavailable in private browsing.
    }
  }, []);

  // Open from the floating button or header CTA.
  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("open-ai-chat", handleOpen);
    return () => window.removeEventListener("open-ai-chat", handleOpen);
  }, []);

  // Close with Escape while open.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Abort any in-flight request on unmount.
  useEffect(() => {
    return () => {
      requestSeqRef.current += 1;
      loadingRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  // Focus the first field or composer on desktop when the panel opens.
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(min-width: 768px)").matches
      ) {
        if (session) inputRef.current?.focus();
        else nameInputRef.current?.focus();
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, session]);

  // Keep the latest message / typing indicator in view.
  useEffect(() => {
    if (!isOpen || !session) return;
    const container = scrollRef.current;
    if (!container) return;
    const raf = requestAnimationFrame(() => {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(raf);
  }, [messages, isLoading, error, isOpen, session]);

  // Auto-grow the textarea up to its max height.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input, isOpen, session]);

  const panelStyle = useMemo(() => {
    if (!robotPos || typeof window === "undefined") return undefined;
    const panelW = Math.min(400, window.innerWidth - 24);
    const panelH = Math.min(580, window.innerHeight * 0.68);
    const left = Math.min(
      Math.max(12, window.innerWidth - panelW - 16),
      Math.max(12, robotPos.x + 104 - panelW),
    );
    const preferAbove = robotPos.y - panelH - 14 >= 12;
    const top = preferAbove
      ? robotPos.y - panelH - 14
      : Math.min(window.innerHeight - panelH - 12, robotPos.y + 140);
    return { left: `${left}px`, top: `${top}px`, right: "auto", bottom: "auto" };
  }, [robotPos]);

  const handleLeadChange = (field) => (event) => {
    const value = event.target.value;
    setLeadForm((prev) => ({ ...prev, [field]: value }));
    setLeadErrors((prev) => ({ ...prev, [field]: "" }));
    setLeadError("");
  };

  const handleStartChat = async (event) => {
    event.preventDefault();
    if (isStarting) return;

    const validation = validateLead(leadForm);
    if (!validation.ok) {
      setLeadErrors(validation.errors);
      return;
    }

    setIsStarting(true);
    setLeadErrors({});
    setLeadError("");

    try {
      const res = await fetch("/api/chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(validation.lead),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data?.success) {
        if (data?.fields && typeof data.fields === "object") {
          setLeadErrors(data.fields);
        }
        throw new Error(
          (typeof data?.error === "string" && data.error) ||
            "Could not start the chat. Please try again.",
        );
      }

      const serverLead = validateLead(data.lead);
      const lead = serverLead.ok ? serverLead.lead : validation.lead;

      setSession(lead);
      setLeadForm(lead);
      setMessages([createWelcomeMessage(lead.name)]);
      setInput("");
      setError("");

      try {
        sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(lead));
      } catch {
        // Storage can be unavailable in private browsing.
      }
    } catch (err) {
      if (err instanceof TypeError) {
        setLeadError(
          "Network error. Please check your connection and try again.",
        );
      } else {
        setLeadError(
          err instanceof Error && err.message
            ? err.message
            : "Could not start the chat. Please try again.",
        );
      }
    } finally {
      setIsStarting(false);
    }
  };

  const requestAssistantReply = useCallback(async (conversation) => {
    const seq = ++requestSeqRef.current;
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;
    loadingRef.current = true;

    setIsLoading(true);
    setError("");

    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          messages: conversation.map((message) => ({
            id: message.id,
            role: message.role,
            parts: [{ type: "text", text: message.content }],
          })),
        }),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (seq !== requestSeqRef.current) return;

      if (res.status === 401) {
        try {
          sessionStorage.removeItem(LEAD_STORAGE_KEY);
        } catch {
          // Storage can be unavailable in private browsing.
        }
        setSession(null);
        setMessages([]);
        setLeadError(
          (typeof data?.error === "string" && data.error) ||
            "Your chat session expired. Please enter your details again.",
        );
        return;
      }

      if (
        !res.ok ||
        !data?.success ||
        typeof data?.text !== "string" ||
        !data.text.trim()
      ) {
        const message =
          (typeof data?.error === "string" && data.error) ||
          (typeof data?.message === "string" && data.message) ||
          `Request failed with status ${res.status}.`;
        throw new Error(message);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "assistant",
          content: data.text.trim(),
        },
      ]);
    } catch (err) {
      if (seq !== requestSeqRef.current) return;

      let friendlyMessage;
      if (err?.name === "AbortError") {
        friendlyMessage = timedOut
          ? "The assistant took too long to respond. Please try again."
          : "The request was cancelled. Please try again.";
      } else if (err instanceof TypeError) {
        friendlyMessage =
          "Network error. Please check your connection and try again.";
      } else if (err instanceof Error && err.message) {
        friendlyMessage = err.message;
      } else {
        friendlyMessage = "Something went wrong. Please try again.";
      }
      setError(friendlyMessage);
    } finally {
      clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      if (seq === requestSeqRef.current) {
        loadingRef.current = false;
        setIsLoading(false);
      }
    }
  }, []);

  const sendMessage = useCallback(
    async (rawText) => {
      if (!session) return;
      const text = (typeof rawText === "string" ? rawText : input).trim();
      if (!text || loadingRef.current) return;

      loadingRef.current = true;
      const userMessage = {
        id: createMessageId(),
        role: "user",
        content: text.slice(0, MAX_USER_CHARS),
      };
      const nextConversation = [...messages, userMessage];

      setMessages(nextConversation);
      setInput("");
      setError("");

      await requestAssistantReply(nextConversation);
    },
    [input, messages, requestAssistantReply, session],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    if (loadingRef.current) return;
    sendMessage();
  };

  const handleInputKeyDown = (event) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (
      event.nativeEvent?.isComposing ||
      event.isComposing ||
      event.keyCode === 229
    ) {
      return;
    }
    event.preventDefault();
    if (!loadingRef.current) sendMessage();
  };

  const handleRetry = () => {
    if (loadingRef.current) return;
    if (messages[messages.length - 1]?.role !== "user") return;
    requestAssistantReply(messages);
  };

  const handleReset = () => {
    requestSeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    loadingRef.current = false;

    setMessages(session ? [createWelcomeMessage(session.name)] : []);
    setInput("");
    setError("");
    setLeadError("");
    setIsLoading(false);
    inputRef.current?.focus?.();
  };

  const showReset = Boolean(
    session && (messages.length > 1 || isLoading || Boolean(error)),
  );
  const canSubmit = Boolean(input.trim()) && !isLoading;

  return (
    <>
      <DraggableRobotCharacter
        isOpen={isOpen}
        isThinking={isLoading || isStarting}
        bubbleText={ASK_ME_LABELS[bubbleIndex]}
        showBubble={showBubble}
        pos={robotPos}
        onPositionChange={setRobotPos}
        onToggleOpen={() => setIsOpen((prev) => !prev)}
      />

      {isOpen && (
        <section
          role="dialog"
          aria-label="BlackDiamond support chat"
          style={panelStyle}
          className="bd-chat-panel fixed bottom-[9.25rem] right-3 z-[9999] flex h-[min(68dvh,580px)] max-h-[calc(100dvh-10.5rem)] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-[24px] border border-amber-400/35 bg-white/95 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-2 duration-200 dark:bg-[#0B0B10]/95 sm:right-5 sm:w-[400px]"
        >
          {/* Top diamond-gold accent line */}
          <div className="pointer-events-none absolute inset-x-6 top-0 z-10 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/90 to-transparent" />

          {/* Header */}
          <div className="bd-chat-header relative flex shrink-0 items-center gap-3 border-b border-amber-500/20 px-4 py-3.5 backdrop-blur-xl">
            <div className="relative shrink-0">
              <BotAvatar />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-[#0B0A08]" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-extrabold tracking-wide text-slate-900 dark:text-white">
                BlackDiamond Assistant
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300/90">
                <span className="normal-case tracking-normal text-emerald-600 dark:text-emerald-400">
                  {isLoading ? "Thinking..." : "Online"}
                </span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {showReset && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Start a new chat"
                  title="New chat"
                  className="bd-chat-icon-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-amber-500/25 text-amber-700 transition hover:bg-amber-400/20 dark:text-amber-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                title="Close chat"
                className="bd-chat-icon-btn bd-chat-close-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-amber-500/25 text-amber-700 transition hover:bg-amber-400/20 dark:text-amber-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!session ? (
            <div className="bd-chat-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
              <div className="mb-3 rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] px-3.5 py-3">
                <p className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                  Start a conversation
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-600 dark:text-zinc-300">
                  Share your name and email first. Then you can ask us anything
                  about BlackDiamond EA or Special Pro Tools.
                </p>
              </div>

              <form onSubmit={handleStartChat} noValidate className="space-y-3">
                {LEAD_FIELDS.map((field, index) => {
                  const fieldError = leadErrors[field.key];
                  const errorId = `bd-chat-${field.key}-error`;
                  return (
                    <div key={field.key}>
                      <label
                        htmlFor={`bd-chat-${field.key}`}
                        className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300"
                      >
                        {field.label}
                      </label>
                      <input
                        ref={index === 0 ? nameInputRef : undefined}
                        id={`bd-chat-${field.key}`}
                        name={field.key}
                        type={field.type}
                        required
                        autoComplete={field.autoComplete}
                        inputMode={field.inputMode}
                        maxLength={field.maxLength}
                        value={leadForm[field.key]}
                        onChange={handleLeadChange(field.key)}
                        placeholder={field.placeholder}
                        aria-invalid={Boolean(fieldError)}
                        aria-describedby={fieldError ? errorId : undefined}
                        className="bd-chat-input w-full rounded-xl border border-amber-500/30 bg-white/80 px-3 py-2.5 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-amber-400 dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-500"
                      />
                      {fieldError && (
                        <p
                          id={errorId}
                          className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-300"
                        >
                          {fieldError}
                        </p>
                      )}
                    </div>
                  );
                })}

                {leadError && (
                  <div
                    role="alert"
                    className="bd-chat-error flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-[12px] leading-relaxed text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{leadError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isStarting}
                  className="bd-chat-send flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 text-[13px] font-extrabold text-black shadow-[0_0_20px_rgba(245,158,11,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isStarting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Starting chat...</span>
                    </>
                  ) : (
                    <>
                      <RobotIcon className="h-4 w-4" />
                      <span>Start Chat</span>
                    </>
                  )}
                </button>
              </form>

              <p className="mt-3 px-1 text-[10.5px] leading-relaxed text-slate-500 dark:text-zinc-400">
                We only use these details to respond to your inquiry.{" "}
                <a
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-amber-700 underline underline-offset-2 dark:text-amber-300"
                >
                  Privacy Policy
                </a>
              </p>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div
                ref={scrollRef}
                role="log"
                aria-live="polite"
                aria-relevant="additions text"
                aria-label="Chat messages"
                className="bd-chat-scroll relative min-h-0 flex-1 space-y-3.5 overflow-y-auto px-3.5 py-4 sm:px-4"
              >
                {messages.map((message) => {
                  const isUser = message.role === "user";
                  return (
                    <div
                      key={message.id}
                      className={`bd-chat-message-in flex items-end gap-2 ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isUser && <BotAvatar compact />}
                      <div
                        className={`max-w-[85%] break-words rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                          isUser
                            ? "bd-chat-user-bubble rounded-br-md bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 text-black"
                            : "bd-chat-assistant-bubble rounded-bl-md border border-amber-500/20 bg-slate-100/90 text-slate-900 dark:bg-white/[0.05] dark:text-zinc-100"
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap font-semibold">
                            {message.content}
                          </p>
                        ) : (
                          <FormattedMessage text={message.content} />
                        )}
                      </div>
                    </div>
                  );
                })}

                {messages.length === 1 && !isLoading && !error && (
                  <div className="bd-chat-message-in flex flex-wrap gap-2 pl-9 pt-1">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt.label}
                        type="button"
                        onClick={() => sendMessage(prompt.prompt)}
                        className="bd-chat-chip cursor-pointer rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-[11.5px] font-bold text-amber-800 transition hover:bg-amber-400 hover:text-black dark:text-amber-300"
                      >
                        {prompt.label}
                      </button>
                    ))}
                  </div>
                )}

                {isLoading && (
                  <div className="bd-chat-message-in flex items-end gap-2">
                    <BotAvatar compact />
                    <div
                      role="status"
                      aria-label="Assistant is typing"
                      className="bd-chat-assistant-bubble flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-amber-500/20 bg-white/[0.05] px-4 py-3.5"
                    >
                      <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.2s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.1s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400" />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bd-chat-message-in flex items-end gap-2">
                    <BotAvatar compact />
                    <div className="bd-chat-error max-w-[85%] rounded-2xl rounded-bl-md border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-rose-700 dark:text-rose-300">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <div className="space-y-2">
                          <p>{error}</p>
                          {messages[messages.length - 1]?.role === "user" && (
                            <button
                              type="button"
                              onClick={handleRetry}
                              disabled={isLoading}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-current/25 bg-white/60 px-2.5 py-1 text-[11px] font-bold transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white/10 dark:hover:bg-white/15"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Try again
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Composer */}
              <div className="bd-chat-composer shrink-0 border-t border-amber-500/20 px-3.5 pb-3 pt-3">
                <form onSubmit={handleSubmit} className="flex items-end gap-2">
                  <div className="bd-chat-input flex min-w-0 flex-1 items-end rounded-2xl border border-amber-500/30 bg-white/80 px-3 py-1 focus-within:border-amber-400 dark:bg-black/40">
                    <textarea
                      ref={inputRef}
                      rows={1}
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={handleInputKeyDown}
                      maxLength={MAX_USER_CHARS}
                      placeholder="Type your message..."
                      aria-label="Message the support assistant"
                      className="max-h-28 w-full resize-none overflow-y-auto bg-transparent py-1.5 text-[13px] leading-relaxed text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-zinc-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    aria-label="Send message"
                    title="Send message"
                    className="bd-chat-send flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 text-black shadow-[0_0_16px_rgba(245,158,11,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <SendHorizontal className="h-4 w-4" />
                  </button>
                </form>

                <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[10px] text-slate-400 dark:text-zinc-500">
                  {input.length > MAX_USER_CHARS * 0.8 && (
                    <span className="shrink-0 font-mono tabular-nums">
                      {input.length}/{MAX_USER_CHARS}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}