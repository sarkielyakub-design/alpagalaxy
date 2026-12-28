const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, '../app/app/utilities/page.tsx'), 'utf8');

test('customer utility flow uses the quote confirmation APIs and explains paused live dispatch', () => {
  assert.match(page, /"\/utilities\/products"/);
  assert.match(page, /"\/utilities\/quote"/);
  assert.match(page, /\/utilities\/purchases\/\$\{quote\.reference\}\/confirm/);
  assert.match(page, /live_dispatch_paused/);
  assert.match(page, /Your wallet will not be debited/);
  assert.doesNotMatch(page, /bigisub\/airtime\/purchase/);
  assert.doesNotMatch(page, /bigisub\/electricity\/purchase/);
});
