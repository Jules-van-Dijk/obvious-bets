import { useState } from 'react';
import { eur } from '../lib/format';

const PRESETS = [1, 5, 10, 25, 50];

interface Props {
  value: number;
  balance: number;
  onChange: (n: number) => void;
}

export function StakeSelector({ value, balance, onChange }: Props) {
  const [custom, setCustom] = useState('');

  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {PRESETS.map((p) => {
          const disabled = p > balance;
          const active = value === p;
          return (
            <button
              key={p}
              disabled={disabled}
              onClick={() => {
                setCustom('');
                onChange(p);
              }}
              className="num rounded-xl py-3 text-sm font-semibold border transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                borderColor: active ? '#3DFFB0' : '#282C33',
                background: active ? 'rgba(61,255,176,0.12)' : '#1D2025',
                color: active ? '#3DFFB0' : '#EDEEF0',
              }}
            >
              €{p}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="flex-1 flex items-center rounded-xl border border-border bg-surface-2 px-3">
          <span className="num text-text-dim">€</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={balance}
            value={custom}
            placeholder="custom"
            onChange={(e) => {
              setCustom(e.target.value);
              const n = parseInt(e.target.value, 10);
              if (!Number.isNaN(n)) onChange(n);
            }}
            className="num w-full bg-transparent py-3 text-sm outline-none placeholder:text-text-faint"
          />
        </div>
        <button
          onClick={() => {
            setCustom(String(Math.floor(balance)));
            onChange(Math.floor(balance));
          }}
          className="num rounded-xl border border-border bg-surface-2 px-4 py-3 text-xs text-text-dim"
        >
          MAX
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-text-dim">
        <span>Staking now</span>
        <span className="num text-text font-semibold">{eur(value)}</span>
      </div>
    </div>
  );
}
