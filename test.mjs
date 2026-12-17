// ShieldLink validation tests — no dependencies, no network.
// Run: node test.mjs
// Extracts the pure validation functions straight from index.html (between the
// // <pure> and // </pure> markers) so the tests always exercise the exact
// code shipped to the browser, never a drifting copy.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const match = html.match(/\/\/ <pure>([\s\S]*?)\/\/ <\/pure>/);
assert.ok(match, "pure-function markers not found in index.html");
const { escapeHtml, validateAmount, cleanNote, parseReceivers, coachScore, parsePayHash } =
  new Function(match[1] + "\nreturn { escapeHtml, validateAmount, cleanNote, parseReceivers, coachScore, parsePayHash };")();

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("ok -", name);
}

// 1. Valid amounts pass, including 2-decimal values.
check("valid amounts accepted", () => {
  assert.equal(validateAmount("25").value, 25);
  assert.equal(validateAmount(" 0.01 ").value, 0.01);
  assert.equal(validateAmount("1000000000").ok, true);
});
// 2. Empty / whitespace amount rejected.
check("empty amount rejected", () => assert.equal(validateAmount("").ok, false));
// 3. Zero and negative amounts rejected.
check("zero/negative amount rejected", () => {
  assert.equal(validateAmount("0").ok, false);
  assert.equal(validateAmount("-5").ok, false);
});
// 4. Non-numeric, comma, exponent and 3-decimal amounts rejected.
check("malformed amounts rejected", () => {
  for (const bad of ["abc", "1,000", "1e3", "10.999", "10.", ".5", "+5", "NaN", "Infinity"])
    assert.equal(validateAmount(bad).ok, false, bad);
});
// 5. Absurdly large amount rejected.
check("oversized amount rejected", () => assert.equal(validateAmount("1000000000.01").ok, false));
// 6. Note sanitisation strips control chars and caps length.
check("note cleaned and capped", () => {
  assert.equal(cleanNote("  hi\u0007there  "), "hithere");
  assert.equal(cleanNote("x".repeat(200)).length, 120);
});
// 7. Valid receiver batch parses with correct total.
check("valid batch parses", () => {
  const rows = parseReceivers("alice.pay,10\nbob.pay,15.50\n\ncarol.pay,20");
  assert.equal(rows.length, 3);
  assert.equal(rows.reduce((s, r) => s + r.amount, 0), 45.5);
});
// 8. Malformed receiver line rejected with line number.
check("malformed line rejected", () =>
  assert.throws(() => parseReceivers("alice.pay 10"), /Line 1/));
// 9. Empty batch rejected.
check("empty batch rejected", () =>
  assert.throws(() => parseReceivers("  \n  "), /at least one/));
// 10. Duplicate receivers (case-insensitive) rejected.
check("duplicate receiver rejected", () =>
  assert.throws(() => parseReceivers("alice.pay,10\nALICE.PAY,5"), /duplicate/));
// 11. Batch over the 50-receiver cap rejected.
check("50-receiver cap enforced", () => {
  const many = Array.from({ length: 51 }, (_, i) => "user" + i + ".pay,1").join("\n");
  assert.throws(() => parseReceivers(many), /capped at 50/);
});
// 12. Bad amount inside a batch rejected with line number.
check("bad batch amount rejected", () =>
  assert.throws(() => parseReceivers("alice.pay,10\nbob.pay,-3"), /Line 2/));
// 13. Coach score bounds and weighting.
check("coach score correct", () => {
  assert.equal(coachScore(0, 0, 0), 100);
  assert.equal(coachScore(10, 10, 10), 0);
  assert.equal(coachScore(7, 5, 3), 43);
  assert.equal(coachScore(99, -5, 0), 60); // clamped
});
// 14. HTML escaping neutralises markup (XSS guard for rendered names/notes).
check("escapeHtml neutralises markup", () =>
  assert.equal(escapeHtml('<img src=x onerror="pwn">'),
    "&lt;img src=x onerror=&quot;pwn&quot;&gt;"));
// 15. Incoming PayLink hash parses and validates.
check("pay hash parses", () => {
  const p = parsePayHash("#pay?to=demo-pay-abc&amount=25.00&note=Invoice%20%23001");
  assert.equal(p.ok, true);
  assert.equal(p.amount, 25);
  assert.equal(p.note, "Invoice #001");
  assert.equal(parsePayHash("#other"), null);
});
// 16. Tampered PayLink hash is rejected, not trusted.
check("tampered pay hash rejected", () => {
  assert.equal(parsePayHash("#pay?to=x&amount=-5").ok, false);
  assert.equal(parsePayHash("#pay?amount=10").ok, false);
  assert.equal(parsePayHash("#pay?to=" + "x".repeat(201) + "&amount=10").ok, false);
});

console.log("\n" + passed + "/16 tests passed");
