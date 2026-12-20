import { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  View,
  ScrollView,
  Pressable,
  useWindowDimensions,
  StyleSheet,
  BackHandler,
  LayoutAnimation,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { VideoView, useVideoPlayer } from "expo-video";
import {
  ChevronRight,
  Subtitles,
  ArrowDownUp,
  SlidersHorizontal,
} from "lucide-react-native";
import { Button, s, theme as t } from "../src/design";
import { useSession } from "../src/session";
import { usePrefs } from "../src/store";
import { Overlay } from "../src/Overlay";
import { Sheet, type Panel } from "../src/Sheet";
import { Controls } from "../src/Controls";
import { names } from "../src/preferences";
import { tracks } from "../src/tracks";
const source = require("../assets/sintel.mp4");
export default function Player() {
  const player = useVideoPlayer(source, (p) => {
    p.timeUpdateEventInterval = 0.1;
    p.subtitleTrack = null;
  });
  const { prefs, update } = usePrefs();
  const v = useSession(player, prefs);
  const [panel, setPanel] = useState<Panel>();
  const [hidden, hide] = useState(false);
  const [failed, fail] = useState(false);
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const compact = v.fullscreen || width > height;
  const show = !compact || !hidden || !v.playing || v.status === "error";
  const available = width - safe.left - safe.right;
  const [controlHeight, measure] = useState(96);
  const w = Math.min(
    available,
    ((compact
      ? Math.max(
          50,
          height - safe.top - safe.bottom - (show ? controlHeight : 0),
        )
      : height * 0.44) *
      854) /
      480,
  );
  const h = (w * 480) / 854;
  const settings = () => setPanel("subtitles");
  const error = failed || v.status === "error";
  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (v.fullscreen) {
        v.setFullscreen(false);
        hide(false);
        return true;
      }
      return false;
    });
    return () => back.remove();
  }, [v.fullscreen]);
  useEffect(() => {
    hide(v.fullscreen && v.playing);
  }, [compact, v.fullscreen, v.playing]);
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: compact ? "black" : t.bg }}
    >
      <StatusBar style="light" hidden={v.fullscreen} />
      <View style={{ flex: compact ? 1 : undefined, justifyContent: "center" }}>
        {!compact && (
          <View style={[s.row, { paddingHorizontal: 20, height: 64 }]}>
            <View style={[s.row, { gap: 10 }]}>
              <View
                style={{
                  flexDirection: "row",
                  gap: 3,
                  transform: [{ skewX: "-16deg" }],
                }}
              >
                {[0, 1].map((i) => (
                  <View
                    key={i}
                    style={{
                      width: 7,
                      height: 21,
                      borderRadius: 2,
                      backgroundColor: t.accent,
                    }}
                  />
                ))}
              </View>
              <Text style={[s.title, { fontSize: 21 }]}>Duet</Text>
            </View>
            <Button label="Subtitle settings" go={settings}>
              <SlidersHorizontal size={21} color={t.ink} />
            </Button>
          </View>
        )}
        <View
          key="film"
          style={{
            alignSelf: "center",
            width: w,
            height: h,
            backgroundColor: "black",
          }}
        >
          <VideoView
            style={{ position: "absolute", width: "100%", height: "100%" }}
            player={player}
            nativeControls={false}
            contentFit="contain"
            surfaceType="textureView"
            allowsFullscreen={false}
          />
          {!v.playing && v.time === 0 && (
            <Image
              source={require("../assets/poster.jpg")}
              style={{ width: w, height: h }}
            />
          )}
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel={
              compact && v.playing
                ? show
                  ? "Hide controls"
                  : "Show controls"
                : v.playing
                  ? "Pause video"
                  : "Play video"
            }
            onPress={() => {
              if (compact && v.playing) {
                LayoutAnimation.configureNext({
                  duration: t.fade,
                  update: { type: "easeInEaseOut" },
                });
                hide(!hidden);
              } else if (!error) v.toggle();
            }}
          />
          {!error && (
            <Overlay prefs={prefs} lines={v.lines} width={w} height={h} />
          )}
          {error ? (
            <View
              style={[
                StyleSheet.absoluteFill,
                s.hit,
                { backgroundColor: "#090B0EEE" },
              ]}
            >
              <Text style={s.text}>Video unavailable</Text>
              <Button
                label="Retry"
                go={() => {
                  fail(false);
                  player.replaceAsync(source).catch(() => fail(true));
                }}
              />
            </View>
          ) : v.status === "loading" || v.status === "idle" ? (
            <ActivityIndicator
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
              color={t.accent}
            />
          ) : null}
        </View>
        {show && (
          <View onLayout={(e) => measure(e.nativeEvent.layout.height)}>
            <Controls
              session={v}
              compact={compact}
              settings={settings}
              speed={() => setPanel("speed")}
            />
          </View>
        )}
      </View>
      {!compact && (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <View style={{ gap: 6 }}>
            <Text style={[s.title, { fontSize: 30 }]}>Sintel</Text>
            <Text style={s.small}>Official trailer · 2010 · Fantasy</Text>
          </View>
          <View style={[s.card, { gap: 8 }]}>
            <Button label="Edit subtitles" go={settings} style={s.row}>
              <View style={[s.row, { gap: 10 }]}>
                <Subtitles color={t.accent} />
                <Text style={s.text}>Subtitles</Text>
              </View>
              <View style={[s.row, { gap: 4 }]}>
                <Text style={s.small}>{prefs.layout}</Text>
                <ChevronRight size={16} color={t.muted} />
              </View>
            </Button>
            <View
              style={[
                s.row,
                { borderTopWidth: 1, borderColor: t.line, paddingTop: 12 },
              ]}
            >
              {(["primary", "secondary"] as const).map((key, i) => (
                <View key={key} style={[s.row, { flex: i ? 1 : 1.4 }]}>
                  <Button
                    label={"Change " + key + " language, " + names[prefs[key]]}
                    go={settings}
                    style={{
                      flex: 1,
                      gap: 5,
                      alignItems: i ? "flex-end" : "flex-start",
                    }}
                  >
                    <Text style={s.small}>{i ? "Secondary" : "Primary"}</Text>
                    <Text style={s.text}>
                      {prefs[key] !== "off" && !tracks[prefs[key]]
                        ? "Unavailable"
                        : names[prefs[key]]}
                    </Text>
                  </Button>
                  {!i && (
                    <Button
                      label="Swap languages"
                      go={() =>
                        update({
                          primary: prefs.secondary,
                          secondary: prefs.primary,
                        })
                      }
                    >
                      <ArrowDownUp
                        color={t.accent}
                        style={{ transform: [{ rotate: "90deg" }] }}
                        size={20}
                      />
                    </Button>
                  )}
                </View>
              ))}
            </View>
          </View>
          <Text style={s.small}>© Blender Foundation · CC BY 3.0</Text>
        </ScrollView>
      )}
      {panel && (
        <Sheet panel={panel} session={v} close={() => setPanel(undefined)} />
      )}
    </SafeAreaView>
  );
}
