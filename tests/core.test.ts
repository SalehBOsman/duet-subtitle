import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse, seconds, active } from "../src/cues";
import { defaults, makeStore } from "../src/preferences";
test("timestamp conversion and rejection", () => {
  assert.equal(seconds("01:02:03.125"), 3723.125);
  assert.equal(seconds("00:02.005"), 2.005);
  for (const bad of ["12", "00:61.000", "01:00,123", "60:00.000"])
    assert.throws(() => seconds(bad));
});
test("BOM, CRLF, cue ID, settings, comments, multiline Unicode", () => {
  assert.deepEqual(
    parse(
      "\uFEFFWEBVTT\r\n\r\nNOTE skip\r\n\r\na\r\n00:01.000 --> 00:03.000 align:start\r\n你好\r\nதமிழ்",
    ),
    [{ start: 1, end: 3, text: "你好\nதமிழ்" }],
  );
});
test("malformed files", () => {
  for (const bad of [
    "missing",
    "WEBVTT\n\nbad",
    "WEBVTT\n\n00:02.000 --> 00:01.000\nx",
  ])
    assert.throws(() => parse(bad));
});
test("overlaps, inclusive start, exclusive end and empty intervals", () => {
  const a = [
    { start: 1, end: 3, text: "A" },
    { start: 2, end: 4, text: "B" },
  ];
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((t) => active(a, t)),
    ["", "A", "A\nB", "B", ""],
  );
  assert.equal(active(undefined, 2), "");
});
test("all sample tracks have independent timings", () => {
  const tracks = ["en", "ms", "zh", "ta"].map((l) =>
    parse(readFileSync("assets/" + l + ".vtt", "utf8")),
  );
  assert.deepEqual(
    tracks.map((a) => !!active(a, 14.8)),
    [false, false, true, true],
  );
  assert.ok(tracks.every((a) => a.length === 7));
});
test("preferences persist, reject duplicate languages, allow both off", async () => {
  let data: string | null = null;
  const storage = {
    getItem: async () => data,
    setItem: async (_: string, v: string) => {
      data = v;
    },
    removeItem: async () => {
      data = null;
    },
  };
  const first = makeStore(storage);
  await first.persist.rehydrate();
  first.getState().update({ primary: "ms" });
  assert.deepEqual(first.getState().prefs, defaults);
  first
    .getState()
    .update({
      primary: "off",
      secondary: "off",
      size: 19,
      layout: "Hierarchical",
    });
  const second = makeStore(storage);
  await second.persist.rehydrate();
  assert.deepEqual(second.getState().prefs, {
    ...defaults,
    primary: "off",
    secondary: "off",
    size: 19,
    layout: "Hierarchical",
  });
});
