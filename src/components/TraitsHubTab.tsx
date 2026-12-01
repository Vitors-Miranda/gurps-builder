import React, { useState } from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import type { SelectedTrait, TraitDefinition } from '../types/gurps';
import { TraitsPanel } from './TraitsPanel';

interface TraitsHubTabProps {
  advantagesCatalog: TraitDefinition[];
  disadvantagesCatalog: TraitDefinition[];
  advantages: SelectedTrait[];
  disadvantages: SelectedTrait[];
  advantagesCost: number;
  disadvantagesCost: number;
  quirksCost: number;
  onAdd: (key: 'advantages' | 'disadvantages', trait: TraitDefinition) => void;
  onRemove: (key: 'advantages' | 'disadvantages', id: string) => void;
  onUpdateLevel: (key: 'advantages' | 'disadvantages', id: string, delta: number) => void;
  onUpdateNote: (key: 'advantages' | 'disadvantages', id: string, note: string) => void;
}

export const TraitsHubTab: React.FC<TraitsHubTabProps> = ({
  advantagesCatalog,
  disadvantagesCatalog,
  advantages,
  disadvantages,
  advantagesCost,
  disadvantagesCost,
  quirksCost,
  onAdd,
  onRemove,
  onUpdateLevel,
  onUpdateNote,
}) => {
  const [subMode, setSubMode] = useState<'advantages' | 'disadvantages'>('advantages');

  return (
    <div className="space-y-4">
      {/* Clean Sub-tab Switcher with Point & Count Badges */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 p-2">
        <button
          type="button"
          onClick={() => setSubMode('advantages')}
          className={`flex flex-1 min-w-[200px] items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
            subMode === 'advantages'
              ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
              : 'border-transparent bg-zinc-950/60 text-zinc-400 hover:border-zinc-800 hover:text-zinc-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span>Vantagens</span>
          </span>
          <span className="font-mono text-[11px]">
            {advantages.length} selec. • +{advantagesCost} pts
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubMode('disadvantages')}
          className={`flex flex-1 min-w-[200px] items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
            subMode === 'disadvantages'
              ? 'border-amber-500/45 bg-amber-500/15 text-amber-300'
              : 'border-transparent bg-zinc-950/60 text-zinc-400 hover:border-zinc-800 hover:text-zinc-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            <span>Desvantagens & Peculiaridades</span>
          </span>
          <span className="font-mono text-[11px]">
            {disadvantages.length} selec. • {disadvantagesCost} /{' '}
            {CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS} pts
          </span>
        </button>
      </div>

      {subMode === 'advantages' ? (
        <TraitsPanel
          mode="advantages"
          catalog={advantagesCatalog}
          selected={advantages}
          onAdd={(trait) => onAdd('advantages', trait)}
          onRemove={(id) => onRemove('advantages', id)}
          onUpdateLevel={(id, delta) => onUpdateLevel('advantages', id, delta)}
          onUpdateNote={(id, note) => onUpdateNote('advantages', id, note)}
        />
      ) : (
        <TraitsPanel
          mode="disadvantages"
          catalog={disadvantagesCatalog}
          selected={disadvantages}
          totalDisadvantagesCost={disadvantagesCost}
          quirksCost={quirksCost}
          onAdd={(trait) => onAdd('disadvantages', trait)}
          onRemove={(id) => onRemove('disadvantages', id)}
          onUpdateLevel={(id, delta) => onUpdateLevel('disadvantages', id, delta)}
          onUpdateNote={(id, note) => onUpdateNote('disadvantages', id, note)}
        />
      )}
    </div>
  );
};
