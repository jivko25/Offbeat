import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { useEffect } from "react";
import { usePlayerStore } from "../store/playerStore";

let audioModeReady = false;

async function ensureAudioMode() {
  if (audioModeReady) return;
  await setAudioModeAsync({
    shouldPlayInBackground: true,
    interruptionMode: "doNotMix",
    playsInSilentMode: true,
  });
  audioModeReady = true;
}

export function usePlayback() {
  const track = usePlayerStore((s) => s.currentTrack());
  const playNext = usePlayerStore((s) => s.playNext);
  const repeat = usePlayerStore((s) => s.repeat);

  const player = useAudioPlayer(track?.uri ?? null, {
    downloadFirst: false,
  });
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    void ensureAudioMode();
  }, []);

  useEffect(() => {
    if (!track?.uri) return;
    void (async () => {
      await ensureAudioMode();
      player.replace(track.uri);
      player.setActiveForLockScreen(true, {
        title: track.title,
        artist: track.artist ?? "",
      });
      player.play();
    })();
  }, [track?.id, track?.uri, player]);

  useEffect(() => {
    if (!status.didJustFinish) return;
    if (repeat === "one") {
      player.seekTo(0);
      player.play();
      return;
    }
    playNext();
  }, [status.didJustFinish, repeat, playNext, player]);

  return { player, status, track };
}