import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../config/campaignConfig';
import {
  generateCharacterWithGemini,
  MAX_AI_PROMPT_LENGTH,
} from '../services/geminiCharacterGenerator';
import type { CharacterSheet } from '../types/gurps';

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
  const [playerName, setPlayerName] = useState(initialPlayerName);
  const [characterName, setCharacterName] = useState('');
  const [conceptPrompt, setConceptPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setPlayerName((curr) => (curr.trim() ? curr : initialPlayerName));
    }
  }, [isOpen, initialPlayerName]);

  if (!isOpen) return null;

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
        prompt: conceptPrompt,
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
      <div className="relative w-full max-w-2xl rounded-2xl border border-emerald-500/30 bg-zinc-900 p-6 shadow-2xl shadow-black/70 sm:p-7">
        {/* Top bar */}
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="ai-generator-title" className="text-lg font-bold text-white">
                Criação Rápida (Assistida por I.A.)
              </h2>
              <p className="text-xs text-zinc-400">
                Gemini 3.8 Flash • Humanos NT {CAMPAIGN_CONFIG.TECH_LEVEL} • Máx.{' '}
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
              rows={5}
              required
              maxLength={MAX_AI_PROMPT_LENGTH}
              disabled={isGenerating}
              value={conceptPrompt}
              onChange={(e) => setConceptPrompt(e.target.value)}
              placeholder="Ex: Ex-policial militar que agora trabalha como detetive particular. Bom com pistolas, investigação e direção defensiva, mas tem insônia e um código de honra rígido..."
              className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
            />
          </div>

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
              disabled={isGenerating || !trimmedLength || isOverLimit}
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
