import React from 'react';
import { ArrowRight, Moon, Shield, Sliders, Sparkles } from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import { formatCurrency } from '../utils/gurpsMath';

interface WelcomeScreenProps {
  onSelectAiCreation: () => void;
  onSelectManualCreation: () => void;
  onOpenSettingGuide: () => void;
  savedCharacterName?: string | null;
  onContinueSaved?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onSelectAiCreation,
  onSelectManualCreation,
  onOpenSettingGuide,
  savedCharacterName,
  onContinueSaved,
}) => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-950 px-4 py-10 text-zinc-100">
      {/* Subtle tactical background glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.12),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(6,182,212,0.08),_transparent_45%)]" />

      <div className="relative z-10 w-full max-w-5xl space-y-8">
        {/* Header / Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs font-medium text-emerald-300">
            <Shield className="h-3.5 w-3.5" />
            <span>
              GURPS 4ª EDIÇÃO • NT {CAMPAIGN_CONFIG.TECH_LEVEL} ({CAMPAIGN_CONFIG.SPECIES}) •{' '}
              {CAMPAIGN_CONFIG.MAX_POINTS} PTS • {formatCurrency(CAMPAIGN_CONFIG.STARTING_MONEY)}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Criador Tático de Fichas
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-zinc-400 sm:text-base">
            Cenário <span className="font-semibold text-zinc-200">O Espreitar da Lua</span> —
            escolha como deseja iniciar a montagem do seu operativo.
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenSettingGuide}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/20 cursor-pointer"
            >
              <Moon className="h-4 w-4 text-cyan-300" />
              <span>Cenário do Jogo</span>
            </button>
          </div>
        </div>

        {/* Two Cards Side-by-Side */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Card 1: AI Quick Creation */}
          <button
            type="button"
            onClick={onSelectAiCreation}
            className="group relative flex flex-col justify-between rounded-2xl border border-emerald-500/40 bg-zinc-900/90 p-7 text-left shadow-2xl shadow-emerald-950/30 transition duration-200 hover:-translate-y-1 hover:border-emerald-400 hover:bg-zinc-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
          >
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 transition group-hover:scale-105">
                  <Sparkles className="h-6 w-6" />
                </div>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  Recomendado para Iniciantes
                </span>
              </div>

              <h2 className="text-xl font-bold text-white group-hover:text-emerald-300 transition">
                Criação Rápida (Assistida por I.A.)
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Descreva a história, profissão e personalidade do seu personagem em texto livre e a
                I.A. montará automaticamente os atributos, perícias, vantagens e equipamentos
                respeitando o limite de 50 pontos e R$ 5.000.
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <span>Iniciar com I.A. (Gemini)</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* Card 2: Manual Creation */}
          <button
            type="button"
            onClick={onSelectManualCreation}
            className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/80 p-7 text-left shadow-xl transition duration-200 hover:-translate-y-1 hover:border-cyan-500/60 hover:bg-zinc-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/60"
          >
            <div>
              <div className="mb-5 flex items-center justify-between gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 transition group-hover:scale-105">
                  <Sliders className="h-6 w-6" />
                </div>

                <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800/80 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-300">
                  Controle Total
                </span>
              </div>

              <h2 className="text-xl font-bold text-white group-hover:text-cyan-300 transition">
                Criação Manual
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Construa seu personagem passo a passo, escolhendo manualmente cada atributo,
                vantagem, perícia e item do inventário com controle total sobre cada ponto.
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <span>Abrir Editor Manual</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>

        {/* Optional resume saved character link */}
        {savedCharacterName && onContinueSaved && (
          <div className="text-center">
            <button
              type="button"
              onClick={onContinueSaved}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white cursor-pointer"
            >
              <span>Continuar ficha salva anteriormente:</span>
              <strong className="text-emerald-400">{savedCharacterName}</strong>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

