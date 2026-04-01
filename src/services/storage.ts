import type { TokenData, PinnedSong } from '../types/spotify';

const PREFIX = 'soundboard:';

function getItem<T>(key: string): T | null {
  const raw = localStorage.getItem(PREFIX + key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function setItem(key: string, value: unknown): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

function removeItem(key: string): void {
  localStorage.removeItem(PREFIX + key);
}

export function getTokenData(): TokenData | null {
  return getItem<TokenData>('tokens');
}

export function setTokenData(data: TokenData): void {
  setItem('tokens', data);
}

export function clearTokenData(): void {
  removeItem('tokens');
}

export function getClientId(): string | null {
  return localStorage.getItem(PREFIX + 'clientId');
}

export function setClientId(id: string): void {
  localStorage.setItem(PREFIX + 'clientId', id);
}

export function getPinnedSongs(): PinnedSong[] {
  return getItem<PinnedSong[]>('pins') ?? [];
}

export function setPinnedSongs(songs: PinnedSong[]): void {
  setItem('pins', songs);
}

export function getCodeVerifier(): string | null {
  return sessionStorage.getItem(PREFIX + 'code_verifier');
}

export function setCodeVerifier(verifier: string): void {
  sessionStorage.setItem(PREFIX + 'code_verifier', verifier);
}

export function getAuthState(): string | null {
  return sessionStorage.getItem(PREFIX + 'auth_state');
}

export function setAuthState(state: string): void {
  sessionStorage.setItem(PREFIX + 'auth_state', state);
}
