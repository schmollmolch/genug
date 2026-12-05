# STYLING — zeitum! frontend

Visual guidelines for the Ionic/React frontend in `frontend/`.
Enforced in `frontend/src/index.css`. Note: Ionic's `core.css` is imported
after `index.css`/`App.css`, so theme overrides there use an `html:root`
selector to outrank Ionic's default (blue) `:root` palette. Because of that
import order, the `:root` palette block in `App.css` is currently ineffective —
only the `html:root` overrides in `index.css` win. Change Ionic theme variables
in `index.css`, not `App.css`.

## Buttons

- **Default (on-nominal) actions** — solid black background, white text:
  `--ion-color-primary: #000000`, `--ion-color-primary-contrast: #ffffff`.
  Applies to every `IonButton` without an explicit `color` (Login, Pause/Continue, …).
- **Off-nominal actions** — `fill="outline"`: transparent background, border only
  (e.g. Logout in `ParentView`).
- **Danger** — `color="danger"` stays red; reserved for error states (e.g. "Login Failed").
- **No shadows** — flat UI everywhere: buttons (`ion-button { --box-shadow: none; }`,
  including pressed state), the md header (`ion-header.header-md { box-shadow: none; }`),
  and cards (`ion-card { box-shadow: none; }`).
- **Borders** — rounded (`--border-radius: 8px` on all buttons), black, 3px wide
  on outline buttons (`--border-width: 3px; --border-color: #000000`).

## Header

- Flat: no elevation shadow (md), no hairline border (ios).
- Separated from the content by a **3px solid black bottom border**
  (`ion-header { border-bottom: 3px solid #000000; }`).

## Footer

- Flat: separated from the content by a **3px solid black top border**
  (`ion-footer { border-top: 3px solid #000000; }`), mirroring the header.
- Shows the running build's short commit hash (injected at build time via
  `import.meta.env.VITE_COMMIT_HASH`), tiny monospace text centered in the
  toolbar.

## Cards

- Flat: no shadow; framed with the same **3px solid black border**, rounded
  to match buttons (`ion-card { border: 3px solid #000000; border-radius: 8px; }`).

## Responsiveness

zeitum is a mobile-first PWA used on phones; `index.html` sets
`<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.

- Build layout from Ionic components (`IonApp`/`IonHeader`/`IonContent`, cards,
  lists). When multi-column is needed, use `IonGrid`/`IonRow`/`IonCol` and
  Ionic's breakpoints (sm 576px, md 768px, lg 992px, xl 1200px); phones get a
  single stacked column.
- Prefer fluid sizing (`%`, `vmin`, `clamp()`) over fixed pixels — e.g. the
  loading logo is `width: 40%` in `LoadingApp.tsx`.
- Touch targets ≥ 44×44px; use `expand="block"` for full-width buttons on narrow
  screens.
- Touch-first: no hover-only interactions.
- Test down to ~320px width.
- Safe areas: `viewport-fit=cover` is set in `index.html`, so notched devices
  report their insets. Ionic's md header already applies
  `padding-top: var(--ion-safe-area-top, 0)` to the first toolbar, and
  `--ion-safe-area-top` resolves to `env(safe-area-inset-top)` — no custom CSS
  needed for the top inset. Use `var(--ion-safe-area-*)` for any custom
  edge-to-edge element.

## Typography

- System font stack with antialiasing on `body`, monospace stack for `code`
  (both in `index.css`).
- Keep Ionic's default button type (uppercase, 0.875rem, weight 500); don't
  override it per component.

## Motion

- Respect `prefers-reduced-motion` — Ionic components do this internally; gate
  custom keyframe animations (e.g. the logo spin in `App.css`) behind the same
  media query.

## Dark mode

- Not themed yet; the app follows Ionic's light default. If dark mode is added,
  define a dark palette under `@media (prefers-color-scheme: dark)` in
  `index.css` using the same `html:root` pattern.
