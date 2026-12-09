/* =========================================================
   GIFTYZEN · THE HANDICRAFTS — shared config
   Loaded on the storefront (index.html) before icons.js / data.js / app.js.

   The storefront uses Firebase for live catalogue sync; the remaining
   frontend configuration is plain, editable JavaScript.
   ========================================================= */

/* ---------- Admin Panel / Firestore sync switch ----------
   Live catalogue sync is enabled. On the first authenticated Admin visit,
   the existing static catalogue is copied to Firestore automatically if
   the products collection has not been initialized yet. New admin products
   then appear in the storefront through its live Firestore listener.
   Firebase services and the provided security rules must be configured. */
const GZ_ENABLE_ADMIN_SYNC = true;

/* Analytics identifiers are left as placeholders. Replace with the
   client's own GA4 / Clarity project IDs when they're ready to track. */
const GZ_GA4_MEASUREMENT_ID = "G-XXXXXXXXXX";
const GZ_CLARITY_PROJECT_ID = "CLARITY_PROJECT_ID";
/* Set these only once the real production domain and Search Console code exist. */
const GZ_PRODUCTION_DOMAIN = "https://www.giftyzen.example";
const GZ_GOOGLE_VERIFICATION_CODE = "";

/* ---------- default shop contact details ---------- */
const SHOP_WHATSAPP_DEFAULT = "";
const SHOP_INSTAGRAM_DEFAULT = "https://www.instagram.com/giftyzen_the_handicraft/";
const SHOP_FACEBOOK_DEFAULT  = "";
const SHOP_EMAIL_DEFAULT     = "";

/* ---------- minimum order value ----------
   Shown as a site-wide info badge and enforced at cart / checkout.
   Change this single number to update the minimum order everywhere. */
const MIN_ORDER_AMOUNT_DEFAULT = 199;

/* ---------- Online payment (Razorpay) ----------
   Razorpay is the only payment method; Cash on Delivery has been removed.
   The Key ID, Key Secret and webhook secret all live as Netlify
   environment variables for the Netlify Functions in netlify/functions/
   (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET) — see
   this project's README for exact setup. The checkout flow gets the Key
   ID back from /api/create-order's response every time, so RAZORPAY_KEY_ID
   below is only a last-resort fallback and can stay blank; it is never
   used to send a Key Secret anywhere.
   GZ_API_BASE_URL stays "" (same-origin Netlify Functions via the
   /api/create-order and /api/verify-payment redirects in netlify.toml) —
   only set it if the payment backend is ever hosted on another domain. */
const RAZORPAY_KEY_ID = "";
const GZ_API_BASE_URL = "";

/* ---------- Email receipts (optional, free via emailjs.com) ----------
   Sign up at emailjs.com, create a service + template, then paste your
   3 keys below to send real order-confirmation emails. Leave blank to
   simulate only (the default for this demo). */
const EMAILJS_PUBLIC_KEY  = "";
const EMAILJS_SERVICE_ID  = "";
const EMAILJS_TEMPLATE_ID = "";
const EMAILJS_CONFIRM_TEMPLATE_ID = "";

const DEFAULT_PRODUCT_ASSURANCES = [
  { id: "delivery", icon: "truck", title: "Delivery & Dispatch Timeline", subtitle: "Carefully packed and dispatched within 1-2 business days" },
  { id: "packaging", icon: "shield", title: "Safe, Gift-Ready Packaging", subtitle: "Every handmade piece arrives wrapped and protected" }
];

/* ---------- Hero Banner Carousel Defaults ---------- */
const DEFAULT_HERO_BANNERS = [
  {
    id: "banner_personalized",
    title: "Handmade, Personalized Gifts",
    subtitle: "Photo frames, hampers & keepsakes crafted just for them.",
    buttonText: "Shop All Gifts",
    buttonLink: "#/shop",
    category: "",
    image: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1600&q=85",
    order: 1,
    isActive: true
  },
  {
    id: "banner_bouquets",
    title: "Bouquets & Handmade Collection",
    subtitle: "Thoughtfully handcrafted pieces, made with love.",
    buttonText: "Shop Bouquets",
    buttonLink: "#/shop?category=bouquets",
    category: "bouquets",
    image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=1600&q=85",
    order: 2,
    isActive: true
  },
  {
    id: "banner_hampers",
    title: "Birthday Hampers for Every Age",
    subtitle: "Curated gift sets for the little ones in your life.",
    buttonText: "Shop Hampers",
    buttonLink: "#/shop?category=girls-hamper",
    category: "girls-hamper",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1600&q=85",
    order: 3,
    isActive: true
  }
];

