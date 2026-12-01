import React, { useMemo } from 'react';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Minus,
  Plus,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { CATALOGS } from '../data/catalog';
import type {
  CharacterAttributes,
  CharacterDerivedStats,
  CharacterSheet,
  SecondaryAdjustments,
} from '../types/gurps';
import {
  calculateSkillLevel,
  calculateTraitCost,
  formatCurrency,
} from '../utils/gurpsMath';
import { AttributeDiamondDiagram } from './AttributeDiamondDiagram';
import type { ActiveTab } from './Sidebar';

interface OverviewTabProps {
  sheet: CharacterSheet;
  derived: CharacterDerivedStats;
  onChangeAttribute: (attr: keyof CharacterAttributes, delta: number) => void;
  onChangeSecondary: (field: keyof SecondaryAdjustments, delta: number) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

const MELEE_SKILL_IDS = new Set([
  'skl_carate',
  'skl_judo',
  'skl_briga',
  'skl_espada_curta',
  'skl_faca',
]);

export const OverviewTab: React.FC<OverviewTabProps> = ({
  sheet,
  derived,
  onChangeAttribute,
  onChangeSecondary,
  onNavigateTab,
}) => {
  const primaryMelee = sheet.primaryMeleeWeaponId
    ? CATALOGS.weaponsMap.get(sheet.primaryMeleeWeaponId)
    : undefined;

  const calculatedSkills = useMemo(() => {
    return sheet.skills
      .map((sk) => {
        const def = CATALOGS.skillsMap.get(sk.id);
        if (!def) return null;
        const calc = calculateSkillLevel(sk, def, sheet, {
          will: derived.secondaryValues.will,
          per: derived.secondaryValues.per,
        });
        return { sk, def, calc };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [sheet, derived.secondaryValues.will, derived.secondaryValues.per]);

  const parryInfo = useMemo(() => {
    let bestMeleeNh = sheet.attributes.dx; // Default Briga / unarmed base
    for (const entry of calculatedSkills) {
      if (MELEE_SKILL_IDS.has(entry.def.id) && entry.calc.nh > bestMeleeNh) {
        bestMeleeNh = entry.calc.nh;
      }
    }
    const baseParry = Math.floor(bestMeleeNh / 2) + 3 + derived.combatReflexesBonus;
    let weaponMod = 0;
    let unbalanced = false;
    if (primaryMelee?.parry) {
      unbalanced = primaryMelee.parry.includes('U');
      const numericMod = parseInt(primaryMelee.parry.replace(/[^\d-]/g, ''), 10);
      if (Number.isFinite(numericMod)) weaponMod = numericMod;
    }
    return {
      value: Math.max(1, baseParry + weaponMod),
      unbalanced,
      weaponName: primaryMelee?.name ?? 'Desarmado',
    };
  }, [calculatedSkills, sheet.attributes.dx, derived.combatReflexesBonus, primaryMelee]);

  const secondaryCompactCards: {
    key: keyof SecondaryAdjustments;
    label: string;
    value: number;
    accent: string;
  }[] = [
    {
      key: 'hpOffset',
      label: 'PV',
      value: derived.secondaryValues.hp,
      accent: 'text-rose-400',
    },
    {
      key: 'willOffset',
      label: 'Vontade',
      value: derived.secondaryValues.will,
      accent: 'text-cyan-400',
    },
    {
      key: 'perOffset',
      label: 'Percepção',
      value: derived.secondaryValues.per,
      accent: 'text-emerald-400',
    },
    {
      key: 'fpOffset',
      label: 'PF',
      value: derived.secondaryValues.fp,
      accent: 'text-amber-400',
    },
  ];

  const featuredSkills = calculatedSkills.slice(0, 8);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Left Column (~70%): Attributes Diamond + Secondary Mini-Cards + Featured Skills */}
      <div className="space-y-5 xl:col-span-8">
        {/* Attributes Diagram Card */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-3 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-100">
                Atributos Principais & Secundários
              </h2>
              <p className="text-xs text-zinc-400">
                Ajuste rápido direto nos vértices táticos
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('attributes')}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition hover:border-cyan-500/50 hover:bg-cyan-500/10 cursor-pointer"
            >
              <span>Detalhes & Carga</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <AttributeDiamondDiagram
            attributes={sheet.attributes}
            derived={derived}
            onChangeAttribute={onChangeAttribute}
          />

          {/* 4 Compact Secondary Blocks (PV, Vontade, Percepção, PF) */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {secondaryCompactCards.map((sec) => (
              <div
                key={sec.key}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/90 px-3 py-2"
              >
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {sec.label}
                  </div>
                  <div className={`font-mono text-lg font-bold ${sec.accent}`}>
                    {sec.value}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => onChangeSecondary(sec.key, 1)}
                    aria-label={`Aumentar ${sec.label}`}
                    className="flex h-5 w-5 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={sec.value <= 1}
                    onClick={() => onChangeSecondary(sec.key, -1)}
                    aria-label={`Diminuir ${sec.label}`}
                    className="flex h-5 w-5 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Skills Card */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-100">
                Perícias em Destaque
              </h2>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                {calculatedSkills.length} • {derived.skillsCost} pts
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('skills')}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20 cursor-pointer"
            >
              <span>Gerenciar perícias</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {featuredSkills.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {featuredSkills.map(({ sk, def, calc }) => (
                <div
                  key={sk.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/75 px-3 py-2"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate text-xs font-medium text-zinc-100">
                      {def.name}
                    </div>
                    <div className="font-mono text-[10px] text-zinc-500">
                      Base {def.attribute}/{def.difficulty} • {sk.pointsInvested} pt
                    </div>
                  </div>
                  <div className="shrink-0 rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
                    NH {calc.nh}
                  </div>
                </div>
              ))}
              {calculatedSkills.length > featuredSkills.length && (
                <div className="sm:col-span-2 text-right font-mono text-[11px] text-zinc-500">
                  +{calculatedSkills.length - featuredSkills.length} perícias adicionais na aba Perícias
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/50 px-4 py-6 text-center">
              <p className="text-xs text-zinc-400">
                Nenhuma perícia adquirida até o momento.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Right Column (~30%): Combat & Mobility + Main Traits & Budget/Load */}
      <div className="space-y-5 xl:col-span-4">
        {/* Combat & Mobility Card (Dark/Emerald Highlight) */}
        <section className="rounded-xl border border-emerald-500/35 bg-gradient-to-b from-emerald-950/35 via-zinc-900 to-zinc-900 p-5 shadow-lg shadow-emerald-950/20">
          <div className="mb-4 flex items-center gap-2 border-b border-emerald-500/20 pb-3">
            <Swords className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-200">
              Combate & Mobilidade
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-emerald-500/25 bg-zinc-950/85 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Esquiva
              </div>
              <div className="mt-1 font-mono text-xl font-extrabold text-emerald-400">
                {derived.encumbrance.isOverloaded ? '0' : derived.currentDodge}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                Base {derived.baseDodge}
                {derived.combatReflexesBonus > 0 ? ' +1 Ref' : ''}
                {derived.encumbrance.dodgePenalty > 0
                  ? ` -${derived.encumbrance.dodgePenalty} Carga`
                  : ''}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950/85 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Aparar / Bloqueio
              </div>
              <div className="mt-1 font-mono text-xl font-extrabold text-cyan-400">
                {parryInfo.value}
                {parryInfo.unbalanced ? 'U' : ''} <span className="text-sm text-zinc-600">/ —</span>
              </div>
              <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-500">
                {parryInfo.weaponName}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950/85 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Deslocamento Real
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-zinc-100">
                {derived.currentMove}{' '}
                <span className="text-[11px] font-normal text-zinc-400">m/turno</span>
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                Básico {derived.secondaryValues.basicMove} m
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950/85 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Dano Base (Thr / Sw)
              </div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-300">
                {derived.damage.thrust} <span className="text-zinc-600">/</span>{' '}
                {derived.damage.swing}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                Estocada / Balanço
              </div>
            </div>
          </div>
        </section>

        {/* Main Traits + Encumbrance & Balance Card */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-100">
                Traços Principais
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('traits')}
              className="text-[11px] font-medium text-cyan-300 hover:underline cursor-pointer"
            >
              Editar
            </button>
          </div>

          {/* Advantages & Disadvantages compact tags */}
          <div className="space-y-2.5">
            {sheet.advantages.length === 0 && sheet.disadvantages.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Nenhuma vantagem ou desvantagem selecionada.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {sheet.advantages.map((adv) => {
                  const def = CATALOGS.advantagesMap.get(adv.id);
                  if (!def) return null;
                  const cost = calculateTraitCost(adv, def);
                  return (
                    <span
                      key={adv.id}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300"
                    >
                      <span>{def.name}</span>
                      <span className="font-mono text-[10px] text-emerald-400">
                        +{cost}
                      </span>
                    </span>
                  );
                })}
                {sheet.disadvantages.map((dis) => {
                  const def = CATALOGS.disadvantagesMap.get(dis.id);
                  if (!def) return null;
                  const cost = calculateTraitCost(dis, def);
                  return (
                    <span
                      key={dis.id}
                      className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300"
                    >
                      <span>{def.name}</span>
                      <span className="font-mono text-[10px] text-amber-400">
                        {cost}
                      </span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Load & Money Summary */}
          <div className="border-t border-zinc-800 pt-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <Backpack className="h-3.5 w-3.5 text-cyan-400" />
                <span>Saldo Restante</span>
              </span>
              <span
                className={`font-mono font-bold ${
                  derived.budgetExceeded ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {formatCurrency(derived.remainingMoney)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <Shield className="h-3.5 w-3.5 text-amber-400" />
                <span>Carga Equipada</span>
              </span>
              <span
                className={`font-mono font-semibold ${
                  derived.encumbrance.isOverloaded
                    ? 'text-rose-400'
                    : derived.encumbrance.level > 0
                      ? 'text-amber-300'
                      : 'text-cyan-300'
                }`}
              >
                {derived.carriedWeightKg.toFixed(1)} / {derived.basicLiftKg.toFixed(1)} kg (
                {derived.encumbrance.label})
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
