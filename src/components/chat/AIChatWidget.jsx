"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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

const ASK_ME_LABELS = ["Ask me", "Need EA help?", "Ask me anything"];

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
  onToggleOpen,
}) {
  const [pos, setPos] = useState(null);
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

    const width = robotRef.current?.offsetWidth || 88;
    const height = robotRef.current?.offsetHeight || 116;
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

    setPos({ x: nextX, y: nextY });
  };

  const finishDrag = (event) => {
    if (!dragRef.current) return;
    if (event?.pointerId !== undefined && event.pointerId !== dragRef.current.pointerId) {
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
      aria-label={isOpen ? "Close BlackDiamond robot chat" : "Open BlackDiamond robot chat"}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggleOpen();
        }
      }}
      className={`fixed bottom-5 right-4 z-[9999] select-none touch-none sm:right-6 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <style jsx>{`
        @keyframes bdRobotFloat {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        @keyframes bdEyeBlink {
          0%,
          90%,
          100% {
            transform: scaleY(1);
          }
          95% {
            transform: scaleY(0.12);
          }
        }
        @keyframes bdThinkArm {
          0%,
          100% {
            transform: rotate(-42deg) translateY(-6px);
          }
          50% {
            transform: rotate(-52deg) translateY(-9px);
          }
        }
        @keyframes bdWaveArm {
          0%,
          100% {
            transform: rotate(0deg);
          }
          50% {
            transform: rotate(-28deg) translateY(-4px);
          }
        }
        @keyframes bdLegWalk {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-2.5px);
          }
        }
        @keyframes bdBubblePop {
          0% {
            opacity: 0;
            transform: translate(-50%, 6px) scale(0.92);
          }
          15%,
          85% {
            opacity: 1;
            transform: translate(-50%, 0px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -4px) scale(0.95);
          }
        }
        .bd-robot-float {
          animation: bdRobotFloat 3.4s ease-in-out infinite;
        }
        .bd-robot-eye {
          transform-box: fill-box;
          transform-origin: center;
          animation: bdEyeBlink 4.2s ease-in-out infinite;
        }
        .bd-robot-arm-think {
          transform-box: fill-box;
          transform-origin: top center;
          animation: bdThinkArm 2.2s ease-in-out infinite;
        }
        .bd-robot-arm-wave {
          transform-box: fill-box;
          transform-origin: top center;
          animation: bdWaveArm 1.1s ease-in-out infinite;
        }
        .bd-robot-leg-l {
          animation: bdLegWalk 2.6s ease-in-out infinite;
        }
        .bd-robot-leg-r {
          animation: bdLegWalk 2.6s ease-in-out 1.3s infinite;
        }
        .bd-ask-bubble {
          animation: bdBubblePop 4.2s ease-in-out infinite;
        }
      `}</style>

      {/* Floating "Ask me" / "Thinking..." Bubble Above Head */}
      {(showBubble || isThinking) && (
        <div
          className={`pointer-events-none absolute -top-9 left-1/2 whitespace-nowrap rounded-full border border-amber-400/70 bg-[#0B0B10]/95 px-3 py-1 text-[11px] font-extrabold tracking-wide text-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.35)] ${
            isThinking ? "opacity-100 -translate-x-1/2" : "bd-ask-bubble"
          }`}
        >
          {isThinking ? "Thinking..." : bubbleText}
        </div>
      )}

      {/* Full Robot Body (Head, Blinking Round Eyes, Torso, Arm, Legs) */}
      <div className="bd-robot-float drop-shadow-[0_10px_24px_rgba(245,158,11,0.28)]">
        <svg
          width="88"
          height="112"
          viewBox="0 0 88 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bdGoldGrad" x1="0" y1="0" x2="88" y2="112">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="bdDarkShell" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c1917" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>

          {/* Antenna */}
          <line x1="44" y1="6" x2="44" y2="17" stroke="url(#bdGoldGrad)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="44" cy="6" r="4" fill="#fbbf24" />

          {/* Robot Head */}
          <rect
            x="20"
            y="17"
            width="48"
            height="34"
            rx="14"
            fill="url(#bdDarkShell)"
            stroke="url(#bdGoldGrad)"
            strokeWidth="2.4"
          />

          {/* Round Blinking Eyes */}
          <circle className="bd-robot-eye" cx="34.5" cy="34" r="5.5" fill="#fbbf24" />
          <circle className="bd-robot-eye" cx="53.5" cy="34" r="5.5" fill="#fbbf24" />
          <circle cx="36" cy="32.3" r="1.7" fill="#fffbeb" />
          <circle cx="55" cy="32.3" r="1.7" fill="#fffbeb" />

          {/* Neck */}
          <rect x="38" y="51" width="12" height="6" rx="2" fill="#d97706" />

          {/* Robot Torso */}
          <rect
            x="24"
            y="57"
            width="40"
            height="28"
            rx="10"
            fill="url(#bdDarkShell)"
            stroke="url(#bdGoldGrad)"
            strokeWidth="2.2"
          />
          {/* Chest Core */}
          <circle cx="44" cy="71" r="5.5" fill="#f59e0b" fillOpacity="0.25" stroke="#fbbf24" strokeWidth="1.6" />
          <circle cx="44" cy="71" r="2.2" fill="#fde68a" />

          {/* Left Arm (Touches Head While Thinking, Waves While Replying) */}
          <g className={isThinking ? "bd-robot-arm-wave" : "bd-robot-arm-think"}>
            <rect
              x="11"
              y="60"
              width="10"
              height="22"
              rx="5"
              fill="url(#bdDarkShell)"
              stroke="url(#bdGoldGrad)"
              strokeWidth="2"
            />
            <circle cx="16" cy="83" r="4.5" fill="#fbbf24" />
          </g>

          {/* Right Arm */}
          <g>
            <rect
              x="67"
              y="60"
              width="10"
              height="22"
              rx="5"
              fill="url(#bdDarkShell)"
              stroke="url(#bdGoldGrad)"
              strokeWidth="2"
            />
            <circle cx="72" cy="83" r="4.5" fill="#fbbf24" />
          </g>

          {/* Left Leg */}
          <g className="bd-robot-leg-l">
            <rect x="31" y="85" width="8" height="16" rx="4" fill="#27272a" stroke="#f59e0b" strokeWidth="1.6" />
            <rect x="28" y="99" width="14" height="7" rx="3.5" fill="url(#bdGoldGrad)" />
          </g>

          {/* Right Leg */}
          <g className="bd-robot-leg-r">
            <rect x="49" y="85" width="8" height="16" rx="4" fill="#27272a" stroke="#f59e0b" strokeWidth="1.6" />
            <rect x="46" y="99" width="14" height="7" rx="3.5" fill="url(#bdGoldGrad)" />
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
    }, 6500);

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
        onToggleOpen={() => setIsOpen((prev) => !prev)}
      />

      {isOpen && (
        <section
          role="dialog"
          aria-label="BlackDiamond support chat"
          className="bd-chat-panel fixed bottom-[8.75rem] right-3 z-[9999] flex h-[min(68dvh,580px)] max-h-[calc(100dvh-10rem)] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-[24px] animate-in fade-in slide-in-from-bottom-2 duration-200 sm:right-5 sm:w-[400px]"
        >
          {/* Top accent line */}
          <div className="pointer-events-none absolute inset-x-6 top-0 z-10 h-[1.5px] bg-gradient-to-r from-transparent via-sky-500/90 to-transparent dark:via-[#fbbf24]/90" />

          {/* Header */}
          <div className="bd-chat-header relative flex shrink-0 items-center gap-3 px-4 py-3.5 backdrop-blur-xl">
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
              <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-amber-300/90">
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
                  className="bd-chat-icon-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                title="Close chat"
                className="bd-chat-icon-btn bd-chat-close-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!session ? (
            <div className="bd-chat-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
              <div className="mb-3 rounded-2xl border border-sky-200/80 bg-sky-50/80 px-3.5 py-3 dark:border-amber-500/25 dark:bg-amber-500/[0.06]">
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
                        className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.14em] text-sky-700 dark:text-amber-300"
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
                        className="bd-chat-input w-full rounded-xl px-3 py-2.5 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-zinc-500"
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
                    className="bd-chat-error flex items-start gap-2 rounded-xl px-3 py-2.5 text-[12px] leading-relaxed"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{leadError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isStarting}
                  className="bd-chat-send flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[13px] font-extrabold disabled:cursor-not-allowed"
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
                  className="font-semibold text-sky-700 underline underline-offset-2 dark:text-amber-300"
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
                            ? "bd-chat-user-bubble rounded-br-md"
                            : "bd-chat-assistant-bubble rounded-bl-md"
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap font-medium">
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
                        className="bd-chat-chip cursor-pointer rounded-full px-3 py-1.5 text-[11.5px] font-bold"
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
                      className="bd-chat-assistant-bubble flex items-center gap-1.5 rounded-2xl rounded-bl-md px-4 py-3.5"
                    >
                      <span className="bd-chat-dot" />
                      <span className="bd-chat-dot" />
                      <span className="bd-chat-dot" />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bd-chat-message-in flex items-end gap-2">
                    <BotAvatar compact />
                    <div className="bd-chat-error max-w-[85%] rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[12.5px] leading-relaxed">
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
              <div className="bd-chat-composer shrink-0 border-t border-slate-200/80 px-3.5 pb-3 pt-3 dark:border-amber-500/20">
                <form onSubmit={handleSubmit} className="flex items-end gap-2">
                  <div className="bd-chat-input flex min-w-0 flex-1 items-end rounded-2xl px-3 py-1">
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
                    className="bd-chat-send flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed"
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