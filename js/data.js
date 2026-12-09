/* =========================================================
   GIFTYZEN · THE HANDICRAFTS — product & category data
   ========================================================= */

const CATEGORIES = [
  { id: "photo-frames",          name: "Photo Frames",                         icon: "image",     tag: "Keepsake Frames" },
  { id: "bouquets",              name: "Bouquets",                             icon: "flower",    tag: "Handmade Bouquets" },
  { id: "handmade-collection",   name: "Handmade Collection",                  icon: "sparkles",  tag: "Artisan Made" },
  { id: "greeting-cards",        name: "Greeting Cards",                       icon: "mail",      tag: "Greeting Cards" },
  { id: "girls-hamper",          name: "Girls Hamper",                         icon: "basketIco", tag: "Girls Hamper" },
  { id: "birthday-number-girls", name: "Birthday Number Collection (Girls)",   icon: "cake",      tag: "Birthday Numbers" },
  { id: "boys-hamper",           name: "Boys Hamper",                         icon: "boxIco",    tag: "Boys Hamper" },
  { id: "birthday-number-boys",  name: "Birthday Number Collection (Boys)",    icon: "cake",      tag: "Birthday Numbers" },
  { id: "girls-collection",      name: "Girls Collection",                     icon: "heart",     tag: "Girls Collection" },
  { id: "boys-collection",       name: "Boys Collection",                      icon: "shield",    tag: "Boys Collection" },
];

const OCCASIONS = [
  { id: "birthday",     name: "Birthday",         icon: "cake",     blurb: "Hampers, number sets & personalised gifts for birthday celebrations", subtitle: "Make their day special" },
  { id: "anniversary",  name: "Anniversary",      icon: "heart",    blurb: "Handmade keepsakes and photo frames for your special milestones", subtitle: "Celebrate togetherness" },
  { id: "wedding",      name: "Wedding",          icon: "gift",     blurb: "Thoughtful handcrafted gifts and personalised frames for the newlyweds", subtitle: "Wishes for the new couple" },
  { id: "housewarming", name: "Housewarming",     icon: "home",     blurb: "Handmade decor and keepsakes to welcome them to their new home", subtitle: "New beginnings" },
  { id: "babyshower",   name: "Baby Shower",      icon: "teddy",    blurb: "Soft hampers and sweet keepsakes to welcome the little one", subtitle: "Precious new arrivals" },
  { id: "festive",      name: "Festive Gifting",  icon: "sparkles", blurb: "Handcrafted gifts and cards to brighten up every festival", subtitle: "Spread the joy" },
];

/* Curated Budget & Price Tiers for Gift Shoppers */
const PRICE_TIERS = [
  { id: "u99",  label: "Under Rs 99",  max: 99,  min: 0,   blurb: "Budget-friendly cards & small treats", highlight: "Under Rs 99" },
  { id: "u199", label: "Under Rs 199", max: 199, min: 0,   blurb: "Pocket-friendly handmade gifts", highlight: "Under Rs 199" },
  { id: "u299", label: "Under Rs 299", max: 299, min: 0,   blurb: "Best-selling hampers & frames", highlight: "Under Rs 299" },
  { id: "u499", label: "Under Rs 499", max: 499, min: 0,   blurb: "Premium handmade hampers & collections", highlight: "Under Rs 499" },
  { id: "prem", label: "Rs 500 & Above", min: 500, max: 99999, blurb: "Luxury handcrafted gift sets", highlight: "Luxury Gifts" },
];

/* Tiered Volume / Bulk Discount Engine */
const BULK_DISCOUNT_TIERS = [
  { minQty: 25,  discountPercent: 0,  label: "Special Bulk Gift Packaging Included" },
  { minQty: 50,  discountPercent: 5,  label: "5% Bulk Discount Applied" },
  { minQty: 100, discountPercent: 10, label: "10% Super Bulk Discount Applied" },
  { minQty: 250, discountPercent: 15, label: "15% Mega Event Discount + Dedicated Curation" },
];

