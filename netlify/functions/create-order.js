/* =========================================================
   GIFTYZEN · POST /api/create-order  (Netlify Function)
   Recomputes the whole order (prices, shipping, minimum order) from
   Firestore's own data — never from whatever the browser sends — then
   creates a real Razorpay order and a matching `pending_payment` order
   doc in Firestore.
   ========================================================= */

const { getDb } = require("./lib/firebase");
const { computeTrustedOrder } = require("./lib/pricing");
const razorpay = require("./lib/razorpay-client");
const { isValidCustomer, newOrderId } = require("./lib/orders");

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

  const items = Array.isArray(body.items) ? body.items : [];
  const customer = body.customer || {};
  const customization = (body.customization || "").toString().slice(0, 1000);

  const custErr = isValidCustomer(customer);
  if (custErr) return json(400, { error: custErr });

  let db;
  try {
    db = getDb();
  } catch (e) {
    console.error("Firestore init failed", e.message);
    return json(500, { error: "Server misconfiguration (Firestore credentials). See FIREBASE_SERVICE_ACCOUNT_KEY." });
  }

  let priced;
  try {
    priced = await computeTrustedOrder(db, items, customer.pincode);
  } catch (e) {
    console.error("computeTrustedOrder failed", e.message);
    return json(500, { error: "Could not price your cart. Please try again." });
  }
  if (!priced.ok) return json(400, { error: priced.error });

  const orderId = newOrderId();
  const amountPaise = Math.round(priced.total * 100);

  const orderDoc = {
    id: orderId,
    status: "pending_payment",
    paymentStatus: "Pending",
    confirmed: false,
    currency: "INR",
    items: priced.items,
    subtotal: priced.subtotal,
    totalSavings: priced.totalSavings || 0,
    shippingCharge: priced.shipping.charge,
    shippingZone: priced.shipping.zoneName,
    shippingZoneKey: priced.shipping.zoneKey,
    total: priced.total,
    totals: {
      subtotal: priced.subtotal,
      totalSavings: priced.totalSavings || 0,
      shipping: priced.shipping.charge,
      total: priced.total,
      count: priced.items.reduce((s, l) => s + l.qty, 0),
    },
    razorpayAmountPaise: amountPaise,
    customer: {
      name: (customer.name || "").toString().trim().slice(0, 120),
      phone: (customer.phone || "").toString().trim().slice(0, 15),
      email: (customer.email || "").toString().trim().slice(0, 200),
      address: (customer.address || "").toString().trim().slice(0, 500),
      city: (customer.city || "").toString().trim().slice(0, 100),
      state: (customer.state || "").toString().trim().slice(0, 100),
      pincode: (customer.pincode || "").toString().trim(),
    },
    shippingAddress: (customer.address || "").toString().trim().slice(0, 500),
    shippingCity: (customer.city || "").toString().trim().slice(0, 100),
    shippingState: (customer.state || "").toString().trim().slice(0, 100),
    shippingPincode: (customer.pincode || "").toString().trim(),
    customization,
    createdAt: new Date().toISOString(),
  };

  try {
    await db.collection("orders").doc(orderId).set(orderDoc);
  } catch (e) {
    console.error("Firestore write failed", orderId, e.message);
    return json(500, { error: "Could not save your order. Please try again." });
  }

  let rzpOrder;
  try {
    rzpOrder = await razorpay.createOrder({
      keyId: RAZORPAY_KEY_ID,
      keySecret: RAZORPAY_KEY_SECRET,
      amountPaise,
      receipt: orderId,
      notes: { orderId, customerName: orderDoc.customer.name, phone: orderDoc.customer.phone },
    });
  } catch (e) {
    console.error("Razorpay order creation failed", orderId, e.message);
    await db.collection("orders").doc(orderId).update({
      status: "payment_init_failed",
      lastPaymentFailureReason: e.message,
    });
    return json(502, { error: "Could not initiate payment. Please try again." });
  }

  await db.collection("orders").doc(orderId).update({ razorpayOrderId: rzpOrder.id });

  return json(200, {
    orderId,
    razorpayOrderId: rzpOrder.id,
    amount: amountPaise,
    currency: "INR",
    keyId: RAZORPAY_KEY_ID,
    totals: orderDoc.totals,
  });
};
