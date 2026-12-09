
/* =========================================================
   GIFTYZEN · Server-side pricing & shipping
   Mirrors the logic in the storefront's js/app.js so the amount the
   customer is charged always matches what Firestore actually has on
   file for products / categories / shipping settings — never the
   amount the browser claims the cart adds up to.
   ========================================================= */

/** Same rule as storefront getBulkDiscountPercent() — no bulk discount today. */
function getBulkDiscountPercent(_qty) {
  return 0;
}

/** Same rule as storefront getProductPrice(). */
function getProductPrice(product, size) {
  if (!product) return 0;

  if (
    size &&
    product.sizePrices &&
    typeof product.sizePrices === "object" &&
    product.sizePrices[size] != null
  ) {
    const sp = Number(product.sizePrices[size]);
    if (!isNaN(sp) && sp > 0) return sp;
  }

  if (size && Array.isArray(product.sizePricing)) {
    const found = product.sizePricing.find(
      (item) =>
        String(item.size).trim().toLowerCase() ===
        String(size).trim().toLowerCase()
    );

    if (
      found &&
      !isNaN(Number(found.price)) &&
      Number(found.price) > 0
    ) {
      return Number(found.price);
    }
  }

  return Number(product.price) || 0;
}

/** Same rule as storefront getLinePrice(). */
function getLinePrice(price, qty) {
  const disc = getBulkDiscountPercent(qty);
  const unit = disc ? Math.round(price * (1 - disc / 100)) : price;

  return {
    unitPrice: unit,
    totalPrice: unit * qty,
    discountPercent: disc,
    savings: (price - unit) * qty,
  };
}

/** Same rule as storefront calculateShippingZone(). */
function calculateShippingZone(pincode, shippingSettings) {
  const clean = String(pincode || "").replace(/\D/g, "");

  if (!/^[1-9]\d{5}$/.test(clean)) {
    return {
      valid: false,
      error: "Please enter a valid 6-digit Indian pincode",
    };
  }

  const settings = shippingSettings || {
    metro: 60,
    southIndia: 90,
    northIndia: 140,
  };

  const prefix3 = clean.slice(0, 3);
  const prefix2 = clean.slice(0, 2);

  if (prefix3 === "560") {
    return {
      valid: true,
      pincode: clean,
      zoneKey: "bangalore",
      zoneName: "Metro Express (1–2 days)",
      shortName: "Metro Zone",
      charge: Number(settings.metro != null ? settings.metro : 60),
    };
  }

  const isSouth =
    (prefix2 >= "50" && prefix2 <= "53") ||
    (prefix3 >= "561" && prefix3 <= "569") ||
    (prefix2 >= "57" && prefix2 <= "59") ||
    (prefix2 >= "60" && prefix2 <= "64") ||
    (prefix2 >= "67" && prefix2 <= "69");

  if (isSouth) {
    return {
      valid: true,
      pincode: clean,
      zoneKey: "southIndia",
      zoneName: "South India Express (2–3 days)",
      shortName: "South India",
      charge: Number(settings.southIndia != null ? settings.southIndia : 90),
    };
  }

  return {
    valid: true,
    pincode: clean,
    zoneKey: "northIndia",
    zoneName: "Pan-India Express (3–5 days)",
    shortName: "Rest of India",
    charge: Number(settings.northIndia != null ? settings.northIndia : 140),
  };
}

/**
 * Recomputes the full order total from trusted Firestore data.
 *
 * @param {FirebaseFirestore.Firestore} db
 * @param {Array<{id:string, qty:number, size?:string, note?:string}>} items
 * @param {string} pincode
 * @returns {Promise<{ok:boolean, error?:string, items?:Array, subtotal?:number, totalSavings?:number, shipping?:object, minOrderAmount?:number, total?:number}>}
 */
async function computeTrustedOrder(db, items, pincode) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: "Cart is empty." };
  }

  if (items.length > 100) {
    return { ok: false, error: "Too many line items." };
  }

  const siteSnap = await db.collection("siteContent").doc("main").get();
  const site = siteSnap.exists ? siteSnap.data() : {};

  const minOrderAmount = Number(
    site.minOrderAmount != null ? site.minOrderAmount : 199
  );

  const shippingSettings = site.shippingSettings || {};

  const zone = calculateShippingZone(pincode, shippingSettings);

  if (!zone.valid) {
    return {
      ok: false,
      error: zone.error || "Invalid delivery pincode.",
    };
  }

  const ids = [...new Set(items.map((line) => String(line.id)))];

  const productDocs = await Promise.all(
    ids.map((id) => db.collection("products").doc(id).get())
  );

  const productsById = {};

  productDocs.forEach((doc) => {
    if (doc.exists) {
      productsById[doc.id] = doc.data();
    }
  });

  let subtotal = 0;
  let totalSavings = 0;

  const resolvedItems = [];

  for (const line of items) {
    const qty = Math.max(
      1,
      Math.min(999, parseInt(line.qty, 10) || 1)
    );

    const product = productsById[line.id];

    if (!product) {
      return {
        ok: false,
        error: `Product "${line.id}" is no longer available.`,
      };
    }

    const stock = product.stock;
    const hasZeroStock =
      stock !== undefined &&
      stock !== null &&
      stock !== "" &&
      Number.isFinite(Number(stock)) &&
      Number(stock) <= 0;

    if (product.outOfStock === true || product.inStock === false || hasZeroStock) {
      return {
        ok: false,
        error: `"${product.name || line.id}" is currently out of stock.`,
      };
    }

    const size = line.size || "";
    const unitPrice = getProductPrice(product, size);

    if (!(unitPrice > 0)) {
      return {
        ok: false,
        error: `Could not price "${product.name || line.id}".`,
      };
    }

    const calc = getLinePrice(unitPrice, qty);

    subtotal += calc.totalPrice;
    totalSavings += calc.savings;

    resolvedItems.push({
      id: line.id,
      name: product.name || line.id,
      qty,

      // Firestore cannot store undefined values.
      // Store an empty string when the optional size is missing.
      size: size || "",

      // Always store a string, even when no note was provided.
      note: (line.note || "").toString().slice(0, 500),

      unitPrice: calc.unitPrice,
      totalPrice: calc.totalPrice,
    });
  }

  if (subtotal < minOrderAmount) {
    return {
      ok: false,
      error: `Minimum order amount is ₹${minOrderAmount}.`,
    };
  }

  const total = subtotal + zone.charge;

  return {
    ok: true,
    items: resolvedItems,
    subtotal,
    totalSavings,
    shipping: {
      charge: zone.charge,
      zoneKey: zone.zoneKey,
      zoneName: zone.zoneName,
      shortName: zone.shortName,
    },
    minOrderAmount,
    total,
  };
}

module.exports = {
  getProductPrice,
  getLinePrice,
  calculateShippingZone,
  computeTrustedOrder,
};
