// ShieldLink — AnomaPay SDK offline check (no network, no funds).
// Run: npm i @anomaorg/anoma-app-sdk@2.0.1 && node sdk-check.mjs
// Verifies the keyring / pay-address layer of the official SDK.
// On-chain mint/transfer/burn additionally needs the Anoma Pay backend,
// indexer and Envio endpoints — official docs say: contact Heliax for
// credentials (docs.anoma.net/build-simple-app, Prerequisites).
import {
  createUserKeyring,
  getPayAddressFromKeyring,
  isValidPayAddress,
  decodePayAddress,
} from "@anomaorg/anoma-app-sdk";

const keyring = createUserKeyring();
const payAddress = getPayAddressFromKeyring(keyring);

console.log("pay address length:", payAddress.length); // 184
console.log("isValidPayAddress:", isValidPayAddress(payAddress)); // true
console.log("decode round-trip:", Boolean(decodePayAddress(payAddress))); // true
console.log("rejects junk:", !isValidPayAddress("alice.pay") && !isValidPayAddress("")); // true
