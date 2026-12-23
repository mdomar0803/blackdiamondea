#!/usr/bin/env node
/**
 * Extracts the static text content of the BlackDiamondEA website from its JSX/JS
 * sources and writes reviewable knowledge chunks for the RAG chatbot.
 *
 * Pipeline:
 *   scripts/extract-knowledge.mjs -> src/knowledge/source-text.json
 *                                 -> src/knowledge/chunks.json
 *   scripts/build-knowledge-index.mjs -> src/data/knowledge-index.json
 *
 * Run: npm run knowledge:extract
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import parser from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default ?? traverseModule;
const { parse } = parser;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const KNOWLEDGE_DIR = path.join(ROOT, "src", "knowledge");

// ---------------------------------------------------------------------------
// 1. Knowledge documents (which files map to which route/topic)
// ---------------------------------------------------------------------------

/**
 * Each document becomes one route/topic in the knowledge base.
 * `files` entries are [relativePath, sectionTitle].
 */
const DOCUMENTS = [
  {
    id: "home",
    route: "/",
    title: "BlackDiamondEA Home Page",
    groupByFile: true,
    files: [
      ["src/components/home/hero-section.jsx", "Hero Section"],
      ["src/components/home/BestForexEA.jsx", "Best Forex EA"],
      [
        "src/components/home/WhatMakeUsDifferent.jsx",
        "What Makes Us Different",
      ],
      ["src/components/home/Myfxbook.jsx", "Verified Myfxbook Results"],
      ["src/components/home/BacktestResult.jsx", "Backtest Results"],
      ["src/components/home/Testimonial.jsx", "Client Testimonials"],
      // NOTE: src/components/home/pricing.jsx is intentionally excluded.
      // The dedicated /pricing page is the canonical source for plan prices
      // and features; the home card copy diverges slightly (e.g. profit/DD
      // numbers), so indexing both would give the bot contradictory facts.
      ["src/components/home/OurSpecialty.jsx", "Our Specialty"],
      ["src/components/home/articles.jsx", "Articles & Insights"],
      ["src/components/home/AnimatedBuyNow.jsx", "Get Started CTA"],
      ["src/components/home/OurPartners.jsx", "Our Partners"],
    ],
  },
  {
    id: "pricing",
    route: "/pricing",
    title: "Pricing & EA Plans",
    atomicBlocks: true,
    minAtomicChars: 120,
    files: [["src/app/pricing/page.jsx", "EA Pricing Plans"]],
  },
  {
    id: "special-pro-tools",
    route: "/special-pro-tools",
    title: "Special Pro Tools (Trading Panel & AI Indicators)",
    atomicBlocks: true,
    minAtomicChars: 150,
    files: [["src/app/special-pro-tools/page.jsx", "Special Pro Tools Catalog"]],
  },
  {
    id: "pro-tools-checkout",
    route: "/pro-tools-checkout",
    title: "Special Pro Tools Checkout & Bundles",
    atomicBlocks: true,
    minAtomicChars: 140,
    files: [
      [
        "src/components/checkout/ProToolsCheckout.jsx",
        "Pro Tools Plans, Bundles & Checkout",
      ],
    ],
  },
  {
    id: "faq",
    route: "/faq",
    title: "Frequently Asked Questions (FAQ)",
    atomicBlocks: true,
    minAtomicChars: 70,
    files: [["src/app/faq/page.jsx", "FAQ"]],
  },
  {
    id: "brokers",
    route: "/brokers",
    title: "Recommended Forex Brokers",
    atomicBlocks: true,
    minAtomicChars: 35,
    files: [["src/app/brokers/page.jsx", "Top Forex Brokers"]],
  },
  {
    id: "blogs",
    route: "/blogs",
    title: "Forex Blog",
    files: [["src/app/blogs/page.jsx", "Blog Articles"]],
  },
  {
    id: "contact",
    route: "/contact-us",
    title: "Contact Us",
    files: [["src/app/contact-us/page.jsx", "Contact Page"]],
  },
  {
    id: "checkout",
    route: "/checkout",
    title: "Checkout & Ordering",
    files: [
      ["src/components/checkout/CheckoutContent.jsx", "Checkout Form"],
      ["src/components/checkout/UnlimitedPlan.jsx", "VIP Unlimited Plan"],
    ],
  },
  {
    id: "payments",
    route: "/checkout/payment/*",
    title: "Payment Methods & Payment Instructions",
    groupByFile: true,
    files: [
      [
        "src/components/checkout/CardPaymentContent.jsx",
        "Card Payment (Visa / Mastercard)",
      ],
      ["src/components/checkout/PayPalPaymentContent.jsx", "PayPal Payment"],
      ["src/components/checkout/StripePaymentContent.jsx", "Stripe Payment"],
      [
        "src/components/checkout/CryptoPaymentContent.jsx",
        "Cryptocurrency Payment (BTC / ETH / USDT)",
      ],
      [
        "src/components/checkout/BankTransferContent.jsx",
        "Bank Transfer Payment",
      ],
      ["src/components/checkout/SkrillPaymentContent.jsx", "Skrill Payment"],
      [
        "src/components/checkout/PerfectPaymentContent.jsx",
        "Perfect Money Payment",
      ],
    ],
  },
  {
    id: "free-download",
    route: "/checkout?product=BlackDiamond_Free",
    title: "Free BlackDiamond AI Download Offer",
    files: [
      ["src/components/popup/FreeOfferPopup.jsx", "Free Download Popup"],
      ["src/components/shared/GetFreeAIButton.jsx", "Get Free AI Button"],
    ],
  },
  {
    id: "reseller",
    route: "/reseller",
    title: "Reseller Program",
    files: [
      ["src/components/ResellerAuthModal.jsx", "Reseller Portal"],
      ["src/app/reseller/dashboard/page.jsx", "Reseller Dashboard"],
    ],
  },
  {
    id: "market-tools",
    route: "/live-forex-chart, /economic-calendar, /forex-heat-map, /news",
    title: "Free Market Data Tools",
    groupByFile: true,
    files: [
      ["src/app/live-forex-chart/page.jsx", "Live Forex Chart"],
      ["src/app/economic-calendar/page.jsx", "Economic Calendar"],
      ["src/app/forex-heat-map/page.jsx", "Forex Heat Map"],
      ["src/app/news/page.jsx", "Forex News"],
    ],
  },
  {
    id: "risk-calculator",
    route: "/",
    title: "Trading Risk Calculator",
    files: [["src/components/TradingRiskCalculator.jsx", "Risk Calculator"]],
  },
  {
    id: "site-info",
    route: "*",
    title: "Site Navigation, Contact Channels & Disclaimers",
    files: [
      ["src/components/shared/footer.jsx", "Footer"],
      ["src/components/shared/header.jsx", "Header Navigation"],
      ["src/components/shared/social-media.jsx", "Social Media Channels"],
      ["src/components/home/PaymentMethods.jsx", "Accepted Payment Methods"],
    ],
  },
  {
    id: "about",
    route: "/about-us",
    title: "About Us",
    files: [["src/app/about-us/page.jsx", "About Us"]],
  },
  {
    id: "services",
    route: "/services",
    title: "Services",
    files: [["src/app/services/page.jsx", "Services"]],
  },
  {
    id: "client-reviews",
    route: "/client-reviews",
    title: "Client Reviews",
    files: [["src/app/client-reviews/page.jsx", "Client Reviews"]],
  },
  {
    id: "privacy-policy",
    route: "/privacy-policy",
    title: "Privacy Policy",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [["src/app/privacy-policy/page.jsx", "Privacy Policy"]],
  },
  {
    id: "terms-condition",
    route: "/terms-condition",
    title: "Terms & Conditions",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [["src/app/terms-condition/page.jsx", "Terms & Conditions"]],
  },
  {
    id: "refund-policy",
    route: "/refund-policy",
    title: "Refund Policy",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [["src/app/refund-policy/page.jsx", "Refund Policy"]],
  },
  {
    id: "cookie-policy",
    route: "/cookie-policy",
    title: "Cookie Policy",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [["src/app/cookie-policy/page.jsx", "Cookie Policy"]],
  },
  {
    id: "software-license-agreement",
    route: "/software-license-agreement",
    title: "Software License Agreement",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [
      [
        "src/app/software-license-agreement/page.jsx",
        "Software License Agreement",
      ],
    ],
  },
  {
    id: "anti-money-laundering-policy",
    route: "/anti-money-laundering-policy",
    title: "Anti-Money Laundering (AML) Policy",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [
      [
        "src/app/anti-money-laundering-policy/page.jsx",
        "Anti-Money Laundering (AML) Policy",
      ],
    ],
  },
  {
    id: "website-disclaimer",
    route: "/website-disclaimer",
    title: "Website Disclaimer",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [["src/app/website-disclaimer/page.jsx", "Website Disclaimer"]],
  },
  {
    id: "risk-disclaimer",
    route: "/risk-disclaimer",
    title: "Risk Disclaimer",
    atomicBlocks: true,
    minAtomicChars: 100,
    files: [["src/app/risk-disclaimer/page.jsx", "Risk Disclaimer"]],
  },
];