/* ---------- editable site copy defaults ----------
   Change any value here to update the matching text on the storefront.
   Shared across js/app.js so everything stays in sync. */
const SITE_CONTENT_DEFAULTS = {
  heroBanners: DEFAULT_HERO_BANNERS,
  heroAutoSlideSeconds: 4,
  heroSpotlight: {
    enabled: true,
    eyebrow: "HANDMADE · PERSONALIZED · MADE WITH LOVE",
    heading: "Thoughtful Gifts for <em>Every Occasion</em>",
    description: "Discover handmade photo frames, bouquets, greeting cards and personalized hampers — crafted with care for birthdays, celebrations and everyday moments. Every piece is handpicked to bring a little more joy to your loved ones.",
    primaryBtnText: "SHOP COLLECTION",
    primaryBtnLink: "#/shop",
    secondaryBtnText: "VIEW PHOTO FRAMES",
    secondaryBtnLink: "#/shop?category=photo-frames"
  },
  heroEyebrow: "HANDMADE · PERSONALIZED · MADE WITH LOVE",
  heroHeading: "Thoughtful Gifts for <em>Every Occasion</em>",
  heroLead: "Discover handmade photo frames, bouquets, greeting cards and personalized hampers — crafted with care for birthdays, celebrations and everyday moments. Every piece is handpicked to bring a little more joy to your loved ones.",
  heroCoverImage: "",
  categoryHeading: "Shop by category",
  categoryLead: "Every celebration deserves its own handmade touch.",
  catalogHeading: "Catalog",
  catalogLead: "Handmade, personalized gifts for every occasion.",
  bestsellerHeading: "Bestsellers",
  bestsellerLead: "The pieces our customers reorder again and again.",
  handcraftedHeading: "Freshly handcrafted",
  handcraftedLead: "New and hand-made, in small batches.",
  checkoutHeading: "Checkout",
  checkoutLead: "Tell us where to send your gifts.",
  aboutEyebrow: "OUR STORY",
  aboutHeading: "Thoughtful gifts, made personal",
  aboutIntro: "Giftyzen — The Handicrafts began with a simple idea: every celebration deserves a gift that feels handmade, personal and full of meaning.",
  aboutStoryHeading: "Made for meaningful moments",
  aboutStory: "We handcraft photo frames, bouquets, greeting cards and personalized hampers for birthdays, celebrations and every milestone in between — each piece made with love, one order at a time.",
  aboutPolicies: [
    { title: "Handmade with love", text: "Every piece is handcrafted and personalized just for you.", icon: "heart" },
    { title: "Fast dispatch", text: "Carefully packed and dispatched quickly across India.", icon: "truck" },
    { title: "Secure payments", text: "A simple, secure checkout for every order.", icon: "shield" },
    { title: "Easy support", text: "Message us on Instagram for any gifting question.", icon: "star" },
  ],
  footerAbout: "Handmade, personalized gifts for birthdays, celebrations and everyday moments — photo frames, bouquets, hampers, greeting cards and more, made with love.",
  marqueeMessages: [
    "✨ Handmade & Personalized Gifts, Made With Love",
    "🎁 Photo Frames · Bouquets · Hampers · Greeting Cards",
    "🏷️ Custom names & personalization available on all gifts",
    "⭐ Handpicked Handicrafts For Every Celebration",
    "📦 Packed with care & dispatched quickly across India",
  ],
  budgetTiers: [
    { id: "u99",  label: "Under ₹99",  max: 99,  min: 0,   blurb: "Budget-friendly handmade favors", highlight: "Under ₹99" },
    { id: "u199", label: "Under ₹199", max: 199, min: 0,   blurb: "Handpicked cards, bouquets & keepsakes", highlight: "Under ₹199" },
    { id: "u299", label: "Under ₹299", max: 299, min: 0,   blurb: "Best-selling mid-tier gifts", highlight: "Under ₹299" },
    { id: "u499", label: "Under ₹499", max: 499, min: 0,   blurb: "Premium hampers & personalized sets", highlight: "Under ₹499" },
    { id: "prem", label: "₹500 & Above", min: 500, max: 99999, blurb: "Luxury hampers & curated gift boxes", highlight: "Luxury Gifts" },
  ],
  reviewsEyebrow: "LOVED BY OUR CUSTOMERS",
  reviewsHeading: "Let customers speak for us",
  reviewsLead: "Real celebrations, cherished memories & honest words from our customers",
  reviewsScore: "4.9 / 5",
  reviewsCountText: "from 500+ happy customers",
  reviewsBadgeText: "Handmade With Love",
  customerReviews: (typeof DEFAULT_CUSTOMER_REVIEWS !== "undefined") ? DEFAULT_CUSTOMER_REVIEWS : [],
  policies: (typeof DEFAULT_POLICIES !== "undefined") ? DEFAULT_POLICIES : {},
  trustFeatures: [
    { id: "free_shipping", icon: "trustSameDay", title: "Free Prepaid Shipping on orders above ₹2,000", subtitle: "On select zones, pan-India" },
    { id: "min_order", icon: "gift", title: `Min Order Just ₹${(typeof MIN_ORDER_AMOUNT_DEFAULT !== "undefined") ? MIN_ORDER_AMOUNT_DEFAULT : 199}`, subtitle: "Shop a little or a lot" },
    { id: "hand_packed", icon: "trustAuthenticQuality", title: "Hand-Packed With Love", subtitle: "Every order made & packed in India" },
    { id: "support", icon: "trustSupport", title: "Friendly Support", subtitle: "Message us on Instagram", showLinks: true },
  ],
  productAssurances: DEFAULT_PRODUCT_ASSURANCES,
  shippingTimelineTitle: "Shipping & Dispatch: Within 24–48 Hours",
  shippingTimelineIcon: "truckOutline",
  shippingTimelineBody: "<p><strong>Pan-India Delivery:</strong> Orders are hand-packed with care and dispatched via trusted courier partners.</p><p><strong>Metro cities:</strong> Delivered within 2–4 business days.</p><p><strong>Rest of India:</strong> Delivered within 4–7 business days.</p><p><strong>Order Updates:</strong> Tracking details are shared as soon as your order is dispatched.</p>",
  hideShippingTimeline: false,
  frequentlyPairedHeading: "Frequently Paired With",
  frequentlyPairedSub: "Complementary handmade gifts and pairings",
  hideFrequentlyPaired: false,
  razorpayKeyId: (typeof RAZORPAY_KEY_ID !== "undefined" ? RAZORPAY_KEY_ID : ""),
  whatsappNumber: SHOP_WHATSAPP_DEFAULT,
  instagramUrl: SHOP_INSTAGRAM_DEFAULT,
  facebookUrl: SHOP_FACEBOOK_DEFAULT,
  contactEmail: SHOP_EMAIL_DEFAULT,
  minOrderAmount: MIN_ORDER_AMOUNT_DEFAULT,
  shippingSettings: {
    metro: 60,
    southIndia: 90,
    northIndia: 140,
    enabled: true,
    courier: "Trusted Courier Partner",
    estimatedDelivery: "2-7 Business Days Approx",
    dispatchHub: "Our Fulfillment Center",
    shippingMode: "Standard Courier Delivery"
  }
};

