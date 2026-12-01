import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  Check,
  Compass,
  Cross,
  Crosshair,
  Minus,
  Package,
  Plus,
  Radio,
  Search,
  Shield,
  Shirt,
  ShoppingBag,
  Sword,
  Trash2,
  Wrench,
} from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import type {
  CharacterDerivedStats,
  EquipmentCategory,
  EquipmentDefinition,
  InventoryItem,
  WeaponDefinition,
} from '../types/gurps';
import { formatCurrency } from '../utils/gurpsMath';

interface ArsenalInventoryTabProps {
  weapons: WeaponDefinition[];
  equipment: EquipmentDefinition[];
  inventory: InventoryItem[];
  primaryMeleeWeaponId: string | null;
  primaryRangedWeaponId: string | null;
  characterST: number;
  derived: CharacterDerivedStats;
  onSelectPrimaryWeapon: (type: 'melee' | 'ranged', weaponId: string | null) => void;
  onBuyItem: (source: 'weapon' | 'equipment', itemId: string) => void;
  onChangeQuantity: (source: 'weapon' | 'equipment', itemId: string, delta: number) => void;
  onToggleEquipped: (source: 'weapon' | 'equipment', itemId: string) => void;
  onRemoveItem: (source: 'weapon' | 'equipment', itemId: string) => void;
}

const STORE_CATEGORIES: (
  | 'Tudo'
  | 'Armas Corpo a Corpo'
  | 'Armas à Distância'
  | EquipmentCategory
)[] = [
  'Tudo',
  'Armas Corpo a Corpo',
  'Armas à Distância',
  'Proteção',
  'Vestuário',
  'Recipientes',
  'Eletrônicos',
  'Ferramentas',
  'Médico',
  'Sobrevivência',
  'Munição',
];

interface CategoryTheme {
  icon: React.ReactNode;
  accentBorder: string;
  badgeStyle: string;
}

function getCategoryTheme(categoryLabel: string): CategoryTheme {
  switch (categoryLabel) {
    case 'Proteção':
      return {
        icon: <Shield className="h-4 w-4 text-cyan-400" />,
        accentBorder: 'border-l-cyan-500/80',
        badgeStyle: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
      };
    case 'Médico':
      return {
        icon: <Cross className="h-4 w-4 text-rose-400" />,
        accentBorder: 'border-l-rose-500/80',
        badgeStyle: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
      };
    case 'Recipientes':
      return {
        icon: <Backpack className="h-4 w-4 text-teal-400" />,
        accentBorder: 'border-l-teal-500/80',
        badgeStyle: 'border-teal-500/30 bg-teal-500/10 text-teal-300',
      };
    case 'Eletrônicos':
      return {
        icon: <Radio className="h-4 w-4 text-indigo-400" />,
        accentBorder: 'border-l-indigo-500/80',
        badgeStyle: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
      };
    case 'Sobrevivência':
      return {
        icon: <Compass className="h-4 w-4 text-emerald-400" />,
        accentBorder: 'border-l-emerald-500/80',
        badgeStyle: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
      };
    case 'Ferramentas':
      return {
        icon: <Wrench className="h-4 w-4 text-amber-400" />,
        accentBorder: 'border-l-amber-500/80',
        badgeStyle: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      };
    case 'Munição':
      return {
        icon: <Package className="h-4 w-4 text-orange-400" />,
        accentBorder: 'border-l-orange-500/80',
        badgeStyle: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
      };
    case 'Vestuário':
      return {
        icon: <Shirt className="h-4 w-4 text-sky-400" />,
        accentBorder: 'border-l-sky-500/80',
        badgeStyle: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
      };
    case 'Arma Corpo a Corpo':
      return {
        icon: <Sword className="h-4 w-4 text-cyan-300" />,
        accentBorder: 'border-l-cyan-400/70',
        badgeStyle: 'border-zinc-700 bg-zinc-800/90 text-zinc-300',
      };
    case 'Arma à Distância':
      return {
        icon: <Crosshair className="h-4 w-4 text-emerald-300" />,
        accentBorder: 'border-l-emerald-400/70',
        badgeStyle: 'border-zinc-700 bg-zinc-800/90 text-zinc-300',
      };
    default:
      return {
        icon: <Package className="h-4 w-4 text-zinc-400" />,
        accentBorder: 'border-l-zinc-600',
        badgeStyle: 'border-zinc-700 bg-zinc-800 text-zinc-300',
      };
  }
}

