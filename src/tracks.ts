import { parse, active, type Cue } from "./cues";
import { type Lang, type Pref } from "./preferences";
const files = {
  en: () => require("../assets/en.vtt"),
  ms: () => require("../assets/ms.vtt"),
  zh: () => require("../assets/zh.vtt"),
  ta: () => require("../assets/ta.vtt"),
};
export const tracks: Partial<Record<Lang, Cue[]>> = {};
for (const lang of Object.keys(files) as (keyof typeof files)[]) {
  try {
    const cues = parse(files[lang]());
    if (cues.length) tracks[lang] = cues;
  } catch {
    console.warn("Unavailable subtitle file", lang);
  }
}
export function captions(p: Pref, time: number): [string, string] {
  return [active(tracks[p.primary], time), active(tracks[p.secondary], time)];
}
