import React, { useMemo, useState } from 'react';
import { Check, Minus, Plus, Search, Trash2 } from 'lucide-react';
import type {
  CharacterDerivedStats,
  CharacterSheet,
  SelectedSkill,
  SkillAttribute,
  SkillDefinition,
  SkillDifficulty,
} from '../types/gurps';
import {
  calculateSkillLevel,
  getNextSkillPoints,
  getPrevSkillPoints,
} from '../utils/gurpsMath';

interface SkillsTabProps {
  catalog: SkillDefinition[];
  sheet: CharacterSheet;
  derived: CharacterDerivedStats;
  onAddSkill: (skillId: string) => void;
  onRemoveSkill: (skillId: string) => void;
  onChangeSkillPoints: (skillId: string, nextPoints: number) => void;
}

const DIFFICULTY_LABEL: Record<SkillDifficulty, string> = {
  E: 'Fácil',
  A: 'Média',
  H: 'Difícil',
  VH: 'Muito Difícil',
};

export const SkillsTab: React.FC<SkillsTabProps> = ({
  catalog,
  sheet,
  derived,
  onAddSkill,
  onRemoveSkill,
  onChangeSkillPoints,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [attrFilter, setAttrFilter] = useState<string>('Todos');

  const catalogMap = useMemo(() => new Map(catalog.map((s) => [s.id, s])), [catalog]);
  const selectedIds = useMemo(() => new Set(sheet.skills.map((s) => s.id)), [sheet.skills]);

  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(catalog.map((c) => c.category)))],
    [catalog]
  );

  const attributes: ('Todos' | SkillAttribute)[] = ['Todos', 'DX', 'IQ', 'HT', 'Per', 'Will', 'ST'];

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((s) => {
      const catOk = categoryFilter === 'Todas' || s.category === categoryFilter;
      const attrOk = attrFilter === 'Todos' || s.attribute === attrFilter;
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return catOk && attrOk && qOk;
    });
  }, [catalog, search, categoryFilter, attrFilter]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Skills Catalog */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 lg:col-span-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-100">
            Catálogo de Perícias (NT 8)
          </h2>
          <span className="font-mono text-xs text-zinc-400">
            {filteredCatalog.length} perícias
          </span>
        </div>

        <div className="mb-3 space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar perícia (ex: Pistola, Furtividade, Programação)..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200 focus:border-emerald-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={attrFilter}
              onChange={(e) => setAttrFilter(e.target.value)}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-200 focus:border-emerald-500 focus:outline-none"
            >
              {attributes.map((attr) => (
                <option key={attr} value={attr}>
                  {attr === 'Todos' ? 'Todos Atributos' : `Base: ${attr}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
          {filteredCatalog.map((skill) => {
            const isAdded = selectedIds.has(skill.id);
            return (
              <div
                key={skill.id}
                className={`flex items-start justify-between gap-3 rounded-lg border p-3 transition ${
                  isAdded
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : 'border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-zinc-100">{skill.name}</span>
                    <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-400">
                      {skill.attribute}/{DIFFICULTY_LABEL[skill.difficulty]}
                    </span>
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      Padrão: {skill.default}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{skill.description}</p>
                </div>

                <button
                  type="button"
                  disabled={isAdded}
                  onClick={() => onAddSkill(skill.id)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                    isAdded
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 cursor-default'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-300 cursor-pointer'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Na Ficha</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      <span>+1 pt</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right: Character Skills */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 lg:col-span-6">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">
              Perícias do Personagem
            </h2>
            <p className="text-xs text-zinc-400">
              Progressão de pontos: 1 → 2 → 4 → 8 → 12 (+4 pts/nível)
            </p>
          </div>
          <span className="rounded bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-400">
            {derived.skillsCost} pts
          </span>
        </div>

        <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
          {sheet.skills.map((selected: SelectedSkill) => {
            const def = catalogMap.get(selected.id);
            if (!def) return null;

            const calc = calculateSkillLevel(selected, def, sheet, {
              will: derived.secondaryValues.will,
              per: derived.secondaryValues.per,
            });
            const prevPts = getPrevSkillPoints(selected.pointsInvested);
            const nextPts = getNextSkillPoints(selected.pointsInvested);

            return (
              <div
                key={selected.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950 p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-zinc-100">
                      {def.name}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-400">
                    <span>
                      {def.attribute} ({DIFFICULTY_LABEL[def.difficulty]})
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-cyan-400">{calc.relativeLabel}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {/* NH Badge */}
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-center">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">
                      NH
                    </div>
                    <div className="font-mono text-base font-bold text-emerald-400">
                      {calc.nh}
                    </div>
                  </div>

                  {/* Points Controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={selected.pointsInvested <= 1}
                      onClick={() => onChangeSkillPoints(selected.id, prevPts)}
                      className="flex h-7 w-7 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      title="Reduzir investimento"
                    >
                      <Minus className="h-3 w-3" />
                    </button>

                    <div className="w-12 text-center font-mono text-xs font-bold text-zinc-100">
                      {selected.pointsInvested} pt{selected.pointsInvested > 1 ? 's' : ''}
                    </div>

                    <button
                      type="button"
                      onClick={() => onChangeSkillPoints(selected.id, nextPts)}
                      className="flex h-7 w-7 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-300 cursor-pointer"
                      title={`Investir +${nextPts - selected.pointsInvested} pt(s)`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveSkill(selected.id)}
                    className="rounded p-1.5 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                    title="Remover perícia"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {sheet.skills.length === 0 && (
            <div className="rounded-lg border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
              Adicione perícias do catálogo ao lado para calcular o NH automaticamente.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

