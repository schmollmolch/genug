# CONTEXT — zeitum!

Reconstructed from the half-finished code in this repository (master @ 3b9a0cb).
See [PLAN.md](./PLAN.md) for the implementation plan of the unfinished features and dependency updates.

## What the app is

**zeitum** ("time's up", deployed at zeitum.de) is a parent-facing **screen-time countdown app**: a parent starts a timer for their child (e.g. "John plays Splatoon"), and when the time runs out the child is supposed to be notified that screen time is over ("Zeit ist um. Bis bald!" / "Timer expired!").

## Architecture as built

- Monorepo (yarn workspaces): `api/` (serverless functions on Vercel/Now, `@now/node`) + `frontend/` (React 16 + Ionic + Capacitor PWA).
- `vercel.json` routes `/api/<func>/<id>` to serverless functions and everything else to the static frontend build; alias `zeitum.de`.
- Shared domain types in `types.d.ts`:
  - `Timer { id, name, status: 'paused' | 'running' | 'expired', started: ISO timestamp, remainingSecondsSinceLastStart }`
  - `User { name, timers: Timer[] }`, `BackendStatus = 'fine' | 'trouble' | 'dead'`

## Envisioned user flow

1. **Login** (`frontend/src/components/login/Login.tsx`, `store/auth/*`): "Hello Stranger" card with a login button; auth state machine `false | "inprogress" | "failed" | true` with providers `fb` / `github`. Currently mocked (`auth/effects.ts` fakes success after 500 ms); real Firebase auth is intended (firebase ~7.1.0 dependency, Firebase project `genugco` referenced in README).
2. **Load timers after login** (`store/timer/effects.ts`): on `LOGIN_SUCCEEDED`, fetch `/api/timer/<account>` and `ADD_TIMER` into the store.
3. **Parent view** (`components/parent/ParentView.tsx`): one `Countdown` card per timer showing the timer name, a live `h:mm:ss` countdown ticking every second, and Pause / Continue buttons; shows a "Loading" spinner while no timers exist.
4. **Pause/Continue semantics** (`store/timer/reducers.ts`): Continue sets `status: "running"` and `started: now`; Pause sets `status: "paused"` and subtracts elapsed seconds into `remainingSecondsSinceLastStart`. `Countdown.tsx` derives seconds left from `started + remaining` while running.
5. **Expiry**: when the countdown reaches zero the card shows a red "Timer expired!" badge (`CountdownRunningState.tsx`).

## The core unfinished feature: notifying the child

The app's stated purpose is to notify the kid when screen time is over. Evidence of the envisioned mechanism:

- `frontend/src/components/parent/push.ts` — `registerPush()` called from `ParentView`, with the Capacitor `PushNotifications` registration (APNS/FCM token, `pushNotificationReceived`, action handlers) fully present but commented out.
- `firebase` dependency + README "Notifications" section (Firebase project `genugco`, Expo request for serverless scheduled push notifications) — push delivery was planned via Firebase Cloud Messaging, likely triggered server-side when a timer expires.

## Backend (stubbed)

- `api/status/index.ts`: health endpoint returning `{ hello: "beautiful world", status: "fine" }` (matches `BackendStatus`).
- `api/timer/index.ts`: returns 401 without `?id`, otherwise a hardcoded `Timer` (`name: "John plays Splatoon"`, 3576 s remaining, `paused`, id from `yeast`). No persistence yet.

## Other notable details

- i18n via Lingui with `en` and `de` catalogs; locale derived from `navigator.language` (`frontend/src/i18n.ts`).
- Redux + redux-observable store (`store/index.ts`) with `auth` and `timers` slices.
- `timer/effects.ts` `pauseEffect` auto-continues a paused timer after 30 s — looks like an experiment/placeholder.
- Known rough edges: `Countdown.tsx` calls `setTimeout` during render; login and `/api/timer` are mocked; push registration disabled; no timer persistence or expiry-triggered notification end to end.
