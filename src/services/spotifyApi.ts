import type { SpotifyTrack } from '../types/spotify';

const BASE = 'https://api.spotify.com/v1';

async function apiFetch(url: string, token: string, options: RequestInit = {}): Promise<Response> {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`Spotify API error: ${response.status} ${response.statusText}`);
  }
  return response;
}

export async function searchTracks(query: string, token: string): Promise<SpotifyTrack[]> {
  const params = new URLSearchParams({ q: query, type: 'track', limit: '10' });
  const response = await apiFetch(`${BASE}/search?${params}`, token);
  const data = await response.json();

  return data.tracks.items.map((item: any) => ({
    id: item.id,
    uri: item.uri,
    name: item.name,
    artist: item.artists.map((a: any) => a.name).join(', '),
    albumArt: item.album.images[1]?.url ?? item.album.images[0]?.url ?? '',
    durationMs: item.duration_ms,
  }));
}

export async function playTrack(uri: string, deviceId: string, token: string): Promise<void> {
  await apiFetch(`${BASE}/me/player/play?device_id=${deviceId}`, token, {
    method: 'PUT',
    body: JSON.stringify({ uris: [uri] }),
  });
}

export async function setRepeatMode(state: 'track' | 'off', deviceId: string, token: string): Promise<void> {
  await apiFetch(`${BASE}/me/player/repeat?state=${state}&device_id=${deviceId}`, token, {
    method: 'PUT',
  });
}

export async function getUserProfile(token: string): Promise<{ product: string; display_name: string }> {
  const response = await apiFetch(`${BASE}/me`, token);
  return response.json();
}
