// Check the published entry points using the same classic-script grammar as browsers.
const { readFileSync } = require("node:fs");
const { Script } = require("node:vm");
const html = readFileSync("dist/index.html", "utf8");
const entries = [
  ...html.matchAll(/<script[^>]* src="(\/_expo\/static\/js\/web\/[^"]+\.js)"/g),
];
if (!entries.length) throw new Error("Missing Expo web entry script");
for (const [, src] of entries) {
  new Script(readFileSync("dist" + src, "utf8"), { filename: src });
}
