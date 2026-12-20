import { useState } from "react";
import { View, Text } from "react-native";
import Slider from "@react-native-community/slider";
import {
  RotateCcw,
  RotateCw,
  Maximize,
  Minimize,
  Pause,
  Play,
  Subtitles,
} from "lucide-react-native";
import { Button, s, theme as t } from "./design";
import type { Session } from "./session";
function stamp(n: number) {
  return Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
}
export function Controls({
  session: v,
  compact,
  settings,
  speed,
}: {
  session: Session;
  compact: boolean;
  settings: () => void;
  speed: () => void;
}) {
  const [drag, setDrag] = useState<number>();
  const Full = v.fullscreen ? Minimize : Maximize,
    Action = v.playing ? Pause : Play;
  const time = drag ?? v.time;
  const transport = (
    <>
      <Button label="Rewind 10 seconds" go={() => v.seek(v.time - 10)}>
        <RotateCcw color={t.ink} size={27} />
        <Text style={{ position: "absolute", fontSize: 10, color: t.ink }}>
          10
        </Text>
      </Button>
      <Button
        label={v.playing ? "Pause" : v.ended ? "Replay" : "Play"}
        go={v.toggle}
        style={{
          backgroundColor: t.ink,
          width: compact ? 48 : 62,
          aspectRatio: 1,
          borderRadius: 40,
        }}
      >
        <Action color={t.bg} fill={t.bg} size={24} />
      </Button>
      <Button label="Forward 10 seconds" go={() => v.seek(v.time + 10)}>
        <RotateCw color={t.ink} size={27} />
        <Text style={{ position: "absolute", fontSize: 10, color: t.ink }}>
          10
        </Text>
      </Button>
    </>
  );
  return (
    <View style={{ paddingHorizontal: 12 }}>
      <View style={s.row}>
        <Text style={s.small}>{stamp(time)}</Text>
        <Slider
          style={{ flex: 1, height: 48 }}
          accessibilityLabel="Seek video"
          accessibilityValue={{ text: stamp(time) }}
          minimumTrackTintColor={t.accent}
          maximumTrackTintColor="#464951"
          thumbTintColor={t.accent}
          maximumValue={v.duration || 1}
          disabled={!v.duration}
          value={time}
          onSlidingStart={setDrag}
          onValueChange={setDrag}
          onSlidingComplete={(n) => {
            setDrag(undefined);
            v.seek(n);
          }}
        />
        <Text style={s.small}>{stamp(v.duration)}</Text>
      </View>
      <View style={s.row}>
        <Button label="Playback speed" go={speed}>
          <Text style={s.text}>{v.rate}×</Text>
        </Button>
        {transport}
        {compact && (
          <Button label="Subtitle settings" go={settings}>
            <Subtitles color={t.accent} />
          </Button>
        )}
        <Button
          label={v.fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          go={() => v.setFullscreen(!v.fullscreen)}
        >
          <Full color={t.ink} />
        </Button>
      </View>
    </View>
  );
}
