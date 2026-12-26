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

function loadTypeScriptModule(relativePath) {
  const filename = path.resolve(__dirname, "..", relativePath);
  const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  loaded._compile(compiled, filename);
  return loaded.exports;
}

test("keeps optional supplier and selling prices blank for new catalogue items", () => {
  const { pricingFieldInitialValue } = loadTypeScriptModule("lib/pricing-form.ts");
  const unpriced = { provider_cost_kobo: null, selling_price_kobo: null, minimum_kobo: null, maximum_kobo: null, face_value_kobo: 2500 };
  assert.equal(pricingFieldInitialValue("provider_cost_kobo", unpriced), "");
  assert.equal(pricingFieldInitialValue("selling_price_kobo", unpriced), "");
  assert.equal(pricingFieldInitialValue("minimum_kobo", unpriced), 2500);
  assert.equal(pricingFieldInitialValue("maximum_kobo", unpriced), 2500);
  assert.equal(pricingFieldInitialValue("fee_kobo", unpriced), 0);
});

test("formats FastAPI validation details into readable admin errors", () => {
  const { formatApiDetail } = loadTypeScriptModule("lib/api.ts");
  assert.equal(formatApiDetail([{ loc: ["body", "selling_price_kobo"], msg: "Fixed prices must be positive." }]),
    "body.selling_price_kobo: Fixed prices must be positive.");
});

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
  assert.match(pricingRefreshMessage(failed), /refresh partially completed.*1 provider catalogue/i);
});

test("reports durable synchronization counts, partial provider failures, and saved price preservation", () => {
  const { normalizePricingCatalogue, pricingRefreshMessage } = loadCatalogueModule();
  const partial = normalizePricingCatalogue({
    products: [{ product: "bigisub.data.1", version: 2, active: true, priced: true }],
    total: 1, refreshed: true,
    provider_status: { data: { status: "unavailable", error: "Catalogue refresh failed." } },
    sync_result: { status: "partial", products_retrieved: 4, products_created: 2, products_updated: 1,
      products_unchanged: 1, products_unavailable: 3, products_awaiting_pricing: 2,
      provider_errors: { data: "Catalogue refresh failed." }, supplier_cost_changes: [] },
  });
  const message = pricingRefreshMessage(partial);
  assert.match(message, /partially completed/i);
  assert.match(message, /4 products retrieved, 2 new, 1 updated, 1 unchanged/i);
  assert.match(message, /approved prices were preserved/i);
});

test("shows exact unavailable and cost-change counts from the persisted sync report", () => {
  const { normalizePricingCatalogue, pricingRefreshMessage } = loadCatalogueModule();
  const result = normalizePricingCatalogue({
    products: [{ product: "bigisub.data.1", version: 1, active: false, priced: false }],
    total: 1, refreshed: true, provider_status: { data: { status: "available", error: null } },
    sync_result: { status: "success", products_retrieved: 409, products_created: 409, products_updated: 0,
      products_unchanged: 0, products_unavailable: 12, products_awaiting_pricing: 409,
      provider_errors: {}, supplier_cost_changes: [{ product: "bigisub.data.1", previous_cost_kobo: 100,
        current_cost_kobo: 125, approved_selling_price_kobo: 110, requires_review: true }] },
  });
  const message = pricingRefreshMessage(result);
  assert.match(message, /409 products retrieved, 409 new/i);
  assert.match(message, /409 await pricing, 12 are unavailable/i);
  assert.match(message, /1 supplier cost change\(s\) need review/i);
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
