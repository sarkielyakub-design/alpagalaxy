const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");
const Module = require("node:module");

function loadCatalogueModule() {
  const filename = path.resolve(__dirname, "../lib/pricing-catalogue.ts");
  const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  loaded._compile(compiled, filename);
  return loaded.exports;
}

test("normalizes valid catalogue and tolerates missing optional metadata", () => {
  const { normalizePricingCatalogue } = loadCatalogueModule();
  const result = normalizePricingCatalogue({
    products: [{ product: "bigisub.data.mtn.1", version: 2, active: true }], total: 1,
  });
  assert.equal(result.products.length, 1);
  assert.deepEqual(result.categories, []);
  assert.deepEqual(result.provider_status, {});
});

test("accepts a valid empty catalogue as an empty state", () => {
  const { normalizePricingCatalogue } = loadCatalogueModule();
  const result = normalizePricingCatalogue({ products: [], total: 0, offset: 0, limit: 500, refreshed: false, categories: [], provider_status: {} });
  assert.equal(result.products.length, 0);
  assert.equal(result.total, 0);
});

test("does not report synchronization success for an empty or legacy catalogue response", () => {
  const { normalizePricingCatalogue, pricingRefreshMessage } = loadCatalogueModule();
  const legacyEmpty = normalizePricingCatalogue([]);
  assert.match(pricingRefreshMessage(legacyEmpty), /zero saved products.*did not confirm a supplier refresh/i);

  const emptyRefresh = normalizePricingCatalogue({
    products: [], total: 0, offset: 0, limit: 500, refreshed: true,
    provider_status: { data: { status: "available", error: null } },
  });
  assert.match(pricingRefreshMessage(emptyRefresh), /returned zero products/i);
});

test("reports provider failures and preserves prior catalogue wording", () => {
  const { normalizePricingCatalogue, pricingRefreshMessage } = loadCatalogueModule();
  const failed = normalizePricingCatalogue({
    products: [], total: 0, offset: 0, limit: 500, refreshed: true,
    provider_status: { data: { status: "unavailable", error: "Catalogue refresh failed." } },
  });
  assert.match(pricingRefreshMessage(failed), /refresh incomplete.*1 provider catalogue/i);
});

test("supports legacy product-array responses, including the production empty-array response", () => {
  const { normalizePricingCatalogue } = loadCatalogueModule();
  assert.equal(normalizePricingCatalogue([]).products.length, 0);
  assert.equal(normalizePricingCatalogue([{ product: "bigisub.data.mtn.1", version: 1, active: true }]).products.length, 1);
  assert.throws(() => normalizePricingCatalogue(null), /unsupported catalogue response/);
  assert.throws(() => normalizePricingCatalogue({ products: null }), /unsupported catalogue response/);
});

test("preserves API failures for the pricing page error state", async () => {
  const { requestPricingCatalogue } = loadCatalogueModule();
  await assert.rejects(
    () => requestPricingCatalogue(async () => { throw new Error("Service unavailable"); }, "/admin/pricing/catalogue"),
    /Service unavailable/,
  );
});
