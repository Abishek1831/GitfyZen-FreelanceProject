# Giftyzen – The Handicrafts — Website

Storefront for **Giftyzen – The Handicrafts** (Handmade · Personalized · Made with Love). The site is still the same static HTML/CSS/JS it always was, but checkout now talks to a real payment backend built into this same project as **Netlify Functions** (`netlify/functions/`) — no separate backend project to deploy. Cash on Delivery has been removed; Razorpay online payment is the only checkout method, and an order is only ever confirmed after the backend independently verifies the payment with Razorpay itself.

**Admin Panel:** a separate, development-stage Admin Panel (products, categories, orders, customers, settings) backed by Firebase is hosted as its **own, separate package/site** — not a subfolder of this one. It needs **no Netlify Functions and no CLI** — deploy it exactly as before (drag-and-drop the folder, or any static host). See that package's `ADMIN_SETUP.md`.

## ⚠️ Important: this project can no longer be deployed by drag-and-drop alone

Netlify's drag-and-drop "Deploy manually" upload only publishes static files — it does **not** install dependencies or bundle the `netlify/functions/` folder. If you drag-and-drop this folder, the website will load but `/api/create-order` and `/api/verify-payment` will 404 and checkout will fail. To get the Functions deployed you must use **either**:

- **Netlify CLI** (works from a plain folder, no Git needed) — see "Deploying it" below, or
- **a Git repository connected to Netlify** (push this folder to GitHub/GitLab/Bitbucket, then "Import an existing project" in Netlify) — Netlify then runs the build itself on every push.

Both are covered below; CLI is the faster one-time path, Git is better if you'll keep updating the site.

## Running it locally

```bash
npm install
npm install -g netlify-cli   # if you don't have it
netlify dev
```

`netlify dev` serves the static site **and** runs the Netlify Functions locally (reading `.env` if you create one — see the env var list below), so you can test checkout without deploying first. Open the URL it prints (typically `http://localhost:8888`).

Opening `index.html` directly (or a plain `python3 -m http.server`) still works for browsing the catalogue, but checkout will fail since there's no server behind it that way — use `netlify dev` for that.

## Deploying it (first time)

```bash
npm install -g netlify-cli      # one-time, if not already installed
netlify login                   # opens a browser to authorize the CLI
cd giftyzen-storefront           # this folder
npm install                     # installs firebase-admin for the Functions bundler
netlify init                    # choose "Create & configure a new site" (or "link" an existing one)
```

`netlify init` will ask for a build command and publish directory — accept the defaults from `netlify.toml` (already set: publish `.`, functions `netlify/functions`, no real build command needed).

### Set the environment variables (before your first real deploy)

In the Netlify dashboard for this site → **Site configuration → Environment variables**, or via the CLI (`netlify env:set NAME value`), set:

| Variable | Value | Notes |
|---|---|---|
| `RAZORPAY_KEY_ID` | `rzp_test_...` to start, `rzp_live_...` later | Not secret, but kept server-side so switching test↔live needs no code change |
| `RAZORPAY_KEY_SECRET` | your Razorpay Key Secret | **Secret.** From Razorpay Dashboard → Settings → API Keys |
| `RAZORPAY_WEBHOOK_SECRET` | any strong random string you choose | **Secret.** You'll enter this same value in the Razorpay Dashboard webhook setup |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | base64-encoded service-account JSON | **Secret.** See below for how to generate it |

**Getting `FIREBASE_SERVICE_ACCOUNT_KEY`:**
1. Firebase Console → project `giftyzen-9eef1` → ⚙️ Project settings → **Service accounts** tab → **Generate new private key**. This downloads a `.json` file.
2. Base64-encode it so it's safe to paste as one line into Netlify's UI:
   - Mac/Linux: `base64 -i service-account.json | tr -d '\n'`
   - Windows (PowerShell): `[Convert]::ToBase64String([IO.File]::ReadAllBytes("service-account.json"))`
3. Paste that single long string as the value of `FIREBASE_SERVICE_ACCOUNT_KEY`.

