import { useState } from 'react';
import type { PinnedSong } from '../types/spotify';
import SoundButton from './SoundButton';

interface Props {
  pinnedSongs: PinnedSong[];
  currentTrackUri: string | null;
  onPlay: (slot: number) => void;
  onToggleLoop: (slot: number) => void;
  onUnpin: (slot: number) => void;
  onChangeColor: (slot: number, color: string) => void;
  onMoveSong: (fromSlot: number, toSlot: number) => void;
  getSongAtSlot: (slot: number) => PinnedSong | undefined;
}

export default function SoundBoard({
  pinnedSongs, currentTrackUri, onPlay, onToggleLoop, onUnpin, onChangeColor, onMoveSong, getSongAtSlot,
}: Props) {
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const handleDragStart = (slot: number) => setDragFrom(slot);
  const handleDragOver = (slot: number) => setDragOver(slot);
  const handleDrop = (toSlot: number) => {
    if (dragFrom !== null && dragFrom !== toSlot) {
      onMoveSong(dragFrom, toSlot);
    }
    setDragFrom(null);
    setDragOver(null);
  };

  return (
    <div
      className="grid grid-cols-3 gap-3 w-full max-w-2xl mx-auto"
      onDragEnd={() => { setDragFrom(null); setDragOver(null); }}
    >
      {Array.from({ length: 9 }, (_, i) => {
        const song = getSongAtSlot(i);
        const isPlaying = !!song && currentTrackUri === song.track.uri;
        return (
          <SoundButton
            key={i}
            slot={i}
            song={song}
            isPlaying={isPlaying}
            onPlay={() => onPlay(i)}
            onToggleLoop={() => onToggleLoop(i)}
            onUnpin={() => onUnpin(i)}
            onChangeColor={(color) => onChangeColor(i, color)}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            isDragOver={dragOver === i && dragFrom !== i}
          />
        );
      })}
    </div>
  );
}
