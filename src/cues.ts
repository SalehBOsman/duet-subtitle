export type Cue = { start: number; end: number; text: string };
export function seconds(value: string) {
  const match = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/.exec(value);
  if (!match) throw Error("Invalid timestamp");
  const [, h = "0", m, s, ms] = match;
  const t = +h * 3600 + +m * 60 + +s + +ms / 1000;
  if (!Number.isFinite(t)) throw Error("Invalid timestamp");
  return t;
}
export function parse(source: string): Cue[] {
  const [header, ...blocks] = source
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n(?:[ \t]*\n)+/);
  if (!/^WEBVTT(?:[ \t]|\n|$)/.test(header) || header.includes("-->"))
    throw Error("Invalid WebVTT header");
  return blocks
    .filter((b) => !/^(NOTE|STYLE|REGION)(\s|$)/.test(b))
    .map((block) => {
      const lines = block.split("\n");
      if (!lines[0].includes("-->")) lines.shift();
      const timing = lines
        .shift()
        ?.trim()
        .match(/^(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/);
      if (!timing) throw Error("Missing timing");
      const start = seconds(timing[1]),
        end = seconds(timing[2]);
      const text = lines
        .join("\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .trim();
      if (end <= start || !text || lines.some((l) => l.includes("-->")))
        throw Error("Invalid cue");
      return { start, end, text };
    });
}
export function active(cues: Cue[] = [], time: number) {
  return cues
    .filter((c) => c.start <= time && time < c.end)
    .map((c) => c.text)
    .join("\n");
}
