# CHECKLIST — manual setup steps

Everything in code is done (see [PLAN.md](./PLAN.md)). These are the manual steps to configure the external services. App domain: **zeitum.de** (registration confirmed).

## 0. Renames (genug → zeitum)

- [x] Rename the GitHub repo: Settings → General → `genug` → `zeitum` (old URLs redirect automatically; update local remote with `git remote set-url origin https://github.com/schmollmolch/zeitum.git`)
- [x] Rename the Vercel project (Project → Settings → General → project name `zeitum`) so the default `*.vercel.app` domain matches
- [x] Firebase project `genugco` can stay as-is (project ID is referenced in env vars); optionally create/rename a project to `zeitum` and update the env vars accordingly
- [x] Code-side renames are already done: package names (`zeitum`, `@zeitum/api`), workspace name (CI uses `yarn workspace zeitum`), app title/manifest/PWA name, push notification title, log namespace

## 1. Domain (all-inkl.com)

- [x] Confirm zeitum.de registration completed in the Members Area (whois previously showed it parked — verify it's yours now)
- [x] Enable **auto-renew** for the domain
- [x] DNS: point the apex to Vercel — A record `76.76.21.21` (or `ALIAS`/`CNAME` if supported), and `www` CNAME → `cname.vercel-dns.com`

## 2. Vercel

- [x] Create a project from the GitHub repo `schmollmolch/zeitum` (framework preset: "Other", root dir `/`, `vercel.json` is picked up automatically)
- [x] Add the domain zeitum.de (and www) in Project → Domains
- [x] Set Node.js version to 22 in Project → Settings
- [x] Environment variables (Production + Preview):
  - Frontend: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_VAPID_KEY` (values from Firebase console, see step 3)
  - API: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (service account, see step 3), `CRON_SECRET` (any long random string)

## 3. Firebase console (project `genugco`)

- [x] Authentication → Sign-in method → enable **Google**; add `zeitum.de` (and the Vercel preview domain) to **Authorized domains**
- [x] Firestore Database → create database (production mode), region eur3 (Frankfurt)
- [x] Security rules (deployed via `firebase deploy --only firestore:rules`, source of truth is [firestore.rules](./firestore.rules)):
  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /users/{uid} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
        match /timers/{timerId} {
          allow read: if true;
          allow write: if request.auth != null && request.auth.uid == uid;
          match /devices/{token} {
            allow create: if true;
          }
        }
      }
    }
  }
  ```
- [x] Project settings → Service accounts → **Generate new private key** → copy projectId / client_email / private_key into the Vercel API env vars (mind the `\n` newlines in the key)
- [x] Cloud Messaging → enable; create a **Web Push certificate (VAPID key)** → put it in `VITE_FIREBASE_VAPID_KEY`

## 4. GitHub repository settings

- [ ] Settings → Secrets and variables → Actions → add secrets: `VERCEL_TOKEN` (vercel.com → account settings → tokens), `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (both from `vercel project ls` / project settings), `CRON_SECRET` (same value as in Vercel)
- [x] Settings → Actions → General → allow GitHub Actions workflows (default is fine)
- [x] Enable Dependabot (Settings → Code security → Dependabot) — `.github/dependabot.yml` is committed

## 5. Verify

- [ ] Push to `main` → CI workflow runs (typecheck, tests, build) and deploys to Vercel
- [ ] Open https://zeitum.de → login with Google works → `/api/status` returns `{"status":"fine"}`
- [ ] `expire.yml` workflow runs every minute (Actions tab) without errors
- [ ] On the kid's device: install the PWA (Add to Home Screen — required for push on iOS), grant notification permission; when a timer expires, the push "Zeit ist um … Bis bald!" arrives
