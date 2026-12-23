import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
} from "ai";
import { google } from "@ai-sdk/google";
import {
  buildChatInstructions,
  getLastUserText,
  retrieveKnowledge,
} from "@/lib/rag";

const BASE_INSTRUCTIONS =
  "You are BlackDiamondEA Chat Bot, the friendly support assistant for BlackDiamondEA website, a small robo forex software shop. Keep your answers short and helpful.";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Accept both `{ message }` (existing UI contract) and `{ messages }`.
  const uiMessages = body?.message ?? body?.messages;
  if (!Array.isArray(uiMessages) || uiMessages.length === 0) {
    return new Response(
      JSON.stringify({ error: "Request must include a non-empty `message` array." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const question = getLastUserText(uiMessages);

  let matches = [];
  if (question) {
    try {
      matches = await retrieveKnowledge(question);
    } catch (err) {
      // Retrieval failure should not break the chat; answer without context.
      console.warn("[chat] knowledge retrieval failed:", err?.message || err);
    }
  }

  const result = streamText({
    model: google("gemini-3.5-flash-lite"),
    instructions: buildChatInstructions(BASE_INSTRUCTIONS, matches),
    messages: await convertToModelMessages(uiMessages),
    stopWhen: isStepCount(5),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
