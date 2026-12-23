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

const ASK_ME_LABELS = ["Ask me", "Need EA help?", "BlackDiamond AI"];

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

function Authentic3DBlackDiamond({ isThinking }) {
  const canvasRef = useRef(null);
  const thinkingRef = useRef(isThinking);
  thinkingRef.current = isThinking;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 120;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Exact facets matching b13c10-1-final.png & 24330017-e988-560c-8a28-ce1ca5fc7a00.png
    // Crown, Girdle, Pavilion tip and kite facets
    const apex = [0, -32, 0];
    const crownRadius = 19;
    const girdleRadius = 33;
    const crownY = -14;
    const girdleY = -1;
    const tip = [0, 39, 0];
    const sides = 8;

    const crownRing = [];
    const girdleRing = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      crownRing.push([Math.cos(a) * crownRadius, crownY, Math.sin(a) * crownRadius]);
      girdleRing.push([Math.cos(a) * girdleRadius, girdleY, Math.sin(a) * girdleRadius]);
    }

    const faces = [];
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      faces.push([apex, crownRing[next], crownRing[i]]);
      faces.push([crownRing[i], crownRing[next], girdleRing[next]]);
      faces.push([crownRing[i], girdleRing[next], girdleRing[i]]);
      faces.push([girdleRing[i], girdleRing[next], tip]);
    }

    const rotateY = ([x, y, z], angle) => {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return [x * c + z * s, y, -x * s + z * c];
    };

    const rotateX = ([x, y, z], angle) => {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return [x, y * c - z * s, y * s + z * c];
    };

    const project = ([x, y, z], bounceY) => {
      const fov = 175;
      const scale = fov / (fov + z + 65);
      return {
        x: size / 2 + x * scale,
        y: size / 2 + (y + bounceY) * scale,
        z,
      };
    };

    const cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];

    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const norm = (v) => {
      const len = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const lightDir = norm([0.5, -0.7, 0.8]);

    let rafId = 0;
    let angleY = 0.35;
    const startTime = performance.now();

    // Eye direction states (looking left, right, blinking, smile)
    let eyeLookX = 0;
    let nextLookTime = 0;

    const render = (now) => {
      const t = (now - startTime) / 1000;
      const speed = thinkingRef.current ? 0.038 : 0.012;
      angleY += speed;
      const tiltX = 0.22 + Math.sin(t * 1.3) * 0.04;
      const bounceY = Math.sin(t * 2.3) * 3.8;

      // Update look direction every 2-3 seconds
      if (now > nextLookTime) {
        eyeLookX = (Math.random() - 0.5) * 3.2; // subtle left/right looking
        nextLookTime = now + 1800 + Math.random() * 1600;
      }

      ctx.clearRect(0, 0, size, size);

      // 1. Diamond's glowing crystalline reflection on base (instead of black shadow)
      ctx.save();
      const glowScale = 1 + Math.sin(t * 3) * 0.12;
      const glowGrad = ctx.createRadialGradient(
        size / 2,
        size - 9,
        0,
        size / 2,
        size - 9,
        28 * glowScale
      );
      glowGrad.addColorStop(0, "rgba(251, 191, 36, 0.55)");
      glowGrad.addColorStop(0.35, "rgba(217, 119, 6, 0.25)");
      glowGrad.addColorStop(0.7, "rgba(254, 240, 138, 0.08)");
      glowGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.ellipse(size / 2, size - 9, 28 * glowScale, 6 * glowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. 3D projection & sort faces
      const projectedFaces = faces
        .map((tri) => {
          const rot = tri.map((pt) => rotateX(rotateY(pt, angleY), tiltX));
          const normal = norm(cross(sub(rot[1], rot[0]), sub(rot[2], rot[0])));
          if (normal[2] <= 0) return null; // Backface culling

          const intensity = Math.max(0, dot(normal, lightDir));
          const avgZ = (rot[0][2] + rot[1][2] + rot[2][2]) / 3;
          const pts = rot.map((pt) => project(pt, bounceY));
          return { pts, avgZ, intensity };
        })
        .filter(Boolean)
        .sort((a, b) => a.avgZ - b.avgZ);

      // Render 3D facets
      for (const face of projectedFaces) {
        const { pts, intensity } = face;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath();

        // Obsidian deep black diamond facet with silver metallic gradient
        const baseVal = Math.round(12 + intensity * 42);
        const rimVal = Math.round(24 + intensity * 68);
        const silverTone = Math.round(175 + intensity * 78);

        ctx.fillStyle = `rgba(${baseVal}, ${baseVal}, ${rimVal + 8}, 0.96)`;
        ctx.fill();

        // Platinum/Silver facet edges
        ctx.strokeStyle = `rgba(${silverTone}, ${silverTone}, ${silverTone + 15}, ${0.36 + intensity * 0.6})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // 3. Neon pulse / Light running across edges (ছোটাছুটি করা নিওন আলো)
      ctx.save();
      const pulseProgress = (t * 1.5) % 1.0;
      projectedFaces.forEach((face, idx) => {
        if (idx % 2 === 0) {
          const { pts } = face;
          const p1 = pts[0];
          const p2 = pts[1];
          // Linear interpolation for traveling neon particle
          const pulseX = p1.x + (p2.x - p1.x) * pulseProgress;
          const pulseY = p1.y + (p2.y - p1.y) * pulseProgress;

          const pulseGlow = ctx.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, 5);
          pulseGlow.addColorStop(0, "#ffffff");
          pulseGlow.addColorStop(0.3, "#fde047");
          pulseGlow.addColorStop(0.7, "rgba(217, 119, 6, 0.45)");
          pulseGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = pulseGlow;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.restore();

      // 4. Large expressive round eyes
      const blinkCycle = t % 4.6;
      const isBlinking = blinkCycle > 4.35;
      const eyeY = size / 2 - 4 + bounceY * 0.88;
      const eyeSpread = 13.2;
      const eyeRadius = 7.8;

      const drawEye = (cx) => {
        ctx.save();
        ctx.translate(cx, eyeY);
        if (isBlinking) {
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 2.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-eyeRadius, 0);
          ctx.lineTo(eyeRadius, 0);
          ctx.stroke();
          ctx.restore();
          return;
        }

        // Luminous golden ring
        const eyeGlow = ctx.createRadialGradient(0, 0, eyeRadius - 1.5, 0, 0, eyeRadius + 2);
        eyeGlow.addColorStop(0, "#fde047");
        eyeGlow.addColorStop(0.6, "#f59e0b");
        eyeGlow.addColorStop(1, "rgba(217, 119, 6, 0.2)");
        ctx.fillStyle = eyeGlow;
        ctx.beginPath();
        ctx.arc(0, 0, eyeRadius + 2, 0, Math.PI * 2);
        ctx.fill();

        // Big eyeball
        ctx.fillStyle = "#fffbeb";
        ctx.beginPath();
        ctx.arc(0, 0, eyeRadius, 0, Math.PI * 2);
        ctx.fill();

        // Pupil looking around
        const pX = eyeLookX + Math.sin(angleY) * 1.2;
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.arc(pX, 0.4, 4.0, 0, Math.PI * 2);
        ctx.fill();

        // Specular reflection
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(pX - 1.6, -1.8, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawEye(size / 2 - eyeSpread);
      drawEye(size / 2 + eyeSpread);

      // 5. Smile (মুচকি হাসি)
      ctx.save();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(size / 2, size / 2 + 7 + bounceY * 0.9, 7.5, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={120}
      className="h-[120px] w-[120px]"
    />
  );
}

function Draggable3DDiamondBot({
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
  const botRef = useRef(null);

  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const rect = botRef.current?.getBoundingClientRect();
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

    const width = botRef.current?.offsetWidth || 120;
    const height = botRef.current?.offsetHeight || 120;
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
      ref={botRef}
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={
        isOpen ? "Close BlackDiamond AI chat" : "Open BlackDiamond AI chat"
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
        @keyframes bdBubbleReveal {
          0% {
            opacity: 0;
            transform: translate(-50%, 6px) scale(0.94);
          }
          18%,
          82% {
            opacity: 1;
            transform: translate(-50%, 0px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -4px) scale(0.95);
          }
        }
        .bd-bubble {
          animation: bdBubbleReveal 4.4s ease-in-out infinite;
        }
      `}</style>

      {(showBubble || isThinking) && (
        <div
          className={`pointer-events-none absolute -top-8 left-1/2 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-300/75 bg-[#0B0B10]/95 px-3 py-1 text-[10.5px] font-black tracking-wider text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.38)] ${
            isThinking ? "opacity-100 -translate-x-1/2" : "bd-bubble"
          }`}
        >
          <span className="h-1.5 w-1.5 rotate-45 bg-amber-400" />
          <span>{isThinking ? "Thinking..." : bubbleText}</span>
        </div>
      )}

      <Authentic3DBlackDiamond isThinking={isThinking} />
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
  const [botPos, setBotPos] = useState(null);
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

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("open-ai-chat", handleOpen);
    return () => window.removeEventListener("open-ai-chat", handleOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      requestSeqRef.current += 1;
      loadingRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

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

  useEffect(() => {
    if (!isOpen || !session) return;
    const container = scrollRef.current;
    if (!container) return;
    const raf = requestAnimationFrame(() => {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(raf);
  }, [messages, isLoading, error, isOpen, session]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input, isOpen, session]);

  const panelStyle = useMemo(() => {
    if (!botPos || typeof window === "undefined") return undefined;
    const panelW = Math.min(400, window.innerWidth - 24);
    const panelH = Math.min(580, window.innerHeight * 0.68);
    const left = Math.min(
      Math.max(12, window.innerWidth - panelW - 16),
      Math.max(12, botPos.x + 120 - panelW),
    );
    const preferAbove = botPos.y - panelH - 14 >= 12;
    const top = preferAbove
      ? botPos.y - panelH - 14
      : Math.min(window.innerHeight - panelH - 12, botPos.y + 132);
    return { left: `${left}px`, top: `${top}px`, right: "auto", bottom: "auto" };
  }, [botPos]);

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
      <Draggable3DDiamondBot
        isOpen={isOpen}
        isThinking={isLoading || isStarting}
        bubbleText={ASK_ME_LABELS[bubbleIndex]}
        showBubble={showBubble}
        pos={botPos}
        onPositionChange={setBotPos}
        onToggleOpen={() => setIsOpen((prev) => !prev)}
      />

      {isOpen && (
        <section
          role="dialog"
          aria-label="BlackDiamond support chat"
          style={panelStyle}
          className="bd-chat-panel fixed bottom-[8.75rem] right-3 z-[9999] flex h-[min(68dvh,580px)] max-h-[calc(100dvh-10rem)] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-[24px] border border-amber-400/35 bg-white/95 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-2 duration-200 dark:bg-[#0B0B10]/95 sm:right-5 sm:w-[400px]"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 z-10 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/90 to-transparent" />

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
                BlackDiamond AI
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