/* Popular search recommendation tags */
const POPULAR_SEARCH_TAGS = [
  "Photo Frame",
  "Rose Bouquet",
  "Birthday Hamper",
  "Birthday Number Set",
  "Greeting Card",
  "Handmade Gift",
  "Under Rs 299",
  "Girls Hamper",
];

/* =========================================================
   PRODUCTS — Giftyzen demo catalogue.
   NOTE: This is illustrative demo data for a frontend-only
   showcase, not verified real inventory. Image URLs point to
   royalty-free Unsplash/Pexels photos chosen to match each
   category. Populated directly here (frontend-only static
   catalogue) instead of being loaded from a backend/Firestore.
   ========================================================= */
let PRODUCTS = [
  /* ---------------- PHOTO FRAMES ---------------- */
  { id: "pf1", category: "photo-frames", name: "Personalised Floral Photo Frame", price: 349, mrp: 499,
    desc: "A hand-painted floral wooden frame personalised with your favourite photo — a sweet keepsake for any occasion.",
    image: "https://m.media-amazon.com/images/I/61akAaJt2YL._SX679_.jpg",
    tags: ["bestseller","personalized"], featuredBestseller: true, occasion: ["birthday","wedding","housewarming"], tint: "gold" },
  { id: "pf2", category: "photo-frames", name: "Classic Wooden Memory Frame", price: 299, mrp: 399,
    desc: "Timeless wooden photo frame with a smooth matte finish, perfect for desks and shelves.",
    image: "https://satyamkraft.in/cdn/shop/files/frame_1000x1000.jpg?v=1781850313",
    tags: ["handmade"], occasion: ["housewarming","wedding"], tint: "wood" },
  { id: "pf3", category: "photo-frames", name: "Custom Name Collage Frame", price: 449, mrp: 599,
    desc: "Multi-photo collage frame personalised with a custom name or date, great for anniversaries and birthdays.",
    image: "https://good-hope.in/cdn/shop/files/Design_1_White_Frame_1.png?v=1750056879&width=1445",
    tags: ["new","personalized"], featuredNew: true, occasion: ["birthday","anniversary"], tint: "rose" },
  { id: "pf4", category: "photo-frames", name: "Polaroid Style Mini Frame Set", price: 249, mrp: 329,
    desc: "Set of 3 mini polaroid-style frames to display your favourite candid moments together.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShYE0oDZfOaDN5zn040k7m0HhxC8c9GsvRu14YUjyCSWWxIxXq_HpflIA&s=10",
    tags: ["handmade"], occasion: ["birthday"], tint: "blush" },
  


  /* ---------------- BOUQUETS ---------------- */
  { id: "bq1", category: "bouquets", name: "Handmade Rose Bouquet", price: 399, mrp: 549,
    desc: "A beautiful handmade rose bouquet wrapped in premium paper — a classic way to say it with flowers.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQCK7z-LB3frvrsGZDZtAW1ws69WELGYk7c6Kr4of1tuDtmT7YmgDd1G8U&s=10",
    tags: ["bestseller"], featuredBestseller: true, occasion: ["birthday","wedding","festive"], tint: "rose" },
  { id: "bq2", category: "bouquets", name: "Pink Carnation Delight Bouquet", price: 449, mrp: 599,
    desc: "Soft pink carnations arranged with love, perfect for birthdays and little celebrations.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9N6aA6K563DkKOqJOU23Bfo40ygHgefmcVvg9-ZEGGv72jQw-aHaHhCNd&s=10",
    tags: ["handmade"], occasion: ["birthday"], tint: "blush" },
  { id: "bq3", category: "bouquets", name: "Mixed Seasonal Flower Bouquet", price: 499, mrp: 699,
    desc: "A vibrant mix of seasonal blooms curated for a cheerful, colourful gifting moment.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGkeXuImduSBmE3DKME133mmj8UeLYz4f3uaWtdBYCfdC8lk3FvJEde2VU&s=10",
    tags: ["new"], featuredNew: true, occasion: ["festive","wedding"], tint: "gold" },
  
  /* ---------------- HANDMADE COLLECTION ---------------- */
  { id: "hc1", category: "handmade-collection", name: "Handmade Memory Scrapbook", price: 599, mrp: 799,
    desc: "A personalised scrapbook handcrafted for capturing memories, notes and photos together.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSh4dJAKt_PrikUKldrrMZChSOfSHNV5U3nPeJAGD3brziYPXWtCtvacGzl&s=10",
    tags: ["bestseller","personalized"], featuredBestseller: true, occasion: ["birthday","wedding","anniversary"], tint: "wood" },
  { id: "hc2", category: "handmade-collection", name: "Handwoven Jute Gift Basket", price: 349, mrp: 449,
    desc: "An eco-friendly handwoven jute basket, perfect for gifting or home décor.",
    image: "https://m.media-amazon.com/images/I/713lLFxsErL._AC_UF1000,1000_QL80_.jpg",
    tags: ["handmade"], occasion: ["housewarming"], tint: "jute" },
  { id: "hc3", category: "handmade-collection", name: "Quilled Paper Art Keepsake Box", price: 429, mrp: 599,
    desc: "Intricate paper quilling art box, handcrafted with care — a unique keepsake gift.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2xNQtiY6YlTjqvSyPdas1Abqy8NbsWb69mlg85goxdstM8efdAuNS_m6S&s=10",
    tags: ["new"], featuredNew: true, occasion: ["birthday"], tint: "rose" },
  { id: "hc4", category: "handmade-collection", name: "Hand-Painted Terracotta Pot Set", price: 349, mrp: 449,
    desc: "A set of hand-painted terracotta pots, great for plants or as a decorative gifting piece.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqpKUOon8N3vug8Ez-Yp0eFo4UydNoe01Ku_Y5zIXAIPMjbVxQKtGWcVor&s=10",
    tags: ["handmade"], occasion: ["housewarming","festive"], tint: "wood" },
  
  
]; /* ~55 illustrative demo products across the 10 Giftyzen categories. Prices in INR; not verified real inventory. */

