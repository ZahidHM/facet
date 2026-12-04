import { test } from "node:test";
import assert from "node:assert/strict";
import { cardBrand, expValid, fmtCard, fmtExp, luhn } from "../src/components/pay-utils.ts";

test("marca, formato y Luhn", () => {
  assert.equal(cardBrand("4242"), "visa"); assert.equal(cardBrand("5555"), "mastercard"); assert.equal(cardBrand("3782"), "amex");
  assert.equal(fmtCard("4242424242424242"), "4242 4242 4242 4242"); assert.equal(fmtCard("378282246310005"), "3782 822463 10005");
  assert.ok(luhn("4242 4242 4242 4242")); assert.ok(luhn("378282246310005")); assert.ok(!luhn("4242 4242 4242 4241")); assert.ok(!luhn("4242"));
});
test("vigencia MM/AA", () => {
  const now = new Date(2026, 11, 4);
  assert.equal(fmtExp("1229"), "12/29");
  assert.ok(expValid("12/26", now)); assert.ok(!expValid("11/26", now)); assert.ok(!expValid("13/30", now)); assert.ok(!expValid("1/30", now));
});
