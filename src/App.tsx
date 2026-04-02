import { useCallback, useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useSpotifyPlayer } from './hooks/useSpotifyPlayer';
import { useSoundboard } from './hooks/useSoundboard';
import { useChat } from './hooks/useChat';
import { usePlayers } from './hooks/usePlayers';
import { playTrack, setRepeatMode } from './services/spotifyApi';
import AuthSetup from './components/AuthSetup';
import SearchBar from './components/SearchBar';
import SoundBoard from './components/SoundBoard';
import NowPlaying from './components/NowPlaying';
import ChatPanel from './components/ChatPanel';
import PlayerPanel from './components/PlayerPanel';
import type { SpotifyTrack } from './types/spotify';

export default function App() {
  const { isAuthenticated, accessToken, clientId, setClientId, logout, isLoading, error: authError, getAccessToken } = useAuth();
  const { deviceId, playerState, isReady, error: playerError, togglePlay, resume } = useSpotifyPlayer(getAccessToken, isAuthenticated);
  const { pinnedSongs, pinSong, unpinSong, toggleLoop, changeColor, moveSong, getNextAvailableSlot, getSongAtSlot } = useSoundboard();
  const { messages, isStreaming, error: chatError, sendMessage, clearChat } = useChat();
  const { players, turnLog, addPlayer, removePlayer, addTurnEntry, clearTurn, submitTurn, getPlayerEntries } = usePlayers();
  const [chatOpen, setChatOpen] = useState(true);

  const handlePlay = useCallback(async (slot: number) => {
    const song = getSongAtSlot(slot);
    if (!song || !deviceId || !accessToken) return;
    try {
      await playTrack(song.track.uri, deviceId, accessToken);
      await resume();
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

  const handleSubmitTurn = useCallback(() => {
    submitTurn(sendMessage);
  }, [submitTurn, sendMessage]);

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
    <div className="h-screen flex overflow-hidden">
      {/* Left column: soundboard + players */}
      <div className="flex-1 min-w-0 flex flex-col items-center px-4 pt-8 pb-24 overflow-y-auto">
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
            <button
              onClick={() => setChatOpen(!chatOpen)}
              className={`text-xs px-2 py-1 rounded transition-colors ${
                chatOpen ? 'bg-blue-600/20 text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Chat
            </button>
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

        <PlayerPanel
          players={players}
          turnLog={turnLog}
          onAddPlayer={addPlayer}
          onRemovePlayer={removePlayer}
          onAddTurnEntry={addTurnEntry}
          onSubmitTurn={handleSubmitTurn}
          onClearTurn={clearTurn}
          getPlayerEntries={getPlayerEntries}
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

      {/* Chat side panel */}
      {chatOpen && (
        <div className="w-96 flex-shrink-0">
          <ChatPanel
            messages={messages}
            isStreaming={isStreaming}
            error={chatError}
            onSendMessage={sendMessage}
            onClear={clearChat}
          />
        </div>
      )}
    </div>
  );
}
