/* =========================================================
   GIFTYZEN · Shared order-confirmation logic
   Used by both verify-payment.js (the browser's own confirmation call)
   and razorpay-webhook.js (Razorpay's server-to-server notification) so
   the two can never disagree about what it takes to mark an order paid.
   ========================================================= */

const crypto = require("crypto");

function isValidCustomer(c) {
  if (!c || typeof c !== "object") return "Missing customer details.";
  if (!(c.name || "").toString().trim()) return "Name is required.";
  if (!/^[6-9]\d{9}$/.test((c.phone || "").toString().trim())) return "A valid 10-digit phone number is required.";
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return "Email looks invalid.";
  if ((c.address || "").toString().trim().length < 5) return "Address is required.";
  if ((c.city || "").toString().trim().length < 2) return "City is required.";
  if ((c.state || "").toString().trim().length < 2) return "State is required.";
  if (!/^\d{6}$/.test((c.pincode || "").toString().trim())) return "A valid 6-digit pincode is required.";
  return null;
}

function newOrderId() {
  return "ELR" + Date.now().toString().slice(-8) + Math.floor(100 + Math.random() * 900);
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Confirms a pending order as paid, idempotently, inside a Firestore transaction. */
async function confirmOrderPaid(db, admin, orderId, { razorpayPaymentId, razorpaySignature, source }) {
  const ref = db.collection("orders").doc(orderId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return { ok: false, error: "Order not found." };
    const order = snap.data();
    if (order.paymentStatus === "Paid") {
      return { ok: true, alreadyConfirmed: true, order };
    }
    if (order.status !== "pending_payment") {
      return { ok: false, error: `Order is in state "${order.status}", not awaiting payment.` };
    }
    const dbUpdates = {
      paymentStatus: "Paid",
      status: "Placed",
      confirmed: true,
      razorpayPaymentId: razorpayPaymentId || order.razorpayPaymentId || "",
      paymentId: razorpayPaymentId || order.razorpayPaymentId || "", // kept for storefront/admin code that reads order.paymentId
      razorpaySignature: razorpaySignature || order.razorpaySignature || "",
      paidAt: admin.firestore.FieldValue.serverTimestamp(), // authoritative value, written to Firestore
      paidVia: source || "verify",
    };
    tx.update(ref, dbUpdates);
    return {
      ok: true,
      order: { ...order, ...dbUpdates, paidAt: new Date().toISOString() },
    };
  });
}

/** Records a non-fatal payment failure on a still-pending order (no status flip, retry stays possible). */
async function recordPaymentFailure(db, orderId, reason) {
  const ref = db.collection("orders").doc(orderId);
  try {
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) return;
      const order = snap.data();
      if (order.paymentStatus === "Paid") return; // never downgrade a confirmed order
      tx.update(ref, {
        lastPaymentFailureAt: new Date().toISOString(),
        lastPaymentFailureReason: String(reason || "").slice(0, 300),
      });
    });
  } catch (e) {
    console.warn("recordPaymentFailure failed", orderId, e.message);
  }
}

function publicOrder(order) {
  // Order docs hold nothing secret, so it's safe to return as-is for the
  // success page — just resolve Firestore Timestamp fields to ISO strings
  // so they survive JSON.stringify cleanly.
  const out = { ...order };
  ["createdAt", "paidAt"].forEach((key) => {
    if (out[key] && typeof out[key].toDate === "function") {
      out[key] = out[key].toDate().toISOString();
    }
  });
  return out;
}

module.exports = { isValidCustomer, newOrderId, safeEqual, confirmOrderPaid, recordPaymentFailure, publicOrder };
