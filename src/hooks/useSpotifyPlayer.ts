import { useState, useEffect, useRef, useCallback } from 'react';
import { initializePlayer } from '../services/playbackSdk';

interface PlayerState {
  currentTrackUri: string | null;
  currentTrackName: string | null;
  currentArtist: string | null;
  currentAlbumArt: string | null;
  position: number;
  duration: number;
  paused: boolean;
}

const EMPTY_STATE: PlayerState = {
  currentTrackUri: null,
  currentTrackName: null,
  currentArtist: null,
  currentAlbumArt: null,
  position: 0,
  duration: 0,
  paused: true,
};

export function useSpotifyPlayer(getAccessToken: () => Promise<string>, isAuthenticated: boolean) {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>(EMPTY_STATE);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const playerRef = useRef<Spotify.Player | null>(null);
  const pollRef = useRef<number>();

  const pollState = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = window.setInterval(async () => {
      if (!playerRef.current) return;
      const state = await playerRef.current.getCurrentState();
      if (state) {
        setPlayerState({
          currentTrackUri: state.track_window.current_track.uri,
          currentTrackName: state.track_window.current_track.name,
          currentArtist: state.track_window.current_track.artists.map(a => a.name).join(', '),
          currentAlbumArt: state.track_window.current_track.album.images[0]?.url ?? null,
          position: state.position,
          duration: state.duration,
          paused: state.paused,
        });
      }
    }, 1000);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;

    const setup = async () => {
      try {
        const { player, deviceId: dId } = await initializePlayer(getAccessToken);
        if (cancelled) {
          player.disconnect();
          return;
        }
        playerRef.current = player;
        setDeviceId(dId);
        setIsReady(true);

        player.addListener('player_state_changed', (state) => {
          if (!state) {
            setPlayerState(EMPTY_STATE);
            return;
          }
          setPlayerState({
            currentTrackUri: state.track_window.current_track.uri,
            currentTrackName: state.track_window.current_track.name,
            currentArtist: state.track_window.current_track.artists.map(a => a.name).join(', '),
            currentAlbumArt: state.track_window.current_track.album.images[0]?.url ?? null,
            position: state.position,
            duration: state.duration,
            paused: state.paused,
          });
        });

        pollState();
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Player init failed');
        }
      }
    };

    setup();

    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
      if (playerRef.current) {
        playerRef.current.disconnect();
        playerRef.current = null;
      }
    };
  }, [isAuthenticated, getAccessToken, pollState]);

  const togglePlay = useCallback(async () => {
    if (playerRef.current) {
      await playerRef.current.togglePlay();
    }
  }, []);

  const resume = useCallback(async () => {
    if (playerRef.current) {
      await playerRef.current.resume();
    }
  }, []);

  return { deviceId, playerState, isReady, error, togglePlay, resume };
}
