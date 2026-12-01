import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, Search, Trash2 } from 'lucide-react';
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
  const [mobileView, setMobileView] = useState<'catalog' | 'acquired'>('catalog');
  const [counterPulse, setCounterPulse] = useState(false);
  const prevCountRef = useRef(sheet.skills.length);

  useEffect(() => {
    if (sheet.skills.length > prevCountRef.current) {
      setCounterPulse(true);
      const timer = window.setTimeout(() => setCounterPulse(false), 650);
      prevCountRef.current = sheet.skills.length;
      return () => window.clearTimeout(timer);
    }
    prevCountRef.current = sheet.skills.length;
  }, [sheet.skills.length]);

  const catalogMap = useMemo(() => new Map(catalog.map((s) => [s.id, s])), [catalog]);
  const selectedSkillsMap = useMemo(
    () => new Map(sheet.skills.map((s) => [s.id, s])),
    [sheet.skills]
  );

  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(catalog.map((c) => c.category)))],
    [catalog]
  );

  const attributes: ('Todos' | SkillAttribute)[] = [
    'Todos',
    'DX',
    'IQ',
    'HT',
    'Per',
    'Will',
    'ST',
  ];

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
    <div className="space-y-3 lg:space-y-0">
      {/* Mobile Sticky Search + Segmented Control + Horizontal Category Filters (< lg) */}
      <div className="sticky top-[49px] z-20 -mx-3 space-y-2 border-b border-zinc-800/80 bg-zinc-950/95 px-3 py-2.5 backdrop-blur-md lg:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar perícia (ex: Pistola, Rastreamento)..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* Segmented Control: [ Catálogo ] | [ Adquiridas (X) ] */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => setMobileView('catalog')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mobileView === 'catalog'
                ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                : 'border border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Catálogo ({filteredCatalog.length})
          </button>

          <button
            type="button"
            onClick={() => setMobileView('acquired')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mobileView === 'acquired'
                ? 'border border-cyan-500/40 bg-cyan-500/20 text-cyan-200'
                : 'border border-transparent text-zinc-400 hover:text-zinc-200'
            } ${counterPulse ? 'ring-2 ring-emerald-400/70 bg-emerald-500/20 text-emerald-200' : ''}`}
          >
            <span>Adquiridas</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                sheet.skills.length > 0
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              {sheet.skills.length}
            </span>
          </button>
        </div>

        {mobileView === 'catalog' && (
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-0.5">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            <span className="text-zinc-700">|</span>
            {attributes.map((attr) => {
              const active = attrFilter === attr;
              return (
                <button
                  key={attr}
                  type="button"
                  onClick={() => setAttrFilter(attr)}
                  className={`shrink-0 rounded-full border px-2 py-1 font-mono text-[10px] font-semibold transition cursor-pointer ${
                    active
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400'
                  }`}
                >
                  {attr === 'Todos' ? 'Atrib: Todos' : `Base: ${attr}`}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Skills Catalog */}
        <section
          className={`rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 sm:p-4 lg:col-span-6 ${
            mobileView === 'catalog' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="mb-3 hidden items-center justify-between lg:flex">
            <h2 className="text-base font-semibold text-zinc-100">
              Catálogo de Perícias (NT 8)
            </h2>
            <span className="font-mono text-xs text-zinc-400">
              {filteredCatalog.length} perícias
            </span>
          </div>

          {/* Desktop Search & Filters */}
          <div className="mb-3 hidden space-y-2 lg:block">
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

          {/* Catalog Cards with Direct Inline Controls */}
          <div className="space-y-2 lg:max-h-[540px] lg:overflow-y-auto lg:pr-1">
            {filteredCatalog.map((skill) => {
              const selectedSkill = selectedSkillsMap.get(skill.id);
              const calc = selectedSkill
                ? calculateSkillLevel(selectedSkill, skill, sheet, {
                    will: derived.secondaryValues.will,
                    per: derived.secondaryValues.per,
                  })
                : null;

              return (
                <div
                  key={skill.id}
                  className={`flex flex-col gap-2.5 rounded-lg border p-3 transition sm:flex-row sm:items-start sm:justify-between ${
                    selectedSkill
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-zinc-100">
                        {skill.name}
                      </span>
                      <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-400">
                        {skill.attribute}/{DIFFICULTY_LABEL[skill.difficulty]}
                      </span>
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                        Padrão: {skill.default}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{skill.description}</p>
                  </div>

                  {selectedSkill && calc ? (
                    <div className="flex shrink-0 items-center justify-end gap-1.5 self-end sm:self-start">
                      <div className="flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-zinc-900 p-1">
                        <button
                          type="button"
                          disabled={selectedSkill.pointsInvested <= 1}
                          onClick={() =>
                            onChangeSkillPoints(
                              skill.id,
                              getPrevSkillPoints(selectedSkill.pointsInvested)
                            )
                          }
                          aria-label={`Diminuir pontos de ${skill.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded bg-zinc-950 text-zinc-300 hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Minus className="h-3 w-3" />
                        </button>

                        <div className="px-1.5 text-center font-mono text-[10px] leading-tight">
                          <div className="font-bold text-emerald-300">NH {calc.nh}</div>
                          <div className="text-zinc-400">
                            {selectedSkill.pointsInvested} pt
                            {selectedSkill.pointsInvested > 1 ? 's' : ''}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onChangeSkillPoints(
                              skill.id,
                              getNextSkillPoints(selectedSkill.pointsInvested)
                            )
                          }
                          aria-label={`Aumentar pontos de ${skill.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded bg-zinc-950 text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveSkill(skill.id)}
                        title={`Remover ${skill.name}`}
                        aria-label={`Remover ${skill.name}`}
                        className="rounded-md border border-zinc-700 bg-zinc-900 p-2 text-zinc-400 transition hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddSkill(skill.id)}
                      className="inline-flex shrink-0 items-center justify-center gap-1 self-end rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-300 cursor-pointer sm:self-start"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Adicionar</span>
                    </button>
                  )}
                </div>
              );
            })}

            {filteredCatalog.length === 0 && (
              <div className="rounded-lg border border-dashed border-zinc-800 py-10 text-center text-sm text-zinc-500">
                Nenhuma perícia encontrada para o filtro atual.
              </div>
            )}
          </div>
        </section>

        {/* Right: Character Skills */}
        <section
          className={`rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 sm:p-4 lg:col-span-6 ${
            mobileView === 'acquired' ? 'block' : 'hidden lg:block'
          }`}
        >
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

          <div className="space-y-2.5 lg:max-h-[540px] lg:overflow-y-auto lg:pr-1">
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
    </div>
  );
};
