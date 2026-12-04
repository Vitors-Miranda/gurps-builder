import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Gem,
  Info,
  KeyRound,
  Loader2,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import {
  generateCharacterWithGemini,
  MAX_AI_PROMPT_LENGTH,
} from '../services/geminiCharacterGenerator';
import type { CharacterCondition, CharacterSheet } from '../types/gurps';
import { CHARACTER_CONDITIONS } from '../utils/conditionConfig';

interface AiGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerated: (sheet: CharacterSheet) => void;
  initialPlayerName?: string;
  backLabel?: string;
}

export const AiGeneratorModal: React.FC<AiGeneratorModalProps> = ({
  isOpen,
  onClose,
  onGenerated,
  initialPlayerName = '',
  backLabel = 'Voltar',
}) => {
  const envApiKey = (import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();

  const [playerName, setPlayerName] = useState(initialPlayerName);
  const [characterName, setCharacterName] = useState('');
  const [condition, setCondition] = useState<CharacterCondition>('Humano');
  const [conceptPrompt, setConceptPrompt] = useState('');
  const [manualApiKey, setManualApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setPlayerName((curr) => (curr.trim() ? curr : initialPlayerName));
    }
  }, [isOpen, initialPlayerName]);

  if (!isOpen) return null;

  const activeApiKey = envApiKey || manualApiKey.trim();
  const trimmedLength = conceptPrompt.trim().length;
  const isOverLimit = trimmedLength > MAX_AI_PROMPT_LENGTH;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating || isOverLimit) return;

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      const generatedSheet = await generateCharacterWithGemini({
        playerName,
        characterName,
        condition,
        prompt: conceptPrompt,
        apiKey: activeApiKey,
      });
      onGenerated(generatedSheet);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Os servidores de I.A. estão congestionados no momento. Aguarde alguns segundos e clique em Gerar Ficha novamente.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-generator-title"
    >
      <div className="relative my-auto w-full max-w-2xl rounded-2xl border border-emerald-500/30 bg-zinc-900 p-5 shadow-2xl shadow-black/70 sm:p-7">
        {/* Top bar */}
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="ai-generator-title" className="text-lg font-bold text-white">
                Criação Rápida (Assistida por I.A.)
              </h2>
              <p className="text-xs text-zinc-400">
                Gemini 3.8 Flash • NT {CAMPAIGN_CONFIG.TECH_LEVEL} • Máx.{' '}
                {CAMPAIGN_CONFIG.MAX_POINTS} pts e R$ {CAMPAIGN_CONFIG.STARTING_MONEY}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isGenerating}
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-40 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Condition / Race 3-Option Selector + Explanatory Guide */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-zinc-300">
                Condição / Origem do Personagem
              </label>
              <span className="font-mono text-[10px] text-zinc-500">
                Lua → Cristal → Radiação → Anomalia
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {CHARACTER_CONDITIONS.map((opt) => {
                const isSelected = condition === opt.value;
                const isCasca = opt.value === 'Casca Lunar';
                const isCasulo = opt.value === 'Casulo';

                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setCondition(opt.value)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? isCasulo
                          ? 'border-indigo-400 bg-indigo-500/15 text-white ring-1 ring-indigo-400/50'
                          : isCasca
                            ? 'border-cyan-400 bg-cyan-500/15 text-white ring-1 ring-cyan-400/40'
                            : 'border-emerald-500/60 bg-emerald-500/15 text-white ring-1 ring-emerald-500/30'
                        : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {isCasulo ? (
                      <Sparkles
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-violet-300' : 'text-zinc-500'
                        }`}
                      />
                    ) : isCasca ? (
                      <Gem
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-cyan-300' : 'text-zinc-500'
                        }`}
                      />
                    ) : (
                      <User
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-emerald-400' : 'text-zinc-500'
                        }`}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{opt.label}</div>
                      <div className="truncate font-mono text-[9px] opacity-75">
                        {opt.shortTag}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Guide Card Explaining All 3 Conditions */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Info className="h-3.5 w-3.5 text-cyan-400" />
                <span>Significado das Condições</span>
              </div>
              <div className="space-y-1 text-[11px] leading-snug">
                {CHARACTER_CONDITIONS.map((opt) => {
                  const active = condition === opt.value;
                  return (
                    <div
                      key={opt.value}
                      className={active ? 'text-zinc-100' : 'text-zinc-500'}
                    >
                      <strong
                        className={
                          active
                            ? opt.value === 'Casulo'
                              ? 'text-indigo-300'
                              : opt.value === 'Casca Lunar'
                                ? 'text-cyan-300'
                                : 'text-emerald-300'
                            : 'text-zinc-400'
                        }
                      >
                        {opt.label}:
                      </strong>{' '}
                      {opt.description}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Nome do Jogador
              </label>
              <input
                type="text"
                disabled={isGenerating}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Seu nome"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Nome do Personagem{' '}
                <span className="font-normal text-zinc-500">(opcional)</span>
              </label>
              <input
                type="text"
                maxLength={100}
                disabled={isGenerating}
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                placeholder="Deixe vazio para a I.A. sugerir"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="block text-xs font-medium text-zinc-300">
                Conceito, História e Especialidades do Personagem
              </label>
              <span
                className={`font-mono text-[11px] ${
                  isOverLimit ? 'text-rose-400 font-semibold' : 'text-zinc-500'
                }`}
              >
                {conceptPrompt.length}/{MAX_AI_PROMPT_LENGTH}
              </span>
            </div>
            <textarea
              rows={4}
              required
              maxLength={MAX_AI_PROMPT_LENGTH}
              disabled={isGenerating}
              value={conceptPrompt}
              onChange={(e) => setConceptPrompt(e.target.value)}
              placeholder="Ex: Ex-policial militar que agora trabalha como detetive particular. Bom com pistolas, investigação e direção defensiva, mas tem insônia e um código de honra rígido..."
              className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          {/* Discreet API key field when VITE_GEMINI_API_KEY is not configured */}
          {!envApiKey && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                  <KeyRound className="h-3.5 w-3.5 text-amber-400" />
                  <span>Chave API Gemini</span>
                </label>
                <span className="text-[10px] text-zinc-500">
                  Usada apenas no seu navegador
                </span>
              </div>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  required
                  disabled={isGenerating}
                  value={manualApiKey}
                  onChange={(e) => setManualApiKey(e.target.value)}
                  placeholder="Cole sua chave AIza... do Google AI Studio"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 py-1.5 pl-2.5 pr-9 font-mono text-xs text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey((prev) => !prev)}
                  aria-label={showApiKey ? 'Ocultar chave' : 'Mostrar chave'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                >
                  {showApiKey ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </button>

            <button
              type="submit"
              disabled={isGenerating || !trimmedLength || isOverLimit || !activeApiKey}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-5 py-2.5 text-xs font-semibold text-emerald-200 shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-500/30 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-300" />
                  <span className="animate-pulse">
                    Analisando perfil tático e alocando pontos...
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  <span>Gerar Ficha Completa</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
