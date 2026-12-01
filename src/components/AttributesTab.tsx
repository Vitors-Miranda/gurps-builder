import React from 'react';
import { Activity, Minus, Plus, Shield, Swords, Weight } from 'lucide-react';
import type {
  CharacterAttributes,
  CharacterDerivedStats,
  SecondaryAdjustments,
} from '../types/gurps';
import { AttributeDiamondDiagram } from './AttributeDiamondDiagram';

interface AttributesTabProps {
  attributes: CharacterAttributes;
  derived: CharacterDerivedStats;
  onChangeAttribute: (attr: keyof CharacterAttributes, delta: number) => void;
  onChangeSecondary: (field: keyof SecondaryAdjustments, delta: number) => void;
}

export const AttributesTab: React.FC<AttributesTabProps> = ({
  attributes,
  derived,
  onChangeAttribute,
  onChangeSecondary,
}) => {
  const secondaryRows: {
    key: keyof SecondaryAdjustments;
    label: string;
    baseLabel: string;
    costRule: string;
    displayValue: string;
    cost: number;
    canDecrease: boolean;
  }[] = [
    {
      key: 'hpOffset',
      label: 'PV (Pontos de Vida)',
      baseLabel: `Base ST (${attributes.st})`,
      costRule: '±2 pts/nível',
      displayValue: `${derived.secondaryValues.hp}`,
      cost: derived.secondaryCosts.hp,
      canDecrease: derived.secondaryValues.hp > 1,
    },
    {
      key: 'willOffset',
      label: 'Vontade (Will)',
      baseLabel: `Base IQ (${attributes.iq})`,
      costRule: '±5 pts/nível',
      displayValue: `${derived.secondaryValues.will}`,
      cost: derived.secondaryCosts.will,
      canDecrease: derived.secondaryValues.will > 1,
    },
    {
      key: 'perOffset',
      label: 'Percepção (Per)',
      baseLabel: `Base IQ (${attributes.iq})`,
      costRule: '±5 pts/nível',
      displayValue: `${derived.secondaryValues.per}`,
      cost: derived.secondaryCosts.per,
      canDecrease: derived.secondaryValues.per > 1,
    },
    {
      key: 'fpOffset',
      label: 'PF (Pontos de Fadiga)',
      baseLabel: `Base HT (${attributes.ht})`,
      costRule: '±3 pts/nível',
      displayValue: `${derived.secondaryValues.fp}`,
      cost: derived.secondaryCosts.fp,
      canDecrease: derived.secondaryValues.fp > 1,
    },
    {
      key: 'basicSpeedSteps',
      label: 'Velocidade Básica',
      baseLabel: `Base (${((attributes.ht + attributes.dx) / 4).toFixed(2)})`,
      costRule: '±5 pts / 0.25',
      displayValue: derived.secondaryValues.basicSpeed.toFixed(2),
      cost: derived.secondaryCosts.basicSpeed,
      canDecrease: derived.secondaryValues.basicSpeed > 0.5,
    },
    {
      key: 'basicMoveOffset',
      label: 'Deslocamento Básico',
      baseLabel: `Base (${Math.floor(derived.secondaryValues.basicSpeed)} m/s)`,
      costRule: '±5 pts/nível',
      displayValue: `${derived.secondaryValues.basicMove}`,
      cost: derived.secondaryCosts.basicMove,
      canDecrease: derived.secondaryValues.basicMove > 1,
    },
  ];

  const encLevels = [
    { level: 0, name: 'Nenhuma (≤ 1×BL)', max: derived.basicLiftKg * 1, dodge: '-0', move: '×1.0' },
    { level: 1, name: 'Leve (≤ 2×BL)', max: derived.basicLiftKg * 2, dodge: '-1', move: '×0.8' },
    { level: 2, name: 'Média (≤ 3×BL)', max: derived.basicLiftKg * 3, dodge: '-2', move: '×0.6' },
    { level: 3, name: 'Pesada (≤ 6×BL)', max: derived.basicLiftKg * 6, dodge: '-3', move: '×0.4' },
    { level: 4, name: 'Muito Pesada (≤ 10×BL)', max: derived.basicLiftKg * 10, dodge: '-4', move: '×0.2' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Row: Tactical Diagram (Left) + Secondary Characteristics (Right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 sm:p-5 xl:col-span-6">
          <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-cyan-400" />
              <div>
                <h2 className="text-base font-semibold text-zinc-100">
                  Atributos Primários
                </h2>
                <p className="text-xs text-zinc-400">
                  Base 10 gratuita • ST/HT ±10 pts • DX/IQ ±20 pts
                </p>
              </div>
            </div>
            <span className="rounded bg-zinc-800 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-400">
              {derived.attributeCosts.total >= 0
                ? `+${derived.attributeCosts.total}`
                : derived.attributeCosts.total}{' '}
              pts
            </span>
          </div>

          <AttributeDiamondDiagram
            attributes={attributes}
            derived={derived}
            onChangeAttribute={onChangeAttribute}
            detailed
          />
        </section>

        {/* Secondary Characteristics */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-emerald-400" />
              <div>
                <h2 className="text-base font-semibold text-zinc-100">
                  Atributos Secundários
                </h2>
                <p className="text-xs text-zinc-400">
                  PV, Vontade, Percepção, PF, Velocidade e Deslocamento
                </p>
              </div>
            </div>
            <span className="rounded bg-zinc-800 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
              {derived.secondaryCosts.total >= 0
                ? `+${derived.secondaryCosts.total}`
                : derived.secondaryCosts.total}{' '}
              pts
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {secondaryRows.map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/75 px-3 py-2.5"
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate text-xs font-semibold text-zinc-100">
                    {row.label}
                  </div>
                  <div className="font-mono text-[10px] text-zinc-500">
                    {row.baseLabel} • {row.costRule}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={!row.canDecrease}
                    onClick={() => onChangeSecondary(row.key, -1)}
                    aria-label={`Diminuir ${row.label}`}
                    className="flex h-7 w-7 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="h-3 w-3" />
                  </button>

                  <div className="w-12 text-center">
                    <div className="font-mono text-sm font-bold text-zinc-100">
                      {row.displayValue}
                    </div>
                    <div
                      className={`font-mono text-[10px] ${
                        row.cost > 0
                          ? 'text-emerald-400'
                          : row.cost < 0
                            ? 'text-amber-400'
                            : 'text-zinc-500'
                      }`}
                    >
                      {row.cost >= 0 ? `+${row.cost}` : row.cost}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChangeSecondary(row.key, 1)}
                    aria-label={`Aumentar ${row.label}`}
                    className="flex h-7 w-7 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:border-emerald-500/60 hover:bg-emerald-500/15 hover:text-emerald-300 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Computed Capabilities & Encumbrance Matrix */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="mb-4 flex items-center gap-2 border-b border-zinc-800 pb-3">
          <Swords className="h-5 w-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-zinc-100">
            Capacidades Calculadas & Níveis de Carga
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* 4 Metric Cards */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-6">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Dano Base (Thr / Sw)
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-cyan-400">
                {derived.damage.thrust} <span className="text-zinc-600">/</span>{' '}
                {derived.damage.swing}
              </div>
              <div className="mt-0.5 text-[11px] text-zinc-500">
                Estocada (Thr) / Balanço (Sw)
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Esquiva Atual
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-emerald-400">
                {derived.encumbrance.isOverloaded ? '0 (Imóvel)' : derived.currentDodge}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                Base {derived.baseDodge}
                {derived.combatReflexesBonus > 0 ? ' +1 Ref' : ''}
                {derived.encumbrance.dodgePenalty > 0
                  ? ` -${derived.encumbrance.dodgePenalty} Carga`
                  : ''}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Base de Carga (BL)
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-zinc-100">
                {derived.basicLiftKg.toFixed(1)} kg
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                {derived.basicLiftLbs} lbs • ST²/5
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Deslocamento Real
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-zinc-100">
                {derived.currentMove}{' '}
                <span className="text-xs font-normal text-zinc-400">m/turno</span>
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                Carga: {derived.encumbrance.label}
              </div>
            </div>
          </div>

          {/* Quick Encumbrance Table */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 lg:col-span-6">
            <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-zinc-300">
              <span className="flex items-center gap-1.5">
                <Weight className="h-3.5 w-3.5 text-cyan-400" />
                <span>Tabela Rápida de Carga</span>
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                Equipado: {derived.carriedWeightKg.toFixed(1)} kg
              </span>
            </div>
            <div className="space-y-1.5">
              {encLevels.map((row) => {
                const isCurrent = derived.encumbrance.level === row.level;
                return (
                  <div
                    key={row.level}
                    className={`flex items-center justify-between rounded px-2.5 py-1.5 font-mono text-xs ${
                      isCurrent
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-semibold'
                        : 'text-zinc-400'
                    }`}
                  >
                    <span>{row.name}</span>
                    <span>
                      até {row.max.toFixed(1)} kg | Esq {row.dodge} | Desl {row.move}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
