/* =========================================================
   GIFTYZEN · POST /api/verify-payment  (Netlify Function)
   Called by the browser right after the Razorpay Checkout popup reports
   success. That report is just a client-side callback and can be
   spoofed, so nothing here trusts it: the HMAC signature is verified,
   the payment is independently re-fetched from Razorpay's own API, and
   only if that all checks out is the order flipped to paid. Idempotent —
   safe to call more than once for the same payment.
   ========================================================= */

const crypto = require("crypto");
const { getDb, admin } = require("./lib/firebase");
const razorpay = require("./lib/razorpay-client");
const { safeEqual, confirmOrderPaid, recordPaymentFailure, publicOrder } = require("./lib/orders");

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Use POST." });
  if (!RAZORPAY_KEY_SECRET || !RAZORPAY_KEY_ID) {
    console.error("Missing RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET env vars");
    return json(500, { error: "Payment is not configured on the server yet." });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (e) {
    return json(400, { error: "Invalid request body." });
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return json(400, { error: "Missing payment verification fields." });
  }

  let db;
  try {
    db = getDb();
  } catch (e) {
    console.error("Firestore init failed", e.message);
    return json(500, { error: "Server misconfiguration (Firestore credentials)." });
  }

  const ref = db.collection("orders").doc(orderId);
  const snap = await ref.get();
  if (!snap.exists) return json(404, { error: "Order not found." });
  const order = snap.data();

  if (order.paymentStatus === "Paid") {
    // Idempotent: duplicate submit / duplicate callback.
    return json(200, { ok: true, order: publicOrder(order) });
  }
  if (order.status !== "pending_payment") {
    return json(409, { error: `Order is no longer awaiting payment (status: ${order.status}).` });
  }
  if (order.razorpayOrderId !== razorpay_order_id) {
    console.warn("Razorpay order id mismatch", orderId, order.razorpayOrderId, razorpay_order_id);
    return json(400, { error: "Order mismatch." });
  }

  // 1) Verify the HMAC signature Razorpay Checkout returned.
  const expectedSignature = crypto
    .createHmac("sha256", RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (!safeEqual(expectedSignature, razorpay_signature)) {
    await recordPaymentFailure(db, orderId, "Signature verification failed.");
    return json(400, { error: "Payment signature verification failed." });
  }

  // 2) Independently re-fetch the payment from Razorpay (never trust the client callback alone).
  let payment;
  try {
    payment = await razorpay.fetchPayment({
      keyId: RAZORPAY_KEY_ID,
      keySecret: RAZORPAY_KEY_SECRET,
      paymentId: razorpay_payment_id,
    });
  } catch (e) {
    console.error("Could not fetch payment from Razorpay", orderId, e.message);
    return json(502, { error: "Could not confirm payment with Razorpay right now. Please try again." });
  }

  if (payment.order_id !== razorpay_order_id) {
    await recordPaymentFailure(db, orderId, "Payment/order linkage mismatch.");
    return json(400, { error: "Payment does not belong to this order." });
  }
  // Amount/currency are checked against whatever Razorpay has on file for
  // this payment BEFORE we ever decide to capture it, so a capture call
  // can never be used to push through a mismatched amount.
  if (Number(payment.amount) !== Number(order.razorpayAmountPaise)) {
    console.error("Payment amount mismatch", orderId, order.razorpayAmountPaise, payment.amount);
    await recordPaymentFailure(db, orderId, "Payment amount did not match the order total.");
    return json(400, { error: "Payment amount does not match the order total." });
  }
  if (payment.currency !== "INR") {
    await recordPaymentFailure(db, orderId, "Unexpected currency.");
    return json(400, { error: "Unexpected payment currency." });
  }

  // Orders are created with payment_capture:1 (auto-capture), so `payment.status`
  // should already be "captured" here. If it ever comes back "authorized" instead
  // (capture didn't happen automatically for some reason), capture it explicitly
  // and require the post-capture status to be "captured" before trusting it.
  // "authorized" on its own is NEVER treated as paid — money has only actually
  // settled once Razorpay reports "captured".
  if (payment.status === "authorized") {
    try {
      payment = await razorpay.capturePayment({
        keyId: RAZORPAY_KEY_ID,
        keySecret: RAZORPAY_KEY_SECRET,
        paymentId: razorpay_payment_id,
        amountPaise: order.razorpayAmountPaise,
        currency: "INR",
      });
    } catch (e) {
      console.error("Capture failed", orderId, e.message);
      await recordPaymentFailure(db, orderId, "Capture failed: " + e.message);
      return json(502, { error: "Could not capture this payment. Please try again or contact support." });
    }
  }
  if (payment.status !== "captured") {
    await recordPaymentFailure(db, orderId, `Payment status was "${payment.status}" (not captured).`);
    return json(400, { error: `Payment has not been captured yet (status: ${payment.status}).` });
  }

  // 3) All checks passed — confirm the order (idempotent transaction).
  const result = await confirmOrderPaid(db, admin, orderId, {
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
    source: "verifyPayment",
  });
  if (!result.ok) return json(409, { error: result.error });

  return json(200, { ok: true, order: publicOrder(result.order) });
};
