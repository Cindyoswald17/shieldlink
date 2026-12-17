# ShieldLink — Private PayLinks + Privacy Coach

BNB Chain Privacy Hackathon entry for the **AnomaPay: Onchain Privacy Made Easy** track.
Deadline: 15 Jan 2027 23:59 UTC. Registered on HackQuest as Cindyoswald17.

ShieldLink makes shielded payments understandable for non-experts:

1. **Pay address** — generate a shareable pay address.
2. **PayLink + QR** — create a payment link with amount and note, rendered as a real,
   scannable QR code (bundled `qrcode` library, error-correction level M).
3. **Shielded multi-receiver transfer** — batch-pay several receivers in one shielded
   interaction (mini-payroll), with strict input validation.
4. **Privacy Coach** — animated score gauge and tips on what leaks (unique amounts, timing
   correlation, address reuse) vs what stays hidden in a shielded pool.
5. **Shielded-pool visualizer** — live canvas animation: tokens enter the pool, mix, and
   leave to receivers, contrasted with a public transfer's fully traceable line, plus a
   side-by-side explorer view (public vs shielded) that updates with your amount.

## Honest status (verified 17 Dec 2026)

**Demo mode for transfers.** Shielded transfers are simulated locally in the browser;
no real funds move and nothing is submitted on-chain. The UI labels this clearly.

What *is* verified against the official SDK (`@anomaorg/anoma-app-sdk` 2.0.1, Node 24):

- `createUserKeyring()` + `getPayAddressFromKeyring()` produce a real 184-char
  Base64URL pay address; `isValidPayAddress` / `decodePayAddress` round-trip it and
  reject junk. Reproduce with `sdk-check.mjs` (offline, no funds).
- QR encoding is real (not a decorative pattern) and input edge cases are tested
  (empty/negative/non-numeric amounts, malformed lines, 50-receiver cap).

**Blocker for on-chain submission:** mint/transfer/burn must go through the Anoma Pay
proving backend, indexer and Envio endpoints. The official guide lists as a
prerequisite: *"Access to Anoma Pay backend, indexer, and Envio endpoints (contact
Heliax for credentials)"* — https://docs.anoma.net/build-simple-app.
Note the published SDK 2.0.1 also no longer exports some symbols the docs describe
(`initWasm`, `allSupportedChains`, `TransferBackendClient`, `IndexerClient`); it
exports `initSdk` and the keyring/pay-address layer used above. Chain configuration
(forwarder addresses, tokens) comes from the backend in this version, so a Sepolia
testnet flow cannot be wired up until backend access is granted. We do not fake it.

## Run locally

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

## Roadmap to submission

- [x] PayLink + real QR, Privacy Coach, validated multi-receiver simulation
- [x] SDK keyring/pay-address layer verified offline (`sdk-check.mjs`)
- [ ] Request Heliax backend/indexer credentials; wire mint → shielded transfer → burn on testnet
- [x] Video pitch recorded (20s, demo-labelled)
- [x] Deploy public website: https://cindyoswald17.github.io/shieldlink/
- [ ] X post (draft ready, posted by owner)
