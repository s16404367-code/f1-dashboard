import { useState, useEffect, useRef, useCallback } from 'react';
import type { LivePacket, ReplayBookmark, ReplayState } from '../types';

export function useReplay(liveBuffer: LivePacket[]) {
  const [state, setState] = useState<ReplayState>({
    packets: [],
    currentIndex: 0,
    playing: false,
    speed: 1,
    bookmarks: [],
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync buffer
  useEffect(() => {
    setState(s => ({ ...s, packets: liveBuffer }));
  }, [liveBuffer]);

  const play = useCallback(() => setState(s => ({ ...s, playing: true })), []);
  const pause = useCallback(() => setState(s => ({ ...s, playing: false })), []);
  const togglePlay = useCallback(() => setState(s => ({ ...s, playing: !s.playing })), []);

  const scrub = useCallback((index: number) => {
    setState(s => ({ ...s, currentIndex: Math.max(0, Math.min(index, s.packets.length - 1)) }));
  }, []);

  const scrubDelta = useCallback((delta: number) => {
    setState(s => ({
      ...s,
      currentIndex: Math.max(0, Math.min(s.currentIndex + delta, s.packets.length - 1)),
    }));
  }, []);

  const setSpeed = useCallback((speed: 0.5 | 1 | 2) => {
    setState(s => ({ ...s, speed }));
  }, []);

  const addBookmark = useCallback((label: string) => {
    setState(s => ({
      ...s,
      bookmarks: [...s.bookmarks, {
        id: crypto.randomUUID(),
        label,
        packetIndex: s.currentIndex,
        timestamp: s.packets[s.currentIndex]?.receivedAt ?? Date.now(),
      }],
    }));
  }, []);

  const removeBookmark = useCallback((id: string) => {
    setState(s => ({ ...s, bookmarks: s.bookmarks.filter(b => b.id !== id) }));
  }, []);

  const exportReplay = useCallback(() => {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `f1-replay-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  // Playback engine
  useEffect(() => {
    if (!state.playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    const intervalMs = 1000 / state.speed;
    timerRef.current = setInterval(() => {
      setState(s => {
        if (s.currentIndex >= s.packets.length - 1) return { ...s, playing: false };
        return { ...s, currentIndex: s.currentIndex + 1 };
      });
    }, intervalMs);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state.playing, state.speed]);

  const currentPacket = state.packets[state.currentIndex] ?? null;

  return { state, currentPacket, play, pause, togglePlay, scrub, scrubDelta, setSpeed, addBookmark, removeBookmark, exportReplay };
}