/* Known illustration icons + tint colours used per product
   when no photo is available. */
const PRODUCT_ICON_OPTIONS = ["image","flower","sparkles","mail","basketIco","cake","boxIco","heart","shield","gift"];
const PRODUCT_TINT_OPTIONS = ["gold","maroon","rose","wood","green","jute","blush"];

/* =========================================================
   CUSTOMER REVIEWS / TESTIMONIALS
   ========================================================= */
const DEFAULT_CUSTOMER_REVIEWS = [
  {
    id: "rev1",
    name: "Priya Nair",
    location: "Chennai · Personalised Photo Frame",
    stars: 5,
    title: "Beautifully handmade, loved it!",
    comment: "Ordered a personalised photo frame for my parents' anniversary and it exceeded expectations. The finishing was so neat and the packaging felt premium. Will be back for more.",
    verified: true,
    date: "September 2026"
  },
  {
    id: "rev2",
    name: "Arjun Mehta",
    location: "Bangalore · Boys Birthday Hamper",
    stars: 5,
    title: "Son was thrilled!",
    comment: "Got the birthday hamper and number set for my son's 5th birthday. Everything was colourful, well packed and arrived two days before the party. Highly recommend Giftyzen.",
    verified: true,
    date: "September 2026"
  },
  {
    id: "rev3",
    name: "Sneha Kulkarni",
    location: "Pune · Handmade Bouquet",
    stars: 5,
    title: "Looks better than fresh flowers!",
    comment: "The handmade bouquet is gorgeous and will last forever, unlike real flowers. Several friends asked where I got it from. Such a thoughtful, long-lasting gift idea.",
    verified: true,
    date: "August 2026"
  },
  {
    id: "rev4",
    name: "Rahul Verma",
    location: "Delhi · Greeting Cards",
    stars: 5,
    title: "Personalisation was spot on",
    comment: "Ordered a set of custom greeting cards with names printed on them. The handwriting-style font and card quality were lovely. Great for gifting in bulk too.",
    verified: true,
    date: "August 2026"
  },
  {
    id: "rev5",
    name: "Ananya Reddy",
    location: "Hyderabad · Girls Hamper",
    stars: 5,
    title: "Delighted with the variety",
    comment: "The girls hamper had such a sweet mix of items, all beautifully packed. My niece loved every bit of it. Thank you Giftyzen for making gifting so easy!",
    verified: true,
    date: "July 2026"
  }
];

