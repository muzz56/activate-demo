# Activate: prepaid activation and self-serve account demo

A browser-only demo of the full customer journey for **Nimbus Mobile**, a made-up prepaid carrier: choose a plan, sign in, pick a SIM, pay with a test card, finish in the app, then manage everything from an account area, including a complete phone upgrade.

**Live demo: https://muzz56.github.io/activate-demo/**

![Account overview with plan facts, usage rings, add-on bars and a money summary](docs/dashboard.png)

| Plan picker | Phone detail |
| --- | --- |
| ![Four plan cards with the most picked plan highlighted, plus a free trial option](docs/plans.png) | ![Phone illustration, monthly price, colour and storage choices](docs/phone-detail.png) |
| **SIM choice with an unavailable option** | **Light theme** |
| ![Three SIM options, ship-a-SIM disabled on the free trial](docs/sim-choice.png) | ![Account overview in the light theme](docs/dashboard-light.png) |
| **Phone (375px)** | **Finish in the app** |
| ![Home page on a phone](docs/landing-375.png) | ![Confirmation with QR code, app badges and eSIM install](docs/done.png) |

> Fictional brand and data. Built with AI-assisted engineering (Claude Code).

## About this demo

This demo follows the customer journeys I've built at TELUS over the years for Public Mobile and Koodo, across web, the mobile app, account management portals and postpaid applications. The brand, data and code here are fictional and original.

## Design

Activate uses the shared **Nimbus Mobile** brand, v2.0: **Flare coral** (`#FF5A36`) on warm **Ash** neutrals. Flare is the one fill colour, used for the primary button, progress, the logo and selection in dark. Text on a Flare fill is always deep ink `#1A0D08` (6.1 : 1), never white. Coral text uses a separate `brand-text` tone that passes AA on its own: `#FF7A5C` on dark, `#C23A1A` on light. Errors are rose rather than red, so they never read as the brand, and they always come with an icon and words.

Dark (warm charcoal) and light (warm white) are designed separately, not inverted. In light, selection and the secondary button switch to deep ink, and cards sit on a soft shadow instead of a hairline. Both themes pass WCAG AA, and axe reports no violations on 17 screens in each. The theme follows your system setting until you pick one with the sun or moon button.

- **Tokens in one place:** [`src/theme/tokens.css`](src/theme/tokens.css) is a verbatim copy of the brand kit's tokens. It holds every colour, type size, radius and duration, and Tailwind only maps names onto those variables. Re-theming the app means swapping that one file.
- **Type:** Schibsted Grotesk for headings and amounts, Instrument Sans for text. Both are self-hosted with Fontsource. Every figure uses tabular numerals, and money shows a smaller currency sign with muted cents.
- **Logo and icons:** the Nimbus "signal cloud" mark in Flare on both themes, plus a favicon, touch icon and social image built from it. The brand kit's SVGs are in [`public/brand/`](public/brand/). Icons are Lucide at a 1.75 stroke, one family throughout.
- **One primary action per screen:** a 52px Flare pill with ink text. Secondary actions are neutral and tertiary actions are text links.
- **Product drawings:** each phone is an original SVG drawn in its selected finish, with a warm charcoal lock screen and a Flare accent.
- **States:** usage loads with skeletons shaped like the rings, every list has an empty state, and errors say what to do next. Motion is 120 to 250ms and only marks a change of state. It becomes a short fade under reduced motion.

### Before and after

| Before | After |
| --- | --- |
| ![Old home page: indigo night background, lavender accents and a grid of identical icon cards](docs/before/landing-1440.png) | ![New home page in Flare coral on warm charcoal: plan headline, account preview and plan lineup](docs/landing.png) |
| ![Old account overview](docs/before/dashboard-1440.png) | ![New account overview in Flare coral: plan fact strip, usage rings and money panel](docs/dashboard.png) |

The critique behind the redesign is in [`docs/design-critique.md`](docs/design-critique.md).

## Journeys

### Activation (new customer)

1. **Plan:** four plan cards led by the data allowance, with network, speed, price and perks. The most picked plan is highlighted, and a $0 free trial sits below.
2. **Sign in or create an account** (simulated email link, no passwords). An email that already has a line branches to "You already have an active line, go to your account".
3. **SIM choice:** eSIM (instant), ship me a SIM ($5) or "I already have a SIM" (20-digit number with a Luhn check). Options can be unavailable and show as disabled cards with the reason, for example no shipped SIM on the free trial.
4. **Your phone (optional):** bring your own with an IMEI compatibility check, buy a phone with colour, storage and 0% financing, or skip.
5. **Shipping address:** only for the shipped SIM.
6. **Payment:** order summary (plan, SIM, phone, tax), promo or voucher code, and card registration with a test card.
7. **Confirmation:** "You're in!" with your new number, then "finish in the app" with a QR code, app badges and, for eSIM, the profile install with a progress meter.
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
- **Existing customer:** "Explore an existing account" on the home page, or sign in as `sam@nimbus.example`. That account is eligible for an upgrade.
- **Demo controls** (bottom-left button): expire the saved quote, take eSIM or shipped SIMs offline, change the account status or force upgrade eligibility.
- **Test codes:** `WELCOME10`, `HALFOFF`, `FREESIM` and `VOUCHER25` at checkout; `LOYAL5`, `DATA5`, `GIFT10` in the account.
- **Test cards:** only published payment test numbers work. `4000 0000 0000 0002` always declines. Any other number is refused, and no payment API is ever called.

## Stack

- React 18 + TypeScript (strict) + Vite 5
- Tailwind CSS 3, mapped onto the Nimbus brand tokens
- Schibsted Grotesk and Instrument Sans via Fontsource, Lucide icons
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
  theme/                   Nimbus brand tokens (CSS variables) and the light/dark theme hook
  components/              UI primitives, stepper, dialogs, gauges, phone renders, QR, card and address forms
  pages/steps/             activation: plan, sign in, SIM, phone, shipping, payment, done
  pages/account/           overview, usage, add-ons, billing, promotions, refer, transfer, upgrade, orders
```
