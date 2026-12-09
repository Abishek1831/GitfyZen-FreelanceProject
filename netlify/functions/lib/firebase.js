/* =========================================================
   GIFTYZEN · Firebase Admin init for Netlify Functions
   No Firebase Cloud Functions project is used — these are plain Netlify
   Functions that talk to the SAME Firestore database (giftyzen-9eef1)
   directly, authenticated with a service account.

   Required Netlify environment variable:
     FIREBASE_SERVICE_ACCOUNT_KEY
       The full service-account JSON (Firebase Console → Project settings
       → Service accounts → Generate new private key), base64-encoded so
       it survives being pasted into Netlify's env var UI as one line.
       Accepts raw (un-encoded) JSON too, as a fallback, in case it's
       pasted directly — but base64 is what's recommended (see README).
   ========================================================= */

const admin = require("firebase-admin");

let initialized = false;

function getDb() {
  if (!initialized) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (!raw) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_KEY is not set in this Netlify site's environment variables."
      );
    }
    let serviceAccount;
    try {
      // Preferred: base64-encoded JSON (see README for how to create this).
      serviceAccount = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
    } catch (e1) {
      try {
        // Fallback: the raw JSON pasted as-is.
        serviceAccount = JSON.parse(raw);
      } catch (e2) {
        throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY could not be parsed as base64 or raw JSON.");
      }
    }
    if (!admin.apps.length) {
      admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    }
    initialized = true;
  }
  return admin.firestore();
}

module.exports = { admin, getDb };
