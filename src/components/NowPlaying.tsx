interface Props {
  trackName: string | null;
  artist: string | null;
  albumArt: string | null;
  position: number;
  duration: number;
  paused: boolean;
  onTogglePlay: () => void;
}

function formatTime(ms: number): string {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function NowPlaying({ trackName, artist, albumArt, position, duration, paused, onTogglePlay }: Props) {
  if (!trackName) return null;

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur border-t border-gray-800 z-50">
      <div className="h-0.5 bg-gray-800">
        <div className="h-full bg-green-500 transition-all duration-1000 ease-linear" style={{ width: `${progress}%` }} />
      </div>
      <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 py-2">
        {albumArt && <img src={albumArt} alt="" className="w-10 h-10 rounded" />}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white truncate">{trackName}</p>
          <p className="text-xs text-gray-400 truncate">{artist}</p>
        </div>
        <span className="text-xs text-gray-500">{formatTime(position)} / {formatTime(duration)}</span>
        <button
          onClick={onTogglePlay}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 transition-transform"
        >
          {paused ? (
            <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
          )}
        </button>
      </div>
    </div>
  );
}
