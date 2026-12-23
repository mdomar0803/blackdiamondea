import { addChatLead, checkUserExists } from "@/lib/googleSheet";
import { validateLead } from "@/lib/chatValidation";
import {
  CHAT_SESSION_TTL_SECONDS,
  buildChatSessionCookie,
  createChatSessionToken,
  getClientIp,
  isAllowedOrigin,
  jsonResponse,
  rateLimit,
  readJsonBody,
} from "@/lib/chatSecurity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_CHARS = 8 * 1024;
const SESSION_RATE_LIMIT = { limit: 12, windowMs: 10 * 60 * 1000 };

async function saveLeadBestEffort(lead) {
  if (
    !process.env.GOOGLE_SHEET_ID ||
    !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    !process.env.GOOGLE_PRIVATE_KEY
  ) {
    return;
  }

  try {
    const exists = await checkUserExists(lead.email);
    if (!exists) {
      await addChatLead(lead);
    }
  } catch {
    // Lead storage must never block the chat from starting.
    console.warn("[chat-session] lead storage unavailable");
  }
}

export async function POST(req) {
  if (!isAllowedOrigin(req)) {
    return jsonResponse({ success: false, error: "Request not allowed." }, 403);
  }

  const ip = getClientIp(req);
  const limit = rateLimit(`chat-session:${ip}`, SESSION_RATE_LIMIT);
  if (!limit.allowed) {
    return jsonResponse(
      {
        success: false,
        error: "Too many attempts. Please wait a few minutes and try again.",
      },
      429,
      { "Retry-After": String(limit.retryAfter) }
    );
  }

  const body = await readJsonBody(req, MAX_BODY_CHARS);
  if (body.error) {
    return jsonResponse({ success: false, error: body.error }, body.status);
  }

  const validation = validateLead(body.data);
  if (!validation.ok) {
    return jsonResponse(
      {
        success: false,
        error: "Please check your name and email.",
        fields: validation.errors,
      },
      400
    );
  }

  try {
    const token = createChatSessionToken(validation.lead);
    await saveLeadBestEffort(validation.lead);

    return jsonResponse(
      {
        success: true,
        lead: validation.lead,
        expiresAt: Date.now() + CHAT_SESSION_TTL_SECONDS * 1000,
      },
      200,
      { "Set-Cookie": buildChatSessionCookie(token) }
    );
  } catch {
    console.error("[chat-session] failed to create chat session");
    return jsonResponse(
      { success: false, error: "Could not start the chat right now. Please try again." },
      500
    );
  }
}
