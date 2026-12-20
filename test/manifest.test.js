const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const exists = (p) => fs.existsSync(path.join(root, p));

test("manifest is a valid MV3 manifest", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.ok(manifest.name && manifest.version);
});

test("every file referenced by the manifest exists", () => {
  const files = [
    manifest.background.service_worker,
    manifest.action.default_popup,
    ...Object.values(manifest.icons),
    ...Object.values(manifest.action.default_icon),
    ...manifest.content_scripts.flatMap((cs) => [...(cs.js || []), ...(cs.css || [])]),
    ...manifest.web_accessible_resources.flatMap((r) => r.resources),
  ];
  for (const f of files) assert.ok(exists(f), `missing: ${f}`);
});

test("shared yaml.js loads before every script that calls jsonToYaml", () => {
  for (const cs of manifest.content_scripts) {
    const usesYaml = cs.js.some((f) =>
      fs.readFileSync(path.join(root, f), "utf8").includes("jsonToYaml(")
    );
    if (usesYaml) assert.equal(cs.js[0], "scripts/yaml.js");
  }
  const popup = fs.readFileSync(path.join(root, "popup/popup.html"), "utf8");
  assert.ok(popup.indexOf("../scripts/yaml.js") < popup.indexOf('src="popup.js"'));
});