/* =========================================================
   CONSUMER POLICIES (Dedicated Policy Pages)
   ========================================================= */
const DEFAULT_POLICIES = {
  terms: {
    id: "terms",
    title: "Terms & Conditions",
    subtitle: "Important guidelines governing your orders and use of the Giftyzen website.",
    lastUpdated: "Updated October 2026",
    content: `Welcome to Giftyzen – The Handicrafts. By browsing or purchasing from our online storefront, you agree to comply with and be bound by the following terms and conditions of use.

### 1. Product Authenticity & Handmade Character
All our pieces are thoughtfully handmade and personalised by our artisans. Because each piece is handcrafted, slight variations in texture, colour, finish or hand-lettering may occur between pieces of the same design. These nuances are part of the charm of handmade work and are not considered defects.

### 2. Pricing & Orders
All prices are listed in Indian Rupees (INR). We reserve the right to revise catalog pricing, run seasonal offers, or update product availability without prior notice. A minimum order value of Rs 199 applies to all orders. An order is confirmed once payment has been processed or verified by our team.

### 3. Personalisation & Lead Time
Many of our products can be personalised with names, photos or messages. Please double-check all personalisation details before placing your order, as handmade personalised items usually cannot be modified once production has begun. Please allow extra time for personalised and made-to-order pieces, especially around festive and wedding seasons.

### 4. Intellectual Property
All brand logos, product photography, copy, illustrations and digital media displayed on this website are the property of Giftyzen – The Handicrafts. Unauthorized commercial reproduction, modification, or distribution is strictly prohibited.

### 5. Governing Law
Any dispute arising in connection with your purchase or use of our services shall be subject to the jurisdiction of the competent courts in India.`
  },
  privacy: {
    id: "privacy",
    title: "Privacy Policy",
    subtitle: "How we protect, manage and respect your personal information.",
    lastUpdated: "Updated October 2026",
    content: `At Giftyzen – The Handicrafts, we value the trust you place in us when sharing your details and personalisation requests.

### 1. Information We Collect
When you browse or place an order on our platform, we collect the details needed to process it — your name, delivery address, pincode, contact number, and any personalisation notes (such as names, dates or messages you'd like on your gift).

### 2. How Your Information is Used
We use your information only to:
- Process, personalise, package and dispatch your order accurately.
- Share order and delivery updates with you.
- Respond to your questions and support requests.

### 3. Payment Security
Online payments are processed through encrypted, bank-grade payment gateways. Giftyzen never stores or has access to your card, CVV or net-banking credentials.

### 4. No Third-Party Selling
We do not sell, rent or trade your personal information to third-party marketing agencies.

### 5. Your Rights
You may request an update or deletion of your saved order or contact details at any time by messaging us on Instagram @giftyzen_the_handicraft.`
  },
  shipping: {
    id: "shipping",
    title: "Delivery & Dispatch Timeline",
    subtitle: "Pan-India delivery estimates and dispatch schedules.",
    lastUpdated: "Updated October 2026",
    content: `Dispatch timelines may vary depending on product availability and personalisation. Ready-to-ship products are generally dispatched sooner, while personalised or made-to-order pieces may take a little longer — we'll keep you informed of the expected timeline when your order is confirmed.

### Delivery & Dispatch Timeline

- **Metro cities**: Orders are generally delivered within 2–4 days after dispatch.
- **Rest of India**: Orders are generally delivered within 4–7 days after dispatch, depending on the destination and courier service.

### Minimum Order

A minimum order value of Rs 199 applies at checkout.

### Shipping

We currently offer free shipping on all orders above Rs 2,000.`
  }
};

