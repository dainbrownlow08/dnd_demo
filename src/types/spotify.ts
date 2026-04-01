export interface SpotifyTrack {
  id: string;
  uri: string;
  name: string;
  artist: string;
  albumArt: string;
  durationMs: number;
}

export const COLOR_PRESETS = [
  '#22c55e', // green
  '#a855f7', // purple
  '#3b82f6', // blue
  '#ef4444', // red
  '#f97316', // orange
  '#ec4899', // pink
  '#eab308', // yellow
  '#06b6d4', // cyan
] as const;

export const DEFAULT_COLOR = COLOR_PRESETS[0];

export interface PinnedSong {
  slot: number;
  track: SpotifyTrack;
  loop: boolean;
  color: string;
}

export interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}
