import { useState, useEffect, useCallback, useRef } from 'react';
import type { TokenData } from '../types/spotify';
import { exchangeCodeForToken, refreshAccessToken, validateAuthCallback } from '../services/auth';
import { getTokenData, setTokenData, clearTokenData, getClientId, setClientId as storeClientId } from '../services/storage';

export function useAuth() {
  const [tokenData, setTokenState] = useState<TokenData | null>(null);
  const [clientId, setClientIdState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const refreshTimer = useRef<number>();

  const scheduleRefresh = useCallback((data: TokenData, cId: string) => {
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    const refreshIn = data.expiresAt - Date.now() - 5 * 60 * 1000;
    if (refreshIn > 0) {
      refreshTimer.current = window.setTimeout(async () => {
        try {
          const newData = await refreshAccessToken(data.refreshToken, cId);
          setTokenData(newData);
          setTokenState(newData);
          scheduleRefresh(newData, cId);
        } catch {
          clearTokenData();
          setTokenState(null);
        }
      }, refreshIn);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const cId = getClientId();
      setClientIdState(cId);

      const callback = validateAuthCallback();
      if (callback && cId) {
        try {
          const data = await exchangeCodeForToken(callback.code, cId);
          setTokenData(data);
          setTokenState(data);
          scheduleRefresh(data, cId);
        } catch {
          // Invalid/expired code — clear URL and return to auth setup
        }
        window.history.replaceState({}, '', '/');
        setIsLoading(false);
        return;
      }

      const stored = getTokenData();
      if (stored && cId) {
        if (stored.expiresAt > Date.now()) {
          setTokenState(stored);
          scheduleRefresh(stored, cId);
        } else {
          try {
            const newData = await refreshAccessToken(stored.refreshToken, cId);
            setTokenData(newData);
            setTokenState(newData);
            scheduleRefresh(newData, cId);
          } catch {
            clearTokenData();
          }
        }
      }
      setIsLoading(false);
    };
    init();

    return () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    };
  }, [scheduleRefresh]);

  const setClientId = (id: string) => {
    storeClientId(id);
    setClientIdState(id);
  };

  const logout = () => {
    clearTokenData();
    setTokenState(null);
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
  };

  const getAccessToken = useCallback(async (): Promise<string> => {
    if (tokenData && tokenData.expiresAt > Date.now()) {
      return tokenData.accessToken;
    }
    const stored = getTokenData();
    if (stored && stored.expiresAt > Date.now()) {
      return stored.accessToken;
    }
    throw new Error('No valid token');
  }, [tokenData]);

  return {
    isAuthenticated: !!tokenData,
    accessToken: tokenData?.accessToken ?? null,
    clientId,
    setClientId,
    logout,
    isLoading,
    error,
    getAccessToken,
  };
}
