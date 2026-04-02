import { useState } from 'react';
import type { Player, PlayerStats, TurnEntry } from '../hooks/usePlayers';
import PlayerCard from './PlayerCard';

interface Props {
  players: Player[];
  turnLog: TurnEntry[];
  onAddPlayer: (name: string, playerClass: string, stats: PlayerStats, proficiencyBonus: number) => void;
  onRemovePlayer: (id: string) => void;
  onAddTurnEntry: (entry: TurnEntry) => void;
  onSubmitTurn: () => void;
  onClearTurn: () => void;
  getPlayerEntries: (playerId: string) => TurnEntry[];
}

const EMPTY_STATS: PlayerStats = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
const STAT_KEYS: (keyof PlayerStats)[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export default function PlayerPanel({
  players, turnLog, onAddPlayer, onRemovePlayer, onAddTurnEntry, onSubmitTurn, onClearTurn, getPlayerEntries,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [playerClass, setPlayerClass] = useState('');
  const [stats, setStats] = useState<PlayerStats>({ ...EMPTY_STATS });
  const [profBonus, setProfBonus] = useState(2);

  const handleSubmitPlayer = () => {
    if (!name.trim() || !playerClass.trim()) return;
    onAddPlayer(name.trim(), playerClass.trim(), stats, profBonus);
    setName('');
    setPlayerClass('');
    setStats({ ...EMPTY_STATS });
    setProfBonus(2);
    setShowForm(false);
  };

  const updateStat = (key: keyof PlayerStats, value: string) => {
    const num = parseInt(value);
    setStats(prev => ({ ...prev, [key]: isNaN(num) ? 0 : num }));
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-6">
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Players</h2>
        <div className="flex gap-2">
          {turnLog.length > 0 && (
            <>
              <button
                onClick={onClearTurn}
                className="text-xs px-2 py-1 text-gray-500 hover:text-gray-300 transition-colors"
              >
                Clear Turn
              </button>
              <button
                onClick={onSubmitTurn}
                className="text-xs px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors font-medium"
              >
                Submit Turn ({turnLog.length})
              </button>
            </>
          )}
        </div>
      </div>

      {/* Player cards — horizontal scroll */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {players.map(player => (
          <PlayerCard
            key={player.id}
            player={player}
            entries={getPlayerEntries(player.id)}
            onAddEntry={onAddTurnEntry}
            onRemove={() => onRemovePlayer(player.id)}
          />
        ))}

        {/* Add player card */}
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-64 flex-shrink-0 aspect-auto min-h-[120px] rounded-xl border-2 border-dashed border-gray-700 hover:border-gray-600 flex items-center justify-center transition-colors"
          >
            <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        ) : (
          <div className="w-64 flex-shrink-0 bg-gray-800 rounded-xl p-3 space-y-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Character name"
              className="w-full bg-gray-700 text-white text-sm rounded px-2 py-1.5 outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
            <input
              value={playerClass}
              onChange={(e) => setPlayerClass(e.target.value)}
              placeholder="Class (e.g. Ranger)"
              className="w-full bg-gray-700 text-white text-sm rounded px-2 py-1.5 outline-none focus:ring-1 focus:ring-blue-500"
            />

            {/* Stat modifiers */}
            <div className="grid grid-cols-3 gap-1.5">
              {STAT_KEYS.map(key => (
                <div key={key} className="flex items-center gap-1">
                  <label className="text-[10px] uppercase text-gray-500 w-7">{key}</label>
                  <input
                    type="number"
                    value={stats[key] || ''}
                    onChange={(e) => updateStat(key, e.target.value)}
                    placeholder="0"
                    className="w-full bg-gray-700 text-white text-xs rounded px-1.5 py-1 outline-none focus:ring-1 focus:ring-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              ))}
            </div>

            {/* Proficiency bonus */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">Prof. Bonus</label>
              <input
                type="number"
                value={profBonus}
                onChange={(e) => setProfBonus(parseInt(e.target.value) || 2)}
                className="w-12 bg-gray-700 text-white text-xs rounded px-1.5 py-1 outline-none focus:ring-1 focus:ring-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>

            <div className="flex gap-1">
              <button
                onClick={handleSubmitPlayer}
                disabled={!name.trim() || !playerClass.trim()}
                className="flex-1 text-xs py-1.5 bg-blue-600 text-white rounded disabled:opacity-30 hover:bg-blue-500 transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="text-xs px-3 py-1.5 text-gray-500 hover:text-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