/**
 * Small, hand-verified facts that are not easily extracted from markup
 * (contact handles, canonical URLs). Kept in sync with the site code.
 */
const CURATED_FACTS = [
  {
    id: "site-contact-facts",
    route: "*",
    title: "Official Contact Channels & Website",
    text: [
      "Page: Official BlackDiamondEA Contact Channels & Website",
      "Website: https://app.blackdiamondea.info (also referred to as BLACKDIAMONDEA / BlackDiamond Special EA).",
      "Support Telegram: @bdeaspecial — https://t.me/bdeaspecial",
      "Telegram channel: @bdspecialea — https://t.me/bdspecialea",
      "Support email: support@blackdiamondea.info",
      "Support is described on the site as 24/7 VIP support. Contact channels also include Facebook, Instagram, YouTube, X (Twitter) and Email; the site does not publish a phone number.",
      "Official website, Facebook, Skype, Email and Telegram are the only places where BlackDiamond Special EA is sold (per FAQ).",
    ].join("\n"),
  },
  {
    id: "checkout-payment-facts",
    route: "/checkout, /checkout/payment/*",
    title: "How Checkout & Payment Works (BlackDiamond Special EA)",
    text: [
      "Page: How Checkout & Payment Works (/checkout and /checkout/payment/*)",
      "How to order a BlackDiamond Special EA plan:",
      "1. Go to /pricing and choose a plan (BlackDiamond Essential $299, BlackDiamond Duo $699, or BlackDiamond Ultra $2,499). Clicking Buy Now takes you to /checkout with the plan and price pre-filled.",
      "2. On /checkout, enter your name, email, phone number, and select a payment method. Paid orders are saved with a pending status and generate an Order ID (format ORD-<timestamp>).",
      "3. You are redirected to that payment method's instruction page (/checkout/payment/card, /checkout/payment/paypal, /checkout/payment/stripe, /checkout/payment/crypto, /checkout/payment/bank, /checkout/payment/skrill, or /checkout/payment/perfect).",
      "4. On the payment page you see your plan, amount, Order ID, and the exact payment details (card reference, PayPal email, Stripe link, crypto network + wallet address, bank transfer via admin, Skrill, or Perfect Money account). The chatbot does not display wallet addresses or payment account identifiers; always copy them from the official payment page shown after checkout.",
      "5. After paying, contact support (support@blackdiamondea.info, Telegram @bdeaspecial, or social channels) and provide your Order ID and payment proof/Transaction ID. You can switch payment method from the dropdown on any payment page without re-entering your order.",
      "Accepted payment methods: Visa / Mastercard, PayPal, Stripe, Cryptocurrency (the crypto page lists Bitcoin (BTC) and USDT (TRC-20)), Bank Transfer (bank details are provided by the admin via Telegram), Skrill, and Perfect Money.",
      "There is no automatic payment gateway verification: payments are verified manually, orders stay pending until confirmed, and the EA files/instructions are emailed after confirmation (FAQ says within 24 hours, usually 1-2 hours).",
    ].join("\n"),
  },
  {
    id: "pro-tools-checkout-facts",
    route: "/pro-tools-checkout",
    title: "How to Buy Special Pro Tools (Checkout Flow)",
    text: [
      "Page: How to Buy Special Pro Tools (/pro-tools-checkout)",
      "Special Pro Tools can be bought as a single tool ($39-$59), as the 1-Year Bundle (all 5 tools, $99, 12 months access + updates), or as the Lifetime Bundle (all 5 tools, $149, lifetime access + updates).",
      "Checkout flow: choose a plan (single tool / 1-year bundle / lifetime bundle), select your payment method (PayPal, Visa / Mastercard, Stripe, or USDT TRC20), fill in first name, last name, email, trading terminal (MT4 or MT5) and account number, accept the Software License Agreement, then open the payment popup and pay using the shown payment detail.",
      "After paying, copy the payment detail (or reference), paste your Transaction ID / Payment Reference, and click Confirm & Send to Telegram. This opens a pre-filled Telegram message to @bdeaspecial (https://t.me/bdeaspecial) for license activation. Pro Tools orders are completed through Telegram and are not stored in the website order system.",
      "For PayPal Pro Tools payments, the site notes to send payment as Friends and Family only; Goods and Services payments are not accepted.",
    ].join("\n"),
  },
];

