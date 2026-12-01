import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Backpack,
  BookOpen,
  FileText,
  LayoutDashboard,
  Moon,
  RotateCcw,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import type { CharacterDerivedStats } from '../types/gurps';

export type ActiveTab =
  | 'overview'
  | 'identity'
  | 'attributes'
  | 'traits'
  | 'skills'
  | 'arsenal'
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
  onOpenAiGenerator: () => void;
  onReset: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  characterName,
  avatarUrl,
  derived,
  activeTab,
  onSelectTab,
  counts,
  onOpenSettingGuide,
  onOpenAiGenerator,
  onReset,
}) => {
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

  const traitsCount = counts.advantages + counts.disadvantages;

  const navItems: {
    id: ActiveTab;
    label: string;
    mobileLabel: string;
    badge?: string;
    mobileBadge?: number;
    showInMobileBottom?: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'overview',
      label: 'Visão Geral',
      mobileLabel: 'Geral',
      showInMobileBottom: true,
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'identity',
      label: 'Personagem',
      mobileLabel: 'Personagem',
      showInMobileBottom: false,
      icon: <UserCheck className="h-4 w-4" />,
    },
    {
      id: 'attributes',
      label: 'Atributos',
      mobileLabel: 'Atributos',
      showInMobileBottom: true,
      icon: <Activity className="h-4 w-4" />,
    },
    {
      id: 'traits',
      label: 'Traços',
      mobileLabel: 'Traços',
      badge: `${traitsCount}`,
      mobileBadge: traitsCount,
      showInMobileBottom: true,
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      id: 'skills',
      label: 'Perícias',
      mobileLabel: 'Perícias',
      badge: `${counts.skills}`,
      mobileBadge: counts.skills,
      showInMobileBottom: true,
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: 'arsenal',
      label: 'Arsenal & Inventário',
      mobileLabel: 'Loja',
      badge: `${counts.inventory}`,
      mobileBadge: counts.inventory,
      showInMobileBottom: true,
      icon: <Backpack className="h-4 w-4" />,
    },
    {
      id: 'summary',
      label: 'Resumo / Exportar',
      mobileLabel: 'Resumo',
      showInMobileBottom: false,
      icon: <FileText className="h-4 w-4" />,
    },
  ];

  const mobileBottomItems = navItems.filter((item) => item.showInMobileBottom);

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
          onClick={onOpenSettingGuide}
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
              onClick={() => onSelectTab(item.id)}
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
      {/* Sticky Top Bar Mobile (< lg) */}
      <header className="no-print sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-950/95 px-2 py-2 backdrop-blur-md lg:hidden">
        {/* Left: Agent Profile (Avatar + Name/Points -> Identidade & Lore) + Nova Ficha */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectTab('identity')}
            title="Identidade & Lore"
            aria-label="Abrir perfil em Identidade e Lore"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg text-left transition active:opacity-85 cursor-pointer"
          >
            <span
              className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-zinc-900 transition ${
                activeTab === 'identity'
                  ? 'border-emerald-500 ring-1 ring-emerald-500/40'
                  : 'border-zinc-700/80'
              }`}
            >
              {cleanAvatar && !avatarFailed ? (
                <img
                  src={cleanAvatar}
                  alt={characterName.trim() || 'Retrato do personagem'}
                  onError={() => setAvatarFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User
                  className={`h-4 w-4 ${
                    activeTab === 'identity' ? 'text-emerald-400' : 'text-zinc-400'
                  }`}
                />
              )}
            </span>

            <span className="min-w-0 flex-1">
              <span
                className={`block truncate text-xs font-bold ${
                  activeTab === 'identity' ? 'text-emerald-300' : 'text-zinc-100'
                }`}
              >
                {characterName.trim() || 'Operativo Sem Nome'}
              </span>
              <span className="mt-0.5 flex items-center gap-1 font-mono text-[10px]">
                <span
                  className={`font-semibold ${
                    pointsNegative
                      ? 'text-rose-400'
                      : derived.remainingPoints === 0
                        ? 'text-cyan-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {derived.remainingPoints}/{CAMPAIGN_CONFIG.MAX_POINTS} pts
                </span>
                <span className="text-zinc-600">•</span>
                <span
                  className={`font-semibold ${
                    disadvExceeded
                      ? 'text-rose-400'
                      : derived.disadvantagesCost < 0
                        ? 'text-amber-400'
                        : 'text-zinc-400'
                  }`}
                >
                  {derived.disadvantagesCost}/{CAMPAIGN_CONFIG.MAX_DISADVANTAGE_POINTS}
                </span>
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Nova Ficha"
            aria-label="Nova Ficha"
            className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-red-500/40 bg-red-950/30 text-red-400 transition hover:bg-red-950/50 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Right: Cenário do Jogo, Gerar com I.A. & Resumo/Exportar (highlighted) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onOpenSettingGuide}
            title="Cenário do Jogo"
            aria-label="Cenário do Jogo"
            className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-900 text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100 active:scale-95 cursor-pointer"
          >
            <Moon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenAiGenerator}
            title="Gerar com I.A."
            aria-label="Gerar com I.A."
            className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-900 text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100 active:scale-95 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('summary')}
            title="Resumo / Exportar PDF"
            aria-label="Resumo / Exportar PDF"
            className={`flex h-[38px] w-[38px] items-center justify-center gap-1.5 rounded-lg border border-emerald-500 bg-emerald-500/10 text-emerald-400 transition hover:bg-emerald-500/20 active:scale-95 min-[375px]:w-auto min-[375px]:px-2.5 cursor-pointer ${
              activeTab === 'summary' ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/50' : ''
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span className="hidden text-xs font-semibold min-[375px]:inline">Resumo</span>
          </button>
        </div>
      </header>

      {/* Fixed Bottom Navigation Bar Mobile (< lg) — 5 equal columns, zero overflow */}
      <nav
        aria-label="Navegação inferior"
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid w-full grid-cols-5 px-1 py-1">
          {mobileBottomItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[10px] font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className={isActive ? 'text-emerald-400' : 'text-zinc-400'}>
                  {item.icon}
                </span>
                <span className="w-full truncate text-center leading-tight">
                  {item.mobileLabel}
                </span>

                {item.mobileBadge !== undefined && item.mobileBadge > 0 && (
                  <span
                    className={`absolute right-2 top-0.5 min-w-[14px] rounded-full px-1 text-center font-mono text-[9px] font-bold leading-tight ${
                      isActive
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-zinc-800 text-cyan-300'
                    }`}
                  >
                    {item.mobileBadge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Fixed Desktop Sidebar (lg+) */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72">
        {sidebarContent}
      </aside>
    </>
  );
};
