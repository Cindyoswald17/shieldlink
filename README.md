# ShieldLink — Private PayLinks + Privacy Coach

**Payments anyone can send. No one can trace.**

ShieldLink makes shielded payments understandable for non-experts: a shareable
PayLink with a real QR code, a live shielded-pool visualizer, a side-by-side
explorer comparison, and a Privacy Coach that scores the habits that can still
give you away.

- **Live demo:** https://cindyoswald17.github.io/shieldlink/
- **Track:** AnomaPay — Onchain Privacy Made Easy, BNB Chain Privacy Hackathon
- **Deadline:** 15 Jan 2027 23:59 UTC · Registered on HackQuest as Cindyoswald17
- **Status:** 🟡 **DEMO MODE** — transfers are simulated locally in the browser.
  No mainnet, no real funds, nothing is submitted on-chain. See
  [Honest status](#honest-status-verified-17-dec-2026) below.

---

## Features

| # | Feature | What it does | Real or simulated? |
|---|---------|--------------|--------------------|
| 1 | **Pay address** | Generate a receive address; rotate per invoice to break linkability | Demo placeholder (real SDK layer verified offline, see below) |
| 2 | **PayLink + QR** | Amount + note → shareable link + scannable QR, updating live as you type; copy / share / download QR PNG | ✅ Real QR encoding (bundled `qrcode`, error-correction level M) |
| 3 | **Incoming link check** | Opening a `#pay?…` link validates parameters before displaying the request; tampered links are rejected | ✅ Real validation |
| 4 | **Shielded batch** | Multi-receiver mini-payroll (up to 50), strict per-line validation, duplicate detection, live count/total summary | 🟡 Local simulation, clearly labelled |
| 5 | **Pool visualizer** | Canvas animation: tokens enter the pool, mix, leave to receivers — vs a public transfer's traceable line; pause control, reduced-motion support | Educational visualisation |
| 6 | **Explorer comparison** | Public vs shielded explorer view, amount updating live from your PayLink | Educational visualisation |
| 7 | **Privacy Coach** | Animated score gauge, per-habit hygiene bars, presets (careful / average / fingerprintable) and targeted tips | ✅ Real scoring logic, tested |

### Product polish (v3)

- **Accessibility:** skip link, landmarks + labelled sections, `aria-live`
  status/toast/summary regions, `aria-invalid` + `role="alert"` errors,
  `aria-pressed` mode toggles, visible focus rings, 48px touch targets,
  `prefers-reduced-motion` respected (animation + counters), canvas/table
  text alternatives.
- **Responsive:** single-column layout, wrapping nav/explorer rows and a
  scrollable comparison table on mobile; no horizontal overflow.
- **States:** toast feedback for copy/share/download/generate, copy fallback
  when the Clipboard API is unavailable, empty/invalid/success states for the
  batch form, character counter for notes.
- **Validation:** amounts must match a strict decimal format (no commas,
  signs, exponents, or >2 decimal places), capped at 1,000,000,000; receiver
  names capped, de-duplicated case-insensitively, control characters rejected;
  all rendered user text is HTML-escaped.
- **No trackers, no network calls** from the page itself — everything runs
  locally; the only asset besides `index.html` is the bundled QR library.

## Architecture

Static site, zero build step, zero runtime dependencies beyond the bundled QR
encoder — deployable to GitHub Pages as-is.

```
shieldlink/
├── index.html        # UI + styles + app logic (single file)
│                     #   pure validation/scoring functions are fenced between
│                     #   // <pure> … // </pure> markers for test extraction
├── vendor/qrcode.js  # bundled QR encoder (real encoding, level M)
├── test.mjs          # 16 validation/scoring tests (node test.mjs)
├── sdk-check.mjs     # AnomaPay SDK offline proof (keyring → pay address)
└── README.md
```

Data flow today (demo): user input → strict validation → PayLink URL
(`#pay?to=…&amount=…&note=…`) + QR rendered locally. Nothing leaves the browser.

Intended on-chain flow (once credentials arrive): keyring → pay address →
**mint** (deposit into shielded pool) → **shielded transfer** to receivers →
**burn** (withdraw), via the Anoma Pay proving backend, indexer and Envio
endpoints.

## Honest status (verified 17 Dec 2026)

### ✅ Verified against the official SDK

`@anomaorg/anoma-app-sdk` 2.0.1 on Node 24 — re-run and confirmed 17 Dec 2026:

```bash
npm i @anomaorg/anoma-app-sdk@2.0.1
node sdk-check.mjs
# pay address length: 184
# isValidPayAddress: true
# decode round-trip: true
# rejects junk: true
```

`createUserKeyring()` + `getPayAddressFromKeyring()` produce a real 184-char
Base64URL pay address; `isValidPayAddress` / `decodePayAddress` round-trip it
and reject junk. Fully offline, no funds involved.

### ✅ Verified in this repo

```bash
node test.mjs   # 16/16 tests passed
```

Tests extract the pure functions directly from `index.html`, so they always
exercise the exact code shipped to the browser: amount format/caps, note
sanitisation, batch parsing (malformed lines, duplicates, 50-receiver cap,
bad amounts), coach scoring bounds, HTML escaping, and PayLink hash
parsing/tamper rejection.

### 🟡 Demo mode (simulated, labelled in the UI)

- Demo pay addresses are random placeholders, not SDK keyring addresses.
- The shielded batch transfer generates no proof and submits nothing; the
  "proof id" is random hex for illustration.
- Explorer views and the pool animation are educational visualisations.

### 🔴 Blocker for on-chain submission — waiting on Heliax credentials

Mint/transfer/burn must go through the Anoma Pay proving backend, indexer and
Envio endpoints. The official guide lists as a prerequisite:

> "Access to Anoma Pay backend, indexer, and Envio endpoints (contact Heliax
> for credentials)" — https://docs.anoma.net/build-simple-app

Note the published SDK 2.0.1 also no longer exports some symbols the docs
describe (`initWasm`, `allSupportedChains`, `TransferBackendClient`,
`IndexerClient`); it exports `initSdk` and the keyring/pay-address layer used
above. Chain configuration (forwarder addresses, tokens) comes from the
backend in this version, so a testnet flow cannot be wired up until backend
access is granted. **We do not fake it** — the UI carries a DEMO MODE label and
an integration-status panel stating exactly this.

## Run locally

```bash
python3 -m http.server 8765
# open http://localhost:8765
node test.mjs        # validation tests
node sdk-check.mjs   # after: npm i @anomaorg/anoma-app-sdk@2.0.1
```

## Roadmap to submission

- [x] PayLink + real QR (live update, copy/share/download), Privacy Coach
- [x] Shielded-pool visualizer + live explorer comparison
- [x] Validated multi-receiver simulation (16 automated tests)
- [x] SDK keyring/pay-address layer verified offline (`sdk-check.mjs`)
- [x] Public website deployed: https://cindyoswald17.github.io/shieldlink/
- [x] Video pitch recorded (20s, demo-labelled)
- [ ] Request Heliax backend/indexer credentials
- [ ] Wire mint → shielded transfer → burn on testnet once access is granted
- [ ] X post (draft ready, posted by owner)

## Security & privacy notes

- The demo page makes no network requests and stores nothing; PayLink
  parameters live only in the URL fragment (`#pay?…`), which browsers do not
  send to servers.
- Never paste a seed phrase or private key into any web page — ShieldLink
  will never ask for one. Real keyring material must stay local, exactly as
  the SDK's offline design intends.
