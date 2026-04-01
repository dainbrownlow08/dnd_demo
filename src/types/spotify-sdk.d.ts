interface Window {
  onSpotifyWebPlaybackSDKReady: () => void;
  Spotify: typeof Spotify;
}

declare namespace Spotify {
  interface PlayerInit {
    name: string;
    getOAuthToken: (cb: (token: string) => void) => void;
    volume?: number;
  }

  interface WebPlaybackTrack {
    uri: string;
    id: string;
    name: string;
    artists: Array<{ name: string; uri: string }>;
    album: {
      uri: string;
      name: string;
      images: Array<{ url: string; height: number; width: number }>;
    };
    duration_ms: number;
  }

  interface WebPlaybackState {
    paused: boolean;
    position: number;
    duration: number;
    repeat_mode: number;
    track_window: {
      current_track: WebPlaybackTrack;
      previous_tracks: WebPlaybackTrack[];
      next_tracks: WebPlaybackTrack[];
    };
  }

  interface WebPlaybackPlayer {
    device_id: string;
  }

  class Player {
    constructor(options: PlayerInit);
    connect(): Promise<boolean>;
    disconnect(): void;
    addListener(event: 'ready', callback: (data: WebPlaybackPlayer) => void): void;
    addListener(event: 'not_ready', callback: (data: WebPlaybackPlayer) => void): void;
    addListener(event: 'player_state_changed', callback: (state: WebPlaybackState | null) => void): void;
    addListener(event: 'initialization_error' | 'authentication_error' | 'account_error' | 'playback_error', callback: (data: { message: string }) => void): void;
    getCurrentState(): Promise<WebPlaybackState | null>;
    setVolume(volume: number): Promise<void>;
    pause(): Promise<void>;
    resume(): Promise<void>;
    togglePlay(): Promise<void>;
  }
}
