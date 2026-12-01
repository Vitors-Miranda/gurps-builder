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
    posClass: 'left-1/2 top-[15%] sm:top-[16%] -translate-x-1/2 -translate-y-1/2',
    accentText: 'text-emerald-400',
  },
  {
    key: 'dx',
    sigla: 'DX',
    name: 'Destreza',
    costRule: '±20 pts/nível',
    posClass: 'left-[81%] sm:left-[82%] top-1/2 -translate-x-1/2 -translate-y-1/2',
    accentText: 'text-cyan-400',
  },
  {
    key: 'ht',
    sigla: 'HT',
    name: 'Vitalidade',
    costRule: '±10 pts/nível',
    posClass: 'left-1/2 top-[85%] sm:top-[84%] -translate-x-1/2 -translate-y-1/2',
    accentText: 'text-emerald-400',
  },
  {
    key: 'iq',
    sigla: 'IQ',
    name: 'Inteligência',
    costRule: '±20 pts/nível',
    posClass: 'left-[19%] sm:left-[18%] top-1/2 -translate-x-1/2 -translate-y-1/2',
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

  return (
    <div
      className={`relative w-full select-none ${
        detailed ? 'h-[295px] sm:h-[380px]' : 'h-[270px] sm:h-[340px]'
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
          strokeWidth="0.45"
          strokeDasharray="1.5 1.5"
        />
        {/* Inner diamond connecting ST - DX - HT - IQ */}
        <polygon
          points="50,15 82,50 50,85 18,50"
          fill="rgba(16, 185, 129, 0.03)"
          stroke="rgba(16, 185, 129, 0.28)"
          strokeWidth="0.55"
        />
        {/* Radial lines to center core */}
        <line x1="50" y1="50" x2="50" y2="15" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="0.6" />
        <line x1="50" y1="50" x2="82" y2="50" stroke="rgba(6, 182, 212, 0.4)" strokeWidth="0.6" />
        <line x1="50" y1="50" x2="50" y2="85" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="0.6" />
        <line x1="50" y1="50" x2="18" y2="50" stroke="rgba(6, 182, 212, 0.4)" strokeWidth="0.6" />
      </svg>

      {/* Central Hub Core */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-emerald-500/40 bg-zinc-950/95 shadow-[0_0_24px_rgba(16,185,129,0.16)] sm:h-20 sm:w-20">
        <span className="font-mono text-[7px] font-semibold uppercase tracking-wider text-zinc-400 sm:text-[9px] sm:tracking-widest">
          Atributos
        </span>
        <span className="mt-0.5 font-mono text-[10px] font-bold text-cyan-400 sm:text-xs">
          {derived.attributeCosts.total >= 0
            ? `+${derived.attributeCosts.total}`
            : derived.attributeCosts.total}{' '}
          pts
        </span>
      </div>

      {/* 4 Attribute Vertices (Diamond layout across both mobile and desktop) */}
      {ATTR_NODES.map((node) => {
        const value = attributes[node.key];
        const cost = derived.attributeCosts[node.key];
        const costLabel = cost >= 0 ? `+${cost}` : `${cost}`;

        return (
          <div key={node.key} className={`absolute z-20 ${node.posClass}`}>
            <div className="w-[108px] rounded-xl border border-zinc-700/80 bg-zinc-950/95 p-1.5 shadow-lg shadow-black/50 backdrop-blur-sm transition hover:border-emerald-500/40 sm:w-36 sm:p-2.5 md:w-40">
              <div className="flex items-center justify-between gap-1">
                <div className="flex min-w-0 items-baseline">
                  <span className={`font-mono text-[11px] font-bold sm:text-xs ${node.accentText}`}>
                    {node.sigla}
                  </span>
                  <span className="ml-1 truncate text-[9px] font-medium text-zinc-300 sm:ml-1.5 sm:text-[11px]">
                    {node.name}
                  </span>
                </div>
                <span
                  className={`shrink-0 font-mono text-[9px] font-semibold sm:text-[10px] ${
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

              <div className="mt-1 flex items-center justify-between gap-1 sm:mt-2 sm:gap-1.5">
                <button
                  type="button"
                  disabled={value <= minAttr}
                  onClick={() => onChangeAttribute(node.key, -1)}
                  aria-label={`Diminuir ${node.sigla}`}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800 disabled:opacity-30 sm:h-7 sm:w-7 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </button>

                <div className="font-mono text-base font-extrabold tracking-tight text-white sm:text-xl">
                  {value}
                </div>

                <button
                  type="button"
                  disabled={value >= maxAttr}
                  onClick={() => onChangeAttribute(node.key, 1)}
                  aria-label={`Aumentar ${node.sigla}`}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:border-emerald-500/60 hover:bg-emerald-500/15 hover:text-emerald-300 disabled:opacity-30 sm:h-7 sm:w-7 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </button>
              </div>

              {detailed && (
                <div className="mt-1 text-center font-mono text-[8px] text-zinc-500 sm:mt-1.5 sm:text-[10px]">
                  {node.costRule}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
