# Activate: self-serve activation demo

A browser-only self-serve activation flow for **Nimbus Mobile**, a made-up prepaid carrier. Choose a SIM or eSIM, bring a phone or buy one, keep your number or get a new one, pick a plan, pay with a test card, then manage the line from an account dashboard.

**Live demo: https://muzz56.github.io/activate-demo/**

![Account dashboard with usage gauges, plan, auto-pay and add-ons](docs/dashboard.png)

| eSIM install | Checkout (test mode) |
| --- | --- |
| ![eSIM QR code and installed profile](docs/esim.png) | ![Checkout with test-mode ribbon](docs/checkout.png) |

> Fictional brand and data. Built with AI-assisted engineering (Claude Code).

## What works

1. **SIM or eSIM.** The eSIM path creates an activation code, draws its QR code in the browser, and shows a download meter and a "profile installed" state. The physical SIM path takes a 20-digit SIM number (starts with 89, Luhn check digit) and has a sample-number button.
2. **Phone.** Bring your own: an IMEI check (15 digits, Luhn) against a fake device list, with sample IMEIs that come back compatible, eSIM-incapable, unsupported or carrier-locked. Or buy one: device picker with colour, storage and pay-now vs 24-month financing.
3. **Number.** Port in with number, provider, account number and transfer PIN, then watch the status steps (PIN `0000` shows a failed transfer). Or pick a new number by area code (only 555-01xx fiction-range numbers).
4. **Plan picker** with four fictional plans and a live order summary.
5. **Checkout** with fake tokenisation. Only published processor test numbers such as `4242 4242 4242 4242` pass; `4000 0000 0000 0002` declines. Any other number is refused, so a real card can never go through. No payment API is ever called, and only brand, last 4 and expiry are kept. A "test mode" ribbon stays on screen.
6. **Success and dashboard.** Usage gauges, auto-pay toggle, plan changes (upgrades are prorated now, downgrades wait for renewal), add-on purchases and billing history.

Every step uses simulated network latency so loading, error and success states are visible. Progress is saved to `localStorage`, so a reload picks up where you left off. **Reset demo** in the header clears it.

## Stack

- React 18 + TypeScript (strict) + Vite 5
- Tailwind CSS 3
- React Router 6 with hash routing, so GitHub Pages needs no server rewrites
- Zustand with `persist` middleware (localStorage)
- `qrcode` for local QR rendering
- Vitest unit tests for the Luhn and test-card checks
- GitHub Actions: test, build and deploy to GitHub Pages

No backend, no API keys, no paid services. Everything runs in the browser.

## Accessibility

- Every input has a label; errors are tied to fields with `aria-describedby` and `aria-invalid`, and focus moves to the first invalid field.
- Choice cards are real radio groups (arrow keys work) with visible focus rings.
- Dialogs use native `<dialog>` for focus trapping and Escape to close.
- Route changes move focus to the page heading; async results are announced through live regions.
- The animations respect `prefers-reduced-motion`.
- Responsive from 360px phones to wide desktops.

## Run locally

```bash
npm install
npm run dev
```

```bash
npm test
npm run build
```

## Project layout

```
src/
  data/catalog.ts      fictional plans, devices, add-ons, IMEI type codes
  lib/                 Luhn, test-card rules, pricing, formatting, fake latency
  store/useStore.ts    Zustand store, step gating, persistence
  components/          UI primitives, stepper, dialog, gauge, QR, card fields
  pages/steps/         SIM, phone, number, plan, checkout
  pages/               landing, success, dashboard
```
