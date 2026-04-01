import { useState } from 'react';
import type { PinnedSong } from '../types/spotify';
import { COLOR_PRESETS } from '../types/spotify';

interface Props {
  slot: number;
  song: PinnedSong | undefined;
  isPlaying: boolean;
  onPlay: () => void;
  onToggleLoop: () => void;
  onUnpin: () => void;
  onChangeColor: (color: string) => void;
  onDragStart: (slot: number) => void;
  onDragOver: (slot: number) => void;
  onDrop: (slot: number) => void;
  isDragOver: boolean;
}

function formatTime(ms: number): string {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

export default function SoundButton({
  slot, song, isPlaying, onPlay, onToggleLoop, onUnpin, onChangeColor,
  onDragStart, onDragOver, onDrop, isDragOver,
}: Props) {
  const [showColors, setShowColors] = useState(false);

  if (!song) {
    return (
      <div
        className={`aspect-square rounded-2xl border-2 border-dashed flex items-center justify-center transition-colors ${
          isDragOver ? 'border-white bg-white/10' : 'border-gray-700 hover:border-gray-600'
        }`}
        onDragOver={(e) => { e.preventDefault(); onDragOver(slot); }}
        onDrop={(e) => { e.preventDefault(); onDrop(slot); }}
      >
        <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </div>
    );
  }

  const rgb = hexToRgb(song.color);

  return (
    <div
      draggable
      onDragStart={() => onDragStart(slot)}
      onDragOver={(e) => { e.preventDefault(); onDragOver(slot); }}
      onDrop={(e) => { e.preventDefault(); onDrop(slot); }}
      className={`relative aspect-square rounded-2xl overflow-hidden cursor-pointer group transition-all duration-200 ${
        isDragOver ? 'scale-105 brightness-125' : ''
      }`}
      style={{
        boxShadow: isPlaying
          ? `0 0 12px rgba(${rgb}, 0.5), 0 0 24px rgba(${rgb}, 0.3)`
          : undefined,
        outline: isPlaying ? `2px solid ${song.color}` : '1px solid rgba(255,255,255,0.1)',
        outlineOffset: '-1px',
      }}
    >
      {/* Background album art */}
      <div className="absolute inset-0">
        <img src={song.track.albumArt} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/60 group-hover:bg-black/50 transition-colors" />
      </div>

      {/* Play click area */}
      <button onClick={onPlay} className="absolute inset-0 z-10" aria-label={`Play ${song.track.name}`} />

      {/* Content */}
      <div className="relative z-20 h-full flex flex-col justify-between p-3 pointer-events-none">
        {/* Top row: unpin + color picker + loop */}
        <div className="flex justify-between items-start pointer-events-auto">
          <div className="flex gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); onUnpin(); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 hover:bg-red-500/80 rounded-full w-6 h-6 flex items-center justify-center"
              aria-label="Unpin"
            >
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setShowColors(!showColors); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 hover:bg-black/70 rounded-full w-6 h-6 flex items-center justify-center"
              aria-label="Change color"
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: song.color }} />
            </button>
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); onToggleLoop(); }}
            className="rounded-full w-7 h-7 flex items-center justify-center transition-all text-white"
            style={song.loop ? { backgroundColor: song.color } : { backgroundColor: 'rgba(0,0,0,0.4)', color: '#9ca3af' }}
            aria-label={song.loop ? 'Disable loop' : 'Enable loop'}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>

        {/* Color picker dropdown */}
        {showColors && (
          <div className="absolute top-10 left-2 z-30 flex gap-1 bg-black/80 backdrop-blur rounded-lg p-1.5 pointer-events-auto">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c}
                onClick={(e) => { e.stopPropagation(); onChangeColor(c); setShowColors(false); }}
                className="w-5 h-5 rounded-full transition-transform hover:scale-125"
                style={{
                  backgroundColor: c,
                  outline: c === song.color ? '2px solid white' : 'none',
                  outlineOffset: '1px',
                }}
              />
            ))}
          </div>
        )}

        {/* Center play indicator */}
        <div className="flex items-center justify-center">
          {isPlaying ? (
            <div className="flex items-end gap-0.5 h-4">
              <div className="w-1 rounded-full animate-bounce" style={{ height: '60%', backgroundColor: song.color, animationDelay: '0ms' }} />
              <div className="w-1 rounded-full animate-bounce" style={{ height: '100%', backgroundColor: song.color, animationDelay: '150ms' }} />
              <div className="w-1 rounded-full animate-bounce" style={{ height: '40%', backgroundColor: song.color, animationDelay: '300ms' }} />
              <div className="w-1 rounded-full animate-bounce" style={{ height: '80%', backgroundColor: song.color, animationDelay: '450ms' }} />
            </div>
          ) : (
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="w-10 h-10 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          )}
        </div>

        {/* Bottom: song info */}
        <div>
          <p className="text-white text-sm font-semibold truncate drop-shadow">{song.track.name}</p>
          <div className="flex justify-between items-center mt-0.5">
            <p className="text-gray-300 text-xs truncate flex-1">{song.track.artist}</p>
            <span className="text-gray-400 text-xs ml-2 flex-shrink-0">{formatTime(song.track.durationMs)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
