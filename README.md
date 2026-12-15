# Activate: prepaid activation and self-serve account demo

A browser-only demo of the full customer journey for **Nimbus Mobile**, a made-up prepaid carrier: choose a plan, sign in, pick a SIM, pay with a test card, finish in the app, then manage everything from an account area, including a complete phone upgrade.

**Live demo: https://muzz56.github.io/activate-demo/**

![Account overview with plan status, usage rings, add-on bars, funds and upcoming bill](docs/dashboard.png)

| SIM choice with an unavailable option | Finish in the app |
| --- | --- |
| ![Three SIM options, ship-a-SIM disabled on the free trial](docs/sim-choice.png) | ![Confirmation with QR code, app badges and eSIM install](docs/done.png) |
| **Add-ons with mini cart** | **Phone upgrade: financing** |
| ![Add-on catalogue and cart](docs/addons.png) | ![Down payment slider and monthly total](docs/upgrade-pay.png) |

> Fictional brand and data. Built with AI-assisted engineering (Claude Code).

## About this demo

This demo follows the customer journeys I've built at TELUS over the years for Public Mobile and Koodo, across web, the mobile app, account management portals and postpaid applications. The brand, data and code here are fictional and original.

## Journeys

### Activation (new customer)

1. **Plan:** plan cards with price, data, network and top speed, each with "Get this plan". Includes a $0 free trial.
2. **Sign in or create an account** (simulated email link, no passwords). An email that already has a line branches to "You already have an active line, go to your account".
3. **SIM choice:** eSIM (instant), ship me a SIM ($5) or "I already have a SIM" (20-digit number with a Luhn check). Options can be unavailable and show as disabled cards with the reason, for example no shipped SIM on the free trial.
4. **Your phone (optional):** bring your own with an IMEI compatibility check, buy a phone with colour, storage and 0% financing, or skip.
5. **Shipping address:** only for the shipped SIM.
6. **Payment:** order summary (plan, SIM, phone, tax), promo or voucher code, and card registration with a test card.
7. **Confirmation:** "You're almost done, finish in the app" with a QR code, app badges and, for eSIM, the profile install with a progress meter.
8. **Resume:** progress and a 30-minute quote live in `localStorage`. Coming back resumes at the saved step. If the quote expired or the chosen SIM option became unavailable, you are sent back to SIM choice with a notice.

### Account

- Plan banner with status: active, payment due or suspended (with pay now).
- Usage rings for data, talk and text, plus add-on usage bars. Add-ons that cannot be used are greyed out with the reason.
- Add-ons: browse, add to cart, mini cart, check out with card or balance. Add-ons not offered on a plan are disabled with the reason.
- Available funds with add funds, and an upcoming bill that uses the balance first.
- Auto-pay ("never worry about future payments") with a manage-card dialog.
- Payment history and usage history with pagination.
- Promo codes, vouchers, active promotions and a "You could be saving" plan suggestion based on usage pace.
- Refer a friend with a copyable link.
- Transfer a number in, with separate mobile and landline paths and a status tracker (PIN `0000` shows a failure).
- Side navigation on desktop that collapses into a menu on phones.

### Phone upgrade (existing customer)

Eligibility check (current phone, months with Nimbus, "not yet eligible, eligible on <date>") → browse with brand and price filters → phone detail with colour and storage → trade-in estimate by model and condition → pay in full or 24 months at 0% APR with a down payment slider and the monthly total including the plan → keep or switch plan, optional protection → review with ship-to-address or pick up in store and a test card → order tracker (Ordered → Shipped → Delivered → Activate new phone) ending with an eSIM transfer to the new phone.

## Try it quickly

- **New customer:** See plans → Free trial → "a new customer" → eSIM → Skip → card `4242 4242 4242 4242`.
- **Existing customer:** "Explore an existing account" on the home page, or sign in as `alex@nimbus.example`. That account is eligible for an upgrade.
- **Demo controls** (bottom-left button): expire the saved quote, take eSIM or shipped SIMs offline, change the account status or force upgrade eligibility.
- **Test codes:** `WELCOME10`, `HALFOFF`, `FREESIM` and `VOUCHER25` at checkout; `LOYAL5`, `DATA5`, `GIFT10` in the account.
- **Test cards:** only published payment test numbers work. `4000 0000 0000 0002` always declines. Any other number is refused, and no payment API is ever called.

## Stack

- React 18 + TypeScript (strict) + Vite 5
- Tailwind CSS 3
- React Router 6 with hash routing, so GitHub Pages needs no rewrites
- Zustand with `persist` (localStorage) for the flow, account, upgrade draft and demo toggles
- `qrcode` for QR codes drawn in the browser
- Vitest unit tests for the Luhn and test-card rules
- Deployed as a static build on GitHub Pages

No backend, no API keys and no paid services. Everything runs in the browser with simulated network latency.

## Accessibility

- Labelled fields, errors tied to inputs with `aria-describedby`, and focus moved to the first invalid field.
- Choice cards are native radio groups, disabled options explain why, and focus rings are always visible.
- Native `<dialog>` for modals, live regions for async results, and focus moved to the page heading on navigation.
- Checked with axe in automated runs. Respects `prefers-reduced-motion`. Responsive from 360px phones to desktop.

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
  data/catalog.ts          fictional plans, SIM options, phones, trade-ins, add-ons, promos, stores
  store/                   Zustand store, step gating and resume rules, seed accounts
  lib/                     Luhn, test cards, pricing, formatting, fake latency
  components/              UI primitives, stepper, dialogs, gauges, QR, card and address forms
  pages/steps/             activation: plan, sign in, SIM, phone, shipping, payment, done
  pages/account/           overview, usage, add-ons, billing, promotions, refer, transfer, upgrade, orders
```
