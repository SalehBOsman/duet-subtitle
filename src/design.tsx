import { Pressable, StyleSheet, Text, type PressableProps } from "react-native";
import type { ReactNode } from "react";
export const theme = {
  bg: "#090B0E",
  panel: "#171A20",
  line: "#2A2D35",
  accent: "#A5E9D4",
  ink: "#FAFAFB",
  muted: "#ABB0BB",
  space: 16,
  radius: 18,
  pressed: 0.6,
  fade: 180,
  font: 15,
};
const t = theme;
export const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  text: { color: t.ink, fontSize: t.font, fontWeight: "500" },
  small: { color: t.muted, fontSize: 13 },
  title: { color: t.ink, fontSize: 24, fontWeight: "700", letterSpacing: -0.6 },
  card: { padding: t.space, backgroundColor: t.panel, borderRadius: t.radius },
  hit: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 48,
    minHeight: 48,
  },
});
export function Button({
  label,
  go,
  children,
  selected,
  disabled,
  style,
}: {
  label: string;
  go: () => void;
  children?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  style?: Exclude<PressableProps["style"], Function>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={go}
      style={({ pressed }) => [
        s.hit,
        style,
        { opacity: disabled ? 0.35 : pressed ? t.pressed : 1 },
      ]}
    >
      {children ?? <Text style={s.text}>{label}</Text>}
    </Pressable>
  );
}