export const ArsenalInventoryTab: React.FC<ArsenalInventoryTabProps> = ({
  weapons,
  equipment,
  inventory,
  primaryMeleeWeaponId,
  primaryRangedWeaponId,
  characterST,
  derived,
  onSelectPrimaryWeapon,
  onBuyItem,
  onChangeQuantity,
  onToggleEquipped,
  onRemoveItem,
}) => {
  const [search, setSearch] = useState('');
  const [storeCategory, setStoreCategory] = useState<string>('Tudo');

  const weaponsMap = useMemo(() => new Map(weapons.map((w) => [w.id, w])), [weapons]);
  const equipmentMap = useMemo(() => new Map(equipment.map((e) => [e.id, e])), [equipment]);

  const meleeWeapons = useMemo(() => weapons.filter((w) => w.type === 'melee'), [weapons]);
  const rangedWeapons = useMemo(() => weapons.filter((w) => w.type === 'ranged'), [weapons]);

  const selectedMelee = primaryMeleeWeaponId ? weaponsMap.get(primaryMeleeWeaponId) : undefined;
  const selectedRanged = primaryRangedWeaponId ? weaponsMap.get(primaryRangedWeaponId) : undefined;

  const storeItems = useMemo(() => {
    const q = search.trim().toLowerCase();

    const weaponEntries = weapons
      .filter((w) => {
        if (storeCategory === 'Tudo') return true;
        if (storeCategory === 'Armas Corpo a Corpo') return w.type === 'melee';
        if (storeCategory === 'Armas à Distância') return w.type === 'ranged';
        return false;
      })
      .map((w) => ({
        source: 'weapon' as const,
        id: w.id,
        name: w.name,
        categoryLabel: w.type === 'melee' ? 'Arma Corpo a Corpo' : 'Arma à Distância',
        cost: w.cost,
        weightKg: w.weightKg,
        summary: `Dano ${w.damage} • ST mín ${w.minST}${w.range ? ` • Alc ${w.range}` : ''} • ${w.notes}`,
      }));

    const equipEntries = equipment
      .filter((e) => {
        if (storeCategory === 'Tudo') return true;
        if (storeCategory === 'Armas Corpo a Corpo' || storeCategory === 'Armas à Distância') {
          return false;
        }
        return e.category === storeCategory;
      })
      .map((e) => ({
        source: 'equipment' as const,
        id: e.id,
        name: e.name,
        categoryLabel: e.category,
        cost: e.cost,
        weightKg: e.weightKg,
        summary: `${e.dr ? `RD ${e.dr} (${e.location}) • ` : ''}${e.description}`,
      }));

    return [...weaponEntries, ...equipEntries].filter((item) => {
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [weapons, equipment, search, storeCategory]);

  const inventoryQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const inv of inventory) {
      map.set(`${inv.source}:${inv.itemId}`, inv.quantity);
    }
    return map;
  }, [inventory]);

  // Encumbrance visual bar relative to Medium Load (3×BL) / Max Safe (6×BL)
  const lightLimitKg = derived.basicLiftKg * 2;
  const mediumLimitKg = derived.basicLiftKg * 3;
  const maxScaleKg = Math.max(0.1, derived.basicLiftKg * 6);
  const loadProgressPct = Math.min(
    100,
    Math.round((derived.carriedWeightKg / maxScaleKg) * 100)
  );
  const lightMarkerPct = Math.round((lightLimitKg / maxScaleKg) * 100); // 33%
  const mediumMarkerPct = Math.round((mediumLimitKg / maxScaleKg) * 100); // 50%

  return (
    <div className="flex flex-col gap-3 lg:h-[calc(100vh-132px)] lg:overflow-hidden">
      {/* Slim Tactical HUD Bar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border border-zinc-800 bg-zinc-900/95 px-4 py-2">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Saldo Restante
          </span>
          <span
            className={`font-mono text-sm font-bold ${
              derived.budgetExceeded ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {formatCurrency(derived.remainingMoney)}
          </span>
          <span className="font-mono text-[11px] text-zinc-500">
            / {formatCurrency(CAMPAIGN_CONFIG.STARTING_MONEY)}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Carga Equipada
          </span>
          <span
            className={`font-mono text-sm font-bold ${
              derived.encumbrance.isOverloaded
                ? 'text-rose-400'
                : derived.encumbrance.level > 0
                  ? 'text-amber-300'
                  : 'text-cyan-400'
            }`}
          >
            {derived.carriedWeightKg.toFixed(1)} / {derived.basicLiftKg.toFixed(1)} kg
          </span>
          <span className="rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
            {derived.encumbrance.label}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Esquiva & Desl.
          </span>
          <span className="font-mono text-sm font-bold text-emerald-400">
            Esq {derived.encumbrance.isOverloaded ? '0' : derived.currentDodge}
          </span>
          <span className="text-zinc-600">•</span>
          <span className="font-mono text-sm font-bold text-zinc-100">
            {derived.currentMove} m/t
          </span>
          {derived.encumbrance.dodgePenalty > 0 && (
            <span className="font-mono text-[10px] text-amber-400">
              (-{derived.encumbrance.dodgePenalty} carga)
            </span>
          )}
        </div>
      </div>

      {/* Compact Horizontal Primary Weapon Quick-Slots */}
      <div className="shrink-0 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Melee Quick-Slot */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 shrink-0">
              <Sword className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-xs font-semibold text-zinc-200">Corpo a Corpo</span>
            </div>

            <select
              value={primaryMeleeWeaponId ?? ''}
              onChange={(e) => onSelectPrimaryWeapon('melee', e.target.value || null)}
              aria-label="Arma Corpo a Corpo Principal"
              className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100 focus:border-cyan-500 focus:outline-none"
            >
              <option value="">-- Selecionar arma corpo a corpo --</option>
              {meleeWeapons.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({formatCurrency(w.cost)} • {w.weightKg} kg)
                </option>
              ))}
            </select>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            {selectedMelee ? (
              <>
                <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-cyan-300">
                  Dano: <strong>{selectedMelee.damage}</strong>
                </span>
                <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-zinc-300">
                  Alc: {selectedMelee.reach} | Aparar: {selectedMelee.parry}
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 ${
                    characterST < selectedMelee.minST
                      ? 'border-rose-500/50 bg-rose-500/10 text-rose-300 font-bold'
                      : 'border-zinc-800 bg-zinc-950 text-emerald-300'
                  }`}
                >
                  ST Mín: {selectedMelee.minST}
                </span>
                <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-zinc-400">
                  {selectedMelee.weightKg.toFixed(2)} kg
                </span>
              </>
            ) : (
              <span className="text-zinc-500">
                Slot rápido vazio — selecione acima para equipar automaticamente.
              </span>
            )}
          </div>
        </section>

        {/* Ranged Quick-Slot */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 shrink-0">
              <Crosshair className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-zinc-200">À Distância</span>
            </div>

            <select
              value={primaryRangedWeaponId ?? ''}
              onChange={(e) => onSelectPrimaryWeapon('ranged', e.target.value || null)}
              aria-label="Arma à Distância Principal"
              className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">-- Selecionar arma à distância --</option>
              {rangedWeapons.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({formatCurrency(w.cost)} • {w.weightKg} kg)
                </option>
              ))}
            </select>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            {selectedRanged ? (
              <>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-emerald-300">
                  Dano: <strong>{selectedRanged.damage}</strong>
                </span>
                <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-zinc-300">
                  Alc: {selectedRanged.range} | CdT: {selectedRanged.rof} ({selectedRanged.shots})
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 ${
                    characterST < selectedRanged.minST
                      ? 'border-rose-500/50 bg-rose-500/10 text-rose-300 font-bold'
                      : 'border-zinc-800 bg-zinc-950 text-emerald-300'
                  }`}
                >
                  ST Mín: {selectedRanged.minST}
                </span>
                <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-zinc-400">
                  {selectedRanged.weightKg.toFixed(2)} kg
                </span>
              </>
            ) : (
              <span className="text-zinc-500">
                Slot rápido vazio — selecione acima para equipar automaticamente.
              </span>
            )}
          </div>
        </section>
      </div>

      {/* Store & Backpack Single-View Grid (Internal Scroll Only on Desktop) */}
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
        {/* Left: Gamified Store Catalog */}
        <section className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/95 p-3.5 lg:col-span-7 lg:min-h-0 lg:h-full">
          <div className="shrink-0 mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-zinc-100">
                Loja & Catálogo NT 8
              </h2>
            </div>
            <span className="font-mono text-[11px] text-zinc-400">
              {storeItems.length} itens disponíveis
            </span>
          </div>

          <div className="shrink-0 mb-2.5 space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar colete, dosímetro, kit médico, mochila, munição..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {STORE_CATEGORIES.map((cat) => {
                const active = storeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStoreCategory(cat)}
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                      active
                        ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-h-0 flex-1 max-h-[460px] lg:max-h-none space-y-2 overflow-y-auto pr-1">
            {storeItems.map((item) => {
              const ownedQty = inventoryQtyMap.get(`${item.source}:${item.id}`) ?? 0;
              const canAfford = derived.remainingMoney >= item.cost;
              const theme = getCategoryTheme(item.categoryLabel);

              return (
                <div
                  key={`${item.source}:${item.id}`}
                  className={`flex items-center justify-between gap-3 rounded-lg border border-l-2 p-2.5 transition ${theme.accentBorder} ${
                    ownedQty > 0
                      ? 'border-emerald-500/35 bg-emerald-950/10'
                      : 'border-zinc-800/80 bg-zinc-950/75 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/90">
                      {theme.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-zinc-100">
                          {item.name}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${theme.badgeStyle}`}
                        >
                          {item.categoryLabel}
                        </span>
                        {ownedQty > 0 && (
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                            <Check className="h-2.5 w-2.5" />
                            Na mochila ({ownedQty})
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-400">
                        {item.summary}
                      </p>

                      <div className="mt-1 flex items-center gap-2.5 font-mono text-[11px]">
                        <span
                          className={`font-bold ${
                            canAfford ? 'text-emerald-400' : 'text-rose-400/75 opacity-80'
                          }`}
                        >
                          {formatCurrency(item.cost)}
                          {!canAfford && ' (saldo insuf.)'}
                        </span>
                        <span className="text-zinc-600">•</span>
                        <span className="text-cyan-400">{item.weightKg.toFixed(2)} kg</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBuyItem(item.source, item.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 transition duration-150 hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-200 hover:shadow-[0_0_12px_rgba(16,185,129,0.35)] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Comprar</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Tactical Loadout Backpack */}
        <section className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/95 p-3.5 lg:col-span-5 lg:min-h-0 lg:h-full">
          <div className="shrink-0 mb-2.5 flex items-center justify-between border-b border-zinc-800 pb-2">
            <div className="flex items-center gap-2">
              <Backpack className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-zinc-100">
                Mochila / Inventário Atual
              </h2>
            </div>
            <span className="font-mono text-[11px] text-zinc-400">
              {inventory.length} {inventory.length === 1 ? 'tipo' : 'tipos'}
            </span>
          </div>

          {/* Compact Capacity / Encumbrance Progress Bar */}
          <div className="shrink-0 mb-2.5 rounded-lg border border-zinc-800 bg-zinc-950/85 px-3 py-2">
            <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
              <span className="text-zinc-400">Capacidade de Carga</span>
              <span
                className={`font-semibold ${
                  derived.encumbrance.isOverloaded
                    ? 'text-rose-400'
                    : derived.encumbrance.level >= 2
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                }`}
              >
                {derived.carriedWeightKg.toFixed(1)} kg • {derived.encumbrance.label}
              </span>
            </div>

            <div className="relative h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className={`h-full transition-all duration-300 ${
                  derived.encumbrance.isOverloaded || derived.encumbrance.level >= 3
                    ? 'bg-rose-500'
                    : derived.encumbrance.level === 2
                      ? 'bg-amber-400'
                      : derived.encumbrance.level === 1
                        ? 'bg-cyan-400'
                        : 'bg-emerald-500'
                }`}
                style={{ width: `${loadProgressPct}%` }}
              />
              {/* Threshold markers: Leve (2xBL) and Média (3xBL) */}
              <span
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-zinc-950/90"
                style={{ left: `${lightMarkerPct}%` }}
                title={`Leve: até ${lightLimitKg.toFixed(1)} kg`}
              />
              <span
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-zinc-950/90"
                style={{ left: `${mediumMarkerPct}%` }}
                title={`Média: até ${mediumLimitKg.toFixed(1)} kg`}
              />
            </div>

            <div className="mt-1 flex justify-between font-mono text-[9px] text-zinc-500">
              <span>Leve ≤ {lightLimitKg.toFixed(1)} kg</span>
              <span>Média ≤ {mediumLimitKg.toFixed(1)} kg</span>
              <span>Pesada ≤ {maxScaleKg.toFixed(1)} kg</span>
            </div>
          </div>

          {/* Alerts */}
          {(derived.budgetExceeded || derived.encumbrance.isOverloaded) && (
            <div className="shrink-0 mb-2 space-y-1.5">
              {derived.budgetExceeded && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-500/50 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span>
                    Orçamento excedido em{' '}
                    <strong className="font-mono">
                      {formatCurrency(Math.abs(derived.remainingMoney))}
                    </strong>
                    .
                  </span>
                </div>
              )}
              {derived.encumbrance.isOverloaded && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-500/50 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span>
                    Sobrecarga crítica! Peso excede 10×BL (
                    {(derived.basicLiftKg * 10).toFixed(1)} kg).
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Active Equipment Slots / Inventory List */}
          <div className="min-h-0 flex-1 max-h-[420px] lg:max-h-none space-y-2 overflow-y-auto pr-1">
            {inventory.map((inv) => {
              const def =
                inv.source === 'weapon'
                  ? weaponsMap.get(inv.itemId)
                  : equipmentMap.get(inv.itemId);
              if (!def) return null;

              const categoryLabel =
                inv.source === 'weapon'
                  ? (def as WeaponDefinition).type === 'melee'
                    ? 'Arma Corpo a Corpo'
                    : 'Arma à Distância'
                  : (def as EquipmentDefinition).category;

              const theme = getCategoryTheme(categoryLabel);
              const subtotalCost = def.cost * inv.quantity;
              const subtotalWeight = def.weightKg * inv.quantity;

              return (
                <div
                  key={`${inv.source}:${inv.itemId}`}
                  className={`rounded-lg border p-2.5 transition space-y-2 ${
                    inv.equipped
                      ? 'border-emerald-500/40 bg-emerald-950/15 shadow-sm shadow-emerald-950/20'
                      : 'border-zinc-800 bg-zinc-950/75 opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900">
                        {theme.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-semibold text-zinc-100">
                            {def.name}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                              inv.equipped
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                : 'border-zinc-700 bg-zinc-900 text-zinc-500'
                            }`}
                          >
                            {inv.equipped ? 'Equipado' : 'Guardado'}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-zinc-400">
                          {formatCurrency(subtotalCost)} • {subtotalWeight.toFixed(2)} kg
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(inv.source, inv.itemId)}
                      className="rounded p-1 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                      title="Remover item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-zinc-900/90 pt-1.5">
                    <label className="inline-flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={inv.equipped}
                        onChange={() => onToggleEquipped(inv.source, inv.itemId)}
                        className="h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-900 accent-emerald-500"
                      />
                      <span>Slot Ativo</span>
                    </label>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(inv.source, inv.itemId, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold text-zinc-100">
                        {inv.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(inv.source, inv.itemId, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {inventory.length === 0 && (
              <div className="rounded-lg border border-dashed border-zinc-800 py-10 text-center text-xs text-zinc-500">
                Sua mochila está vazia. Selecione armas principais ou compre itens no catálogo.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