/* =========================================================
   HELP CENTRE & FAQS DEFAULTS
   ========================================================= */
const DEFAULT_HELP_TOPICS = [
  { id: "topic_1", icon: "package", image: "", key: "track", title: "Track my order", copy: "Find delivery updates and order status." },
  { id: "topic_2", icon: "truck", image: "", key: "delivery", title: "Delivery & Dispatch", copy: "Information about dispatch times and delivery timelines." },
  { id: "topic_3", icon: "checkCircle", image: "", key: "payments", title: "Payments and checkout", copy: "Learn about payment, checkout and order confirmation." },
  { id: "topic_4", icon: "edit", image: "", key: "customisation", title: "Customisation", copy: "Understand how to add names, photos or messages to your gifts." }
];

const DEFAULT_FAQ_QUESTIONS = [
  { id: "faq_1", topic: "order", question: "How do I place an order?", answer: "Browse the shop, open a product, choose your quantity and select Add to cart. You can then complete checkout from your cart once you reach the minimum order value of Rs 199." },
  { id: "faq_2", topic: "track", question: "How can I track my order?", answer: "Open My orders from the menu to see your order status and delivery progress." },
  { id: "faq_3", topic: "delivery", question: "Delivery & Dispatch Timeline", answer: "Orders are dispatched based on product availability and personalisation. Metro cities are typically delivered within 2–4 days after dispatch, and the rest of India within 4–7 days after dispatch." },
  { id: "faq_4", topic: "payments", question: "Payments and checkout", answer: "Add your items to the bag, continue to checkout, enter your delivery details and confirm your order. If payment does not complete, check your connection and try again before placing another order." },
  { id: "faq_5", topic: "customisation", question: "Can I customise a gift?", answer: "Customisation notes (such as names, dates or a short message) can be added from the product page wherever custom details are available. Please add these before placing the order so our team can review them." },
  { id: "faq_6", topic: "terms", question: "Terms & Conditions", answer: "Orders are accepted subject to product availability, accurate delivery details, a minimum order value of Rs 199, and confirmation by the Giftyzen team." },
  { id: "faq_7", topic: "privacy", question: "Privacy Policy", answer: "Giftyzen uses the information you provide to process orders, provide support and improve your shopping experience. We do not intentionally request unnecessary sensitive information." },
  { id: "faq_8", topic: "shipping", question: "Shipping", answer: "Orders are carefully packed and shipped across India with free shipping on orders above Rs 2,000. Delivery timelines can vary by destination and are shared with you when your order is confirmed." },
  { id: "faq_9", topic: "contact", question: "How do I contact Giftyzen?", answer: "For order-specific help, message our team directly on Instagram @giftyzen_the_handicraft using the button below." }
];

const DEFAULT_HELP_PAGE = {
  eyebrow: "GIFTYZEN SUPPORT",
  heading: "How can we help?",
  subheading: "Find quick answers about your orders, payments, delivery timelines and custom gifts.",
  topics: DEFAULT_HELP_TOPICS,
  questionsTitle: "Popular questions",
  questionsSubtitle: "Quick answers for common questions.",
  questions: DEFAULT_FAQ_QUESTIONS,
  contactTitle: "Still need help?",
  contactSubtitle: "Our team can help with your order or event requirements.",
  contactBtnText: "Chat with us"
};
