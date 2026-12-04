# PLAN — finishing genug!

Implementation plan for the unfinished features described in [CONTEXT.md](./CONTEXT.md), plus modernization of all dependencies to recent versions. Version targets reflect the latest stable releases as of late 2026.

## Phase 0 — Dependency modernization (do first, everything else builds on it)

| Package | Current (2019) | Target | Notes |
|---|---|---|---|
| react / react-dom | 16.10 | ^19 (19.3.x) | Codemod available: `npx types-react-codemod@latest preset-19` |
| @types/react, @types/react-dom | 16.9 | ^19 | |
| typescript | 3.6.3 | ^5.9 | 6.0 in beta; stay on 5.9 stable |
| react-scripts (CRA) | 3.2 | **remove** → vite ^8 + @vitejs/plugin-react | CRA is deprecated/unmaintained; migrate build to Vite |
| @ionic/react, @ionic/core | 4.10-rc | ^8 (8.8.x) | Ionic 8 supports React 17+; component APIs used here (IonCard, IonButton, IonBadge, IonSpinner) are compatible |
| ionicons | ~4.6.3 | ^8 | icon import paths unchanged (`ionicons/icons`) |
| @ionic/pwa-elements | 1.4 | **remove** | deprecated; PWA features come from the service worker/Vite PWA plugin instead |
| @capacitor/core, @capacitor/cli | 1.2 | ^8 (8.6.x) | plugin API moved from `Plugins` to direct imports (`@capacitor/push-notifications`) |
| firebase | ~7.1.0 | ^13 (13.x) | v9+ modular API (`firebase/auth`, `firebase/messaging`); rewrite all imports |
| @lingui/react, @lingui/macro, @lingui/cli | 2.8 | ^6 (6.x) | v5+ split macros into `@lingui/react/macro`; new `lingui.config.ts`; catalogs switch to `messages.po` + compiled output via `lingui compile` |
| redux | 4.0 | ^5 | |
| react-redux | 7.1 | ^9 | works with React 19 |
| redux-observable | 1.2 | ^2.0 (stable; 3.0 is RC) | v2 requires RxJS 7 and new `createEpicMiddleware<RootEpic>()` typing |
| rxjs | 6.5 | ^7 | `flatMap` → `mergeMap` (alias still works), `ofType` typing changes |
| react-router(-dom) | 5.1 | ^7 (or drop — app has a single view) | |
| moment / moment-timezone | 0.5.x | replace with native `Intl.DurationFormat` + plain Date math | moment is in maintenance mode; countdown math is simple enough to do without it |
| yeast | 0.1 | replace with `crypto.randomUUID()` | no dependency needed |
| @now/node | ^1.0.1 | @vercel/node ^5 | `now.json` support is removed on Vercel after 2026-03-31 → rename to `vercel.json` |
| debug, @types/debug | 4.1 | ^4 latest | keep |
| root devDeps (eslint, prettier, husky) | 2019 pins | latest | eslint ^9 flat config, prettier ^3, husky ^9 |
| Node engines | >=10.10 | >=20 | Vercel deprecated Node 18 (2025-09-01); use Node 20/22 LTS |

## Phase 1 — Build & deploy migration

1. Replace `react-scripts` with Vite: new `vite.config.ts`, move `public/` assets, replace `%PUBLIC_URL%` usages, add service-worker/PWA setup (e.g. `vite-plugin-pwa`).
2. Rename `now.json` → `vercel.json`; switch builder `@now/node` → `@vercel/node`; keep routes `/api/<func>/<id>` and static frontend; set `engines.node` to `>=20`.
3. Replace tslint with eslint (flat config) or Biome; keep prettier + husky pre-commit.
4. Verify `yarn build` and a Vercel deployment of both the static frontend and the two API functions.

## Phase 2 — Real authentication (replaces the mocked login)

1. Initialize Firebase app in the frontend (modular SDK, config from env vars).
2. Implement `LOGIN_FB` / `LOGIN_GITHUB` epics with `signInWithPopup` (Facebook + GitHub providers enabled in the `genugco` Firebase project).
3. Persist session via `onAuthStateChanged`; map Firebase user → `LOGIN_SUCCEEDED(email)` / `LOGIN_FAILED`.
4. Add a logout action; guard `ParentView` on real auth state instead of the boolean mock.

## Phase 3 — Backend: real timer storage & API

1. Choose Firestore (fits the existing Firebase project) via `firebase-admin` in the API functions.
2. `GET /api/timer/:id` → return the user's timers from Firestore instead of the hardcoded "John plays Splatoon" stub; keep 401 without id, add Firebase ID-token verification.
3. Add `POST/PATCH /api/timer/:id` for pause/continue so state survives reloads (sync `status`, `started`, `remainingSecondsSinceLastStart`).
4. `GET /api/status` → real health check (Firestore reachability) returning `BackendStatus`.

## Phase 4 — The core feature: notify the child when time is over

1. Add `@capacitor/push-notifications`; uncomment and modernize `frontend/src/components/parent/push.ts` `registerPush()` (direct plugin imports instead of `Plugins`).
2. On the child's device: register → store the FCM token in Firestore under the timer/user.
3. Expiry detection server-side: Firestore `onUpdate`/scheduled Cloud Function (or Vercel cron hitting the API) checks running timers whose `started + remainingSecondsSinceLastStart` has passed → set `status: "expired"` and send an FCM push ("Zeit ist um. Bis bald!").
4. In-app fallback: when the app is open, a local per-second check flips the timer to `expired` and shows the badge (already sketched in `CountdownRunningState`).

## Phase 5 — Countdown correctness fixes

1. `Countdown.tsx`: replace `setTimeout` during render with a `useEffect` + `setInterval(1000)` (or a single effect keyed on `status`).
2. Remove or replace the `pauseEffect` 30 s auto-continue placeholder in `store/timer/effects.ts` (it silently resumes paused timers).
3. Add the missing `running → expired` transition in the reducer/effects when `remainingSecondsSinceLastStart` hits 0.
4. Sync pause/continue to the API (Phase 3) instead of local-only state.

## Phase 6 — i18n, tests, polish

1. Migrate Lingui config to v6 (`lingui.config.ts`), fix macro imports (`@lingui/react/macro`), wrap the app in `I18nProvider`, activate locale from `navigator.language`.
2. Replace the CRA smoke test with a Vite-compatible test runner (vitest) covering the timer reducer (pause/continue/expire math).
3. Re-enable Dependabot/Renovate so the Phase 0 versions don't rot again.

## Suggested order

Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 5 → Phase 4 → Phase 6 (push notifications depend on real auth + persistence; countdown fixes are quick wins that can land any time after Phase 0).
