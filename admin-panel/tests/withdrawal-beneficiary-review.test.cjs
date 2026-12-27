const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const page = fs.readFileSync(path.resolve(__dirname, "../app/finance/beneficiaries/page.tsx"), "utf8");
const navigation = fs.readFileSync(path.resolve(__dirname, "../components/layout.tsx"), "utf8");

test("admin beneficiary review uses protected backend review endpoints", () => {
  assert.match(page, /\/admin\/paystack\/beneficiaries/);
  assert.match(page, /evidence_reference/);
  assert.match(page, /confirmed_account_name/);
  assert.match(page, /\/\$\{encodeURIComponent\(row\.id\)\}\/\$\{action\}/);
  assert.match(page, /pending_review/);
  assert.match(page, /verified/);
  assert.match(page, /rejected/);
  assert.match(page, /revoked/);
  assert.match(navigation, /Beneficiary review.*\/finance\/beneficiaries/);
});

test("admin review displays only the beneficiary's last four account digits", () => {
  assert.match(page, /account_last4/);
  assert.doesNotMatch(page, /account_number/);
});

test("admin review supports customer, bank, and account-suffix search", () => {
  assert.match(page, /Search customer, bank, account name, or last four digits/);
  assert.match(page, /search: search \|\| undefined/);
});

test("sidebar refreshes the pending-review badge from the protected counts endpoint", () => {
  assert.match(navigation, /\/admin\/paystack\/beneficiaries\/counts/);
  assert.match(navigation, /pending_review/);
  assert.match(navigation, /setInterval\(\(\) => void refresh\(\), 30000\)/);
});
