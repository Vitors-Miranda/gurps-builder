import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Backpack,
  BookOpen,
  FileText,
  LayoutDashboard,
  Menu,
  Moon,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import type { CharacterDerivedStats } from '../types/gurps';

export type ActiveTab =
  | 'overview'
  | 'attributes'
  | 'traits'
  | 'skills'
  | 'arsenal'
  | 'identity'
  | 'summary';

interface SidebarProps {
  characterName: string;
  avatarUrl: string;
  derived: CharacterDerivedStats;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  counts: {
    advantages: number;
    disadvantages: number;
    skills: number;
    inventory: number;
  };
  onOpenSettingGuide: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  characterName,
  avatarUrl,
  derived,
  activeTab,
  onSelectTab,
  counts,
  onOpenSettingGuide,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const cleanAvatar = avatarUrl.trim();
  useEffect(() => {
    setAvatarFailed(false);
  }, [cleanAvatar]);

  const pointsNegative = derived.remainingPoints < 0;
  const disadvExceeded = derived.disadvantageLimitExceeded;

  const spentClamped = Math.max(0, derived.totalPointsSpent);
  const pointsPct = Math.min(
    100,
    Math.round((spentClamped / CAMPAIGN_CONFIG.MAX_POINTS) * 100)
  );

  const disadvPct = Math.min(
    100,
    Math.round(
      (Math.abs(derived.disadvantagesCost) /
        Math.abs(CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS)) *
        100
    )
  );

  const navItems: {
    id: ActiveTab;
    label: string;
    badge?: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'overview',
      label: 'Visão Geral',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'identity',
      label: 'Identidade & Lore',
      icon: <UserCheck className="h-4 w-4" />,
    },
    {
      id: 'attributes',
      label: 'Atributos',
      icon: <Activity className="h-4 w-4" />,
    },
    {
      id: 'traits',
      label: 'Vantagens & Desvantagens',
      badge: `${counts.advantages + counts.disadvantages}`,
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      id: 'skills',
      label: 'Perícias',
      badge: `${counts.skills}`,
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: 'arsenal',
      label: 'Arsenal & Inventário',
      badge: `${counts.inventory}`,
      icon: <Backpack className="h-4 w-4" />,
    },
    {
      id: 'summary',
      label: 'Resumo / Exportar',
      icon: <FileText className="h-4 w-4" />,
    },
  ];

  const handleSelect = (tab: ActiveTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-zinc-950/95 border-r border-zinc-800/90">
      {/* Top: Character Mini-Card + Setting Guide trigger */}
      <div className="p-4 border-b border-zinc-800/80 space-y-3">
        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/90 p-2.5">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-zinc-700/80 bg-zinc-950 flex items-center justify-center">
            {cleanAvatar && !avatarFailed ? (
              <img
                src={cleanAvatar}
                alt={characterName.trim() || 'Retrato do personagem'}
                onError={() => setAvatarFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-6 w-6 text-zinc-600" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold text-zinc-100">
              {characterName.trim() || 'Operativo Sem Nome'}
            </div>
            <div className="mt-0.5 font-mono text-[11px] font-medium text-emerald-400">
              NT {CAMPAIGN_CONFIG.TECH_LEVEL} • {CAMPAIGN_CONFIG.SPECIES}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onOpenSettingGuide();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-500/40 hover:bg-cyan-500/10 cursor-pointer"
        >
          <Moon className="h-3.5 w-3.5 text-cyan-400" />
          <span>Cenário do Jogo</span>
        </button>
      </div>

      {/* Middle: Vertical Navigation */}
      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        aria-label="Navegação da ficha"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`group flex w-full items-center justify-between gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition cursor-pointer ${
                isActive
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-sm shadow-emerald-950/30'
                  : 'border-transparent text-zinc-400 hover:border-zinc-800 hover:bg-zinc-900/70 hover:text-zinc-100'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={
                    isActive
                      ? 'text-emerald-400'
                      : 'text-zinc-500 group-hover:text-zinc-300'
                  }
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>

              {item.badge !== undefined && (
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-zinc-900 text-zinc-500 group-hover:text-zinc-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom: Discreet Points & Disadvantages Progress */}
      <div className="border-t border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
        {/* Pontos Usados / Limite */}
        <div>
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-medium text-zinc-400">Pontos</span>
            <span
              className={`flex items-center gap-1 font-mono font-semibold ${
                pointsNegative
                  ? 'text-rose-400'
                  : derived.remainingPoints === 0
                    ? 'text-cyan-400'
                    : 'text-emerald-400'
              }`}
            >
              {pointsNegative && <AlertTriangle className="h-3 w-3" />}
              {derived.totalPointsSpent} / {CAMPAIGN_CONFIG.MAX_POINTS} pts
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full transition-all duration-300 ${
                pointsNegative
                  ? 'bg-rose-500'
                  : derived.remainingPoints === 0
                    ? 'bg-cyan-400'
                    : 'bg-emerald-500'
              }`}
              style={{ width: `${pointsPct}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-500">
            <span>
              {pointsNegative
                ? `${Math.abs(derived.remainingPoints)} pts excedidos`
                : `${derived.remainingPoints} pts restantes`}
            </span>
            <span>{pointsPct}%</span>
          </div>
        </div>

        {/* Desvantagens */}
        <div className="pt-1 border-t border-zinc-800/60">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-medium text-zinc-400">Desvantagens</span>
            <span
              className={`flex items-center gap-1 font-mono font-semibold ${
                disadvExceeded
                  ? 'text-rose-400'
                  : derived.disadvantagesCost < 0
                    ? 'text-amber-400'
                    : 'text-zinc-400'
              }`}
            >
              {disadvExceeded && <AlertTriangle className="h-3 w-3" />}
              {derived.disadvantagesCost} / {CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS} pts
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full transition-all duration-300 ${
                disadvExceeded ? 'bg-rose-500' : 'bg-amber-400'
              }`}
              style={{ width: `${disadvPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Bar (< lg) */}
      <div className="no-print sticky top-0 z-40 flex items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu da ficha"
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 hover:border-zinc-700 cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-zinc-100">
              {characterName.trim() || 'Operativo Sem Nome'}
            </div>
            <div className="font-mono text-[10px] text-emerald-400">
              {derived.totalPointsSpent}/{CAMPAIGN_CONFIG.MAX_POINTS} pts • Desv{' '}
              {derived.disadvantagesCost}/{CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettingGuide}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-[11px] font-medium text-cyan-300 cursor-pointer"
        >
          <Moon className="h-3.5 w-3.5" />
          <span>Cenário</span>
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Fechar menu"
              className="absolute right-3 top-3 z-20 rounded-md border border-zinc-800 bg-zinc-900 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Fixed Desktop Sidebar (lg+) */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72">
        {sidebarContent}
      </aside>
    </>
  );
};
