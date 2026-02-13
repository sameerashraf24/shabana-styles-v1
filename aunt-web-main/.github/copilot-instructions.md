# Copilot / AI Agent Instructions — Aunt Store

Purpose
- Help AI coding agents be productive quickly in this repo (React client + Firebase Admin server).

High-level architecture (why)
- Frontend: Create React App in `client/` — single-page UI that uses Realtime Database + local IndexedDB for products. See [client/src/config/firebase.js](client/src/config/firebase.js#L1-L30) and [client/src/utils/db.js](client/src/utils/db.js#L1-L120).
- Backend: Node Firebase Admin scripts in `server/` — no HTTP API; this is an admin tooling module that manipulates Realtime DB and custom claims (used for demonstrating admin flows). See [server/index.js](server/index.js#L1-L40) and [server/admin.js](server/admin.js#L1-L40).
- Data flow: UI reads/writes products via `client/src/utils/firebaseDB.js` (Realtime DB) and persists locally with `client/src/utils/db.js` (IndexedDB). Server scripts seed data and set admin claims via the Admin SDK.

Key workflows & commands
- Start frontend (dev):
  - `cd client && npm install` then `npm start` (runs Create React App dev server).
  - Build: `cd client && npm run build`.
- Server (admin scripts):
  - `cd server && npm install` then `npm start` (runs `node index.js`).
  - Set a user as admin (one-off): `cd server && npm run set-admin` (runs `setAdmin.js` — remember to replace UID in that file or adapt to accept an env arg).
  - Seed products: `node seedProducts.js` from `server/`.
- Environment & secrets: `server/admin.js` loads a service account via `FIREBASE_SERVICE_ACCOUNT` or `serviceAccountKey.json`. `FIREBASE_DATABASE_URL` must be set in `.env` for server runs. Check [server/admin.js](server/admin.js#L1-L30).

Project-specific conventions & patterns
- Realtime DB product shape: stored as an object keyed by `id` (not an array). See `saveProductsToFirebase()` and `seedProducts.js`. When converting arrays to DB, agent code uses `{ [id]: product }` mapping.
- Price normalization: product prices are coerced to Number and rounded to 2 decimals before saving. See `client/src/utils/firebaseDB.js` lines handling `price` normalization.
- Local storage vs IndexedDB: client prefers IndexedDB (`AuntStoreDB`, store `products`) for offline caching; there is a `migrateFromLocalStorage()` helper. See [client/src/utils/db.js](client/src/utils/db.js#L1-L120).
- Admin detection: frontend checks custom claims via `idTokenResult.claims.admin === true`. Tokens must be refreshed to pick up claim changes — agents should use `user.getIdTokenResult(true)` when testing. See [client/src/utils/authHelper.js](client/src/utils/authHelper.js#L1-L80).
- Logout/flags: logout clears `adminToken` and `isAdmin` from localStorage (see `logout()` in `authHelper.js`).
- Firebase SDK style: the client uses modular (v9+) imports (`firebase/app`, `firebase/auth`, `firebase/database`). Match this pattern when adding code.

Integration points to inspect first
- [client/src/config/firebase.js](client/src/config/firebase.js#L1-L40) — Firebase config + exported `auth` and `database`.
- [client/src/utils/firebaseDB.js](client/src/utils/firebaseDB.js#L1-L200) — all Realtime DB interactions, normalization rules, and subscription pattern (`onValue`).
- [client/src/utils/db.js](client/src/utils/db.js#L1-L200) — IndexedDB patterns and migrations.
- [client/src/utils/authHelper.js](client/src/utils/authHelper.js#L1-L200) — admin checks and auth helpers used across pages.
- [server/index.js](server/index.js#L1-L60), [server/admin.js](server/admin.js#L1-L40), [server/setAdmin.js](server/setAdmin.js#L1-L60) — server admin flows and required env/service-account usage.
- [server/seedProducts.js](server/seedProducts.js#L1-L80) — canonical product shape.

Testing & debugging notes (practical)
- To verify admin flows locally: run `cd server && node setAdmin.js` (after replacing UID or adjusting script) then on frontend call `getIdTokenResult(true)` or re-login. The repo already shows this flow in `setAdmin.js`.
- Inspect Realtime DB structure with `get` calls or by running `seedProducts.js` which sets `products` to an object keyed by id.
- When working on auth/claims, remember the frontend uses `auth.currentUser` and `onAuthStateChanged` — replicate those patterns for feature parity.

Do NOT change (!) without confirmation
- `server/serviceAccountKey.json` usage and `.env` expectations — these are sensitive and required for server scripts; do not commit secrets.
- `setAdmin.js` UID is intentionally manual — do not auto-commit a script that publishes admin UIDs.

If you modify data-shape code, update both places
- Update `client/src/utils/firebaseDB.js` (client behavior) and `server/seedProducts.js` / `server/index.js` (admin/manipulation) to keep shapes consistent.

What I changed / created
- Added this file: `.github/copilot-instructions.md` summarizing the actionable repo knowledge above.

Questions for you
- Do you want the `setAdmin.js` flow updated to read UID from `process.env.ADMIN_UID` instead of editing the file? (I can implement this small improvement.)

---
Feedback welcome — tell me any missing specifics (CI, deploy steps, or extra scripts) and I will update this file.