// ---------------------------------------------------------------------------
// 2. AST -> plain text helpers
// ---------------------------------------------------------------------------

const SKIP_TAGS = new Set([
  "svg",
  "path",
  "circle",
  "line",
  "rect",
  "g",
  "defs",
  "linearGradient",
  "radialGradient",
  "stop",
  "ellipse",
  "polygon",
  "polyline",
  "filter",
  "clipPath",
  "mask",
  "pattern",
  "use",
  "style",
  "script",
  "Script",
  "Image",
  "img",
  "video",
  "audio",
  "source",
  "iframe",
  "canvas",
  "input",
  "textarea",
  "select",
  "br",
  "hr",
]);

const INLINE_TAGS = new Set([
  "span",
  "a",
  "Link",
  "strong",
  "em",
  "b",
  "i",
  "u",
  "s",
  "small",
  "code",
  "sup",
  "sub",
  "mark",
  "abbr",
  "time",
  "kbd",
  "del",
  "ins",
]);

const CONTENT_KEYS = new Set([
  "question",
  "answer",
  "title",
  "name",
  "subtitle",
  "description",
  "badge",
  "tag",
  "platform",
  "features",
  "feature",
  "content",
  "text",
  "label",
  "minDeposit",
  "commission",
  "spread",
  "price",
  "originalPrice",
  "excerpt",
  "headline",
  "quote",
  "feedback",
  "author",
  "duration",
  "summary",
  "steps",
  "items",
  "points",
  "benefits",
  "requirements",
  "details",
  "currency",
  "network",
  "term",
  "value",
  "note",
  "warningNote",
  "detailTitle",
  "networkName",
  "compareAt",
]);

const SKIP_KEYS = new Set([
  "id",
  "value",
  "href",
  "url",
  "link",
  "logo",
  "images",
  "image",
  "icon",
  "src",
  "bgLight",
  "bg",
  "className",
  "style",
  "color",
  "from",
  "to",
  "key",
  "slug",
  "code",
  "detailValue",
  "walletAddress",
  "number",
  "popular",
  "placeholder",
  "type",
  "variant",
  "role",
  "aria-label",
  "alt",
  "target",
  "rel",
]);

const PRICE_KEYS = new Set([
  "price",
  "originalPrice",
  "minDeposit",
  "compareAt",
]);
const ALWAYS_CONTENT_KEYS = new Set([
  "question",
  "answer",
  "title",
  "name",
  "subtitle",
  "description",
  "badge",
  "tag",
  "label",
  "content",
]);
const MONEY_KEYS = new Set([
  "price",
  "originalPrice",
  "minDeposit",
  "commission",
  "spread",
]);

const HTML_ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&nbsp;": " ",
  "&bull;": "•",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&ldquo;": "“",
  "&rdquo;": "”",
  "&copy;": "©",
  "&times;": "×",
  "&rarr;": "→",
  "&larr;": "←",
  "&uarr;": "↑",
  "&darr;": "↓",
};

