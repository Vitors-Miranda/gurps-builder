import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Eye,
  Gem,
  MapPin,
  Moon,
  Radio,
  Shield,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { SETTING_GUIDE } from '../data/catalog';

type SettingTab = 'overview' | 'factions' | 'environments';

interface SettingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FACTION_BADGE_STYLES: Record<string, string> = {
  fac_nova_ordem: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  fac_bibliotecarios: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  fac_mercantes: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  fac_lunaticos: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  fac_independentes: 'border-zinc-600/60 bg-zinc-800 text-zinc-300',
};

const ENVIRONMENT_BADGE_STYLES: Record<string, string> = {
  env_cidades: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  env_zonas_rurais: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  env_natureza: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
};

export const SettingGuideModal: React.FC<SettingGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingTab>('overview');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs: { id: SettingTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Visão Geral e A Lua',
      icon: <Moon className="h-3.5 w-3.5" />,
    },
    {
      id: 'factions',
      label: 'Facções',
      icon: <Users className="h-3.5 w-3.5" />,
    },
    {
      id: 'environments',
      label: 'Ambientes e Perigos',
      icon: <Compass className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setting-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-cyan-500/30 bg-zinc-900 shadow-2xl shadow-black/75">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 bg-zinc-950/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="setting-guide-title" className="text-lg font-bold text-white">
                  {SETTING_GUIDE.title}
                </h2>
                <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  {SETTING_GUIDE.year}
                </span>
              </div>
              <p className="text-xs text-zinc-400">{SETTING_GUIDE.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar guia do cenário"
            className="rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Internal Navigation Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-zinc-800 bg-zinc-950/40 px-6 py-2.5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4">
                <div className="mb-1.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <Eye className="h-4 w-4" />
                  <span>Contexto do Mundo ({SETTING_GUIDE.year})</span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-200">
                  {SETTING_GUIDE.overview.summary}
                </p>
              </div>

              {/* Visual Causal Chain Diagram: Lua -> Cristal -> Radiação -> Anomalia */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-4">
                <div className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Cadeia de Fenômenos Lunares
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
                  {[
                    {
                      label: SETTING_GUIDE.overview.causalChain[0] ?? 'Lua',
                      sub: 'Olho / Fases',
                      icon: <Moon className="h-4 w-4 text-zinc-200" />,
                      boxClass: 'border-zinc-700 bg-zinc-900 text-zinc-100',
                    },
                    {
                      label: SETTING_GUIDE.overview.causalChain[1] ?? 'Cristal',
                      sub: 'Cristais Pálidos',
                      icon: <Gem className="h-4 w-4 text-cyan-300" />,
                      boxClass: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200',
                    },
                    {
                      label: SETTING_GUIDE.overview.causalChain[2] ?? 'Radiação',
                      sub: 'Energia Lunar',
                      icon: <Radio className="h-4 w-4 text-amber-300" />,
                      boxClass: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
                    },
                    {
                      label: SETTING_GUIDE.overview.causalChain[3] ?? 'Anomalia',
                      sub: 'Distorção & Artefatos',
                      icon: <AlertTriangle className="h-4 w-4 text-indigo-300" />,
                      boxClass: 'border-indigo-500/45 bg-indigo-500/15 text-indigo-200',
                    },
                  ].map((step, idx, arr) => (
                    <React.Fragment key={step.label}>
                      <div
                        className={`flex min-w-[115px] flex-1 items-center gap-2 rounded-lg border px-3 py-2 ${step.boxClass}`}
                      >
                        <span className="shrink-0">{step.icon}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-tight">{step.label}</div>
                          <div className="truncate font-mono text-[9px] opacity-80">
                            {step.sub}
                          </div>
                        </div>
                      </div>
                      {idx < arr.length - 1 && (
                        <ArrowRight className="hidden h-4 w-4 shrink-0 text-emerald-400 sm:block" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {SETTING_GUIDE.overview.highlights.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-300">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Official Conditions / Races */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Condições Existenciais dos Personagens
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {SETTING_GUIDE.overview.conditions.map((cond) => {
                    const isCasca = cond.name === 'Casca Lunar';
                    const isCasulo = cond.name === 'Casulo';
                    return (
                      <div
                        key={cond.id}
                        className={`rounded-lg border p-3 ${
                          isCasulo
                            ? 'border-indigo-500/50 bg-indigo-500/10'
                            : isCasca
                              ? 'border-cyan-500/45 bg-cyan-500/10'
                              : 'border-zinc-800 bg-zinc-900/70'
                        }`}
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-1.5">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                            {isCasulo ? (
                              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                            ) : isCasca ? (
                              <Gem className="h-3.5 w-3.5 text-cyan-300" />
                            ) : (
                              <User className="h-3.5 w-3.5 text-zinc-400" />
                            )}
                            <span>{cond.name}</span>
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                              isCasulo
                                ? 'border-indigo-400/40 bg-indigo-500/20 text-indigo-200'
                                : isCasca
                                  ? 'border-cyan-400/40 bg-cyan-500/20 text-cyan-200'
                                  : 'border-zinc-700 bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            {cond.badge}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-zinc-300">
                          {cond.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'factions' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SETTING_GUIDE.factions.map((faction) => {
                const badgeStyle =
                  FACTION_BADGE_STYLES[faction.id] ??
                  'border-zinc-700 bg-zinc-800 text-zinc-300';
                return (
                  <div
                    key={faction.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
                  >
                    <div>
                      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                        <h3 className="flex items-center gap-1.5 text-sm font-bold text-white">
                          <Shield className="h-4 w-4 text-cyan-400 shrink-0" />
                          <span>{faction.name}</span>
                        </h3>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${badgeStyle}`}
                        >
                          {faction.alignment}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-zinc-300">
                        {faction.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 border-t border-zinc-800/80 pt-2.5 font-mono text-[11px] text-zinc-400">
                      <MapPin className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                      <span>{faction.territory}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'environments' && (
            <div className="space-y-3">
              {SETTING_GUIDE.environments.map((env) => {
                const riskStyle =
                  ENVIRONMENT_BADGE_STYLES[env.id] ??
                  'border-zinc-700 bg-zinc-800 text-zinc-300';
                return (
                  <div
                    key={env.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                        <span>{env.name}</span>
                      </h3>
                      <span
                        className={`rounded border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${riskStyle}`}
                      >
                        {env.riskLevel}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-300">
                      {env.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-950/60 px-6 py-3">
          <span className="text-[11px] text-zinc-500">
            Consulta rápida • O progresso da sua ficha permanece intacto
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-cyan-500/50 hover:text-cyan-200 cursor-pointer"
          >
            Fechar Guia
          </button>
        </div>
      </div>
    </div>
  );
};

