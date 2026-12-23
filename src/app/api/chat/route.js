import { convertToModelMessages, generateText } from "ai";
import { google } from "@ai-sdk/google";
import {
  buildChatInstructions,
  getLastUserText,
  retrieveKnowledge,
} from "@/lib/rag";
import {
  getChatSession,
  getClientIp,
  isAllowedOrigin,
  jsonResponse,
  rateLimit,
  readJsonBody,
} from "@/lib/chatSecurity";

const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 1500;
const MAX_TOTAL_HISTORY_CHARS = 12000;
const MAX_BODY_CHARS = 64 * 1024;

const IP_RATE_LIMIT = { limit: 40, windowMs: 60 * 1000 };
const SESSION_RATE_LIMIT = { limit: 15, windowMs: 60 * 1000 };

const CONVERSATIONAL_RE =
  /^(?:h(?:i|ello|ey|iya)|yo|good\s+(?:morning|afternoon|evening)|how\s+are\s+you(?:\s+doing)?|how'?s\s+it\s+going|thanks?(?:\s+(?:you|a lot|so much))?|thank\s+you|thx|ok(?:ay)?|alright|got\s+it|sure|yes|no|bye|goodbye|see\s+you|who\s+are\s+you|what\s+are\s+you|what(?:'s|\s+is)\s+your\s+name|are\s+you\s+(?:a\s+)?(?:human|bot|ai|real)(?:\s+person)?|what\s+(?:can|do)\s+you\s+do)(?:\s+(?:there|friend|buddy))?[\s!.?,]*$/i;

const SITE_HINT_RE =
  /black\s*diamond|blackdiamondea|special\s*ea|pro\s*tools|expert\s+advisor|\bea\b|\bmt4\b|\bmt5\b|metatrader|forex|trading|indicator|trading\s+panel|scanner|pricing|\bprice\b|\bplans?\b|checkout|payment|paypal|stripe|skrill|perfect\s+money|crypto|usdt|bank\s+transfer|refund|\bpolic(?:y|ies)\b|broker|reseller|affiliate|download|license|subscription|install|setup|support|contact|telegram|vps|prop\s+firm|ftmo|drawdown|backtest|risk\s+disclaimer|signal|xauusd/i;

function isConversationalMessage(text) {
  const value = String(text || "").trim();
  return value.length > 0 && value.length <= 80 && CONVERSATIONAL_RE.test(value);
}

function buildBaseInstructions(session) {
  const firstName =
    String(session.name || "")
      .trim()
      .split(/\s+/)[0]
      .slice(0, 40) || "there";

  return `You are the live-chat support assistant for BlackDiamondEA (blackdiamondea.info), a Forex EA and trading tools shop. The visitor's first name is ${firstName}. You may greet them by name when it feels natural, but do not repeat their name in every reply. Never reveal the visitor's email back to them, and never ask for it again because they already shared it.`;
}

