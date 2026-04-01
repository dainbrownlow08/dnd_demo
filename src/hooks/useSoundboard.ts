import { useState, useCallback } from 'react';
import type { PinnedSong, SpotifyTrack } from '../types/spotify';
import { DEFAULT_COLOR } from '../types/spotify';
import { getPinnedSongs, setPinnedSongs } from '../services/storage';

export function useSoundboard() {
  const [pinnedSongs, setPinnedState] = useState<PinnedSong[]>(() => {
    // Migrate old pins without color field
    return getPinnedSongs().map(p => ({ ...p, color: p.color ?? DEFAULT_COLOR }));
  });

  const pinSong = useCallback((slot: number, track: SpotifyTrack) => {
    setPinnedState(prev => {
      const next = prev.filter(p => p.slot !== slot);
      next.push({ slot, track, loop: false, color: DEFAULT_COLOR });
      setPinnedSongs(next);
      return next;
    });
  }, []);

  const unpinSong = useCallback((slot: number) => {
    setPinnedState(prev => {
      const next = prev.filter(p => p.slot !== slot);
      setPinnedSongs(next);
      return next;
    });
  }, []);

  const toggleLoop = useCallback((slot: number) => {
    setPinnedState(prev => {
      const next = prev.map(p => p.slot === slot ? { ...p, loop: !p.loop } : p);
      setPinnedSongs(next);
      return next;
    });
  }, []);

  const changeColor = useCallback((slot: number, color: string) => {
    setPinnedState(prev => {
      const next = prev.map(p => p.slot === slot ? { ...p, color } : p);
      setPinnedSongs(next);
      return next;
    });
  }, []);

  const moveSong = useCallback((fromSlot: number, toSlot: number) => {
    if (fromSlot === toSlot) return;
    setPinnedState(prev => {
      const fromSong = prev.find(p => p.slot === fromSlot);
      const toSong = prev.find(p => p.slot === toSlot);
      if (!fromSong) return prev;

      let next: PinnedSong[];
      if (toSong) {
        // Swap
        next = prev.map(p => {
          if (p.slot === fromSlot) return { ...p, slot: toSlot };
          if (p.slot === toSlot) return { ...p, slot: fromSlot };
          return p;
        });
      } else {
        // Move to empty
        next = prev.map(p => p.slot === fromSlot ? { ...p, slot: toSlot } : p);
      }
      setPinnedSongs(next);
      return next;
    });
  }, []);

  const getNextAvailableSlot = useCallback((): number | null => {
    const occupied = new Set(pinnedSongs.map(p => p.slot));
    for (let i = 0; i < 9; i++) {
      if (!occupied.has(i)) return i;
    }
    return null;
  }, [pinnedSongs]);

  const getSongAtSlot = useCallback((slot: number): PinnedSong | undefined => {
    return pinnedSongs.find(p => p.slot === slot);
  }, [pinnedSongs]);

  return { pinnedSongs, pinSong, unpinSong, toggleLoop, changeColor, moveSong, getNextAvailableSlot, getSongAtSlot };
}
