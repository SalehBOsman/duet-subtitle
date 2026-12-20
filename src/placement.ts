import type { Pref } from "./preferences";

export function placement(p: Pref, index: number) {
  return {
    top: index === 1 && p.layout === "Top & bottom",
    size: p.size * (index === 1 && p.layout === "Hierarchical" ? 0.78 : 1),
  };
}
