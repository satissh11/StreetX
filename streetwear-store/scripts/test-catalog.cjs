const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Load the same TypeScript fixtures used by the app without an additional runner.
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  module._compile(js, filename);
};
const data = path.join(__dirname, "..", "src", "data");
const { categories, sampleCatalog } = require(path.join(data, "sample-catalog.ts"));
const { validateCatalog } = require(path.join(data, "catalog-validate.ts"));
assert.equal(categories.length, 8);
assert.deepEqual(new Set(sampleCatalog.map(p => p.category)), new Set(categories.map(c => c.id)));
assert.ok(sampleCatalog.every(p => p.isSample));
assert.deepEqual(validateCatalog(sampleCatalog, categories), []);
const broken = structuredClone(sampleCatalog);
broken[0].variants[0].stock = -1;
assert.ok(validateCatalog(broken, categories).some(e => e.includes("invalid stock")));
console.log(`Catalog checks passed: ${categories.length} categories, ${sampleCatalog.length} sample products.`);