function decodeEntities(text) {
  return text.replace(/&(?:amp|lt|gt|quot|apos|nbsp|bull|mdash|ndash|hellip|rsquo|lsquo|ldquo|rdquo|copy|times|rarr|larr|uarr|darr|#39);/g, (m) => HTML_ENTITIES[m] ?? m);
}

/** Mirrors Babel/JSX whitespace cleanup for a JSXText node. */
function cleanJsxText(raw) {
  if (!raw) return "";
  const lines = raw.split(/\r\n|\n|\r/);
  let lastNonEmpty = 0;
  for (let i = 0; i < lines.length; i++) {
    if (/[^ \t]/.test(lines[i])) lastNonEmpty = i;
  }
  let out = "";
  for (let i = 0; i < lines.length; i++) {
    const isFirst = i === 0;
    const isLast = i === lines.length - 1;
    const isLastNonEmpty = i === lastNonEmpty;
    let trimmed = lines[i].replace(/\t/g, " ");
    if (!isFirst) trimmed = trimmed.replace(/^ +/, "");
    if (!isLast) trimmed = trimmed.replace(/ +$/, "");
    if (trimmed) {
      if (!isLastNonEmpty) trimmed += " ";
      out += trimmed;
    }
  }
  return out;
}

function createWriter() {
  const lines = [];
  let current = "";
  let pendingSpace = false;

  function flush() {
    const text = current.replace(/[ \t]+/g, " ").trim();
    if (text) lines.push(text);
    current = "";
    pendingSpace = false;
  }

  function append(raw) {
    if (raw === null || raw === undefined) return;
    const text = String(raw);
    if (!text) return;
    const startsWs = /^\s/.test(text);
    const endsWs = /\s$/.test(text);
    const cleaned = text.replace(/\s+/g, " ").trim();
    if (!cleaned) {
      if (current && !/ $/.test(current)) pendingSpace = true;
      return;
    }
    if (current && (pendingSpace || startsWs) && !/ $/.test(current)) {
      current += " ";
    }
    current += cleaned;
    pendingSpace = endsWs;
  }

  return {
    append,
    break: flush,
    flush,
    finish() {
      flush();
      return lines;
    },
  };
}

function getTagName(openingElement) {
  if (!openingElement || openingElement.type !== "JSXOpeningElement") return "";
  const name = openingElement.name;
  if (name.type === "JSXIdentifier") return name.name;
  if (name.type === "JSXMemberExpression") {
    return `${name.object?.name ?? ""}.${name.property?.name ?? ""}`;
  }
  return "";
}

function isSkippedTag(tag) {
  if (!tag) return true;
  if (SKIP_TAGS.has(tag)) return true;
  // Custom icon/component references (lucide icons etc.) have no text children;
  // only skip when they are single-word uppercase components that are not
  // content wrappers used on the site.
  return false;
}

/** Render a JSX tree into the shared writer. */
function renderJsxNode(node, writer) {
  if (!node) return;
  switch (node.type) {
    case "JSXText":
      writer.append(cleanJsxText(node.value));
      return;
    case "JSXExpressionContainer":
      renderExpression(node.expression, writer);
      return;
    case "JSXSpreadChild":
      return;
    case "JSXFragment":
      renderJsxChildren(node.children, writer);
      return;
    case "JSXElement": {
      const tag = getTagName(node.openingElement);
      if (isSkippedTag(tag)) return;
      const inline = INLINE_TAGS.has(tag);
      if (!inline) writer.break();
      renderJsxChildren(node.children, writer);
      if (!inline) writer.break();
      return;
    }
    default:
      return;
  }
}

function renderJsxChildren(children, writer) {
  if (!children) return;
  for (const child of children) renderJsxNode(child, writer);
}

function renderFunctionBody(body, writer) {
  if (!body) return;
  if (body.type === "JSXElement" || body.type === "JSXFragment") {
    renderJsxNode(body, writer);
    return;
  }
  if (body.type === "BlockStatement") {
    for (const stmt of body.body) {
      if (stmt.type === "ReturnStatement") {
        renderExpression(stmt.argument, writer);
      }
    }
    return;
  }
  renderExpression(body, writer);
}

function renderExpression(expr, writer, depth = 0) {
  if (!expr || depth > 8) return;
  switch (expr.type) {
    case "JSXElement":
    case "JSXFragment":
      renderJsxNode(expr, writer);
      return;
    case "StringLiteral":
      writer.append(expr.value);
      return;
    case "NumericLiteral":
      writer.append(String(expr.value));
      return;
    case "TemplateLiteral":
      for (const q of expr.quasis) writer.append(q.value?.cooked ?? "");
      return;
    case "ConditionalExpression":
      renderExpression(expr.consequent, writer, depth + 1);
      renderExpression(expr.alternate, writer, depth + 1);
      return;
    case "LogicalExpression":
      renderExpression(expr.right, writer, depth + 1);
      return;
    case "BinaryExpression":
      if (expr.operator === "+") {
        renderExpression(expr.left, writer, depth + 1);
        renderExpression(expr.right, writer, depth + 1);
      }
      return;
    case "ArrayExpression":
      for (const el of expr.elements) {
        if (!el) continue;
        if (el.type === "JSXElement" || el.type === "JSXFragment") {
          writer.break();
          renderExpression(el, writer, depth + 1);
          writer.break();
        } else {
          renderExpression(el, writer, depth + 1);
        }
      }
      return;
    case "CallExpression": {
      const callee = expr.callee;
      if (
        callee?.type === "MemberExpression" &&
        callee.property?.type === "Identifier" &&
        ["map", "flatMap"].includes(callee.property.name)
      ) {
        const cb = expr.arguments?.[0];
        if (
          cb &&
          (cb.type === "ArrowFunctionExpression" ||
            cb.type === "FunctionExpression")
        ) {
          renderFunctionBody(cb.body, writer);
        }
      }
      return;
    }
    case "ParenthesizedExpression":
      renderExpression(expr.expression, writer, depth + 1);
      return;
    case "ArrowFunctionExpression":
      renderFunctionBody(expr.body, writer);
      return;
    case "SequenceExpression":
      renderExpression(expr.expressions?.[expr.expressions.length - 1], writer, depth + 1);
      return;
    default:
      return;
  }
}

/** Render a JSX node in isolation and return plain-text lines. */
function renderJsxToLines(node) {
  const writer = createWriter();
  renderJsxNode(node, writer);
  return writer.finish();
}

/** Convert a scalar AST node (string/number/JSX/conditional) to plain text. */
function nodeToText(node) {
  if (!node) return null;
  switch (node.type) {
    case "StringLiteral":
      return node.value;
    case "NumericLiteral":
      return String(node.value);
    case "BooleanLiteral":
      return null;
    case "TemplateLiteral": {
      const text = node.quasis.map((q) => q.value?.cooked ?? "").join("");
      return text;
    }
    case "BinaryExpression":
      if (node.operator === "+") {
        const left = nodeToText(node.left);
        const right = nodeToText(node.right);
        return (left ?? "") + (right ?? "");
      }
      return null;
    case "ConditionalExpression": {
      const a = nodeToText(node.consequent);
      const b = nodeToText(node.alternate);
      return [a, b].filter(Boolean).join(" / ") || null;
    }
    case "LogicalExpression":
      return nodeToText(node.right);
    case "JSXElement":
    case "JSXFragment": {
      const lines = renderJsxToLines(node);
      return lines.join("\n") || null;
    }
    case "ParenthesizedExpression":
      return nodeToText(node.expression);
    default:
      return null;
  }
}

function isContentString(value, key = "") {
  if (typeof value !== "string") return false;
  const s = value.replace(/\s+/g, " ").trim();
  if (s.length < 2) return false;
  if (s.length > 8000) return false;
  if (/^(https?:|www\.|\/|#|mailto:|tel:|data:|javascript:)/i.test(s)) return false;
  if (/^\/assets\//.test(s)) return false;
  if (/\.(webp|png|jpe?g|gif|mp4|webm|svg|ico)\b/i.test(s)) return false;
  if (/[{}]/.test(s) && !/[.:]/.test(s) === false && /^\s*[.#@a-z-]+\s*\{/.test(s)) return false;
  if (/^[a-z0-9_.-]+$/.test(s) && !ALWAYS_CONTENT_KEYS.has(key)) return false;
  if (
    /^(?:flex|grid|block|inline|hidden|absolute|relative|fixed|sticky|container|rounded|border|shadow|overflow|w-|h-|p-|m-|px-|py-|mt-|mb-|ml-|mr-|gap-|space-|text-|bg-|min-|max-|items-|justify-|tracking-)/.test(
      s
    )
  ) {
    return false;
  }
  if (/(?:^|\s)(?:hover:|dark:|sm:|md:|lg:|xl:)[a-z-]+/.test(s)) return false;
  if (MONEY_KEYS.has(key) && /^\$?\d[\d,.]*%?$/.test(s)) return true;
  if (!/[A-Za-z]{2}/.test(s)) return false;
  return true;
}

function isContentKey(key) {
  return CONTENT_KEYS.has(key);
}

function humanizeKey(key) {
  const labels = {
    minDeposit: "Min. Deposit",
    originalPrice: "Original Price",
    commission: "Commission",
    spread: "Spread",
    platform: "Platform",
    subtitle: "Subtitle",
    compareAt: "Compare At",
    note: "Note",
    warningNote: "Important",
    detailTitle: "Payment Detail",
    networkName: "Network",
    description: "Description",
    excerpt: "Excerpt",
    duration: "Duration",
    question: "Question",
    answer: "Answer",
    content: "Details",
    features: "Features",
    currency: "Currency",
    network: "Network",
  };
  if (labels[key]) return labels[key];
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function getPropKey(prop) {
  if (!prop || prop.type !== "ObjectProperty" || prop.computed) return null;
  const k = prop.key;
  if (k.type === "Identifier") return k.name;
  if (k.type === "StringLiteral") return k.value;
  return null;
}

/**
 * Render an ObjectExpression that represents site content into text blocks.
 * Returns an array of block strings (usually one).
 */
function extractObjectBlocks(obj, depth = 0) {
  if (!obj || obj.type !== "ObjectExpression" || depth > 4) return [];
  const props = [];
  for (const p of obj.properties) {
    const key = getPropKey(p);
    if (!key) continue;
    props.push([key, p.value]);
  }

  const hasContentProp = props.some(
    ([key, value]) =>
      isContentKey(key) &&
      !SKIP_KEYS.has(key) &&
      (value.type === "StringLiteral" ||
        value.type === "TemplateLiteral" ||
        value.type === "JSXElement" ||
        value.type === "JSXFragment" ||
        value.type === "NumericLiteral" ||
        value.type === "ArrayExpression")
  );

  // Map-like objects (e.g. CRYPTO_NETWORKS = { btc: {...}, eth: {...} })
  if (!hasContentProp) {
    const nestedBlocks = [];
    for (const [, value] of props) {
      if (value.type === "ObjectExpression") {
        nestedBlocks.push(...extractObjectBlocks(value, depth + 1));
      }
    }
    return nestedBlocks;
  }

  const valueByKey = new Map(props);
  const lines = [];
  const question = valueByKey.get("question");
  const answer = valueByKey.get("answer");

  if (question || answer) {
    const q = nodeToText(question);
    const a = nodeToText(answer);
    if (q && isContentString(q, "question")) lines.push(`Question: ${q.trim()}`);
    if (a && isContentString(a, "answer")) lines.push(`Answer: ${a.trim()}`);
    return lines.length ? [lines.join("\n")] : [];
  }

  const titleNode = valueByKey.get("title") ?? valueByKey.get("name");
  const titleText = nodeToText(titleNode);
  const titleKeyUsed = valueByKey.has("title") ? "title" : "name";
  if (titleText && isContentString(titleText, titleKeyUsed)) {
    lines.push(titleText.replace(/\s+/g, " ").trim());
  }

  const emitted = new Set(["title", "name", "question", "answer", "content"]);
  const orderedKeys = [
    "badge",
    "tag",
    "platform",
    "subtitle",
    "price",
    "originalPrice",
    "compareAt",
    "minDeposit",
    "commission",
    "spread",
    "duration",
    "currency",
    "network",
    "networkName",
    "detailTitle",
    "warningNote",
    "note",
    "category",
    "author",
    "date",
    "description",
    "excerpt",
    "summary",
    "headline",
    "label",
    "text",
    "quote",
    "feedback",
    "features",
    "feature",
    "steps",
    "items",
    "points",
    "benefits",
    "requirements",
    "details",
  ];

  const appendStringEntry = (key, raw) => {
    if (raw === null || raw === undefined) return;
    const s = String(raw).replace(/\s+/g, " ").trim();
    if (!s) return;
    if (key === "price" || key === "originalPrice" || key === "compareAt") {
      const num = s.replace(/[^0-9.]/g, "");
      if (num) lines.push(`${humanizeKey(key)}: $${num}`);
      return;
    }
    if (!isContentString(s, key)) return;
    const label = humanizeKey(key);
    if (key === "label" && !titleText) {
      lines.push(s);
    } else {
      lines.push(`${label}: ${s}`);
    }
  };

  for (const key of orderedKeys) {
    if (!valueByKey.has(key) || emitted.has(key)) continue;
    if (SKIP_KEYS.has(key)) continue;
    const value = valueByKey.get(key);
    if (value.type === "ArrayExpression") {
      const items = [];
      for (const el of value.elements) {
        if (!el) continue;
        if (el.type === "ObjectExpression") {
          const nested = extractObjectBlocks(el, depth + 1).join("\n");
          if (nested) items.push(nested);
        } else {
          const t = nodeToText(el);
          if (t && isContentString(t, key)) items.push(t.replace(/\s+/g, " ").trim());
        }
      }
      if (items.length) {
        if (key === "features" || key === "feature") {
          lines.push("Features:");
        } else if (key === "steps") {
          lines.push("Steps:");
        } else if (key === "requirements") {
          lines.push("Requirements:");
        } else if (key === "benefits") {
          lines.push("Benefits:");
        } else if (key === "items") {
          lines.push("Items:");
        } else if (key === "points") {
          lines.push("Key Points:");
        } else if (key === "details") {
          lines.push("Details:");
        }
        for (const item of items) lines.push(`- ${item}`);
      }
      emitted.add(key);
      continue;
    }
    if (value.type === "NumericLiteral") {
      if (PRICE_KEYS.has(key)) lines.push(`${humanizeKey(key)}: $${value.value}`);
      emitted.add(key);
      continue;
    }
    if (value.type === "BooleanLiteral") {
      emitted.add(key);
      continue;
    }
    const text = nodeToText(value);
    if (text) {
      if (value.type === "JSXElement" || value.type === "JSXFragment") {
        for (const line of text.split("\n")) {
          if (line.trim()) lines.push(line.trim());
        }
      } else {
        appendStringEntry(key, text);
      }
    }
    emitted.add(key);
  }

  // Remaining unknown-but-textual keys (skip technical ones).
  for (const [key, value] of props) {
    if (emitted.has(key) || SKIP_KEYS.has(key) || !isContentKey(key)) continue;
    if (
      value.type === "StringLiteral" ||
      value.type === "NumericLiteral" ||
      value.type === "TemplateLiteral"
    ) {
      const text = nodeToText(value);
      if (value.type === "NumericLiteral") {
        if (PRICE_KEYS.has(key)) lines.push(`${humanizeKey(key)}: $${value.value}`);
      } else {
        appendStringEntry(key, text);
      }
    }
  }

  // JSX content (legal sections use `content: (<div>...</div>)`).
  if (valueByKey.has("content")) {
    const contentNode = valueByKey.get("content");
    const contentText = nodeToText(contentNode);
    if (contentText) {
      for (const line of contentText.split("\n")) {
        const trimmed = line.replace(/\s+/g, " ").trim();
        if (trimmed) lines.push(trimmed);
      }
    }
  }

  if (!lines.length) return [];
  return [lines.join("\n")];
}

/** Extract blocks from an array/object/string literal used as site data. */
function extractDataBlocks(node) {
  if (!node) return [];
  if (node.type === "ObjectExpression") {
    return extractObjectBlocks(node);
  }
  if (node.type === "ArrayExpression") {
    const blocks = [];
    for (const el of node.elements) {
      if (!el) continue;
      if (el.type === "ObjectExpression") {
        blocks.push(...extractObjectBlocks(el));
      } else if (el.type === "ArrayExpression") {
        blocks.push(...extractDataBlocks(el));
      } else if (
        el.type === "ConditionalExpression" ||
        el.type === "LogicalExpression" ||
        el.type === "ParenthesizedExpression"
      ) {
        blocks.push(...extractConditionalBlocks(el));
      } else if (el.type === "StringLiteral" || el.type === "TemplateLiteral") {
        const text = nodeToText(el);
        if (text && isContentString(text)) blocks.push(text.trim());
      }
    }
    return blocks;
  }
  if (node.type === "ConditionalExpression" || node.type === "LogicalExpression") {
    return extractConditionalBlocks(node);
  }
  if (node.type === "StringLiteral" || node.type === "TemplateLiteral") {
    const text = nodeToText(node);
    return text && isContentString(text) ? [text.trim()] : [];
  }
  return [];
}

/** Handles inline object/array branches such as `selected ? {...} : {...}`. */
function extractConditionalBlocks(node) {
  if (!node) return [];
  if (node.type === "ParenthesizedExpression") {
    return extractConditionalBlocks(node.expression);
  }
  if (node.type === "ConditionalExpression") {
    return [
      ...extractConditionalBlocks(node.consequent),
      ...extractConditionalBlocks(node.alternate),
    ];
  }
  if (node.type === "LogicalExpression") {
    return [
      ...extractConditionalBlocks(node.left),
      ...extractConditionalBlocks(node.right),
    ];
  }
  if (node.type === "ObjectExpression") {
    return extractObjectBlocks(node);
  }
  if (node.type === "ArrayExpression") {
    return extractDataBlocks(node);
  }
  return [];
}

function getInitializerBlocks(init) {
  if (!init) return [];
  if (init.type === "ArrayExpression" || init.type === "ObjectExpression") {
    return extractDataBlocks(init);
  }
  if (
    init.type === "ConditionalExpression" ||
    init.type === "LogicalExpression" ||
    init.type === "ParenthesizedExpression"
  ) {
    return extractConditionalBlocks(init);
  }
  if (init.type === "StringLiteral" || init.type === "TemplateLiteral") {
    const text = nodeToText(init);
    if (
      text &&
      isContentString(text) &&
      text.replace(/\s+/g, " ").trim().length > 20
    ) {
      return [text.trim()];
    }
  }
  return [];
}

// ---------------------------------------------------------------------------
// 3. Sanitization / cleanup
// ---------------------------------------------------------------------------

const SAFE_EMAIL_DOMAIN = /@(?:[a-z0-9-]+\.)*blackdiamondea\.(?:info|com)$/i;

function sanitizeText(text) {
  const decoded = decodeEntities(text);
  const rawLines = decoded.split(/\r?\n/);
  const lines = [];
  for (const raw of rawLines) {
    let line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;

    // Drop lines that expose private payment identifiers/login emails.
    const emails = line.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g) || [];
    if (emails.some((e) => !SAFE_EMAIL_DOMAIN.test(e))) continue;

    // Drop URLs and crypto wallet / IBAN / long numeric identifiers.
    if (/https?:\/\//i.test(line)) continue;
    if (/\b[A-Za-z0-9]{24,}\b/.test(line)) continue;
    if (/\b\d{12,}\b/.test(line)) continue;
    if (/\b[A-Z]{2}\d{2}[A-Z0-9]{10,}\b/.test(line)) continue;
    // IBAN-style grouped digits/letters (e.g. "GB29 NWBK 6016 1331 9268 19")
    if (/\b[A-Z]{2}\d{2}(?:\s[A-Z0-9]{4}){2,}/.test(line)) continue;

    // Drop obvious source-code noise that sneaks through templates.
    if (/^[a-zA-Z-]+\s*:\s*(?:unset|inherit|none|auto);?$/.test(line)) continue;
    if (/^\s*[.#@][a-z0-9_-]+\s*\{/.test(line)) continue;
    if (line === "•" || line === "-" || line === "|") continue;

    lines.push(line);
  }

  // Remove exact duplicate lines while preserving order (keeps context readable).
  const seen = new Set();
  const result = [];
  for (const line of lines) {
    if (seen.has(line)) continue;
    seen.add(line);
    result.push(line);
  }
  return result.join("\n").trim();
}

// ---------------------------------------------------------------------------
// 4. Extract blocks from one source file
// ---------------------------------------------------------------------------

function isContentInitializer(node) {
  if (!node) return false;
  if (node.type === "ArrayExpression") {
    return extractDataBlocks(node).length > 0;
  }
  if (node.type === "ObjectExpression") {
    return extractObjectBlocks(node).length > 0;
  }
  if (node.type === "StringLiteral" || node.type === "TemplateLiteral") {
    const t = nodeToText(node);
    return Boolean(t && isContentString(t) && t.replace(/\s+/g, " ").trim().length > 20);
  }
  return false;
}

function extractFileBlocks(relPath) {
  const absPath = path.join(ROOT, relPath);
  if (!fs.existsSync(absPath)) {
    console.warn(`  ! missing source file: ${relPath}`);
    return [];
  }
  const code = fs.readFileSync(absPath, "utf8");
  let ast;
  try {
    ast = parse(code, {
      sourceType: "module",
      plugins: ["jsx"],
      errorRecovery: true,
    });
  } catch (err) {
    console.warn(`  ! failed to parse ${relPath}: ${err.message}`);
    return [];
  }

  const entries = []; // { start, blocks: [] }
  const consumedRanges = []; // ranges of data nodes already extracted

  function addEntries(node, blocks) {
    const cleaned = blocks
      .map((b) => sanitizeText(b))
      .filter((b) => b.length > 1);
    if (cleaned.length) entries.push({ start: node.start ?? 0, blocks: cleaned });
  }

  function isInsideConsumed(node) {
    if (!node || node.start == null || node.end == null) return false;
    return consumedRanges.some((r) => node.start >= r.start && node.end <= r.end);
  }

  traverse(ast, {
    VariableDeclarator(p) {
      const init = p.node.init;
      if (!init) return;
      if (
        ![
          "ArrayExpression",
          "ObjectExpression",
          "StringLiteral",
          "TemplateLiteral",
          "ConditionalExpression",
          "LogicalExpression",
          "ParenthesizedExpression",
        ].includes(init.type)
      ) {
        return;
      }
      if (isInsideConsumed(p.node)) return;
      const blocks = getInitializerBlocks(init);
      if (!blocks.length) return;
      consumedRanges.push({ start: p.node.start, end: p.node.end });
      addEntries(p.node, blocks);
    },

    ReturnStatement(p) {
      const arg = p.node.argument;
      if (!arg) return;
      if (arg.type !== "ObjectExpression" && arg.type !== "ArrayExpression") return;
      if (isInsideConsumed(p.node)) return;
      if (arg.type === "ObjectExpression") {
        const blocks = extractObjectBlocks(arg);
        if (!blocks.length) return;
        consumedRanges.push({ start: p.node.start, end: p.node.end });
        addEntries(p.node, blocks);
      } else {
        const blocks = extractDataBlocks(arg);
        if (!blocks.length) return;
        consumedRanges.push({ start: p.node.start, end: p.node.end });
        addEntries(p.node, blocks);
      }
    },

    JSXElement(p) {
      if (p.findParent((q) => q.isJSXElement() || q.isJSXFragment())) return;
      if (isInsideConsumed(p.node)) return;
      const writer = createWriter();
      renderJsxNode(p.node, writer);
      const blocks = writer.finish();
      addEntries(p.node, blocks);
    },

    JSXFragment(p) {
      if (p.findParent((q) => q.isJSXElement() || q.isJSXFragment())) return;
      if (isInsideConsumed(p.node)) return;
      const writer = createWriter();
      renderJsxNode(p.node, writer);
      const blocks = writer.finish();
      addEntries(p.node, blocks);
    },
  });

  entries.sort((a, b) => a.start - b.start);

  // Dedupe identical blocks inside the same file.
  const seen = new Set();
  const blocks = [];
  for (const entry of entries) {
    for (const block of entry.blocks) {
      const key = block.replace(/\s+/g, " ").trim();
      if (seen.has(key)) continue;
      seen.add(key);
      blocks.push(block);
    }
  }
  return blocks;
}

// ---------------------------------------------------------------------------
// 5. Chunking
// ---------------------------------------------------------------------------

const MAX_CHUNK_CHARS = 1500;
const PACK_TARGET_CHARS = 1150;
const MIN_NEW_CHUNK_CHARS = 160;

function splitLongBlock(block, maxChars) {
  if (block.length <= maxChars) return [block];
  const paragraphs = block.split(/\n+/).filter(Boolean);
  const parts = [];
  let current = "";
  for (const para of paragraphs) {
    if (para.length > maxChars) {
      if (current) {
        parts.push(current);
        current = "";
      }
      // Split very long paragraph by sentence/word boundaries.
      let remaining = para;
      while (remaining.length > maxChars) {
        let cut = remaining.lastIndexOf(". ", maxChars);
        if (cut < maxChars * 0.5) cut = remaining.lastIndexOf(" ", maxChars);
        if (cut <= 0) cut = maxChars;
        else cut += 1;
        parts.push(remaining.slice(0, cut).trim());
        remaining = remaining.slice(cut).trim();
      }
      if (remaining) parts.push(remaining);
      continue;
    }
    const candidate = current ? `${current}\n${para}` : para;
    if (candidate.length > maxChars && current) {
      parts.push(current);
      current = para;
    } else {
      current = candidate;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function makeHeader(doc, sectionTitle) {
  const routePart = doc.route && doc.route !== "*" ? ` (${doc.route})` : "";
  return `Page: ${doc.title}${routePart}\nSection: ${sectionTitle}`;
}

function chunkDocument(doc) {
  const chunks = [];
  const sourceSections = [];

  for (const [relPath, sectionTitle] of doc.files) {
    const blocks = extractFileBlocks(relPath);
    if (!blocks.length) continue;
    sourceSections.push({ source: relPath, section: sectionTitle, blocks });
  }

  const pushChunk = (sectionTitle, source, text) => {
    const header = makeHeader(doc, sectionTitle);
    const fullText = `${header}\n\n${text}`.trim();
    chunks.push({
      id: `${doc.id}-${chunks.length + 1}`,
      title: `${doc.title} — ${sectionTitle}`,
      route: doc.route,
      source,
      text: fullText,
    });
  };

  const atomicMin = doc.minAtomicChars ?? 80;

  if (doc.groupByFile) {
    for (const section of sourceSections) {
      const atomic = doc.atomicBlocks;
      if (atomic) {
        for (const block of section.blocks) {
          if (block.length < atomicMin) continue;
          for (const part of splitLongBlock(block, MAX_CHUNK_CHARS)) {
            pushChunk(section.section, section.source, part);
          }
        }
        continue;
      }
      // Pack blocks for this file into ~1.1k char chunks.
      let current = "";
      const flush = () => {
        if (current.trim()) pushChunk(section.section, section.source, current.trim());
        current = "";
      };
      for (const block of section.blocks) {
        for (const part of splitLongBlock(block, MAX_CHUNK_CHARS)) {
          const candidate = current ? `${current}\n\n${part}` : part;
          if (candidate.length > PACK_TARGET_CHARS && current) {
            flush();
            current = part;
          } else {
            current = candidate;
          }
        }
      }
      flush();
    }
  } else if (doc.atomicBlocks) {
    for (const section of sourceSections) {
      for (const block of section.blocks) {
        // Atomic docs (pricing, FAQ, products, brokers, legal) contain a mix
        // of substantive sections and tiny UI fragments ("Buy Now",
        // "Collapse All"). Keep only blocks long enough to carry facts.
        if (block.length < atomicMin) continue;
        for (const part of splitLongBlock(block, MAX_CHUNK_CHARS)) {
          // If a legal section is split, reuse the same section title.
          pushChunk(section.section, section.source, part);
        }
      }
    }
  } else {
    // Pack all blocks across files, preserving their section labels as prefixes
    // when multiple files contribute.
    let current = "";
    let currentSource = sourceSections[0]?.source ?? "";
    let currentSection = sourceSections[0]?.section ?? doc.title;
    const flush = () => {
      if (current.trim()) pushChunk(currentSection, currentSource, current.trim());
      current = "";
    };
    for (const section of sourceSections) {
      for (const block of section.blocks) {
        for (const part of splitLongBlock(block, MAX_CHUNK_CHARS)) {
          const candidate = current ? `${current}\n\n${part}` : part;
          const shouldFlush =
            current &&
            (candidate.length > PACK_TARGET_CHARS ||
              (current.length > MIN_NEW_CHUNK_CHARS &&
                section.section !== currentSection));
          if (shouldFlush) flush();
          if (!current) {
            currentSource = section.source;
            currentSection = section.section;
          }
          current = current ? `${current}\n\n${part}` : part;
        }
      }
    }
    flush();
  }

  return { chunks, sourceSections };
}

// ---------------------------------------------------------------------------
// 6. Main
// ---------------------------------------------------------------------------

function main() {
  console.log("Extracting static website text for the RAG knowledge base...\n");
  const allChunks = [];
  const sourceText = {};

  for (const doc of DOCUMENTS) {
    const { chunks, sourceSections } = chunkDocument(doc);
    sourceText[doc.id] = {
      title: doc.title,
      route: doc.route,
      sections: sourceSections,
    };
    allChunks.push(...chunks);
    const chars = sourceSections.reduce(
      (sum, s) => sum + s.blocks.reduce((n, b) => n + b.length, 0),
      0
    );
    console.log(
      `  ${String(doc.id).padEnd(30)} ${String(chunks.length).padStart(3)} chunks  ${String(chars).padStart(6)} chars`
    );
  }

  for (const fact of CURATED_FACTS) {
    allChunks.push(fact);
  }
  sourceText["_curated"] = CURATED_FACTS;

  // Global id uniqueness safety.
  const seenIds = new Set();
  for (let i = 0; i < allChunks.length; i++) {
    let id = allChunks[i].id || `chunk-${i + 1}`;
    if (seenIds.has(id)) id = `${id}-${i + 1}`;
    seenIds.add(id);
    allChunks[i].id = id;
  }

  fs.mkdirSync(KNOWLEDGE_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(KNOWLEDGE_DIR, "chunks.json"),
    JSON.stringify(allChunks, null, 2) + "\n",
    "utf8"
  );
  fs.writeFileSync(
    path.join(KNOWLEDGE_DIR, "source-text.json"),
    JSON.stringify(sourceText, null, 2) + "\n",
    "utf8"
  );

  const totalChars = allChunks.reduce((n, c) => n + c.text.length, 0);
  console.log(
    `\nWrote ${allChunks.length} chunks (~${Math.round(totalChars / 4)} tokens, ${totalChars} chars) to src/knowledge/chunks.json`
  );
  console.log("Wrote extracted source snapshot to src/knowledge/source-text.json");
}

main();
