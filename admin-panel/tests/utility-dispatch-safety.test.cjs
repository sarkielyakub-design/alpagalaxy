const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, '../app/app/utilities/page.tsx'), 'utf8');
const adminPage = fs.readFileSync(path.join(__dirname, '../app/bigisub/page.tsx'), 'utf8');

test('customer utility flow uses the quote confirmation APIs and explains paused live dispatch', () => {
  assert.match(page, /"\/utilities\/products"/);
  assert.match(page, /"\/utilities\/quote"/);
  assert.match(page, /\/utilities\/purchases\/\$\{quote\.reference\}\/confirm/);
  assert.match(page, /live_dispatch_paused/);
  assert.match(page, /Your wallet will not be debited/);
  assert.doesNotMatch(page, /bigisub\/airtime\/purchase/);
  assert.doesNotMatch(page, /bigisub\/electricity\/purchase/);
});

test('admin BigiSub view uses spendable balance and shows dispatch and low-liquidity state', () => {
  assert.match(adminPage, /\/admin\/bigisub\/status/);
  assert.doesNotMatch(adminPage, /\/admin\/bigisub\/wallet/);
  assert.match(adminPage, /available_balance/);
  assert.match(adminPage, /live supplier dispatch/);
  assert.match(adminPage, /BIGISUB_LOW_BALANCE_THRESHOLD_KOBO/);
});
