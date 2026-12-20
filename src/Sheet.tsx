import {
  Modal,
  View,
  Pressable,
  Text,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowDownUp, X, Check } from "lucide-react-native";
import { Button, theme as t, s } from "./design";
import { usePrefs } from "./store";
import { names, layouts, colors, defaults, type Lang } from "./preferences";
import { tracks, captions } from "./tracks";
import { Overlay } from "./Overlay";
import type { Session } from "./session";
export type Panel = "speed" | "subtitles";
function Options<T extends string | number>({
  title,
  values,
  current,
  select,
  label = String,
  disabled,
  swatch,
}: {
  title: string;
  values: readonly T[];
  current: T;
  select: (v: T) => void;
  label?: (v: T) => string;
  disabled?: (v: T) => boolean;
  swatch?: boolean;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.text}>{title}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {values.map((value) => {
          const on = current === value;
          return (
            <Button
              key={value}
              selected={on}
              disabled={disabled?.(value)}
              label={title + ", " + label(value)}
              go={() => select(value)}
              style={{
                borderRadius: 14,
                backgroundColor: on ? t.accent : t.line,
                paddingHorizontal: 12,
                flexDirection: "row",
                gap: 6,
              }}
            >
              {swatch && (
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: String(value),
                  }}
                />
              )}
              <Text
                style={[
                  s.small,
                  { fontWeight: "600", color: on ? t.bg : t.ink },
                ]}
              >
                {label(value)}
              </Text>
              {on && <Check size={14} color={t.bg} />}
            </Button>
          );
        })}
      </View>
    </View>
  );
}
export function Sheet({
  panel,
  close,
  session,
}: {
  panel: Panel;
  close: () => void;
  session: Session;
}) {
  const { prefs: p, update } = usePrefs();
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const w = Math.min(width - safe.left - safe.right, 560);
  const preview = captions(p, 12);
  const sub = panel === "subtitles";
  return (
    <Modal
      transparent
      animationType="slide"
      supportedOrientations={["portrait", "landscape"]}
      onRequestClose={close}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#0008",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        <Pressable
          accessible={false}
          onPress={close}
          style={{ position: "absolute", inset: 0 }}
        />
        <View
          accessibilityViewIsModal
          style={{
            width: w,
            maxHeight: height - safe.top - 10,
            backgroundColor: t.panel,
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            padding: 16,
            paddingBottom: safe.bottom + 14,
          }}
        >
          <View style={s.row}>
            <Text accessibilityRole="header" style={s.title}>
              {sub ? "Subtitles" : "Playback speed"}
            </Text>
            <Button label="Done" go={close}>
              <X color={t.ink} />
            </Button>
          </View>
          {sub && height > 540 && <Preview lines={preview} width={w - 32} />}
          <ScrollView contentContainerStyle={{ gap: 20, paddingVertical: 12 }}>
            {sub ? (
              <>
                {height <= 540 && <Preview lines={preview} width={w - 32} />}
                {(["primary", "secondary"] as const).map((key) => (
                  <Options
                    key={key}
                    title={
                      key === "primary"
                        ? "Primary language"
                        : "Secondary language"
                    }
                    current={p[key]}
                    values={Object.keys(names) as Lang[]}
                    label={(v) =>
                      names[v] +
                      (v !== "off" && !tracks[v] ? " (unavailable)" : "")
                    }
                    disabled={(v) =>
                      v !== "off" &&
                      (!tracks[v] ||
                        p[key === "primary" ? "secondary" : "primary"] === v)
                    }
                    select={(v) => update({ [key]: v })}
                  />
                ))}
                <Button
                  label="Swap languages"
                  go={() =>
                    update({ primary: p.secondary, secondary: p.primary })
                  }
                  style={{ flexDirection: "row", gap: 10 }}
                >
                  <ArrowDownUp color={t.accent} size={18} />
                  <Text style={{ color: t.accent }}>Swap languages</Text>
                </Button>
                <Options
                  title="Layout"
                  values={layouts}
                  current={p.layout}
                  select={(layout) => update({ layout })}
                />
                <Options
                  title="Text size"
                  values={[13, 16, 19, 22]}
                  current={p.size}
                  select={(size) => update({ size })}
                />
                <Options
                  title="Text colour"
                  swatch
                  values={colors}
                  label={(c) => ["White", "Gold", "Ice"][colors.indexOf(c)]}
                  current={p.color}
                  select={(color) => update({ color })}
                />
                <Options
                  title="Background opacity"
                  values={[0, 0.4, 0.65, 0.85, 1]}
                  label={(n) => Math.round(n * 100) + "%"}
                  current={p.opacity}
                  select={(opacity) => update({ opacity })}
                />
                <Button label="Reset to default" go={() => update(defaults)} />
              </>
            ) : (
              <Options
                title="Speed"
                values={[0.5, 0.75, 1, 1.25, 1.5, 2]}
                label={(n) => n + "×"}
                current={session.rate}
                select={(n) => {
                  session.speed(n);
                  close();
                }}
              />
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
function Preview({ lines, width }: { lines: [string, string]; width: number }) {
  const p = usePrefs((state) => state.prefs);
  return (
    <View
      style={{
        height: 132,
        backgroundColor: "#34414B",
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {lines.some(Boolean) ? (
        <Overlay prefs={p} lines={lines} height={132} width={width} />
      ) : (
        <Text style={s.text}>Subtitles off or unavailable</Text>
      )}
    </View>
  );
}
