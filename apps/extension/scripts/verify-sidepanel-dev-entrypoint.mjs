import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sourceHtml = readFileSync("entrypoints/sidepanel/index.html", "utf8");
const generatedHtml = readFileSync(".output/chrome-mv3-dev/sidepanel.html", "utf8");

assert.match(sourceHtml, /src=["']\.\/main\.tsx["']/);
assert.doesNotMatch(generatedHtml, /\/@fs\/[A-Za-z]:\/main\.tsx/);

const devEntrypoints = [...generatedHtml.matchAll(
  /src=["'](http:\/\/localhost:\d+\/entrypoints\/sidepanel\/main\.tsx)["']/g,
)];

assert.equal(devEntrypoints.length, 1, "Generated side-panel HTML must reference exactly one WXT-served main.tsx entrypoint.");
console.log(`Side-panel dev entrypoint: ${devEntrypoints[0][1]}`);
