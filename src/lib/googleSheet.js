import "server-only";
import crypto from "node:crypto";
import { google } from "googleapis";

const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(
      /\\\\n/g,
      "\n",
    )?.replace(/\\n/g, "\n"),
  },
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const sheets = google.sheets({ version: "v4", auth });
const spreadsheetId = process.env.GOOGLE_SHEET_ID;

// ── Tab names — must match exactly ──────────────────────────────────────────
const USERS_TAB = "Users"; // your Users tab
const ORDERS_TAB = "Orders"; // your Orders tab
const CHAT_TAB = "Chat"; // your Chat tab

// ── Users ────────────────────────────────────────────────────────────────────
// Columns: A=ID | B=Name | C=Email | D=Phone

export async function getSheetsData() {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${USERS_TAB}!A:D`,
  });
  return res.data.values || [];
}

export async function checkUserExists(email) {
  const rows = await getSheetsData();
  // Row 1 is header, data starts at row 2 (index 1)
  // Email is column C → index 2
  const target = String(email || "")
    .trim()
    .toLowerCase();

  return rows
    .slice(1)
    .some(
      (row) =>
        String(row[2] || "")
          .trim()
          .toLowerCase() === target,
    );
}

export async function addUser(uid, name, email, phone) {
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${USERS_TAB}!A:D`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[uid, name, email, phone]],
    },
  });
}

// ── Chat leads ───────────────────────────────────────────────────────────────
// Columns: A=ID | B=Name | C=Email | D=Created at

async function getChatLeads() {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${CHAT_TAB}!A:D`,
  });
  return res.data.values || [];
}

export async function hasChatLead(email) {
  const target = String(email || "")
    .trim()
    .toLowerCase();

  if (!target) return false;

  const rows = await getChatLeads();
  // Row 1 is the header. Email is column C -> index 2.
  return rows
    .slice(1)
    .some(
      (row) =>
        String(row[2] || "")
          .trim()
          .toLowerCase() === target,
    );
}

// Chat leads are written as raw text so user input can never be interpreted
// as a spreadsheet formula.
export async function addChatLead({ name, email }) {
  const id = `CHAT-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  const createdAt = new Date().toISOString();

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${CHAT_TAB}!A:D`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [[id, name, email, createdAt]],
    },
  });

  return id;
}

// ── Orders ───────────────────────────────────────────────────────────────────
// Columns: A=OrderID | B=UID | C=Name | D=Email | E=Phone
//          F=Product | G=Price | H=PaymentMethod | I=Status | J=CreatedAt

export async function getOrders() {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${ORDERS_TAB}!A:J`,
  });
  return res.data.values || [];
}

// Used by the public free-download form to avoid duplicate entries.
export async function hasClaimedFreeProduct(email, orders = null) {
  const target = String(email || "")
    .trim()
    .toLowerCase();

  if (!target) return false;

  const rows = orders || (await getOrders());

  // Row 1 is the header. Columns: D=Email (index 3), F=Product (index 5).
  return rows.slice(1).some((row) => {
    const rowEmail = String(row[3] || "")
      .trim()
      .toLowerCase();
    const rowProduct = String(row[5] || "")
      .trim()
      .toLowerCase();

    return rowEmail === target && rowProduct === "blackdiamond_free";
  });
}

export async function addOrder({
  uid,
  name,
  email,
  phone,
  product,
  price,
  paymentMethod,
  status = "pending",
}) {
  const orderId = `ORD-${Date.now()}`;
  const createdAt = new Date().toISOString();

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${ORDERS_TAB}!A:J`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [
        [
          orderId,
          uid,
          name,
          email,
          phone,
          product,
          price,
          paymentMethod,
          status,
          createdAt,
        ],
      ],
    },
  });

  return orderId;
}

export async function updateOrderStatus(orderId, newStatus) {
  const rows = await getOrders();
  // Skip header (index 0), find matching OrderID in column A
  const rowIndex = rows.findIndex((row, i) => i > 0 && row[0] === orderId);
  if (rowIndex === -1) throw new Error(`Order ${orderId} not found.`);

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${ORDERS_TAB}!I${rowIndex + 1}`, // column I = Status
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [[newStatus]] },
  });
}
