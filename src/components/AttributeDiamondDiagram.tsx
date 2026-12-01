import React from 'react';
import { Minus, Plus } from 'lucide-react';
import type { CharacterAttributes, CharacterDerivedStats } from '../types/gurps';

interface AttributeDiamondDiagramProps {
  attributes: CharacterAttributes;
  derived: CharacterDerivedStats;
  onChangeAttribute: (attr: keyof CharacterAttributes, delta: number) => void;
  detailed?: boolean;
}

interface AttrNodeConfig {
  key: keyof CharacterAttributes;
  sigla: string;
  name: string;
  costRule: string;
  posClass: string;
  accentText: string;
}

const ATTR_NODES: AttrNodeConfig[] = [
  {
    key: 'st',
    sigla: 'ST',
    name: 'Força',
    costRule: '±10 pts/nível',
    posClass: 'left-1/2 top-[16%] -translate-x-1/2 -translate-y-1/2',
    accentText: 'text-emerald-400',
  },
  {
    key: 'dx',
    sigla: 'DX',
    name: 'Destreza',
    costRule: '±20 pts/nível',
    posClass: 'left-[82%] top-1/2 -translate-x-1/2 -translate-y-1/2',
    accentText: 'text-cyan-400',
  },
  {
    key: 'ht',
    sigla: 'HT',
    name: 'Vitalidade',
    costRule: '±10 pts/nível',
    posClass: 'left-1/2 top-[84%] -translate-x-1/2 -translate-y-1/2',
    accentText: 'text-emerald-400',
  },
  {
    key: 'iq',
    sigla: 'IQ',
    name: 'Inteligência',
    costRule: '±20 pts/nível',
    posClass: 'left-[18%] top-1/2 -translate-x-1/2 -translate-y-1/2',
    accentText: 'text-cyan-400',
  },
];

export const AttributeDiamondDiagram: React.FC<AttributeDiamondDiagramProps> = ({
  attributes,
  derived,
  onChangeAttribute,
  detailed = false,
}) => {
  const minAttr = 5;
  const maxAttr = 20;

  const renderNodeCard = (node: AttrNodeConfig, compactPosition = false) => {
    const value = attributes[node.key];
    const cost = derived.attributeCosts[node.key];
    const costLabel = cost >= 0 ? `+${cost}` : `${cost}`;

    return (
      <div
        key={node.key}
        className={`rounded-xl border border-zinc-700/80 bg-zinc-950/95 p-2.5 shadow-lg shadow-black/50 backdrop-blur-sm transition hover:border-emerald-500/40 ${
          compactPosition ? '' : 'w-36 sm:w-40'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <div className="min-w-0">
            <span className={`font-mono text-xs font-bold ${node.accentText}`}>
              {node.sigla}
            </span>
            <span className="ml-1.5 text-[11px] font-medium text-zinc-300 truncate">
              {node.name}
            </span>
          </div>
          <span
            className={`font-mono text-[10px] font-semibold ${
              cost > 0
                ? 'text-emerald-400'
                : cost < 0
                  ? 'text-amber-400'
                  : 'text-zinc-500'
            }`}
          >
            {costLabel}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-1.5">
          <button
            type="button"
            disabled={value <= minAttr}
            onClick={() => onChangeAttribute(node.key, -1)}
            aria-label={`Diminuir ${node.sigla}`}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>

          <div className="font-mono text-xl font-extrabold tracking-tight text-white">
            {value}
          </div>

          <button
            type="button"
            disabled={value >= maxAttr}
            onClick={() => onChangeAttribute(node.key, 1)}
            aria-label={`Aumentar ${node.sigla}`}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:border-emerald-500/60 hover:bg-emerald-500/15 hover:text-emerald-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {detailed && (
          <div className="mt-1.5 text-center font-mono text-[10px] text-zinc-500">
            {node.costRule}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* Mobile fallback (< sm): clean 2x2 grid */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {ATTR_NODES.map((node) => renderNodeCard(node, true))}
      </div>

      {/* Desktop/Tablet Tactical Geometric Diamond/Pentagon Diagram (sm+) */}
      <div
        className={`relative hidden w-full select-none sm:block ${
          detailed ? 'h-[380px]' : 'h-[340px]'
        }`}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Outer subtle pentagon/octagon tactical frame */}
          <polygon
            points="50,8 78,24 90,50 78,76 50,92 22,76 10,50 22,24"
            fill="none"
            stroke="#27272a"
            strokeWidth="0.4"
            strokeDasharray="1.5 1.5"
          />
          {/* Inner diamond connecting ST - DX - HT - IQ */}
          <polygon
            points="50,16 82,50 50,84 18,50"
            fill="rgba(16, 185, 129, 0.03)"
            stroke="rgba(16, 185, 129, 0.28)"
            strokeWidth="0.55"
          />
          {/* Radial lines to center core */}
          <line x1="50" y1="50" x2="50" y2="16" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="0.6" />
          <line x1="50" y1="50" x2="82" y2="50" stroke="rgba(6, 182, 212, 0.4)" strokeWidth="0.6" />
          <line x1="50" y1="50" x2="50" y2="84" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="0.6" />
          <line x1="50" y1="50" x2="18" y2="50" stroke="rgba(6, 182, 212, 0.4)" strokeWidth="0.6" />
        </svg>

        {/* Central Hub Core */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-emerald-500/40 bg-zinc-950/95 shadow-[0_0_24px_rgba(16,185,129,0.16)]">
          <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-zinc-400">
            Atributos
          </span>
          <span className="mt-0.5 font-mono text-xs font-bold text-cyan-400">
            {derived.attributeCosts.total >= 0
              ? `+${derived.attributeCosts.total}`
              : derived.attributeCosts.total}{' '}
            pts
          </span>
        </div>

        {/* 4 Attribute Vertices */}
        {ATTR_NODES.map((node) => (
          <div key={node.key} className={`absolute z-20 ${node.posClass}`}>
            {renderNodeCard(node)}
          </div>
        ))}
      </div>
    </div>
  );
};
