import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import type { VideoPlayer } from "expo-video";
import { defaults, type Pref } from "../src/preferences";
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
require.extensions[".vtt"] = (mod, path) => {
  mod.exports = readFileSync(path, "utf8");
};
const { useSession } =
  require("../src/session") as typeof import("../src/session");
test("player hook follows native events and preserves playback across settings and fullscreen", () => {
  const handlers = new Map<string, Function>();
  const player = {
    playing: false,
    currentTime: 0,
    duration: 52,
    status: "readyToPlay",
    playbackRate: 1,
    play() {
      handlers.get("playingChange")!({ isPlaying: true });
      this.playing = true;
    },
    pause() {
      this.playing = false;
      handlers.get("playingChange")!({ isPlaying: this.playing });
    },
    addListener(k: string, f: Function) {
      handlers.set(k, f);
      return { remove: () => handlers.delete(k) };
    },
  };
  let v!: ReturnType<typeof useSession>;
  function Probe(p: Pref) {
    v = useSession(player as unknown as VideoPlayer, p);
    return null;
  }
  let root!: ReactTestRenderer;
  act(() => {
    root = create(createElement(Probe, defaults));
  });
  act(() => v.toggle());
  assert.equal(v.playing, true);
  act(() => v.seek(19));
  assert.match(v.lines[0], /searching/);
  act(() => v.seek(12));
  assert.match(v.lines[0], /Gatekeepers/);
  act(() => v.toggle());
  assert.equal(v.playing, false);
  act(() => v.speed(1.5));
  assert.equal(player.playbackRate, 1.5);
  act(() => v.toggle());
  act(() => {
    root.update(
      createElement(Probe, {
        ...defaults,
        primary: "zh",
        secondary: "off",
        layout: "Hierarchical",
      }),
    );
  });
  assert.match(v.lines[0], /守门人/);
  assert.equal(v.lines[1], "");
  act(() => v.setFullscreen(true));
  assert.equal(v.fullscreen, true);
  act(() => v.setFullscreen(false));
  assert.equal(v.fullscreen, false);
  assert.equal(player.currentTime, 12);
  assert.equal(player.playing, true);
  act(() => {
    player.status = "loading";
    handlers.get("statusChange")!({ status: player.status });
  });
  assert.match(v.lines[0], /守门人/);
  act(() => {
    player.currentTime = 16;
    handlers.get("timeUpdate")!(player);
  });
  assert.deepEqual(v.lines, ["", ""]);
  act(() => root.unmount());
  assert.equal(handlers.size, 0);
});
import { placement } from "../src/placement";
test("layout changes move only the secondary track or adjust its size", () => {
  const split = { ...defaults, layout: "Top & bottom" } as const;
  assert.equal(placement(defaults, 1).top, false);
  assert.equal(placement(split, 0).top, false);
  assert.equal(placement(split, 1).top, true);
  assert.ok(
    placement({ ...defaults, layout: "Hierarchical" }, 1).size <
      placement(defaults, 0).size,
  );
});
