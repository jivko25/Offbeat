import { create } from "zustand";
import type { TrackRow } from "../db/database";

export type RepeatMode = "off" | "all" | "one";

interface PlayerState {
  queue: TrackRow[];
  currentIndex: number;
  shuffle: boolean;
  repeat: RepeatMode;
  setQueue: (tracks: TrackRow[], startIndex?: number) => void;
  playNext: () => void;
  playPrev: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  currentTrack: () => TrackRow | null;
}

function nextIndex(state: PlayerState): number {
  const { queue, currentIndex, shuffle, repeat } = state;
  if (queue.length === 0) return -1;
  if (repeat === "one") return currentIndex;
  if (shuffle) {
    if (queue.length === 1) return 0;
    let idx = currentIndex;
    while (idx === currentIndex) {
      idx = Math.floor(Math.random() * queue.length);
    }
    return idx;
  }
  if (currentIndex < queue.length - 1) return currentIndex + 1;
  if (repeat === "all") return 0;
  return currentIndex;
}

function prevIndex(state: PlayerState): number {
  const { queue, currentIndex, shuffle, repeat } = state;
  if (queue.length === 0) return -1;
  if (repeat === "one") return currentIndex;
  if (shuffle) return nextIndex({ ...state, shuffle: true });
  if (currentIndex > 0) return currentIndex - 1;
  if (repeat === "all") return queue.length - 1;
  return currentIndex;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  currentIndex: 0,
  shuffle: false,
  repeat: "off",
  setQueue: (tracks, startIndex = 0) =>
    set({ queue: tracks, currentIndex: tracks.length ? startIndex : 0 }),
  playNext: () => {
    const s = get();
    const idx = nextIndex(s);
    if (idx >= 0) set({ currentIndex: idx });
  },
  playPrev: () => {
    const s = get();
    const idx = prevIndex(s);
    if (idx >= 0) set({ currentIndex: idx });
  },
  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
  cycleRepeat: () =>
    set((s) => ({
      repeat:
        s.repeat === "off" ? "all" : s.repeat === "all" ? "one" : "off",
    })),
  currentTrack: () => {
    const { queue, currentIndex } = get();
    return queue[currentIndex] ?? null;
  },
}));