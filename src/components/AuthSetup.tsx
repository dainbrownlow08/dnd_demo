import { useState } from 'react';
import { redirectToSpotifyAuth } from '../services/auth';

interface Props {
  onSetClientId: (id: string) => void;
  savedClientId: string | null;
}

export default function AuthSetup({ onSetClientId, savedClientId }: Props) {
  const [clientId, setClientId] = useState(savedClientId ?? '');
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    if (!clientId.trim()) return;
    setLoading(true);
    onSetClientId(clientId.trim());
    await redirectToSpotifyAuth(clientId.trim());
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl p-8 w-full max-w-md border border-gray-800">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🎵</div>
          <h1 className="text-2xl font-bold text-white mb-2">Soundboard</h1>
          <p className="text-gray-400 text-sm">Connect your Spotify account to get started</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Spotify Client ID</label>
            <input
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="Paste your Client ID here"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
              onKeyDown={(e) => e.key === 'Enter' && handleConnect()}
            />
          </div>

          <button
            onClick={handleConnect}
            disabled={!clientId.trim() || loading}
            className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? 'Connecting...' : 'Connect to Spotify'}
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
          <p className="text-xs text-gray-500 leading-relaxed">
            <strong className="text-gray-400">Setup:</strong> Go to{' '}
            <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener" className="text-green-400 hover:underline">
              developer.spotify.com/dashboard
            </a>
            , create an app, and add <code className="text-green-400 bg-gray-800 px-1 rounded">http://127.0.0.1:5173/callback</code> as a Redirect URI. Copy the Client ID here.
          </p>
        </div>
      </div>
    </div>
  );
}