This service account is what lets the Netlify Functions write to Firestore with full trust (bypassing client security rules, the same way Firebase Admin SDK always does) — **never put it in any frontend file**, only in Netlify's environment variables.

### Deploy

```bash
netlify deploy --prod
```

This bundles and uploads both the static site and the three functions in one step. The CLI prints your live URL — that's also now the base URL for `/api/create-order` etc. (same domain, no extra config needed; `js/site-config.js`'s `GZ_API_BASE_URL` can stay blank).

### Redeploying after a code change

Same command again: `netlify deploy --prod` (run `npm install` again first only if you changed `package.json`).

### Alternative: Git-based deploy

Push this folder to a GitHub/GitLab/Bitbucket repo, then in Netlify: **Add new site → Import an existing project**, pick the repo. Netlify will read `netlify.toml` automatically and rebuild on every push — no CLI needed after the first connection. Set the same four environment variables in the site's dashboard first.

## Configure the Razorpay Dashboard

1. **Settings → Webhooks → Add New Webhook**
   - URL: `https://<your-site>.netlify.app/api/razorpay-webhook`
   - Secret: the exact same string you set as `RAZORPAY_WEBHOOK_SECRET`
   - Active events: `payment.captured`, `payment.failed`, `order.paid`
2. Start in **Test Mode** (`rzp_test_...` key pair) and place a few test payments (Razorpay's test cards/UPI are in their docs) before switching `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` to your live pair and going live.

## Deploy the Firestore & Storage rules (once, for the whole project)

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,storage --project giftyzen-9eef1
```

(Needs a `firebase.json` pointing at `firestore.rules`/`storage.rules` — or simpler, just paste each file's contents into Firebase Console → Firestore Database → Rules → Publish, and Storage → Rules → Publish.) **Deploying these is required, not optional** — this is what actually:

- Stops a customer, or anyone with browser devtools, from creating or marking their own order "paid" directly in Firestore (only the Netlify Functions, via the service account which bypasses rules like any Admin SDK credential, can do that);
- Stops one customer from reading another customer's order (orders are no longer publicly readable at all — see "Order tracking" below);
- Requires a real admin allowlist (`adminUsers/{uid}` documents, managed in the Firebase Console — see the Admin Panel's `ADMIN_SETUP.md` §5a) instead of "any signed-in user is an admin";
- Restricts even an authenticated admin's order edits to fulfilment fields only (status, courier, etc.) — `paymentStatus` and every Razorpay/trusted-total field are structurally excluded from what any client write can touch, so the Admin Panel's own UI cannot forge a paid order either.

**Do not weaken these rules to "make something work"** — if a feature seems blocked by them, the fix is almost always to add a server-side Netlify Function (as `order-status.js` does for order tracking) rather than loosen client access to Firestore.

## Order tracking (no direct Firestore reads from the browser)

Because `orders` is no longer client-readable at all, the "Track your order" page now calls a small `/api/order-status` Netlify Function instead of querying Firestore directly. It requires **both** the order ID and the 10-digit phone number used at checkout, and returns the same "not found" response whether the order ID is wrong or the phone number doesn't match — so it can't be used to enumerate other customers' orders. If the browser already remembers an order it just placed (same device, same session), tracking still "just works" automatically; a customer checking from a different device is asked for their phone number once.

## What's in here

- `index.html`, `css/style.css`, `js/*` — the storefront itself, unchanged in design/layout/behaviour except for checkout
- `netlify/functions/create-order.js` — recomputes the trusted total **from Firestore** (never from `js/data.js`), creates the Razorpay order
- `netlify/functions/verify-payment.js` — verifies the signature, checks the payment belongs to the right order with the right amount/currency, and — if Razorpay reports it only as `authorized` rather than `captured` — explicitly captures it server-side before confirming; an order is only ever marked paid once the payment's status is actually `captured`
- `netlify/functions/razorpay-webhook.js` — safety net for delayed/duplicate/retried notifications; genuinely retryable internal failures (e.g. we can't reach Firestore) return HTTP 5xx so Razorpay retries, while a real rejection (bad signature, wrong order/amount) is acknowledged with 200/400 since retrying wouldn't change that outcome
- `netlify/functions/order-status.js` — order-id + phone-number-gated read for the storefront's order-tracking page (see "Order tracking" above); this is the only client-facing way to read an order now that `firestore.rules` blocks direct reads
- `netlify/functions/lib/` — shared helpers (pricing/shipping math, Firestore init, order-confirmation logic, a tiny Razorpay API client including explicit payment capture)
- `netlify.toml` — Netlify build + the `/api/...` → `/.netlify/functions/...` redirects
- `package.json` / `.nvmrc` — so `npm install` can fetch `firebase-admin` for the Functions, and Netlify uses Node 20
- `firestore.rules` / `storage.rules` — database/storage access rules with a real `adminUsers`-allowlist-based admin check (same two files the Admin Panel ships — deploy once per Firebase project, not once per site)

## Demo data — please read before going live

- **All products, prices, descriptions and reviews in `js/data.js` are illustrative placeholder data**, used only (a) for the catalogue page to render something before Firestore has been seeded, and (b) as the one-time seed the Admin Panel writes into Firestore on its very first load (`ensureInitialCatalogue()` in `js/admin-common.js`, and only if the `products` collection is still empty — it will never silently overwrite a catalogue you've already started editing in Firestore).
- **Checkout itself never uses `js/data.js`.** Both `netlify/functions/lib/pricing.js` (server-side, used by `create-order`/`verify-payment` to compute the trusted total) and the Admin Panel's Orders/Dashboard pages read exclusively from Firestore's live `products` collection and `siteContent/main` document — so once you've edited a product's real price/stock/shipping settings in the Admin Panel (which writes to Firestore), every real order is priced from that, never from the placeholder data in `js/data.js`. The practical implication: **edit your real catalogue in the Admin Panel (or directly in Firestore), not in `js/data.js`,** once the site is live — `js/data.js` only still matters for the one-time seed described above, and for the catalogue page's placeholder render before that seed has happened.
- **Product images are royalty-free Unsplash stock photos** — replace with real product photography before launch.
- **No phone number, street address or business email has been added anywhere**, since none was provided. Add them in `js/site-config.js` (`SHOP_WHATSAPP_DEFAULT`, `SHOP_EMAIL_DEFAULT`, `SHOP_FACEBOOK_DEFAULT`).
- `GZ_GA4_MEASUREMENT_ID` and `GZ_CLARITY_PROJECT_ID` in `js/site-config.js` are placeholders.

## Notes

- This site syncs live with Firestore (`GZ_ENABLE_ADMIN_SYNC` in `js/site-config.js` is `true`): product catalogue and site content come from Firestore, managed from the Admin Panel.
- Browser `localStorage` is still used for cart/wishlist on each visitor's own device. Orders are written to Firestore **only by the Netlify Functions** (via the service account) — the browser can no longer create or mark an order paid directly; `firestore.rules` enforces this.
- **Go-live checklist:** environment variables set → `netlify deploy --prod` succeeded → `firestore.rules` **and** `storage.rules` deployed → at least one `adminUsers/{uid}` document created for your own account (Admin Panel `ADMIN_SETUP.md` §5a) and confirmed you can sign in to the Admin Panel → confirmed a non-admin account is correctly rejected → real catalogue entered in the Admin Panel (not left as `js/data.js` placeholders) → Razorpay webhook configured and shows "Active" → a full Test Mode payment run through end-to-end and confirmed to appear correctly in the Admin Panel's Orders page → one real low-value **live** payment tested by you personally (never automatically) → only then switch `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` from test to live.

## Logs

```bash
netlify functions:log create-order
netlify functions:log verify-payment
netlify functions:log razorpay-webhook
```

Every rejected payment (bad signature, amount mismatch, wrong order, non-captured status) is logged with a reason and never with the Key Secret or full card/UPI details.

## Local config (not in git)
Copy `js/firebase-config.example.js` to `js/firebase-config.js` and fill in your Firebase web config, and add `<script src="js/firebase-config.js"></script>` before `js/firebase-init.js`. Server secrets stay in Netlify environment variables (see above).