/* =========================================================
   SHIPPING & TRACKING DEFAULTS HELPER FUNCTIONS
   Used by the storefront (js/app.js)
   ========================================================= */
function getEffectiveTrackingDefaults(shippingSettings){
  const cfg = shippingSettings || {};
  let courier = (cfg.courier || "").trim();
  if(!courier){
    courier = "Trusted Courier Partner";
  }
  let estimatedDelivery = (cfg.estimatedDelivery || "").trim();
  if(!estimatedDelivery){
    estimatedDelivery = "2-7 Business Days Approx";
  }
  let dispatchHub = (cfg.dispatchHub || "").trim();
  if(!dispatchHub){
    dispatchHub = "Our Fulfillment Center";
  }
  let shippingMode = (cfg.shippingMode || "").trim();
  if(!shippingMode){
    shippingMode = "Standard Courier Delivery";
  }
  return { courier, estimatedDelivery, dispatchHub, shippingMode };
}

function getOrderTrackingDetails(order, defaultCfg = {}){
  const def = getEffectiveTrackingDefaults(defaultCfg);
  const o = order || {};
  let courier = (o.courier || "").trim() || def.courier;
  let estimatedDelivery = (o.estimatedDelivery || "").trim() || def.estimatedDelivery;
  let dispatchHub = (o.dispatchHub || "").trim() || def.dispatchHub;
  let shippingMode = (o.shippingMode || "").trim() || def.shippingMode;
  return { courier, estimatedDelivery, dispatchHub, shippingMode };
}
