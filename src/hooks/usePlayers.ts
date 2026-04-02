import { useState, useCallback } from 'react';

export interface PlayerStats {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface Player {
  id: string;
  name: string;
  class: string;
  stats: PlayerStats;
  proficiencyBonus: number;
}

export interface TurnEntry {
  playerId: string;
  action: string;
  rolls: { label: string; value: number }[];
  freeText?: string;
  timestamp: number;
}

const STORAGE_KEY = 'soundboard:players';

function loadPlayers(): Player[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function savePlayers(players: Player[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
}

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>(loadPlayers);
  const [turnLog, setTurnLog] = useState<TurnEntry[]>([]);

  const addPlayer = useCallback((name: string, playerClass: string, stats: PlayerStats, proficiencyBonus: number) => {
    setPlayers(prev => {
      const next = [...prev, {
        id: crypto.randomUUID(),
        name,
        class: playerClass,
        stats,
        proficiencyBonus,
      }];
      savePlayers(next);
      return next;
    });
  }, []);

  const removePlayer = useCallback((id: string) => {
    setPlayers(prev => {
      const next = prev.filter(p => p.id !== id);
      savePlayers(next);
      return next;
    });
    setTurnLog(prev => prev.filter(e => e.playerId !== id));
  }, []);

  const addTurnEntry = useCallback((entry: TurnEntry) => {
    setTurnLog(prev => [...prev, entry]);
  }, []);

  const clearTurn = useCallback(() => {
    setTurnLog([]);
  }, []);

  const formatTurnLog = useCallback((log: TurnEntry[]): string => {
    if (log.length === 0) return '';

    const lines = log.map((entry, i) => {
      const player = players.find(p => p.id === entry.playerId);
      const name = player ? `${player.name} (${player.class})` : 'Unknown';

      let description = entry.action;
      if (entry.freeText) {
        description = `"${entry.freeText}"`;
      }

      const rollParts = entry.rolls.map(r => `${r.label}: ${r.value}`).join(', ');
      const rollStr = rollParts ? ` (${rollParts})` : '';

      return `${i + 1}. ${name}: ${description}${rollStr}`;
    });

    return `Turn actions:\n${lines.join('\n')}`;
  }, [players]);

  const submitTurn = useCallback((sendMessage: (text: string) => void) => {
    const formatted = formatTurnLog(turnLog);
    if (formatted) {
      sendMessage(formatted);
      setTurnLog([]);
    }
  }, [turnLog, formatTurnLog]);

  const getPlayerEntries = useCallback((playerId: string): TurnEntry[] => {
    return turnLog.filter(e => e.playerId === playerId);
  }, [turnLog]);

  return {
    players,
    turnLog,
    addPlayer,
    removePlayer,
    addTurnEntry,
    clearTurn,
    submitTurn,
    getPlayerEntries,
  };
}
