import { useState } from 'react';
import type { Player, TurnEntry } from '../hooks/usePlayers';
import RollInput from './RollInput';

interface Props {
  player: Player;
  entries: TurnEntry[];
  onAddEntry: (entry: TurnEntry) => void;
  onRemove: () => void;
}

const ACTIONS = [
  { label: 'Attack', needsRoll: true, rollLabel: 'Attack roll', rollStat: 'str' as const, needsDamage: true },
  { label: 'Cast Spell', needsRoll: true, rollLabel: 'Spell attack', rollStat: 'int' as const, needsDamage: false },
  { label: 'Dodge', needsRoll: false },
  { label: 'Dash', needsRoll: false },
  { label: 'Use Item', needsRoll: false },
  { label: 'Other', needsRoll: false, freeText: true },
];

type RollPhase = 'action' | 'attack-roll' | 'damage-roll' | 'free-text';

interface PendingAction {
  action: typeof ACTIONS[number];
  attackRoll?: number;
  damageRoll?: number;
  freeText?: string;
}

const STAT_LABELS: (keyof Player['stats'])[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export default function PlayerCard({ player, entries, onAddEntry, onRemove }: Props) {
  const [phase, setPhase] = useState<RollPhase>('action');
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [freeText, setFreeText] = useState('');

  const handleActionClick = (action: typeof ACTIONS[number]) => {
    if (action.freeText) {
      setPending({ action });
      setPhase('free-text');
      return;
    }

    if (action.needsRoll) {
      setPending({ action });
      setPhase('attack-roll');
      return;
    }

    // No roll needed — record immediately
    onAddEntry({
      playerId: player.id,
      action: action.label,
      rolls: [],
      timestamp: Date.now(),
    });
  };

  const handleAttackRollConfirm = (value: number) => {
    if (!pending) return;

    if (pending.action.needsDamage) {
      setPending({ ...pending, attackRoll: value });
      setPhase('damage-roll');
    } else {
      onAddEntry({
        playerId: player.id,
        action: pending.action.label,
        rolls: [{ label: pending.action.rollLabel!, value }],
        timestamp: Date.now(),
      });
      setPending(null);
      setPhase('action');
    }
  };

  const handleDamageRollConfirm = (value: number) => {
    if (!pending) return;

    onAddEntry({
      playerId: player.id,
      action: pending.action.label,
      rolls: [
        { label: 'attack', value: pending.attackRoll! },
        { label: 'damage', value },
      ],
      timestamp: Date.now(),
    });
    setPending(null);
    setPhase('action');
  };

  const handleFreeTextSubmit = () => {
    if (!freeText.trim()) return;

    setPending({ action: ACTIONS.find(a => a.label === 'Other')!, freeText: freeText.trim() });
    // Go to roll phase — creative actions often need a roll
    setPhase('attack-roll');
  };

  const handleFreeTextRollConfirm = (value: number) => {
    onAddEntry({
      playerId: player.id,
      action: 'Other',
      rolls: [{ label: 'check', value }],
      freeText: pending?.freeText ?? freeText.trim(),
      timestamp: Date.now(),
    });
    setPending(null);
    setFreeText('');
    setPhase('action');
  };

  const handleFreeTextNoRoll = () => {
    onAddEntry({
      playerId: player.id,
      action: 'Other',
      rolls: [],
      freeText: pending?.freeText ?? freeText.trim(),
      timestamp: Date.now(),
    });
    setPending(null);
    setFreeText('');
    setPhase('action');
  };

  const handleCancel = () => {
    setPending(null);
    setFreeText('');
    setPhase('action');
  };

  const getModifier = (stat: keyof Player['stats']) => player.stats[stat];

  return (
    <div className="bg-gray-800 rounded-xl p-3 w-64 flex-shrink-0 flex flex-col gap-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">{player.name}</h3>
          <p className="text-xs text-gray-400">{player.class}</p>
        </div>
        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-colors text-xs"
          title="Remove player"
        >
          ✕
        </button>
      </div>

      {/* Stats bar */}
      <div className="flex gap-1.5 flex-wrap">
        {STAT_LABELS.map(stat => (
          <span key={stat} className="text-[10px] bg-gray-700 rounded px-1.5 py-0.5 text-gray-300">
            <span className="uppercase text-gray-500">{stat}</span>{' '}
            <span className={player.stats[stat] >= 0 ? 'text-green-400' : 'text-red-400'}>
              {player.stats[stat] >= 0 ? '+' : ''}{player.stats[stat]}
            </span>
          </span>
        ))}
      </div>

      {/* Action buttons or roll input */}
      {phase === 'action' && (
        <div className="flex flex-wrap gap-1">
          {ACTIONS.map(action => (
            <button
              key={action.label}
              onClick={() => handleActionClick(action)}
              className="text-xs px-2 py-1 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 hover:text-white transition-colors"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      {phase === 'attack-roll' && pending && (
        <RollInput
          label={pending.freeText ? `Roll for: "${pending.freeText}"` : (pending.action.rollLabel ?? 'Roll')}
          modifier={pending.action.rollStat ? getModifier(pending.action.rollStat) : undefined}
          modifierLabel={pending.action.rollStat?.toUpperCase()}
          onConfirm={pending.freeText ? handleFreeTextRollConfirm : handleAttackRollConfirm}
          onCancel={handleCancel}
        />
      )}

      {phase === 'damage-roll' && (
        <RollInput
          label="Damage roll"
          onConfirm={handleDamageRollConfirm}
          onCancel={handleCancel}
        />
      )}

      {phase === 'free-text' && (
        <div className="space-y-1.5">
          <textarea
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            placeholder="Describe the action..."
            rows={2}
            className="w-full bg-gray-700 text-white text-xs rounded px-2 py-1.5 outline-none focus:ring-1 focus:ring-blue-500 resize-none"
            autoFocus
          />
          <div className="flex gap-1">
            <button
              onClick={handleFreeTextSubmit}
              disabled={!freeText.trim()}
              className="text-xs px-2 py-1 bg-blue-600 text-white rounded disabled:opacity-30 hover:bg-blue-500 transition-colors"
            >
              Needs Roll
            </button>
            <button
              onClick={handleFreeTextNoRoll}
              disabled={!freeText.trim()}
              className="text-xs px-2 py-1 bg-gray-600 text-white rounded disabled:opacity-30 hover:bg-gray-500 transition-colors"
            >
              No Roll
            </button>
            <button
              onClick={handleCancel}
              className="text-xs px-2 py-1 text-gray-500 hover:text-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Turn log entries */}
      {entries.length > 0 && (
        <div className="border-t border-gray-700 pt-1.5 space-y-1">
          {entries.map((entry, i) => (
            <div key={i} className="text-xs text-gray-400">
              <span className="text-gray-300">{entry.freeText ? `"${entry.freeText}"` : entry.action}</span>
              {entry.rolls.length > 0 && (
                <span className="text-gray-500">
                  {' '}({entry.rolls.map(r => `${r.label}: ${r.value}`).join(', ')})
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
