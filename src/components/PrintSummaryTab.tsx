import React, { useEffect, useState } from 'react';
import { Download, Printer, Save, Upload } from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import { CATALOGS } from '../data/catalog';
import type { CharacterDerivedStats, CharacterSheet } from '../types/gurps';
import {
  calculateSkillLevel,
  calculateTraitCost,
  formatCurrency,
} from '../utils/gurpsMath';
import { normalizeCondition } from '../utils/conditionConfig';
import { PortraitAvatar } from './PortraitAvatar';

interface PrintSummaryTabProps {
  sheet: CharacterSheet;
  derived: CharacterDerivedStats;
  lastSavedAt: string | null;
  onSaveNow: () => void;
  onExportJson: () => void;
  onImportJsonClick: () => void;
  onPrint: () => void;
}

export const PrintSummaryTab: React.FC<PrintSummaryTabProps> = ({
  sheet,
  derived,
  lastSavedAt,
  onSaveNow,
  onExportJson,
  onImportJsonClick,
  onPrint,
}) => {
  const primaryMelee = sheet.primaryMeleeWeaponId
    ? CATALOGS.weaponsMap.get(sheet.primaryMeleeWeaponId)
    : undefined;
  const primaryRanged = sheet.primaryRangedWeaponId
    ? CATALOGS.weaponsMap.get(sheet.primaryRangedWeaponId)
    : undefined;
  const avatarSrc = sheet.avatarUrl?.trim() ?? '';
  const condition = normalizeCondition(sheet.identity.condition);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

  useEffect(() => {
    setAvatarLoadFailed(false);
  }, [avatarSrc]);

  return (
    <div className="space-y-4">
      {/* Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">
            Resumo Consolidado & Impressão
          </h2>
          <p className="text-xs text-zinc-400">
            {lastSavedAt
              ? `Salvo automaticamente no navegador às ${lastSavedAt}`
              : 'Pronto para salvar, exportar ou imprimir em A4.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveNow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-cyan-500/50 hover:text-cyan-300 cursor-pointer"
          >
            <Save className="h-4 w-4 text-cyan-400" />
            <span>Salvar no Navegador</span>
          </button>

          <button
            type="button"
            onClick={onImportJsonClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500 cursor-pointer"
          >
            <Upload className="h-4 w-4 text-cyan-400" />
            <span>Importar JSON</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300 cursor-pointer"
          >
            <Download className="h-4 w-4 text-emerald-400" />
            <span>Exportar JSON</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimir / Gerar PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Character Sheet */}
      <article className="print-sheet rounded-xl border border-zinc-800 bg-zinc-900 p-6 print:rounded-none print:border-0 print:bg-white print:px-[12mm] print:py-0 print:shadow-none">
        <table className="print-pagination-table block w-full border-collapse">
          <thead className="print-pagination-thead hidden" aria-hidden="true">
            <tr>
              <td className="print-pagination-spacer">&nbsp;</td>
            </tr>
          </thead>
          <tfoot className="print-pagination-tfoot hidden" aria-hidden="true">
            <tr>
              <td className="print-pagination-spacer">&nbsp;</td>
            </tr>
          </tfoot>
          <tbody className="print-pagination-tbody block space-y-6">
            {/* Header */}
            <tr className="block">
              <td className="block">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4 print:border-zinc-300">
                  <div className="flex min-w-0 items-center gap-4">
                    {avatarSrc && !avatarLoadFailed && (
                      <PortraitAvatar
                        avatarUrl={avatarSrc}
                        alt={sheet.identity.characterName.trim() || 'Retrato do personagem'}
                        condition={condition}
                        size="print"
                        onImageError={() => setAvatarLoadFailed(true)}
                      />
                    )}

                    <div className="min-w-0">
                      <div className="font-mono text-xs uppercase tracking-widest text-emerald-400 print:text-zinc-600">
                        LURPS • Ficha de Personagem • NT {CAMPAIGN_CONFIG.TECH_LEVEL} ({condition.toUpperCase()})
                      </div>
                      <h1 className="mt-1 text-2xl font-bold text-zinc-100 print:text-black">
                        {sheet.identity.characterName.trim() || 'Personagem Sem Nome'}
                      </h1>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400 print:text-zinc-700">
                        <span>
                          <strong>Jogador:</strong> {sheet.identity.playerName || '—'}
                        </span>
                        <span>
                          <strong>Sexo:</strong> {sheet.identity.gender || '—'}
                        </span>
                        <span>
                          <strong>Idade:</strong> {sheet.identity.age || '—'}
                        </span>
                        <span>
                          <strong>Altura:</strong> {sheet.identity.heightCm ? `${sheet.identity.heightCm} cm` : '—'}
                        </span>
                        <span>
                          <strong>Peso:</strong> {sheet.identity.weightKg ? `${sheet.identity.weightKg} kg` : '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-right font-mono text-xs">
                    <div className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 print:border-zinc-300 print:bg-zinc-50">
                      <div className="text-[10px] text-zinc-500">PONTOS</div>
                      <div className="font-bold text-emerald-400 print:text-black">
                        {derived.totalPointsSpent} / {CAMPAIGN_CONFIG.MAX_POINTS}
                      </div>
                    </div>
                    <div className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 print:border-zinc-300 print:bg-zinc-50">
                      <div className="text-[10px] text-zinc-500">DESVANTAGENS</div>
                      <div className="font-bold text-amber-400 print:text-black">
                        {derived.disadvantagesCost} / {CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS}
                      </div>
                    </div>
                    <div className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 print:border-zinc-300 print:bg-zinc-50">
                      <div className="text-[10px] text-zinc-500">SALDO</div>
                      <div className="font-bold text-cyan-400 print:text-black">
                        {formatCurrency(derived.remainingMoney)}
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>

            {/* Attributes & Combat */}
            <tr className="block">
              <td className="block">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3 print:grid-cols-3 print-break-inside-avoid">
          {/* Primary */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-black">
              Atributos Primários
            </h3>
            <div className="grid grid-cols-2 gap-2 font-mono text-sm">
              <div className="flex justify-between border-b border-zinc-900 pb-1 print:border-zinc-200">
                <span>ST</span>
                <strong>
                  {sheet.attributes.st} ({derived.attributeCosts.st})
                </strong>
              </div>
              <div className="flex justify-between border-b border-zinc-900 pb-1 print:border-zinc-200">
                <span>DX</span>
                <strong>
                  {sheet.attributes.dx} ({derived.attributeCosts.dx})
                </strong>
              </div>
              <div className="flex justify-between">
                <span>IQ</span>
                <strong>
                  {sheet.attributes.iq} ({derived.attributeCosts.iq})
                </strong>
              </div>
              <div className="flex justify-between">
                <span>HT</span>
                <strong>
                  {sheet.attributes.ht} ({derived.attributeCosts.ht})
                </strong>
              </div>
            </div>
          </div>

          {/* Secondary */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-black">
              Características Secundárias
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs">
              <div className="flex justify-between">
                <span>PV</span>
                <strong>{derived.secondaryValues.hp}</strong>
              </div>
              <div className="flex justify-between">
                <span>Vontade</span>
                <strong>{derived.secondaryValues.will}</strong>
              </div>
              <div className="flex justify-between">
                <span>PF</span>
                <strong>{derived.secondaryValues.fp}</strong>
              </div>
              <div className="flex justify-between">
                <span>Percepção</span>
                <strong>{derived.secondaryValues.per}</strong>
              </div>
              <div className="flex justify-between">
                <span>Vel. Básica</span>
                <strong>{derived.secondaryValues.basicSpeed.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Desl. Básico</span>
                <strong>{derived.secondaryValues.basicMove}</strong>
              </div>
            </div>
          </div>

          {/* Combat & Load */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-400 print:text-black">
              Combate & Carga
            </h3>
            <div className="space-y-1 font-mono text-xs">
              <div className="flex justify-between">
                <span>Dano (Thr / Sw)</span>
                <strong>
                  {derived.damage.thrust} / {derived.damage.swing}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Base de Carga (BL)</span>
                <strong>{derived.basicLiftKg.toFixed(1)} kg</strong>
              </div>
              <div className="flex justify-between">
                <span>Peso / Nível</span>
                <strong>
                  {derived.carriedWeightKg.toFixed(1)} kg ({derived.encumbrance.label})
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Esquiva / Desl. Atual</span>
                <strong>
                  {derived.currentDodge} / {derived.currentMove} m
                </strong>
              </div>
            </div>
          </div>
                </div>
              </td>
            </tr>

            {/* Advantages & Disadvantages */}
            <tr className="block">
              <td className="block">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print-break-inside-avoid">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white">
            <div className="mb-2 flex justify-between border-b border-zinc-800 pb-1.5 print:border-zinc-300">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-black">
                Vantagens
              </h3>
              <span className="font-mono text-xs font-bold">
                {derived.advantagesCost} pts
              </span>
            </div>
            {sheet.advantages.length > 0 ? (
              <ul className="space-y-1 text-xs">
                {sheet.advantages.map((item) => {
                  const def = CATALOGS.advantagesMap.get(item.id);
                  if (!def) return null;
                  const cost = calculateTraitCost(item, def);
                  return (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span>
                        {def.name}
                        {def.costType === 'leveled' ? ` (Nível ${item.level})` : ''}
                        {item.customNote ? ` — ${item.customNote}` : ''}
                      </span>
                      <span className="font-mono shrink-0">+{cost}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-zinc-500">Nenhuma vantagem.</p>
            )}
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white">
            <div className="mb-2 flex justify-between border-b border-zinc-800 pb-1.5 print:border-zinc-300">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 print:text-black">
                Desvantagens & Peculiaridades
              </h3>
              <span className="font-mono text-xs font-bold">
                {derived.disadvantagesCost} pts
              </span>
            </div>
            {sheet.disadvantages.length > 0 ? (
              <ul className="space-y-1 text-xs">
                {sheet.disadvantages.map((item) => {
                  const def = CATALOGS.disadvantagesMap.get(item.id);
                  if (!def) return null;
                  const cost = calculateTraitCost(item, def);
                  return (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span>
                        {def.name}
                        {item.customNote ? ` — ${item.customNote}` : ''}
                      </span>
                      <span className="font-mono shrink-0">{cost}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-zinc-500">Nenhuma desvantagem.</p>
            )}
          </div>
        </div>
              </td>
            </tr>

            {/* Skills */}
            <tr className="block">
              <td className="block">
                <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white print-break-inside-avoid">
          <div className="mb-2 flex justify-between border-b border-zinc-800 pb-1.5 print:border-zinc-300">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-black">
              Perícias
            </h3>
            <span className="font-mono text-xs font-bold">{derived.skillsCost} pts</span>
          </div>
          {sheet.skills.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2 print:grid-cols-2 text-xs">
              {sheet.skills.map((sk) => {
                const def = CATALOGS.skillsMap.get(sk.id);
                if (!def) return null;
                const calc = calculateSkillLevel(sk, def, sheet, {
                  will: derived.secondaryValues.will,
                  per: derived.secondaryValues.per,
                });
                return (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between border-b border-zinc-900 py-1 print:border-zinc-200"
                  >
                    <span>{def.name}</span>
                    <span className="font-mono">
                      <strong>NH {calc.nh}</strong> ({calc.relativeLabel}) [{sk.pointsInvested} pt]
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">Nenhuma perícia adquirida.</p>
          )}
        </div>
              </td>
            </tr>

            {/* Primary Weapons & Inventory */}
            <tr className="block">
              <td className="block">
                <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white print-break-inside-avoid">
          <div className="mb-2 flex justify-between border-b border-zinc-800 pb-1.5 print:border-zinc-300">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-black">
              Arsenal & Equipamento
            </h3>
            <span className="font-mono text-xs font-bold">
              {formatCurrency(derived.totalMoneySpent)} • {derived.carriedWeightKg.toFixed(2)} kg equip.
            </span>
          </div>

          {(primaryMelee || primaryRanged) && (
            <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2 print:grid-cols-2 text-xs">
              {primaryMelee && (
                <div className="rounded border border-zinc-800 p-2 print:border-zinc-300">
                  <div className="font-semibold">Corpo a Corpo: {primaryMelee.name}</div>
                  <div className="font-mono text-[11px] text-zinc-400 print:text-zinc-700">
                    Dano: {primaryMelee.damage} | Alc: {primaryMelee.reach} | Aparar:{' '}
                    {primaryMelee.parry} | ST {primaryMelee.minST}
                  </div>
                </div>
              )}
              {primaryRanged && (
                <div className="rounded border border-zinc-800 p-2 print:border-zinc-300">
                  <div className="font-semibold">À Distância: {primaryRanged.name}</div>
                  <div className="font-mono text-[11px] text-zinc-400 print:text-zinc-700">
                    Dano: {primaryRanged.damage} | Alc: {primaryRanged.range} | CdT:{' '}
                    {primaryRanged.rof} | Tiros: {primaryRanged.shots}
                  </div>
                </div>
              )}
            </div>
          )}

          {sheet.inventory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-[11px] text-zinc-400 print:border-zinc-300 print:text-zinc-700">
                    <th className="py-1">Item</th>
                    <th className="py-1 text-center">Qtd</th>
                    <th className="py-1 text-center">Equip.</th>
                    <th className="py-1 text-right">Peso</th>
                    <th className="py-1 text-right">Custo</th>
                  </tr>
                </thead>
                <tbody>
                  {sheet.inventory.map((inv) => {
                    const def =
                      inv.source === 'weapon'
                        ? CATALOGS.weaponsMap.get(inv.itemId)
                        : CATALOGS.equipmentMap.get(inv.itemId);
                    if (!def) return null;
                    return (
                      <tr
                        key={`${inv.source}:${inv.itemId}`}
                        className="border-b border-zinc-900 print:border-zinc-200"
                      >
                        <td className="py-1">{def.name}</td>
                        <td className="py-1 text-center font-mono">{inv.quantity}</td>
                        <td className="py-1 text-center">{inv.equipped ? 'Sim' : 'Não'}</td>
                        <td className="py-1 text-right font-mono">
                          {(def.weightKg * inv.quantity).toFixed(2)} kg
                        </td>
                        <td className="py-1 text-right font-mono">
                          {formatCurrency(def.cost * inv.quantity)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-zinc-500">Nenhum item no inventário.</p>
          )}
        </div>
              </td>
            </tr>

            {/* Appearance & Lore */}
            {(sheet.identity.appearance.trim() || sheet.identity.lore.trim()) && (
              <tr className="block">
                <td className="block">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print-break-inside-avoid">
                    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white">
                      <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 print:text-black">
                        Aparência Física
                      </h3>
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-300 print:text-zinc-800">
                        {sheet.identity.appearance || '—'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 print:border-zinc-300 print:bg-white">
                      <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 print:text-black">
                        História / Lore
                      </h3>
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-300 print:text-zinc-800">
                        {sheet.identity.lore || '—'}
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </article>
    </div>
  );
};