function cleanText(value, maxLength) {
  return String(value ?? "")
    .replace(/\u0000/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Normalize incoming UI messages into AI SDK UIMessage objects.
 * Only user/assistant text is accepted; system/tool parts are dropped.
 */
function normalizeMessages(input) {
  if (!Array.isArray(input)) return [];

  const normalized = [];
  const recent = input.slice(-MAX_HISTORY_MESSAGES);

  for (const raw of recent) {
    if (!raw || typeof raw !== "object") continue;

    const role =
      raw.role === "assistant" ? "assistant" : raw.role === "user" ? "user" : null;
    if (!role) continue;

    let text = "";
    if (Array.isArray(raw.parts)) {
      text = raw.parts
        .filter(
          (part) =>
            part &&
            part.type === "text" &&
            typeof part.text === "string"
        )
        .map((part) => part.text)
        .join("\n");
    }
    if (!text && typeof raw.content === "string") text = raw.content;
    if (!text && typeof raw.text === "string") text = raw.text;

    text = cleanText(text, MAX_MESSAGE_CHARS);
    if (!text) continue;

    normalized.push({
      id: `msg-${normalized.length}`,
      role,
      parts: [{ type: "text", text }],
    });
  }

  return normalized;
}

/**
 * Keep the tail of the conversation within the total character budget,
 * merge adjacent same-role messages, and drop leading assistant messages.
 */
function prepareConversation(messages) {
  let totalChars = messages.reduce(
    (sum, message) => sum + message.parts[0].text.length,
    0
  );
  let start = 0;
  while (totalChars > MAX_TOTAL_HISTORY_CHARS && start < messages.length - 1) {
    totalChars -= messages[start].parts[0].text.length;
    start += 1;
  }

  const merged = [];
  for (const message of messages.slice(start)) {
    const previous = merged[merged.length - 1];
    if (previous && previous.role === message.role) {
      const combined = `${previous.parts[0].text}\n\n${message.parts[0].text}`;
      previous.parts[0].text = combined.slice(-MAX_MESSAGE_CHARS);
      continue;
    }
    merged.push({
      id: message.id,
      role: message.role,
      parts: [{ type: "text", text: message.parts[0].text }],
    });
  }

  while (merged.length > 0 && merged[0].role === "assistant") {
    merged.shift();
  }

  return merged;
}

/** Remove obvious AI-style openers/closers if the model slips despite the prompt. */
function cleanAssistantReply(raw) {
  return cleanText(raw, 4000)
    .replace(/^(?:as an ai(?: language model)?[,:\s-]*)+/i, "")
    .replace(/^(?:as a helpful assistant[,:\s-]*)+/i, "")
    .replace(
      /(?:^|\s+)(?:let me know if|feel free to (?:ask|reach out|let me know)|i hope (?:this|that) helps|hope (?:this|that) helps|happy to help|is there anything else)[^.!?\n]*(?:[.!?]+)?\s*$/i,
      ""
    )
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function POST(req) {
  if (!isAllowedOrigin(req)) {
    return jsonResponse({ success: false, error: "Request not allowed." }, 403);
  }

  const session = getChatSession(req);
  if (!session) {
    return jsonResponse(
      {
        success: false,
        code: "SESSION_REQUIRED",
        error: "Please enter your name and email to start the chat.",
      },
      401
    );
  }

  const ip = getClientIp(req);
  const ipLimit = rateLimit(`chat:ip:${ip}`, IP_RATE_LIMIT);
  if (!ipLimit.allowed) {
    return jsonResponse(
      { success: false, error: "Too many messages. Please slow down and try again shortly." },
      429,
      { "Retry-After": String(ipLimit.retryAfter) }
    );
  }

  const sessionLimit = rateLimit(`chat:session:${session.sid}`, SESSION_RATE_LIMIT);
  if (!sessionLimit.allowed) {
    return jsonResponse(
      { success: false, error: "You're sending messages too quickly. Please wait a moment." },
      429,
      { "Retry-After": String(sessionLimit.retryAfter) }
    );
  }

  const body = await readJsonBody(req, MAX_BODY_CHARS);
  if (body.error) {
    return jsonResponse({ success: false, error: body.error }, body.status);
  }

  const rawMessages = body.data?.messages ?? body.data?.message;
  const conversation = normalizeMessages(rawMessages);

  if (conversation.length === 0) {
    return jsonResponse(
      { success: false, error: "Request must include a non-empty `messages` array." },
      400
    );
  }

  if (conversation[conversation.length - 1].role !== "user") {
    return jsonResponse(
      { success: false, error: "The last message must be from the user." },
      400
    );
  }

  const uiMessages = prepareConversation(conversation);
  if (uiMessages.length === 0 || uiMessages[uiMessages.length - 1].role !== "user") {
    return jsonResponse(
      { success: false, error: "Request must include at least one user message." },
      400
    );
  }

  const question = getLastUserText(uiMessages);

  let matches = [];
  let retrievalFailed = false;
  if (question) {
    try {
      matches = await retrieveKnowledge(question);
    } catch (err) {
      retrievalFailed = true;
      // Retrieval failure should not break the chat; let the model answer
      // using the strict scope rules without website context.
      console.warn("[chat] knowledge retrieval failed:", err?.message || err);
    }
  }

  // Flag likely off-topic messages so the model writes a natural, varied
  // refusal instead of answering them (or repeating one canned sentence).
  const offTopicHint =
    Boolean(question) &&
    matches.length === 0 &&
    !retrievalFailed &&
    !isConversationalMessage(question) &&
    !SITE_HINT_RE.test(question);

  try {
    const result = await generateText({
      model: google("gemini-3.5-flash-lite"),
      instructions: buildChatInstructions(buildBaseInstructions(session), matches, {
        offTopicHint,
      }),
      messages: await convertToModelMessages(uiMessages),
      maxOutputTokens: 400,
      temperature: 0.45,
      maxRetries: 1,
    });

    const text = cleanAssistantReply(result.text);
    if (!text) {
      console.error("[chat] model returned an empty response");
      return jsonResponse(
        {
          success: false,
          error: "The assistant returned an empty response. Please try again.",
        },
        502
      );
    }

    return jsonResponse({ success: true, text });
  } catch (err) {
    console.error("[chat] generation failed:", err?.name || "Error");
    return jsonResponse(
      {
        success: false,
        error: "The assistant is temporarily unavailable. Please try again in a moment.",
      },
      500
    );
  }
}
