/* =========================================================
   GIFTYZEN · POST /api/razorpay-webhook  (Netlify Function)
   Safety net for delayed responses, dropped client callbacks, and
   Razorpay's own automatic retries. Configure this URL + a webhook
   secret in the Razorpay Dashboard (Settings → Webhooks) for
   payment.captured / payment.failed / order.paid.
   ========================================================= */

const crypto = require("crypto");
const { getDb, admin } = require("./lib/firebase");
const { safeEqual, confirmOrderPaid, recordPaymentFailure } = require("./lib/orders");

const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Use POST." });
  if (!RAZORPAY_WEBHOOK_SECRET) {
    console.error("Missing RAZORPAY_WEBHOOK_SECRET env var");
    return json(500, { error: "Webhook is not configured on the server yet." });
  }

  const signature = event.headers["x-razorpay-signature"] || event.headers["X-Razorpay-Signature"];
  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body || "", "base64")
    : Buffer.from(event.body || "", "utf8");

  if (!signature || !rawBody.length) return json(400, { error: "Missing signature." });

  const expected = crypto.createHmac("sha256", RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
  if (!safeEqual(expected, signature)) {
    console.warn("Webhook signature mismatch");
    return json(400, { error: "Invalid signature." });
  }

  let db;
  try {
    db = getDb();
  } catch (e) {
    console.error("Firestore init failed", e.message);
    // 5xx so Razorpay RETRIES this webhook later — this is our own
    // internal/config failure, not a reason to silently drop the event.
    return json(500, { error: "internal error, will retry" });
  }

  let event_;
  try {
    event_ = JSON.parse(rawBody.toString("utf8"));
  } catch (e) {
    return json(400, { error: "Invalid JSON." });
  }

  const eventType = event_.event;
  const paymentEntity = event_.payload && event_.payload.payment && event_.payload.payment.entity;

  if (!paymentEntity) {
    return json(200, { ok: true, ignored: true });
  }

  const notesOrderId = paymentEntity.notes && paymentEntity.notes.orderId;
  let orderId = notesOrderId;
  let orderSnap = orderId ? await db.collection("orders").doc(orderId).get() : null;

  if (!orderSnap || !orderSnap.exists) {
    const q = await db.collection("orders").where("razorpayOrderId", "==", paymentEntity.order_id).limit(1).get();
    if (!q.empty) {
      orderSnap = q.docs[0];
      orderId = orderSnap.id;
    }
  }

  if (!orderSnap || !orderSnap.exists) {
    console.warn("Webhook for unknown order", eventType, paymentEntity.order_id);
    return json(200, { ok: true, ignored: true }); // ack so Razorpay stops retrying a dead order
  }

  const order = orderSnap.data();

  try {
    if (eventType === "payment.captured" || eventType === "order.paid") {
      if (order.paymentStatus === "Paid") {
        // Duplicate webhook delivery (Razorpay retries by design) — already
        // handled, acknowledge without reprocessing.
        return json(200, { ok: true, alreadyConfirmed: true });
      }
      if (paymentEntity.order_id !== order.razorpayOrderId) {
        console.warn("Webhook order id mismatch", orderId, order.razorpayOrderId, paymentEntity.order_id);
        return json(200, { ok: true, ignored: true }); // genuinely the wrong order — acking is correct, not retryable
      }
      if (Number(paymentEntity.amount) !== Number(order.razorpayAmountPaise)) {
        console.error("Webhook payment amount mismatch", orderId, order.razorpayAmountPaise, paymentEntity.amount);
        return json(200, { ok: true, ignored: true }); // a real mismatch won't fix itself on retry either
      }
      if (paymentEntity.currency && paymentEntity.currency !== "INR") {
        console.error("Webhook currency mismatch", orderId, paymentEntity.currency);
        return json(200, { ok: true, ignored: true });
      }
      // Razorpay only fires payment.captured for an actually-captured
      // payment, but check explicitly anyway rather than trust the event
      // name alone — belt and braces, same rule verify-payment.js applies.
      if (paymentEntity.status && paymentEntity.status !== "captured") {
        console.warn("Webhook payment.captured event with non-captured status", orderId, paymentEntity.status);
        return json(200, { ok: true, ignored: true });
      }
      await confirmOrderPaid(db, admin, orderId, {
        razorpayPaymentId: paymentEntity.id,
        razorpaySignature: "",
        source: "webhook:" + eventType,
      });
      return json(200, { ok: true });
    }

    if (eventType === "payment.failed") {
      await recordPaymentFailure(db, orderId, paymentEntity.error_description || "Payment failed.");
      return json(200, { ok: true });
    }

    return json(200, { ok: true, ignored: true });
  } catch (err) {
    console.error("razorpayWebhook processing failed", orderId, err.message);
    // 5xx so Razorpay retries — an exception here is our bug/outage, not a
    // final verdict on the payment, so it must not be silently acknowledged.
    return json(500, { error: "internal error, will retry" });
  }
};
