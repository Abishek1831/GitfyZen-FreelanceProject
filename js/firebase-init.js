/* =========================================================
   GIFTYZEN · THE HANDICRAFTS — shared Firebase initialization
   NEW FILE (added with the Admin Panel).

   Both the storefront (index.html) and every Admin Panel page load this
   exact file, so the Firebase app is configured and initialized in
   ONE place only — never duplicated.

   The storefront initializes Firestore when GZ_ENABLE_ADMIN_SYNC is true
   in js/site-config.js. js/app.js keeps its static catalogue visible until
   the Firestore catalogue has been initialized.

   Admin pages set window.GZ_FORCE_FIREBASE_INIT = true before loading this
   file, so the Admin Panel always has Firebase available.
   ========================================================= */
(function () {
  var shouldInit =
    (typeof GZ_ENABLE_ADMIN_SYNC !== "undefined" && GZ_ENABLE_ADMIN_SYNC) ||
    (typeof window !== "undefined" && window.GZ_FORCE_FIREBASE_INIT === true);

  if (!shouldInit) return;

  if (!window.GZ_FIREBASE_CONFIG) {
    console.warn("js/firebase-config.js missing; copy firebase-config.example.js and fill it in.");
    return;
  }

  if (typeof firebase === "undefined") {
    console.warn("Firebase SDK scripts did not load; skipping Firebase init.");
    return;
  }

  /* Giftyzen's existing Firebase project config — reused as-is. */
  var firebaseConfig = window.GZ_FIREBASE_CONFIG;

  /* Avoid duplicate Firebase app initialization if this file is ever
     evaluated more than once on the same page. */
  var app = (firebase.apps && firebase.apps.length) ? firebase.app() : firebase.initializeApp(firebaseConfig);

  try {
    window.db = firebase.firestore();
  } catch (e) {
    console.warn("Firestore unavailable:", e && e.message);
  }
  try {
    window.auth = firebase.auth();
  } catch (e) {
    console.warn("Firebase Auth unavailable:", e && e.message);
  }
  try {
    window.storage = firebase.storage();
  } catch (e) {
    console.warn("Firebase Storage unavailable:", e && e.message);
  }

  /* js/app.js reads bare `db` (not window.db) in several places, e.g.
     `typeof db === "undefined"`. In a classic (non-module) script, an
     undeclared bare identifier resolves against the global object, so
     setting window.db above already makes plain `db` visible to
     app.js — nothing in app.js needs to change. */
})();
