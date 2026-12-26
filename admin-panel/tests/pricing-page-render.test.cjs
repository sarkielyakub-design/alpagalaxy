const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");
const React = require("react");
const { renderToString } = require("react-dom/server");
const Module = require("node:module");

test("pricing page renders without hook initialization-order errors", () => {
  const filename = path.resolve(__dirname, "../app/pricing/page.tsx");
  const source = fs.readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;

  const pageModule = new Module(filename, module);
  pageModule.filename = filename;
  pageModule.paths = Module._nodeModulePaths(path.dirname(filename));
  const originalLoad = Module._load;
  try {
    Module._load = function (request, parent, isMain) {
      if (request === "@/lib/api") return { api: async () => { throw new Error("API should only be called after mount"); } };
      if (request === "@/lib/pricing-catalogue") return {
        requestPricingCatalogue: async () => { throw new Error("API should only be called after mount"); },
      };
      if (request === "@/lib/pricing-form") return {
        pricingFieldInitialValue: (name, product) => {
          const value = product[name];
          if (value !== null && value !== undefined) return value;
          if (name === "minimum_kobo" || name === "maximum_kobo") return product.face_value_kobo ?? "";
          return name === "provider_cost_kobo" || name === "selling_price_kobo" ? "" : 0;
        },
      };
      return originalLoad.call(this, request, parent, isMain);
    };
    pageModule._compile(compiled, filename);
  } finally {
    Module._load = originalLoad;
  }

  const html = renderToString(React.createElement(pageModule.exports.default));
  assert.match(html, /Product pricing/);
  assert.match(html, /Loading saved pricing and provider status/);
  assert.match(html, /Live purchase availability is reported by the backend for each service/);
  assert.doesNotMatch(html, /remain disabled in this local environment/);
});
