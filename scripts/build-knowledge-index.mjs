#!/usr/bin/env node
/**
 * Embeds the extracted knowledge chunks and writes the static RAG vector index.
 *
 * Input:  src/knowledge/chunks.json
 * Output: src/data/knowledge-index.json
 *
 * Requires GOOGLE_GENERATIVE_AI_API_KEY in .env.local (or the environment).
 * Run: npm run knowledge:build
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { embedMany } from "ai";
import { google } from "@ai-sdk/google";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CHUNKS_PATH = path.join(ROOT, "src", "knowledge", "chunks.json");
const INDEX_PATH = path.join(ROOT, "src", "data", "knowledge-index.json");

const EMBEDDING_MODEL_ID = "gemini-embedding-001";
const EMBEDDING_DIMENSIONS = 768;
const VECTOR_PRECISION = 1e6;

// Google's free tier allows ~100 embedding requests per minute. Process in
// batches below that limit and wait between batches to stay within quota.
const BATCH_SIZE = 80;
const BATCH_DELAY_MS = 62_000;
const MAX_RATE_LIMIT_RETRIES = 5;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getRetryDelayMs(err) {
  const text = `${err?.message || ""} ${JSON.stringify(err?.responseBody ?? "")}`;
  const match = text.match(/retry in ([\d.]+)s/i);
  if (match) return Math.ceil(parseFloat(match[1]) * 1000) + 2000;
  return BATCH_DELAY_MS;
}

async function embedBatchWithRetry(values) {
  let attempt = 0;
  while (true) {
    try {
      return await embedMany({
        model: google.embedding(EMBEDDING_MODEL_ID),
        values,
        maxRetries: 0,
        maxParallelCalls: 2,
        providerOptions: {
          google: {
            taskType: "RETRIEVAL_DOCUMENT",
            outputDimensionality: EMBEDDING_DIMENSIONS,
          },
        },
      });
    } catch (err) {
      const message = `${err?.message || ""} ${JSON.stringify(err?.responseBody ?? "")}`;
      const isRateLimit = /429|quota|rate limit|too many requests/i.test(message);
      if (!isRateLimit || attempt >= MAX_RATE_LIMIT_RETRIES) throw err;
      attempt += 1;
      const delay = getRetryDelayMs(err);
      console.log(
        `  Rate limited; waiting ${Math.ceil(delay / 1000)}s before retrying batch (attempt ${attempt}/${MAX_RATE_LIMIT_RETRIES})...`
      );
      await sleep(delay);
    }
  }
}

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function roundVector(vector) {
  return vector.map((n) => Math.round(n * VECTOR_PRECISION) / VECTOR_PRECISION);
}

async function main() {
  loadEnvLocal();

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.error(
      "Missing GOOGLE_GENERATIVE_AI_API_KEY. Add it to .env.local or the environment."
    );
    process.exit(1);
  }

  if (!fs.existsSync(CHUNKS_PATH)) {
    console.error(
      "src/knowledge/chunks.json not found. Run `npm run knowledge:extract` first."
    );
    process.exit(1);
  }

  const chunks = JSON.parse(fs.readFileSync(CHUNKS_PATH, "utf8"));
  if (!Array.isArray(chunks) || chunks.length === 0) {
    console.error("chunks.json is empty or invalid.");
    process.exit(1);
  }
  for (const chunk of chunks) {
    if (!chunk.id || !chunk.text) {
      console.error(`Invalid chunk (missing id/text): ${JSON.stringify(chunk).slice(0, 120)}`);
      process.exit(1);
    }
  }

  const chunksHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(chunks))
    .digest("hex")
    .slice(0, 16);

  console.log(
    `Embedding ${chunks.length} chunks with ${EMBEDDING_MODEL_ID} (${EMBEDDING_DIMENSIONS} dims)...`
  );

  const startedAt = Date.now();
  const embeddings = [];
  let totalTokens = 0;

  for (let start = 0; start < chunks.length; start += BATCH_SIZE) {
    const batch = chunks.slice(start, start + BATCH_SIZE);
    const batchNumber = Math.floor(start / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(chunks.length / BATCH_SIZE);
    console.log(
      `  Batch ${batchNumber}/${totalBatches}: chunks ${start + 1}-${start + batch.length}`
    );

    const result = await embedBatchWithRetry(batch.map((c) => c.text));
    if (result.embeddings.length !== batch.length) {
      console.error(
        `Embedding count mismatch in batch ${batchNumber}: got ${result.embeddings.length}, expected ${batch.length}.`
      );
      process.exit(1);
    }
    embeddings.push(...result.embeddings);
    totalTokens += result.usage?.tokens ?? 0;

    if (start + BATCH_SIZE < chunks.length) {
      console.log(
        `  Waiting ${Math.round(BATCH_DELAY_MS / 1000)}s for embedding rate limit...`
      );
      await sleep(BATCH_DELAY_MS);
    }
  }

  if (embeddings.length !== chunks.length) {
    console.error(
      `Embedding count mismatch: got ${embeddings.length}, expected ${chunks.length}.`
    );
    process.exit(1);
  }

  const indexChunks = chunks.map((chunk, i) => {
    const vector = embeddings[i];
    if (!Array.isArray(vector) || vector.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(
        `Unexpected embedding size for chunk ${chunk.id}: ${vector?.length} (expected ${EMBEDDING_DIMENSIONS}). Run the extraction script after changing the dimension setting.`
      );
    }
    return {
      id: chunk.id,
      title: chunk.title,
      route: chunk.route ?? "",
      source: chunk.source ?? "",
      text: chunk.text,
      vector: roundVector(vector),
    };
  });

  const index = {
    model: EMBEDDING_MODEL_ID,
    dimensions: EMBEDDING_DIMENSIONS,
    generatedAt: new Date().toISOString(),
    chunksHash,
    chunks: indexChunks,
  };

  fs.mkdirSync(path.dirname(INDEX_PATH), { recursive: true });
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index) + "\n", "utf8");

  const bytes = fs.statSync(INDEX_PATH).size;
  console.log(
    `Done in ${((Date.now() - startedAt) / 1000).toFixed(1)}s — tokens: ${totalTokens || "n/a"}, chunks: ${indexChunks.length}, size: ${(bytes / 1024 / 1024).toFixed(2)} MB`
  );
  console.log(`Wrote ${path.relative(ROOT, INDEX_PATH)}`);
}

main().catch((err) => {
  console.error("Failed to build knowledge index:", err?.message || err);
  process.exit(1);
});
