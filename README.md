# Activate: prepaid activation and self-serve account demo

A demo of the full customer journey for **Nimbus Mobile**, a made-up prepaid carrier: choose a plan, sign in, pick a SIM, pay with a test card, finish in the app, then manage everything from an account area, including a complete phone upgrade. It's a Next.js app on Vercel: the public pages are prerendered from the live [Nimbus API](https://github.com/muzz56/nimbus-api), the account and checkout go through Activate's own server, and an offline demo takes over when the API can't be reached.

**Live demo: https://nimbus-activate.vercel.app**

(The old GitHub Pages address now redirects there.)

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

Activate uses the shared **Nimbus Mobile** brand, v2.1: **Flare coral** (`#FF5A36`) on warm **Ash** neutrals. Flare is the one fill colour, used for the primary button, progress, the logo and selection in dark. Text on a Flare fill is always deep ink `#1A0D08` (6.1 : 1), never white. Coral text uses a separate `brand-text` tone that passes AA on its own: `#FF7A5C` on dark, `#B83718` on light. Errors are rose rather than red, so they never read as the brand, and they always come with an icon and words.

Dark (warm charcoal) and light (warm white) are designed separately, not inverted. In light, selection and the secondary button switch to deep ink, and cards sit on a soft shadow instead of a hairline. Both themes pass WCAG AA, and axe reports no violations on 20 screens in each, at 375px and 1440px. The site opens dark; pick light with the sun or moon button and it remembers your choice.

- **Tokens in one place:** [`src/theme/tokens.css`](src/theme/tokens.css) is a verbatim copy of the brand kit's tokens. It holds every colour, type size, radius and duration, and Tailwind only maps names onto those variables. Re-theming the app means swapping that one file.
- **Activate's own component language, "editorial commerce":** the brand kit sets the logo and palette; [`src/theme/activate.css`](src/theme/activate.css) sets how this app's components look and move. My Account and the Nimbus app share the brand but have their own component languages. Activate's is a magazine-like buying flow:
  - **Type:** big display figures for plan names, data allowances and prices, with tight editorial layouts and plenty of whitespace.
  - **Plans:** a full-bleed comparison with hairline columns. The chosen plan grows into the plan chip on the next step through the View Transitions API, with a plain navigation as the fallback.
  - **Progress rail:** numbered steps. Finished steps collapse into summary chips ("Breeze · $35/mo", "eSIM") that you can click to change.
  - **Controls:** buttons with small square corners (2 to 8px, no pills or glows) and an arrow that slides on hover or press. Fields are large boxes with floating labels, an underline in Flare on focus, and inline validation.
  - **Motion:** 150 to 250ms ease-out, transform and opacity only. Two signature moments: the "Due today" price rolls digit by digit when the plan changes, and the eSIM QR code assembles tile by tile. Both are off under reduced motion.
- **Type:** Schibsted Grotesk for headings and amounts, Instrument Sans for text. Both are self-hosted and preloaded through `next/font`, with metric-matched fallbacks so text doesn't shift as they load. Every figure uses tabular numerals, and money shows a smaller currency sign with muted cents.
- **Logo and icons:** the Nimbus "signal cloud" mark in Flare on both themes, plus a favicon, touch icon and social image built from it. The brand kit's SVGs are in [`public/brand/`](public/brand/). Icons are Lucide at a 1.75 stroke, one family throughout.
- **One primary action per screen:** a 52px Flare button with ink text. Secondary actions are neutral and tertiary actions are text links.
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

1. **Plan** (the public `/plans` page): four plan cards led by the data allowance, with network, speed, price and perks. The most picked plan is highlighted, and a $0 free trial sits below.
2. **Sign in or create an account** with a 6-digit emailed code, no passwords. The demo shows the code on screen instead of emailing it. An email that already has a line branches to "You already have an active line, go to your account".
3. **SIM choice:** eSIM (instant), ship me a SIM ($5) or "I already have a SIM" (20-digit number with a Luhn check), plus an optional choice of your new number. Options can be unavailable and show as disabled cards with the reason, for example no shipped SIM on the free trial.
4. **Your phone (optional):** bring your own with an IMEI compatibility check, buy a phone with colour, storage and 0% financing (it ships, so an address is asked for even with an eSIM), or skip.
5. **Shipping address:** only for the shipped SIM.
6. **Payment:** order summary (plan, SIM, phone, tax), promo or voucher code, and card registration with a test card.
7. **Confirmation:** "You're in!" with your new number and live order status, then "finish in the app" with a QR code, app badges and, for eSIM, the profile install with a progress meter driven by the server.
8. **Resume:** progress and a 30-minute quote live in `localStorage` (never a token). Coming back resumes at the saved step. If the quote expired or the chosen SIM option became unavailable, you are sent back to SIM choice with a notice.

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
- Signed-out visitors who open any account address go to sign-in and come back to it afterwards.

### Phone upgrade (existing customer)

