import { useState } from "react";
import { View, Text, useWindowDimensions } from "react-native";
import type { Pref } from "./preferences";
import { placement } from "./placement";

type Props = {
  prefs: Pref;
  lines: [string, string];
  height: number;
  width: number;
};
export function Overlay(props: Props) {
  const { fontScale } = useWindowDimensions();
  const { lines, width, height, prefs } = props;
  // Reset the fit whenever native text metrics can change.
  return (
    <Fitted
      key={JSON.stringify([
        lines,
        width,
        height,
        fontScale,
        prefs.size,
        prefs.layout,
      ])}
      {...props}
    />
  );
}
function Fitted({ prefs: p, lines, height, width }: Props) {
  const [factor, fit] = useState(1);
  const [measured, measure] = useState<Record<number, number>>({});
  const total = lines.reduce(
    (sum, line, i) => sum + (line ? (measured[i] ?? 0) : 0),
    0,
  );
  const ready = lines.every((line, i) => !line || measured[i] !== undefined);
  // A shared scale preserves the size relationship between the two tracks.
  // Fit against native glyph measurements, including line wrapping and font scaling.
  if (ready && total > height - 14 && factor > 0.2) {
    fit(Math.max(0.2, factor * 0.9));
    measure({});
  }
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        inset: 0,
        paddingHorizontal: 10,
        paddingVertical: 6,
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 2,
      }}
    >
      {lines.map((line, i) => {
        if (!line) return null;
        const info = placement(p, i);
        return (
          <Text
            key={i + "-" + factor}
            accessibilityLiveRegion="polite"
            onLayout={(e) => {
              const h = e.nativeEvent.layout.height;
              measure((old) => (old[i] === h ? old : { ...old, [i]: h }));
            }}
            style={{
              position: info.top ? "absolute" : "relative",
              top: info.top ? 6 : undefined,
              maxWidth: width - 20,
              flexShrink: 0,
              textAlign: "center",
              backgroundColor: "rgba(0,0,0," + p.opacity + ")",
              color: p.color,
              fontSize: info.size * factor,
              fontWeight: "600",
              paddingHorizontal: 7,
              paddingVertical: 2,
              borderRadius: 4,
              textShadowColor: "#000",
              textShadowRadius: 4,
              textShadowOffset: { width: 0, height: 1 },
            }}
          >
            {line}
          </Text>
        );
      })}
    </View>
  );
}
