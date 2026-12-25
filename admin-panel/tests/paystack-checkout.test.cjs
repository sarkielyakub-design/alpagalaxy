const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");
const Module = require("node:module");

function loadCheckoutModule() {
  const filename = path.resolve(__dirname, "../lib/paystack-checkout.ts");
  const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  loaded._compile(compiled, filename);
  return loaded.exports;
}

test("redirects only to the real HTTPS Paystack checkout origin", () => {
  const { redirectToPaystackCheckout } = loadCheckoutModule();
  const navigations = [];
  assert.equal(redirectToPaystackCheckout(
    "https://checkout.paystack.com/real-provider-code",
    (url) => navigations.push(url),
  ), true);
  assert.deepEqual(navigations, ["https://checkout.paystack.com/real-provider-code"]);
  assert.equal(redirectToPaystackCheckout("https://checkout.paystack.com.evil.test/x", () => {}), false);
  assert.equal(redirectToPaystackCheckout("http://checkout.paystack.com/x", () => {}), false);
  assert.equal(redirectToPaystackCheckout("https://user:pass@checkout.paystack.com/x", () => {}), false);
  assert.equal(redirectToPaystackCheckout(null, () => {}), false);
});
