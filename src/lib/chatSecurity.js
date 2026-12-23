import "server-only";
import crypto from "node:crypto";

export const CHAT_SESSION_COOKIE = "bd_chat_session";
export const CHAT_SESSION_TTL_SECONDS = 2 * 60 * 60;

const RATE_STORE_LIMIT = 5000;
const rateStore =
  globalThis.__bdChatRateLimitStore ?? (globalThis.__bdChatRateLimitStore = new Map());

function getSecretMaterial() {
  const secret =
    process.env.CHAT_SESSION_SECRET ||
    process.env.GOOGLE_PRIVATE_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Chat session secret is not configured.");
    }
    return "blackdiamond-chat-local-development-secret";
  }

  return String(secret);
}

function getEncryptionKey() {
  return crypto.createHash("sha256").update(getSecretMaterial(), "utf8").digest();
}

/** Encrypt + authenticate the short-lived chat session payload (AES-256-GCM). */
export function createChatSessionToken(lead) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sid: crypto.randomUUID(),
    name: lead.name,
    email: lead.email,
    iat: now,
    exp: now + CHAT_SESSION_TTL_SECONDS,
  };

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${iv.toString("base64url")}.${encrypted.toString("base64url")}.${tag.toString("base64url")}`;
}

export function verifyChatSessionToken(token) {
  if (typeof token !== "string" || !token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const iv = Buffer.from(parts[0], "base64url");
    const encrypted = Buffer.from(parts[1], "base64url");
    const tag = Buffer.from(parts[2], "base64url");
    if (iv.length !== 12 || tag.length !== 16 || encrypted.length === 0) return null;

    const decipher = crypto.createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    const payload = JSON.parse(decrypted.toString("utf8"));

    if (!payload || typeof payload !== "object") return null;
    if (typeof payload.exp !== "number" || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (
      typeof payload.sid !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function getChatSession(req) {
  const cookieHeader = req.headers.get("cookie") || "";
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const name = part.slice(0, index).trim();
    if (name !== CHAT_SESSION_COOKIE) continue;
    const value = part.slice(index + 1).trim();
    return verifyChatSessionToken(value);
  }
  return null;
}

export function buildChatSessionCookie(token) {
  const parts = [
    `${CHAT_SESSION_COOKIE}=${token}`,
    "Path=/api/chat",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${CHAT_SESSION_TTL_SECONDS}`,
  ];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
}

export function isAllowedOrigin(req) {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = req.headers.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const allowedHosts = new Set();

    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    if (host) allowedHosts.add(host.split(",")[0].trim().toLowerCase());

    if (process.env.NEXT_PUBLIC_SITE_URL) {
      allowedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    }

    if (process.env.CHAT_ALLOWED_ORIGINS) {
      for (const entry of process.env.CHAT_ALLOWED_ORIGINS.split(",")) {
        const trimmed = entry.trim();
        if (!trimmed) continue;
        try {
          allowedHosts.add(new URL(trimmed).host.toLowerCase());
        } catch {
          allowedHosts.add(trimmed.toLowerCase());
        }
      }
    }

    return allowedHosts.has(originHost);
  } catch {
    return false;
  }
}

export function getClientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  const candidate = forwarded
    ? forwarded.split(",")[0]
    : req.headers.get("x-real-ip") || "unknown";
  return String(candidate).trim().slice(0, 64) || "unknown";
}

export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();

  if (rateStore.size >= RATE_STORE_LIMIT) {
    for (const [entryKey, entry] of rateStore) {
      if (entry.resetAt <= now) rateStore.delete(entryKey);
    }
    if (rateStore.size >= RATE_STORE_LIMIT) {
      const oldestKey = rateStore.keys().next().value;
      if (oldestKey) rateStore.delete(oldestKey);
    }
  }

  let entry = rateStore.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    rateStore.set(key, entry);
  }
  entry.count += 1;

  return {
    allowed: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

export function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      ...extraHeaders,
    },
  });
}

export async function readJsonBody(req, maxChars) {
  const contentType = (req.headers.get("content-type") || "").toLowerCase();
  if (!contentType.includes("application/json")) {
    return { error: "Content-Type must be application/json.", status: 415 };
  }

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > maxChars * 4) {
    return { error: "Request body is too large.", status: 413 };
  }

  let raw;
  try {
    raw = await req.text();
  } catch {
    return { error: "Could not read request body.", status: 400 };
  }

  if (raw.length > maxChars) {
    return { error: "Request body is too large.", status: 413 };
  }

  try {
    return { data: JSON.parse(raw) };
  } catch {
    return { error: "Invalid JSON body.", status: 400 };
  }
}