Starts from the account, or from any public phone page ("Upgrade to this phone"). Eligibility check (current phone, months with Nimbus, "not yet eligible, eligible on <date>") → browse with brand and price filters → phone detail with colour and storage → trade-in estimate by model and condition → pay in full or 24 months at 0% APR with a down payment slider and the monthly total including the plan → keep or switch plan, optional protection → review with ship-to-address or pick up in store and a test card → order tracker (Ordered → Shipped → Delivered → Activate new phone) that follows the order live, ending with an eSIM transfer to the new phone.

## Try it quickly

- **New customer:** See plans → Free trial → "a new customer" → Email me a code → Fill it in → eSIM → Skip → card `4242 4242 4242 4242`.
- **Existing customer:** "Explore an existing account" on the home page, or sign in as `alex@nimbus.example` (`sam@nimbus.example` in the offline demo). That account is eligible for an upgrade.
- **Offline demo:** add `?mock` to the URL, or pick "Use the offline demo instead" from the data source label in the top strip.
- **Demo controls** (in the test-mode strip at the top): expire the saved quote, take eSIM or shipped SIMs offline, change the account status or force upgrade eligibility.
- **Test codes:** `WELCOME10`, `HALFOFF`, `FREESIM` and `VOUCHER25` at checkout; in the account, `CLOUD9` and `SKYHIGH` on live data, or `LOYAL5`, `DATA5` and `GIFT10` in the offline demo.
- **Test cards:** only published payment test numbers work. `4000 0000 0000 0002` always declines. Any other number is refused. Cards are tokenized by the API's mock payments service, so no real payment provider is ever called.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["React client components<br/>forms, stepper, theme, cart"]
  end
  subgraph Vercel["Activate on Vercel (Next.js 16)"]
    P["proxy.ts<br/>guards /account, refreshes tokens"]
    RSC["Server components<br/>ISR public pages, streamed account"]
    SA["Server actions<br/>sign-in, explore, checkout, sign-out"]
    RH["Route handlers<br/>/api/nimbus/[op] persisted operations<br/>SSE order status proxy, /api/source"]
  end
  API["Nimbus API<br/>GraphQL Yoga on Vercel"]
  PAY["Mock payments<br/>tokenization"]
  DB[("Neon Postgres")]
  UI -- "page requests" --> P --> RSC
  UI -- "server actions" --> SA
  UI -- "operation name + variables<br/>EventSource-style SSE" --> RH
  UI -- "card details only" --> PAY
  RSC -- "GraphQL, ISR cache" --> API
  SA -- "GraphQL + tokens from httpOnly cookies" --> API
  RH -- "GraphQL, SSE" --> API
  API --> DB
