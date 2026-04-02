import { useState, useRef, useEffect } from 'react';

interface Props {
  label: string;
  modifier?: number;
  modifierLabel?: string;
  onConfirm: (value: number) => void;
  onCancel: () => void;
}

export default function RollInput({ label, modifier, modifierLabel, onConfirm, onCancel }: Props) {
  const [value, setValue] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const rawValue = parseInt(value) || 0;
  const total = modifier != null ? rawValue + modifier : rawValue;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value) {
      if (!confirmed) {
        setConfirmed(true);
      } else {
        onConfirm(total);
      }
    }
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <div className="bg-gray-800/90 rounded-lg p-2 space-y-1.5">
      <p className="text-xs text-gray-400">{label}</p>

      {!confirmed ? (
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Roll"
            className="w-16 bg-gray-700 text-white text-sm rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {modifier != null && value && (
            <span className="text-xs text-gray-400">
              + {modifier} {modifierLabel ?? ''} = <span className="text-white font-medium">{total}</span>
            </span>
          )}
          <button
            onClick={() => value && setConfirmed(true)}
            disabled={!value}
            className="text-xs px-2 py-1 bg-blue-600 text-white rounded disabled:opacity-30 hover:bg-blue-500 transition-colors"
          >
            OK
          </button>
          <button
            onClick={onCancel}
            className="text-xs px-2 py-1 text-gray-500 hover:text-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-sm text-white font-medium">
            {rawValue}{modifier != null ? ` + ${modifier} = ${total}` : ''}
          </span>
          <span className="text-xs text-gray-500">—</span>
          <button
            onClick={() => onConfirm(total)}
            className="text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-500 transition-colors"
          >
            Confirm
          </button>
          <button
            onClick={() => { setConfirmed(false); setValue(''); }}
            className="text-xs px-2 py-1 text-gray-500 hover:text-gray-300 transition-colors"
          >
            Redo
          </button>
        </div>
      )}
    </div>
  );
}
