#!/usr/bin/env node
/**
 * Quick offline retrieval check against the built knowledge index.
 *
 * Usage:
 *   node scripts/test-retrieval.mjs
 *   node scripts/test-retrieval.mjs "What is the price of Duo?" "refund policy"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cosineSimilarity, embed } from "ai";
import { google } from "@ai-sdk/google";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const INDEX_PATH = path.join(ROOT, "src", "data", "knowledge-index.json");

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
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

const DEFAULT_QUERIES = [
  "What are the pricing plans and how much do they cost?",
  "Does BlackDiamond Special EA work with FTMO prop firm challenges?",
  "What is the minimum deposit and best leverage?",
  "How can I get the free BlackDiamond AI download?",
  "What is the refund policy?",
  "How much do the Pro Tools bundles cost?",
  "How do I pay with crypto and what is the wallet address?",
  "How long does delivery take after purchase?",
  "Is there a reseller program?",
  "What is the meaning of life?",
];

async function main() {
  loadEnvLocal();
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
  const queries = process.argv.slice(2).length
    ? process.argv.slice(2)
    : DEFAULT_QUERIES;
  const topK = 5;

  for (const query of queries) {
    const { embedding } = await embed({
      model: google.embedding(index.model),
      value: query,
      providerOptions: {
        google: {
          taskType: "RETRIEVAL_QUERY",
          outputDimensionality: index.dimensions,
        },
      },
    });

    const scored = index.chunks
      .map((chunk) => ({ chunk, score: cosineSimilarity(embedding, chunk.vector) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    console.log(`\nQUERY: ${query}`);
    for (const { chunk, score } of scored) {
      console.log(
        `  ${score.toFixed(3)} [${chunk.id}] ${chunk.title} (${chunk.route || "*"})`
      );
    }
  }
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