```

- **The browser never holds a token.** Sign-in is a server action: it checks the code with the API and sets the access and refresh tokens as `httpOnly`, `Secure`, `SameSite=Lax` cookies (`nb_at`, `nb_rt`). Every later call goes through Activate's server, which reads them, refreshes them once on `UNAUTHENTICATED`, rotates both cookies, and on `DEMO_SESSION_EXPIRED` clears them and sends you to `/signin?notice=expired`.
- **Persisted operations:** the browser posts an operation *name* and variables to [`/api/nimbus/[op]`](src/app/api/nimbus/%5Bop%5D/route.ts). The query text comes from an allowlist built from the generated documents ([`src/server/operations.ts`](src/server/operations.ts)), so the server only forwards Activate's own queries, and sign-in, refresh and sign-out can't be called that way at all.
- **Proxy:** [`src/proxy.ts`](src/proxy.ts) runs before `/account/**` renders. No session: redirect to `/signin?next=…`. Access token expired: refresh there and hand the fresh cookie to the server components below, so the page renders signed in on the first request.
- **Streaming:** the account layout fetches the account inside a `Suspense` boundary, so the frame's skeleton goes out at once and the account follows in the same response. `loading.tsx`, `error.tsx` and `not-found.tsx` are designed to the brand.
- **Card tokenization stays in the browser**, straight to the mock payments endpoint, like a real processor's JS SDK. Only the token reaches the checkout server action.
- **Order status:** the route handler proxies the API's server-sent events for up to 50 seconds per connection (inside Vercel's function limit), then tells the client to reconnect. Polling every 2 seconds covers a dropped stream (`?poll` forces it).
- **One data interface:** every screen talks to a `NimbusSource` ([`src/data/source.ts`](src/data/source.ts)). The live one ([`api-source.ts`](src/data/api-source.ts)) goes through the server layer; the offline one ([`mock-source.ts`](src/data/mock-source.ts)) is the original in-browser simulation.
- **Offline mode:** `?mock` sets a cookie and the session runs on the bundled data. If the server's health check of the API ([`/api/source`](src/app/api/source/route.ts), 10 seconds for a sleeping database) fails, the same happens automatically. The label in the top strip says which one you're on and switches back.
- **Shared contract:** the GraphQL operations and schema come from the API's `packages/client`. GraphQL Code Generator turns them into typed documents ([`src/data/gql/`](src/data/gql/)), so a schema change breaks the build instead of the page. Run `npm run codegen` after updating them.
- **Rate limits per visitor:** the API sees only this server's address, so the server passes each visitor's address on in `x-nimbus-client-ip`, with a shared secret (`NIMBUS_PROXY_SECRET`, set in both Vercel projects) that tells the API to trust it.
- **Demo accounts:** each sign-in as a seeded demo customer gets a private sandbox copy for an hour.
- **Still local:** add-ons checkout, add funds, number transfers and referrals run in the browser in both modes, since the API doesn't cover them yet.

## Why Next.js here

The Vite version was a single-page app that called the API from the browser with tokens in `localStorage`. Next.js lets each route render where it makes most sense, and puts a server between the visitor and the API.

| Route | Rendering | Why |
| --- | --- | --- |
| `/` | Static + ISR (1 h) | Marketing page with live plan prices. Prerendered HTML is fast and indexable; revalidation picks up price changes without a deploy. |
| `/plans` | Static + ISR (1 h) | The plan lineup is the page people search for. Plans are fetched on the server, so they're in the HTML; choosing one is a small client island. |
| `/phones` | Static + ISR (1 h) | A server component: the phone list ships as HTML with no JavaScript of its own. |
| `/phones/[id]` | SSG via `generateStaticParams` + ISR | Every phone prerendered at build, with its own title, description, canonical URL and generated OG image. A phone the API adds later renders on first visit, then is cached. Only the colour picker is a client component. |
| `/phones/[id]/opengraph-image` | SSG + ISR | Social cards drawn with `next/og` from the same data as the page. |
| `/sitemap.xml`, `/robots.txt` | Static + ISR | Generated from the catalog; private routes are disallowed. |
| `/signin` | Dynamic | Reads the `notice` and `next` parameters; the code is checked by a server action that sets the cookies. |
| `/activate/[step]` | Static shell, client step | Each step's guard depends on the visitor's saved progress, which lives in their browser, so the shell is static and the step renders on the client. |
| `/account/**` | Dynamic, streamed | Per-visitor data behind the proxy. A server component fetches the account with the visitor's cookies and streams it in under a skeleton; forms and the cart are client components. |
| `/api/nimbus/[op]` | Route handler | Persisted-operation BFF and SSE proxy: the browser never sees the API's tokens or arbitrary query text. |
| `/api/source` | Route handler | Server-side health check that picks live or offline data. |

If the API is down at build or revalidation time, the public pages build from the catalog bundled with the app and the next revalidation tries again.

## Stack

- Next.js 16 (App Router, Turbopack, `proxy.ts`), React 19, TypeScript (strict)
- Server components, server actions, route handlers, ISR, streaming with `Suspense`, `next/og`, `next/font`
- Tailwind CSS 3, mapped onto the Nimbus brand tokens
- Schibsted Grotesk and Instrument Sans via `next/font`, Lucide icons
- Zustand with `persist` (localStorage) for the flow, account view, upgrade draft and demo toggles
- GraphQL Code Generator (client preset, string documents) and a small fetch client, with SSE for live order status
- `qrcode` for QR codes drawn in the browser
- Vitest unit tests for the Luhn and test-card rules
- Hosted on Vercel

No API keys and no paid services. The defaults in `.env` are public URLs; the offline demo needs no network at all.

## Accessibility

- Labelled fields, errors tied to inputs with `aria-describedby`, and focus moved to the first invalid field.
- Choice cards are native radio groups, disabled options explain why, and focus rings are always visible.
- Native `<dialog>` for modals, live regions for async results, and focus moved to the page heading on navigation.
- Checked with axe in automated runs. Respects `prefers-reduced-motion`. Responsive from 360px phones to desktop.
- Lighthouse on the live site (Dec 2026), home, `/plans`, `/phones` and a phone page: mobile performance 99–100, desktop 99–100; accessibility, best practices and SEO 100. Mobile LCP 1.8–1.9 s, CLS 0, TBT 10–20 ms. (`/signin` scores 63 for SEO on purpose: it is `noindex`.)
- Layout checked at 360, 375, 390, 768, 1280 and 1440 px in both themes: no horizontal overflow, 44 px tap targets, no layout shift while saved state loads, and scrolling without long tasks at 4x CPU throttling.

## Run locally

Needs Node 20.9 or later.

```bash
npm install
npm run dev
```

The app runs at http://localhost:4317. Set `NIMBUS_API_URL` to point the server at another API.

```bash
npm test
npm run build
```

## Project layout

```
src/
  app/                     routes: public pages (ISR), signin, activate, account (streamed), api route handlers,
                           server actions, sitemap, robots, error and not-found pages
  proxy.ts                 guards /account and refreshes the session before render
  server/                  server only: API client with cookie sessions, persisted operations, ISR catalog
  data/catalog.ts          fictional plans, SIM options, phones, trade-ins, add-ons, promos, stores
  data/                    NimbusSource interface, live and offline sources, fetch client, mappers, codegen output
  store/                   Zustand store, step gating and resume rules, seed accounts
  lib/                     Luhn, test cards, pricing, formatting, fake latency, a small router layer over next/navigation
  theme/                   Nimbus brand tokens (CSS variables) and the light/dark theme hook
  components/              UI primitives, stepper, dialogs, gauges, phone renders, QR, card and address forms, skeletons
  views/                   screens: home, sign-in, activation steps, account, phones
```
