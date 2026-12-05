# PLAN — implementing the four open issues

This plan replaces the previous one. The dependency modernization and Firebase/Vercel
migration it described are done (see git history and [CHECKLIST.md](./CHECKLIST.md)).
What remains are the four open GitHub issues, implemented in dependency order.
Open questions that shape details are listed at the bottom.

## Phase 1 — #4 Create new timer with a configurable daily budget

Foundation first: the other features need real, creatable timers.

1. Extend `Timer` in `types.d.ts` with `dailyBudgetSeconds: number` (the configured budget).
2. New `CreateTimerForm` component in `frontend/src/components/parent/` (name + budget in
   minutes, Ionic inputs) rendered in `ParentView.tsx` above the timer list.
3. New redux action `CREATE_TIMER` (`store/timer/actions.ts`, `types.ts`, `reducers.ts`):
   builds a `Timer` with `crypto.randomUUID()` id, `status: "paused"`,
   `remainingSecondsSinceLastStart = dailyBudgetSeconds`, `started = now`.
4. New epic in `store/timer/effects.ts`: on `CREATE_TIMER`, `POST /api/timer/<uid>`
   (endpoint already accepts POST in `api/timer/index.ts`) and dispatch `ADD_TIMER`.
5. Tests in `store/timer/reducers.test.ts` for the new action.

## Phase 2 — #5 Hand over the timer to the child (QR code / link)

1. Public, login-free child view: new route `/t/:timerId` (e.g. `ChildView.tsx`) that shows
   the timer name and live countdown read-only. The timer id is a UUID, so the link itself
   is the secret. Data via a public read of the timer doc (Firestore security rules
   currently require auth — add a rule allowing read of a single timer doc, or a small
   public API function).
2. QR code: add `qrcode.react` dependency; in `ParentView` each `Countdown` card gets a
   "Hand over" button opening a modal with the QR code of `https://zeitum.de/t/<timerId>`
   plus a copy-link button.
3. Email link (optional, see open questions): requires a transactional mail provider —
   either a new serverless function using a mail API, or skip in favor of QR/copy-link.
4. Child device push registration: the child opening `/t/:timerId` registers its web push
   token into a `devices` subcollection **on the timer doc** (today tokens live under the
   parent's user doc in `push.ts`), so the child's device gets notified too.

## Phase 3 — #1 Notify out-of-time (finish end-to-end)

Mostly scaffolded already: `api/expire/index.ts` (cron via `.github/workflows/expire.yml`)
flips running timers past their end time to `expired` and sends an FCM multicast.
Remaining work:

1. `api/expire/index.ts`: also read the timer-level `devices` subcollection (Phase 2) and
   include those tokens in the multicast; mark the timer `notified: true` so the push is
   sent only once.
2. `frontend/src/components/parent/push.ts`: foreground `onMessage` currently only logs —
   dispatch `EXPIRE_TIMER` (or show an in-app toast/badge) so an open app reacts instantly.
3. Child view `/t/:timerId` listens to its timer and flips to the red "Timer expired!"
   badge in real time.
4. Reminder of the iOS caveat: web push needs the PWA added to the home screen (iOS 16.4+).

## Phase 4 — #3 Additional login providers ("facebook / GitHub / twitter / younameit")

Google login is done (`store/auth/effects.ts`). Add the others as Firebase Auth providers:

1. GitHub: `GithubAuthProvider` + `LOGIN_GITHUB` action/epic + button in `Login.tsx`;
   enable the provider in the Firebase console. Free, no extra setup beyond the OAuth app.
2. Facebook: same pattern with `FacebookAuthProvider`; requires a Facebook app — see open
   questions.
3. Twitter/X: not feasible on the free tier (X API Basic plan is paid since 2023) —
   document as declined unless you want to pay.

## Suggested order

Phase 1 (#4) → Phase 2 (#5) → Phase 3 (#1) → Phase 4 (#3).

## Open questions

1. #4 "configurable daily budget": does an expired timer reset to its budget each day
   (daily allowance), or is the budget just the one-time initial duration?
2. #5: QR code only, or also email link (email needs a mail provider account/key)?
3. #3: which providers to actually enable — GitHub only, GitHub + Facebook, or more?
