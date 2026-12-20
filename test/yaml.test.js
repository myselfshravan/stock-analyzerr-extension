const test = require("node:test");
const assert = require("node:assert/strict");
const yaml = require("js-yaml");
const { jsonToYaml } = require("../scripts/yaml.js");

// A trimmed-down version of what dom-extractor.js pulls off a Groww stock page.
const sample = {
  url: "https://groww.in/stocks/hindustan-aeronautics-ltd",
  symbol: "hindustan-aeronautics-ltd",
  name: "Hindustan Aeronautics Ltd",
  price: "₹4,512.30",
  dayChange: "-12.40 (0.27%)",
  extractedAt: "2026-12-20T10:00:00.000Z",
  fundamentals: {
    "Market Cap": "₹3,01,734Cr",
    "P/E Ratio(TTM)": "35.12",
    "ROE": "26.01%",
    "Debt to Equity": "0",
  },
  about: 'Defence PSU: builds aircraft, "Tejas" & helicopters\nNavratna since 2007',
  pros: ["Strong order book", "Debt free: zero borrowings"],
  cons: [],
  financials: {
    revenue: [
      { year: "FY24", value: 30381 },
      { year: "FY25", value: 31000 },
    ],
  },
  shareholding: { Promoters: "71.64%", "Retail And Others": "6.85%" },
  peers: [{ name: "Bharat Electronics", pe: 52.3, tags: ["defence", "PSU"] }],
  listed: true,
  note: null,
  reserved: "yes",
  dashLead: "- not a list",
  empty: "",
  emptyObj: {},
};

test("jsonToYaml output parses back to the original data", () => {
  const out = jsonToYaml(sample);
  assert.deepEqual(yaml.load(out), sample);
});

test("scalars that look like YAML syntax are quoted", () => {
  const out = jsonToYaml({ a: "yes", b: "- x", c: "key: value", d: "12 apples" });
  assert.deepEqual(yaml.load(out), { a: "yes", b: "- x", c: "key: value", d: "12 apples" });
});

test("plain strings stay unquoted for token efficiency", () => {
  assert.equal(jsonToYaml({ name: "Tata Motors" }).trim(), "name: Tata Motors");
});

test("YAML is smaller than pretty-printed JSON for a stock payload", () => {
  const out = jsonToYaml(sample);
  assert.ok(out.length < JSON.stringify(sample, null, 2).length);
});
