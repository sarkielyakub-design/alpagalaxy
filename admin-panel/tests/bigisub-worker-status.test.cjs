const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(
  path.join(__dirname, '../app/bigisub/page.tsx'),
  'utf8',
);

test('admin BigiSub page shows the dedicated worker heartbeat and aggregate recovery counts', () => {
  assert.match(page, /\/admin\/bigisub\/reconciliation\/worker/);
  assert.match(page, /Utility reconciliation worker/);
  assert.match(page, /heartbeat\.checked_at/);
  assert.match(page, /heartbeat\.fulfilled/);
  assert.match(page, /heartbeat\.refunded/);
  assert.match(page, /heartbeat\.pending/);
  assert.match(page, /No current worker heartbeat is available/);
});
