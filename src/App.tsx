import { useCallback } from 'react';
import { useAuth } from './hooks/useAuth';
import { useSpotifyPlayer } from './hooks/useSpotifyPlayer';
import { useSoundboard } from './hooks/useSoundboard';
import { playTrack, setRepeatMode } from './services/spotifyApi';
import AuthSetup from './components/AuthSetup';
import SearchBar from './components/SearchBar';
import SoundBoard from './components/SoundBoard';
import NowPlaying from './components/NowPlaying';
import type { SpotifyTrack } from './types/spotify';

export default function App() {
  const { isAuthenticated, accessToken, clientId, setClientId, logout, isLoading, error: authError, getAccessToken } = useAuth();
  const { deviceId, playerState, isReady, error: playerError, togglePlay } = useSpotifyPlayer(getAccessToken, isAuthenticated);
  const { pinnedSongs, pinSong, unpinSong, toggleLoop, changeColor, moveSong, getNextAvailableSlot, getSongAtSlot } = useSoundboard();

  const handlePlay = useCallback(async (slot: number) => {
    const song = getSongAtSlot(slot);
    if (!song || !deviceId || !accessToken) return;
    try {
      await playTrack(song.track.uri, deviceId, accessToken);
      if (song.loop) {
        await setRepeatMode('track', deviceId, accessToken);
      } else {
        await setRepeatMode('off', deviceId, accessToken);
      }
    } catch (e) {
      console.error('Playback error:', e);
    }
  }, [getSongAtSlot, deviceId, accessToken]);

  const handleToggleLoop = useCallback(async (slot: number) => {
    const song = getSongAtSlot(slot);
    if (!song) return;
    const newLoop = !song.loop;
    toggleLoop(slot);
    if (deviceId && accessToken && playerState.currentTrackUri === song.track.uri) {
      try {
        await setRepeatMode(newLoop ? 'track' : 'off', deviceId, accessToken);
      } catch (e) {
        console.error('Loop toggle error:', e);
      }
    }
  }, [getSongAtSlot, toggleLoop, deviceId, accessToken, playerState.currentTrackUri]);

  const handleSelectTrack = useCallback((track: SpotifyTrack) => {
    const slot = getNextAvailableSlot();
    if (slot !== null) {
      pinSong(slot, track);
    }
  }, [getNextAvailableSlot, pinSong]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthSetup onSetClientId={setClientId} savedClientId={clientId} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 pt-8 pb-24">
      <header className="w-full max-w-2xl flex justify-between items-center mb-8">
        <h1 className="text-xl font-bold text-white">Soundboard</h1>
        <div className="flex items-center gap-3">
          {isReady && (
            <span className="text-xs text-green-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              Connected
            </span>
          )}
          {!isReady && !playerError && (
            <span className="text-xs text-yellow-400 flex items-center gap-1.5">
              <div className="w-3 h-3 border border-yellow-400 border-t-transparent rounded-full animate-spin" />
              Connecting...
            </span>
          )}
          <button onClick={logout} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
            Logout
          </button>
        </div>
      </header>

      {(authError || playerError) && (
        <div className="w-full max-w-2xl mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
          {authError || playerError}
        </div>
      )}

      <SearchBar
        accessToken={accessToken!}
        onSelectTrack={handleSelectTrack}
        hasAvailableSlot={getNextAvailableSlot() !== null}
      />

      <SoundBoard
        pinnedSongs={pinnedSongs}
        currentTrackUri={playerState.currentTrackUri}
        onPlay={handlePlay}
        onToggleLoop={handleToggleLoop}
        onUnpin={unpinSong}
        onChangeColor={changeColor}
        onMoveSong={moveSong}
        getSongAtSlot={getSongAtSlot}
      />

      <NowPlaying
        trackName={playerState.currentTrackName}
        artist={playerState.currentArtist}
        albumArt={playerState.currentAlbumArt}
        position={playerState.position}
        duration={playerState.duration}
        paused={playerState.paused}
        onTogglePlay={togglePlay}
      />
    </div>
  );
}
