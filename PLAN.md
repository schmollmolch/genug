# PLAN — finishing zeitum!

Implementation plan for the unfinished features described in [CONTEXT.md](./CONTEXT.md), plus modernization of all dependencies to recent versions. Version targets reflect the latest stable releases as of late 2026.

## Phase 0 — Dependency modernization ✅ done

| Package | Current (2019) | Target | Notes |
|---|---|---|---|
| react / react-dom | 16.10 | ^19 (19.3.x) | Codemod available: `npx types-react-codemod@latest preset-19` |
| @types/react, @types/react-dom | 16.9 | ^19 | |
| typescript | 3.6.3 | ^5.9 | 6.0 in beta; stay on 5.9 stable |
| react-scripts (CRA) | 3.2 | **remove** → vite ^8 + @vitejs/plugin-react + vitest ^4 | CRA is deprecated/unmaintained; migrate build to Vite |
| @ionic/react, @ionic/core | 4.10-rc | ^8 (8.8.x) | Ionic 8 supports React 17+; component APIs used here (IonCard, IonButton, IonBadge, IonSpinner) are compatible |
| ionicons | ~4.6.3 | ^8 | icon import paths unchanged (`ionicons/icons`) |
| @ionic/pwa-elements | 1.4 | **remove** | deprecated; PWA features come from the service worker/Vite PWA plugin instead |
| @capacitor/core, @capacitor/cli, capacitor.config.json | 1.2 | **remove** | dropping Capacitor — the app stays a pure PWA and uses the Web Push API (see Phase 4) |
| firebase | ~7.1.0 | ^13 (13.x) | v9+ modular API (`firebase/auth`, `firebase/messaging`); rewrite all imports |
| @lingui/react, @lingui/macro, @lingui/cli | 2.8 | ^6 (6.x) | v5+ split macros into `@lingui/react/macro`; new `lingui.config.ts`; catalogs switch to `messages.po` + compiled output via `lingui compile` |
| redux | 4.0 | ^4.2.1 | redux-observable 2 peers redux <5; ^5 triggers peer conflict |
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

## Phase 1 — Build & deploy migration ✅ done (stays on Vercel's free Hobby tier)

1. Replace `react-scripts` with Vite: new `vite.config.ts`, move `public/` assets, replace `%PUBLIC_URL%` usages, add service-worker/PWA setup (e.g. `vite-plugin-pwa`).
2. Rename `now.json` → `vercel.json`; switch builder `@now/node` → `@vercel/node`; keep routes `/api/<func>/<id>` and static frontend; set `engines.node` to `>=20`.
3. Replace tslint with eslint (flat config) or Biome; keep prettier + husky pre-commit.
4. Free-tier check: static hosting + a few small serverless functions fit comfortably in the Hobby plan (100 GB bandwidth/month, ample function GB-hours). Caveats: function execution time is capped on Hobby (fine for these endpoints), and **Vercel Cron is a Pro feature** — scheduled jobs (Phase 4) must run elsewhere (Firebase scheduled functions or a GitHub Actions cron).
5. Verify `yarn build` and a Vercel deployment of both the static frontend and the two API functions.

## Phase 2 — Real authentication with Google ✅ done

1. Initialize Firebase app in the frontend (modular SDK, config from env vars).
2. Implement a `LOGIN_GOOGLE` epic with `signInWithPopup` / `signInWithRedirect` (Google provider enabled in the `genugco` Firebase project). Google Sign-In is free on Firebase's Spark plan and needs no additional service costs; Apple Sign-In was dropped (requires the $99/yr Apple Developer Program).
3. Persist session via `onAuthStateChanged`; map Firebase user → `LOGIN_SUCCEEDED(email)` / `LOGIN_FAILED`.
4. Add a logout action; guard `ParentView` on real auth state instead of the boolean mock.

## Phase 3 — Backend: real timer storage & API ✅ done (Firebase, as originally envisioned)

Firebase is not a new choice here — the original repo already depends on `firebase ~7.1.0` and links the Firebase project `genugco` in the README, so this phase finishes the intended stack (Firestore + Auth + FCM).

1. Choose Firestore via `firebase-admin` in the API functions.
2. `GET /api/timer/:id` → return the user's timers from Firestore instead of the hardcoded "John plays Splatoon" stub; keep 401 without id, add Firebase ID-token verification.
3. Add `POST/PATCH /api/timer/:id` for pause/continue so state survives reloads (sync `status`, `started`, `remainingSecondsSinceLastStart`).
4. `GET /api/status` → real health check (Firestore reachability) returning `BackendStatus`.

## Phase 4 — The core feature: notify the child when time is over ✅ done (Web Push, no Capacitor)

The app stays a pure PWA (still the right approach for a web-first family app). Capacitor is dropped — it only wraps the app as a native binary for the app stores, which we don't need. Notification delivery uses the **Web Push API** via FCM for web:

1. Frontend: `firebase/messaging` (`getToken` with the VAPID key) to obtain the web push token; a service worker displays notifications while the app is closed.
2. Store each device's web push token in Firestore under the timer/user.
3. Expiry detection server-side: a Firebase scheduled function (or a GitHub Actions cron calling the API — Vercel Cron is Pro-only) checks running timers whose `started + remainingSecondsSinceLastStart` has passed → set `status: "expired"` and send the FCM web push ("Zeit ist um. Bis bald!").
4. iOS caveat: web push on iOS/Safari only works after the PWA is added to the home screen (iOS 16.4+, delivered via APNS). Android/Chrome and desktop work in the browser directly.
5. In-app fallback: when the app is open, a local per-second check flips the timer to `expired` and shows the badge (already sketched in `CountdownRunningState`).

## Phase 5 — Countdown correctness fixes ✅ done

1. `Countdown.tsx`: replace `setTimeout` during render with a `useEffect` + `setInterval(1000)` (or a single effect keyed on `status`).
2. Remove or replace the `pauseEffect` 30 s auto-continue placeholder in `store/timer/effects.ts` (it silently resumes paused timers).
3. Add the missing `running → expired` transition in the reducer/effects when `remainingSecondsSinceLastStart` hits 0.
4. Sync pause/continue to the API (Phase 3) instead of local-only state.

## Phase 6 — i18n, tests, polish ✅ done

1. Migrate Lingui config to v6 (`lingui.config.ts`), fix macro imports (`@lingui/react/macro`), wrap the app in `I18nProvider`, activate locale from `navigator.language`.
2. Replace the CRA smoke test with a Vite-compatible test runner (vitest) covering the timer reducer (pause/continue/expire math).
3. Re-enable Dependabot/Renovate so the Phase 0 versions don't rot again.

## Phase 7 — CI/CD via GitHub Actions ✅ done

1. `.github/workflows/ci.yml`: on every push/PR to `main` — install, typecheck (api, frontend, service worker), vitest, vite build; on `main` it also deploys to Vercel production via `amondnet/vercel-action` (needs `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` secrets).
2. `.github/workflows/expire.yml`: cron every minute calling `POST https://zeitum.de/api/expire` with the `CRON_SECRET` header (Vercel Cron is Pro-only, so the schedule runs on GitHub Actions' free tier).
3. `.github/dependabot.yml`: weekly dependency updates for root, `api/`, `frontend/`, and GitHub Actions.

## Suggested order

Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 5 → Phase 4 → Phase 6 → Phase 7 (all done; manual setup steps are in [CHECKLIST.md](./CHECKLIST.md)).
