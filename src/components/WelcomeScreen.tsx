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
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-zinc-950 px-3.5 py-4 text-zinc-100 md:justify-center md:px-4 md:py-10">
      {/* Subtle tactical background glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.12),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(6,182,212,0.08),_transparent_45%)]" />

      <div className="relative z-10 mx-auto my-auto w-full max-w-5xl space-y-3.5 md:space-y-8">
        {/* Header / Title */}
        <div className="text-center space-y-1.5 md:space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 md:gap-2 md:px-3.5 md:py-1 md:text-xs">
            <Shield className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5" />
            <span>
              GURPS 4E • NT {CAMPAIGN_CONFIG.TECH_LEVEL} ({CAMPAIGN_CONFIG.SPECIES}) •{' '}
              {CAMPAIGN_CONFIG.MAX_POINTS} PTS • {formatCurrency(CAMPAIGN_CONFIG.STARTING_MONEY)}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Criador Tático de Fichas
          </h1>
          <p className="mx-auto max-w-2xl text-xs text-zinc-400 md:text-base">
            Cenário <span className="font-semibold text-zinc-200">O Espreitar da Lua</span> —
            escolha como deseja iniciar seu operativo.
          </p>

          <div className="pt-0.5 md:pt-1">
            <button
              type="button"
              onClick={onOpenSettingGuide}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/20 md:gap-2 md:px-4 md:py-2 md:text-xs cursor-pointer"
            >
              <Moon className="h-3.5 w-3.5 text-cyan-300 md:h-4 md:w-4" />
              <span>Cenário do Jogo</span>
            </button>
          </div>
        </div>

        {/* Two Cards Side-by-Side (Compact single-view on mobile, spacious on md+) */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6">
          {/* Card 1: AI Quick Creation */}
          <button
            type="button"
            onClick={onSelectAiCreation}
            className="group relative flex flex-col justify-between rounded-xl border border-emerald-500/40 bg-zinc-900/90 p-4 text-left shadow-2xl shadow-emerald-950/30 transition duration-200 hover:-translate-y-1 hover:border-emerald-400 hover:bg-zinc-900 md:rounded-2xl md:p-7 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
          >
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 md:mb-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 transition group-hover:scale-105 md:h-12 md:w-12 md:rounded-xl">
                  <Sparkles className="h-4 w-4 md:h-6 md:w-6" />
                </div>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300 md:px-3 md:py-1 md:text-[11px]">
                  Recomendado para Iniciantes
                </span>
              </div>

              <h2 className="text-base font-bold text-white transition group-hover:text-emerald-300 md:text-xl">
                Criação Rápida (Assistida por I.A.)
              </h2>

              <p className="mt-1.5 text-xs leading-snug text-zinc-300 md:mt-3 md:text-sm md:leading-relaxed">
                Descreva a história, profissão e personalidade do seu personagem em texto livre e a
                I.A. montará automaticamente os atributos, perícias, vantagens e equipamentos
                respeitando o limite de 50 pontos e R$ 5.000.
              </p>
            </div>

            <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400 md:mt-6 md:gap-2 md:text-xs">
              <span>Iniciar com I.A. (Gemini)</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 md:h-4 md:w-4" />
            </div>
          </button>

          {/* Card 2: Manual Creation */}
          <button
            type="button"
            onClick={onSelectManualCreation}
            className="group relative flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 text-left shadow-xl transition duration-200 hover:-translate-y-1 hover:border-cyan-500/60 hover:bg-zinc-900 md:rounded-2xl md:p-7 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/60"
          >
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2 md:mb-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 transition group-hover:scale-105 md:h-12 md:w-12 md:rounded-xl">
                  <Sliders className="h-4 w-4 md:h-6 md:w-6" />
                </div>

                <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800/80 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-300 md:px-3 md:py-1 md:text-[11px]">
                  Controle Total
                </span>
              </div>

              <h2 className="text-base font-bold text-white transition group-hover:text-cyan-300 md:text-xl">
                Criação Manual
              </h2>

              <p className="mt-1.5 text-xs leading-snug text-zinc-400 md:mt-3 md:text-sm md:leading-relaxed">
                Construa seu personagem passo a passo, escolhendo manualmente cada atributo,
                vantagem, perícia e item do inventário com controle total sobre cada ponto.
              </p>
            </div>

            <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400 md:mt-6 md:gap-2 md:text-xs">
              <span>Abrir Editor Manual</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 md:h-4 md:w-4" />
            </div>
          </button>
        </div>

        {/* Optional resume saved character link */}
        {savedCharacterName && onContinueSaved && (
          <div className="text-center">
            <button
              type="button"
              onClick={onContinueSaved}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white md:gap-2 md:px-4 md:py-2 md:text-xs cursor-pointer"
            >
              <span>Continuar ficha salva:</span>
              <strong className="text-emerald-400">{savedCharacterName}</strong>
              <ArrowRight className="h-3 w-3 text-zinc-400 md:h-3.5 md:w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
