import { useEffect, useState } from "react";
import type { VideoPlayer } from "expo-video";
import { captions } from "./tracks";
import type { Pref } from "./preferences";

export function useSession(player: VideoPlayer, prefs: Pref) {
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [status, setStatus] = useState(player.status);
  const [ended, setEnded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    function syncTime() {
      setDuration(player.duration || 0);
      setTime(player.currentTime || 0);
    }
    const listeners = [
      player.addListener("timeUpdate", (e) => setTime(e.currentTime)),
      // On web the event fires before the corresponding player property changes.
      player.addListener("statusChange", ({ status }) => {
        setStatus(status);
        syncTime();
      }),
      player.addListener("sourceLoad", (e) => setDuration(e.duration)),
      player.addListener("playingChange", ({ isPlaying }) => {
        setPlaying(isPlaying);
        syncTime();
      }),
      player.addListener("playToEnd", () => {
        setEnded(true);
        setPlaying(false);
        setTime(player.duration);
      }),
      player.addListener("playbackRateChange", (e) => setRate(e.playbackRate)),
    ];
    setStatus(player.status);
    setPlaying(player.playing);
    syncTime();
    return () => listeners.forEach((sub) => sub.remove());
  }, [player]);
  useEffect(() => {
    setTime(player.currentTime || 0);
  }, [player, prefs.primary, prefs.secondary]);
  function seek(next: number) {
    if (!duration) return;
    const target = Math.max(0, Math.min(duration, next));
    player.currentTime = target;
    setTime(target);
    setEnded(target === duration);
  }
  function toggle() {
    if (playing) player.pause();
    else {
      if (ended) seek(0);
      player.play();
    }
  }
  function speed(value: number) {
    player.playbackRate = value;
    setRate(value);
  }
  return {
    time,
    duration,
    playing,
    rate,
    status,
    ended,
    fullscreen,
    setFullscreen,
    seek,
    toggle,
    speed,
    lines: captions(prefs, time),
  };
}
export type Session = ReturnType<typeof useSession>;
