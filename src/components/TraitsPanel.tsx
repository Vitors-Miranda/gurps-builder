import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import type { SelectedTrait, TraitDefinition } from '../types/gurps';
import { calculateTraitCost } from '../utils/gurpsMath';

interface TraitsPanelProps {
  mode: 'advantages' | 'disadvantages';
  catalog: TraitDefinition[];
  selected: SelectedTrait[];
  totalDisadvantagesCost?: number;
  quirksCost?: number;
  onAdd: (trait: TraitDefinition) => void;
  onRemove: (id: string) => void;
  onUpdateLevel: (id: string, delta: number) => void;
  onUpdateNote: (id: string, note: string) => void;
}

export const TraitsPanel: React.FC<TraitsPanelProps> = ({
  mode,
  catalog,
  selected,
  totalDisadvantagesCost = 0,
  quirksCost = 0,
  onAdd,
  onRemove,
  onUpdateLevel,
  onUpdateNote,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [lockMessage, setLockMessage] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'catalog' | 'selected'>('catalog');
  const [counterPulse, setCounterPulse] = useState(false);
  const prevCountRef = useRef(selected.length);

  useEffect(() => {
    if (selected.length > prevCountRef.current) {
      setCounterPulse(true);
      const timer = window.setTimeout(() => setCounterPulse(false), 650);
      prevCountRef.current = selected.length;
      return () => window.clearTimeout(timer);
    }
    prevCountRef.current = selected.length;
  }, [selected.length]);

  const isDisadvantage = mode === 'disadvantages';
  const selectedMap = useMemo(
    () => new Map(selected.map((s) => [s.id, s])),
    [selected]
  );
  const catalogMap = useMemo(() => new Map(catalog.map((c) => [c.id, c])), [catalog]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(catalog.map((c) => c.category)));
    return ['Todas', ...unique];
  }, [catalog]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((item) => {
      const matchesCat = category === 'Todas' || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [catalog, search, category]);

  const totalSelectedCost = useMemo(() => {
    return selected.reduce((sum, item) => {
      return sum + calculateTraitCost(item, catalogMap.get(item.id));
    }, 0);
  }, [selected, catalogMap]);

  const disadvantageProgressPct = isDisadvantage
    ? Math.min(
        100,
        Math.round(
          (Math.abs(totalDisadvantagesCost) /
            Math.abs(CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS)) *
            100
        )
      )
    : 0;

  const limitExceeded =
    isDisadvantage && totalDisadvantagesCost < CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS;
  const quirkExceeded = isDisadvantage && quirksCost < CAMPAIGN_CONFIG.MAX_QUIRK_POINTS;

  const handleTryAdd = (trait: TraitDefinition) => {
    if (isDisadvantage) {
      const projectedTotal = totalDisadvantagesCost + trait.baseCost;
      if (projectedTotal < CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS) {
        setLockMessage(
          `Trava ativa: "${trait.name}" (${trait.baseCost} pts) ultrapassaria o limite máximo de ${CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS} pts em desvantagens.`
        );
        return;
      }
      if (
        trait.category === 'Peculiaridade' &&
        quirksCost + trait.baseCost < CAMPAIGN_CONFIG.MAX_QUIRK_POINTS
      ) {
        setLockMessage(
          `Trava ativa: Máximo de ${Math.abs(CAMPAIGN_CONFIG.MAX_QUIRK_POINTS)} peculiaridades (-1 pt cada) atingido.`
        );
        return;
      }
    }
    setLockMessage(null);
    onAdd(trait);
  };

  return (
    <div className="space-y-3 lg:space-y-4">
      {/* Disadvantage Limit Banner & Progress */}
      {isDisadvantage && (
        <div
          className={`rounded-xl border p-3 sm:p-4 ${
            limitExceeded || quirkExceeded || lockMessage
              ? 'border-rose-500/50 bg-rose-500/10'
              : 'border-zinc-800 bg-zinc-900'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className={`h-4 w-4 ${
                  limitExceeded || lockMessage ? 'text-rose-400' : 'text-amber-400'
                }`}
              />
              <span className="text-xs sm:text-sm font-semibold text-zinc-100">
                Teto de Desvantagens
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] sm:text-xs">
              <span className="text-zinc-400">
                Pec:{' '}
                <strong className={quirkExceeded ? 'text-rose-400' : 'text-amber-400'}>
                  {quirksCost}/{CAMPAIGN_CONFIG.MAX_QUIRK_POINTS}
                </strong>
              </span>
              <span className="text-zinc-400">
                Total:{' '}
                <strong className={limitExceeded ? 'text-rose-400' : 'text-amber-400'}>
                  {totalDisadvantagesCost}/{CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS} pts
                </strong>
              </span>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-950 border border-zinc-800">
            <div
              className={`h-full transition-all duration-300 ${
                limitExceeded
                  ? 'bg-rose-500'
                  : disadvantageProgressPct >= 90
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
              }`}
              style={{ width: `${disadvantageProgressPct}%` }}
            />
          </div>

          {(limitExceeded || lockMessage) && (
            <p className="mt-2 text-xs font-medium text-rose-300">
              {lockMessage ||
                `Limite de ${CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS} pontos ultrapassado! Remova alguma desvantagem para voltar às regras do cenário.`}
            </p>
          )}
        </div>
      )}

      {/* Mobile Sticky Search + Segmented Control + Horizontal Category Pills (< lg) */}
      <div className="sticky top-[49px] z-20 -mx-3 space-y-2 border-b border-zinc-800/80 bg-zinc-950/95 px-3 py-2.5 backdrop-blur-md lg:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Buscar ${isDisadvantage ? 'desvantagem' : 'vantagem'}...`}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* Segmented Control: [ Catálogo ] | [ Selecionados (X) ] */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => setMobileView('catalog')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mobileView === 'catalog'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
            }`}
          >
            Catálogo ({filteredCatalog.length})
          </button>

          <button
            type="button"
            onClick={() => setMobileView('selected')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mobileView === 'selected'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
            } ${counterPulse ? 'ring-2 ring-emerald-400/70 bg-emerald-500/20 text-emerald-200' : ''}`}
          >
            <span>Selecionados</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold transition ${
                selected.length > 0
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              {selected.length}
            </span>
          </button>
        </div>

        {mobileView === 'catalog' && (
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-0.5">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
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
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Catalog */}
        <section
          className={`rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 sm:p-4 lg:col-span-7 ${
            mobileView === 'catalog' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="mb-3 hidden flex-wrap items-center justify-between gap-2 lg:flex">
            <h2 className="text-base font-semibold text-zinc-100">
              Catálogo de {isDisadvantage ? 'Desvantagens' : 'Vantagens'} (NT 8)
            </h2>
            <span className="font-mono text-xs text-zinc-400">
              {filteredCatalog.length} opções
            </span>
          </div>

          {/* Desktop Search & Category Filters */}
          <div className="mb-3 hidden gap-2 lg:flex">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Buscar ${isDisadvantage ? 'desvantagem' : 'vantagem'}...`}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Catalog List */}
          <div className="space-y-2 lg:max-h-[540px] lg:overflow-y-auto lg:pr-1">
            {filteredCatalog.map((trait) => {
              const selectedItem = selectedMap.get(trait.id);
              const isSelected = Boolean(selectedItem);
              const wouldExceedLimit =
                isDisadvantage &&
                !isSelected &&
                (totalDisadvantagesCost + trait.baseCost <
                  CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS ||
                  (trait.category === 'Peculiaridade' &&
                    quirksCost + trait.baseCost < CAMPAIGN_CONFIG.MAX_QUIRK_POINTS));

              return (
                <div
                  key={trait.id}
                  className={`flex flex-col gap-2.5 rounded-lg border p-3 transition sm:flex-row sm:items-start sm:justify-between ${
                    isSelected
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-zinc-100">
                        {trait.name}
                      </span>
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                        {trait.category}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                          isDisadvantage
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-cyan-500/15 text-cyan-400'
                        }`}
                      >
                        {trait.baseCost > 0 ? `+${trait.baseCost}` : trait.baseCost} pts
                        {trait.costType === 'leveled' ? '/nível' : ''}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {trait.description}
                    </p>
                  </div>

                  {/* Direct Interactive Controls on Catalog Card */}
                  {isSelected && selectedItem ? (
                    <div className="flex shrink-0 items-center justify-end gap-1.5 self-end sm:self-start">
                      {trait.costType === 'leveled' ? (
                        <div className="flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-zinc-900 p-1">
                          <button
                            type="button"
                            disabled={selectedItem.level <= 1}
                            onClick={() => onUpdateLevel(trait.id, -1)}
                            aria-label={`Diminuir nível de ${trait.name}`}
                            className="flex h-6 w-6 items-center justify-center rounded bg-zinc-950 text-zinc-300 hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-1.5 font-mono text-[11px] font-bold text-cyan-300">
                            Nív {selectedItem.level}
                          </span>
                          <button
                            type="button"
                            disabled={selectedItem.level >= trait.maxLevels}
                            onClick={() => onUpdateLevel(trait.id, 1)}
                            aria-label={`Aumentar nível de ${trait.name}`}
                            className="flex h-6 w-6 items-center justify-center rounded bg-zinc-950 text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-medium text-emerald-300">
                          <Check className="h-3.5 w-3.5" />
                          <span>Ativo</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setLockMessage(null);
                          onRemove(trait.id);
                        }}
                        title={`Remover ${trait.name}`}
                        aria-label={`Remover ${trait.name}`}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-400 transition hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="sm:hidden">Remover</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleTryAdd(trait)}
                      className={`inline-flex shrink-0 items-center justify-center gap-1 self-end rounded-md border px-3 py-1.5 text-xs font-medium transition sm:self-start ${
                        wouldExceedLimit
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-300 cursor-pointer'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{wouldExceedLimit ? 'Excede' : 'Adicionar'}</span>
                    </button>
                  )}
                </div>
              );
            })}

            {filteredCatalog.length === 0 && (
              <div className="rounded-lg border border-dashed border-zinc-800 py-8 text-center text-sm text-zinc-500">
                Nenhum item encontrado para o filtro atual.
              </div>
            )}
          </div>
        </section>

        {/* Right: Selected */}
        <section
          className={`rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 sm:p-4 lg:col-span-5 ${
            mobileView === 'selected' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-base font-semibold text-zinc-100">
              {isDisadvantage ? 'Desvantagens Escolhidas' : 'Vantagens Escolhidas'}
            </h2>
            <span
              className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${
                isDisadvantage
                  ? 'bg-amber-500/15 text-amber-400'
                  : 'bg-emerald-500/15 text-emerald-400'
              }`}
            >
              {totalSelectedCost > 0 ? `+${totalSelectedCost}` : totalSelectedCost} pts
            </span>
          </div>

          <div className="space-y-2.5 lg:max-h-[540px] lg:overflow-y-auto lg:pr-1">
            {selected.map((item) => {
              const def = catalogMap.get(item.id);
              if (!def) return null;
              const cost = calculateTraitCost(item, def);

              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-zinc-100">{def.name}</div>
                      <div className="text-[11px] text-zinc-500">{def.category}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono text-xs font-bold ${
                          isDisadvantage ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {cost > 0 ? `+${cost}` : cost} pts
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLockMessage(null);
                          onRemove(item.id);
                        }}
                        className="rounded p-1 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                        title="Remover"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {def.costType === 'leveled' && (
                    <div className="flex items-center justify-between rounded bg-zinc-900 px-2.5 py-1.5">
                      <span className="text-xs text-zinc-400">
                        Nível (máx. {def.maxLevels})
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={item.level <= 1}
                          onClick={() => onUpdateLevel(item.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-zinc-700 bg-zinc-950 text-zinc-300 disabled:opacity-30 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-bold text-cyan-400">
                          {item.level}
                        </span>
                        <button
                          type="button"
                          disabled={item.level >= def.maxLevels}
                          onClick={() => onUpdateLevel(item.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-zinc-700 bg-zinc-950 text-zinc-300 disabled:opacity-30 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  <input
                    type="text"
                    value={item.customNote ?? ''}
                    onChange={(e) => onUpdateNote(item.id, e.target.value)}
                    placeholder="Nota personalizada (ex: idioma, contato, detalhe)..."
                    className="w-full rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-600 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              );
            })}

            {selected.length === 0 && (
              <div className="rounded-lg border border-dashed border-zinc-800 py-10 text-center text-sm text-zinc-500">
                Nenhuma {isDisadvantage ? 'desvantagem' : 'vantagem'} selecionada ainda.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
