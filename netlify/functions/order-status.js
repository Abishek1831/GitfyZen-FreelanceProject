/* =========================================================
   GIFTYZEN · GET /api/order-status  (Netlify Function)
   The browser can no longer read an order straight out of Firestore
   (firestore.rules now blocks that entirely) — guessing or enumerating
   someone else's order id would otherwise leak their name, phone and
   delivery address. Instead, order tracking goes through this function,
   which requires BOTH the order id AND the phone number used to place
   it before returning anything. A wrong or missing phone gets the exact
   same "not found" response as a wrong order id, so this can't be used
   to probe whether an order id merely exists.
   ========================================================= */

const { getDb } = require("./lib/firebase");
const { publicOrder } = require("./lib/orders");

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function last10Digits(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "Use GET." });

  const params = event.queryStringParameters || {};
  const orderId = (params.orderId || "").trim();
  const phone = last10Digits(params.phone);

  if (!orderId || phone.length !== 10) {
    return json(400, { error: "Both an order id and the 10-digit phone number used at checkout are required." });
  }

  let db;
  try {
    db = getDb();
  } catch (e) {
    console.error("Firestore init failed", e.message);
    return json(500, { error: "Could not look up your order right now. Please try again shortly." });
  }

  const snap = await db.collection("orders").doc(orderId).get();
  // Same response whether the order doesn't exist or the phone doesn't match —
  // never reveal which one it was, so this can't be used to enumerate valid ids.
  const notFound = () => json(404, { error: "No order found with that order id and phone number." });

  if (!snap.exists) return notFound();
  const order = snap.data();
  const orderPhone = last10Digits(order.customer && order.customer.phone);
  if (orderPhone !== phone) return notFound();

  return json(200, { ok: true, order: publicOrder(order) });
};
