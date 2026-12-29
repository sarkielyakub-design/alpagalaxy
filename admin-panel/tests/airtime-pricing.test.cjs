const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, '../app/pricing/page.tsx'), 'utf8');

test('admin pricing captures verified supplier rates, evidence, customer discount, and bulk-preserves the rate', () => {
  assert.match(page, /Verified supplier cost rate \(basis points of face value\)/);
  assert.match(page, /Supplier rate evidence reference/);
  assert.match(page, /Customer discount \(basis points\)/);
  assert.match(page, /airtime_supplier_rate_evidence/);
  assert.match(page, /row\.airtime_supplier_cost_bps/);
  assert.match(page, /row\.airtime_customer_discount_bps/);
});
