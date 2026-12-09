/* =========================================================
   GIFTYZEN · Minimal Razorpay API client
   Uses Node 20's built-in fetch — no extra dependency needed.
   Auth is HTTP Basic with key_id:key_secret, exactly as Razorpay's
   Orders/Payments REST API expects.
   ========================================================= */

const RAZORPAY_API_BASE = "https://api.razorpay.com/v1";

class RazorpayError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = "RazorpayError";
    this.status = status;
    this.body = body;
  }
}

function authHeader(keyId, keySecret) {
  const token = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  return `Basic ${token}`;
}

async function razorpayRequest(path, { method = "GET", keyId, keySecret, body } = {}) {
  const res = await fetch(`${RAZORPAY_API_BASE}${path}`, {
    method,
    headers: {
      Authorization: authHeader(keyId, keySecret),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch (e) {
    json = { raw: text };
  }
  if (!res.ok) {
    const desc = (json && json.error && (json.error.description || json.error.reason)) || `HTTP ${res.status}`;
    throw new RazorpayError(desc, res.status, json);
  }
  return json;
}

/** Creates a Razorpay order. amountPaise must be an integer (paise). */
async function createOrder({ keyId, keySecret, amountPaise, receipt, notes }) {
  return razorpayRequest("/orders", {
    method: "POST",
    keyId,
    keySecret,
    body: {
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: notes || {},
      payment_capture: 1, // auto-capture; we still verify before trusting it
    },
  });
}

/** Fetches a payment by id, to double-check status/amount/order linkage server-side. */
async function fetchPayment({ keyId, keySecret, paymentId }) {
  return razorpayRequest(`/payments/${encodeURIComponent(paymentId)}`, { keyId, keySecret });
}

/**
 * Explicitly captures an authorized-but-not-yet-captured payment.
 * Orders are created with payment_capture:1 (auto-capture), so this
 * should rarely be needed — it exists as the secure fallback the
 * instructions ask for, for the rare payment that comes back
 * "authorized" instead of "captured". Returns the updated payment
 * entity (its `status` should be "captured" on success).
 */
async function capturePayment({ keyId, keySecret, paymentId, amountPaise, currency }) {
  return razorpayRequest(`/payments/${encodeURIComponent(paymentId)}/capture`, {
    method: "POST",
    keyId,
    keySecret,
    body: { amount: amountPaise, currency: currency || "INR" },
  });
}

module.exports = { createOrder, fetchPayment, capturePayment, RazorpayError };
