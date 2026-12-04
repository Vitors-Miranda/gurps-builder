import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  FileText,
  Gem,
  Link2,
  Loader2,
  Sparkles,
  Trash2,
  User,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { generatePortraitWithPollinations } from '../services/pollinationsPortraitGenerator';
import type { CharacterCondition, CharacterIdentity } from '../types/gurps';
import {
  CHARACTER_CONDITIONS,
  CHARACTER_CONDITIONS_MAP,
  normalizeCondition,
} from '../utils/conditionConfig';
import { PortraitAvatar } from './PortraitAvatar';

const MAX_AVATAR_DIMENSION = 400;
const AVATAR_JPEG_QUALITY = 0.8;
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

interface IdentityLoreTabProps {
  avatarUrl: string;
  identity: CharacterIdentity;
  onChangeAvatarUrl: (url: string) => void;
  onChangeIdentity: (field: keyof CharacterIdentity, value: string) => void;
}

export const IdentityLoreTab: React.FC<IdentityLoreTabProps> = ({
  avatarUrl,
  identity,
  onChangeAvatarUrl,
  onChangeIdentity,
}) => {
  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appearanceTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isGeneratingPortrait, setIsGeneratingPortrait] = useState(false);
  const [portraitFeedback, setPortraitFeedback] = useState<{
    tone: 'warn' | 'err' | 'ok';
    text: string;
  } | null>(null);
  const [externalUrlInput, setExternalUrlInput] = useState(() =>
    avatarUrl && !avatarUrl.startsWith('data:') ? avatarUrl : ''
  );

  const activeCondition: CharacterCondition = normalizeCondition(identity.condition);
  const activeConditionInfo = CHARACTER_CONDITIONS_MAP.get(activeCondition);

  useEffect(() => {
    setExternalUrlInput(avatarUrl && !avatarUrl.startsWith('data:') ? avatarUrl : '');
  }, [avatarUrl]);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const hasValidExt = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!ACCEPTED_IMAGE_TYPES.has(file.type) && !hasValidExt) {
      setAvatarError('Formato inválido. Use JPG, PNG ou WEBP.');
      return;
    }

    setAvatarError(null);
    const reader = new FileReader();
    reader.onerror = () => {
      setAvatarError('Não foi possível ler o arquivo de imagem.');
    };
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        setAvatarError('Arquivo de imagem corrompido ou incompatível.');
      };
      img.onload = () => {
        const canvas = canvasRef.current ?? document.createElement('canvas');
        const srcWidth = img.naturalWidth || img.width;
        const srcHeight = img.naturalHeight || img.height;
        const scale = Math.min(1, MAX_AVATAR_DIMENSION / Math.max(srcWidth, srcHeight));
        const targetWidth = Math.max(1, Math.round(srcWidth * scale));
        const targetHeight = Math.max(1, Math.round(srcHeight * scale));

        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setAvatarError('Erro ao processar imagem no navegador.');
          return;
        }

        ctx.fillStyle = '#18181b';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const compressedBase64 = canvas.toDataURL('image/jpeg', AVATAR_JPEG_QUALITY);
        onChangeAvatarUrl(compressedBase64);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleExternalUrlChange = (value: string) => {
    setExternalUrlInput(value);
    setAvatarError(null);
    onChangeAvatarUrl(value.trim());
  };

  const handleRemoveAvatar = () => {
    setAvatarError(null);
    setPortraitFeedback(null);
    setExternalUrlInput('');
    onChangeAvatarUrl('');
  };

  const handleGenerateAiPortrait = async () => {
    if (isGeneratingPortrait) return;

    if (!identity.appearance.trim()) {
      setPortraitFeedback({
        tone: 'warn',
        text: 'Preencha uma breve descrição em Aparência Física antes de gerar o retrato com I.A.',
      });
      appearanceTextareaRef.current?.focus();
      return;
    }

    setAvatarError(null);
    setPortraitFeedback(null);
    setIsGeneratingPortrait(true);

    try {
      const compressedDataUrl = await generatePortraitWithPollinations(
        {
          gender: identity.gender,
          age: identity.age,
          appearance: identity.appearance,
          condition: activeCondition,
        },
        canvasRef.current
      );
      onChangeAvatarUrl(compressedDataUrl);
      setPortraitFeedback({
        tone: 'ok',
        text: 'Retrato gerado e salvo localmente na ficha!',
      });
    } catch (err) {
      setPortraitFeedback({
        tone: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Erro ao gerar o retrato com I.A. Tente novamente.',
      });
    } finally {
      setIsGeneratingPortrait(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Condition / Race Selector Card */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-100">
              Condição / Raça do Personagem
            </h2>
            <p className="text-xs text-zinc-400">
              Define sua origem frente à cadeia lunar (Lua → Cristal → Radiação → Anomalia)
            </p>
          </div>
          <span
            className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
              activeCondition === 'Casulo'
                ? 'border-indigo-400/60 bg-indigo-500/15 text-indigo-200'
                : activeCondition === 'Casca Lunar'
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-300'
            }`}
          >
            {activeCondition}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {CHARACTER_CONDITIONS.map((opt) => {
            const isSelected = activeCondition === opt.value;
            const isCasca = opt.value === 'Casca Lunar';
            const isCasulo = opt.value === 'Casulo';

            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeIdentity('condition', opt.value)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition cursor-pointer ${
                  isSelected
                    ? isCasulo
                      ? 'border-indigo-400 bg-indigo-500/15 text-white ring-1 ring-indigo-400/50 shadow-[0_0_14px_rgba(99,102,241,0.25)]'
                      : isCasca
                        ? 'border-cyan-400 bg-cyan-500/15 text-white ring-1 ring-cyan-400/40 shadow-[0_0_14px_rgba(34,211,238,0.2)]'
                        : 'border-emerald-500/60 bg-emerald-500/10 text-white ring-1 ring-emerald-500/30'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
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
                    <div className="truncate font-mono text-[10px] opacity-75">
                      {opt.shortTag}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {activeConditionInfo && (
          <div
            className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
              activeCondition === 'Casulo'
                ? 'border-indigo-500/35 bg-indigo-950/25 text-indigo-100'
                : activeCondition === 'Casca Lunar'
                  ? 'border-cyan-500/35 bg-cyan-950/25 text-cyan-100'
                  : 'border-zinc-800 bg-zinc-950/70 text-zinc-300'
            }`}
          >
            <strong className="font-semibold">{activeConditionInfo.label}:</strong>{' '}
            {activeConditionInfo.description}
          </div>
        )}
      </section>

      {/* Portrait + Basic Bio Fields */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-zinc-800 pb-3">
          <UserCheck className="h-5 w-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-zinc-100">
            Dados Pessoais & Retrato Tático
          </h2>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Tactical Portrait Upload & URL */}
          <div className="flex w-full shrink-0 flex-col items-center gap-3 rounded-xl border border-zinc-800/90 bg-zinc-950/70 p-4 sm:flex-row sm:items-start lg:w-60 lg:flex-col lg:items-center">
            <input
              ref={avatarFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={handleAvatarFileChange}
              className="hidden"
            />
            <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

            <PortraitAvatar
              avatarUrl={avatarUrl}
              alt={identity.characterName.trim() || 'Retrato do personagem'}
              condition={activeCondition}
              size="lg"
              isLoading={isGeneratingPortrait}
            />

            <div className="flex w-full flex-1 flex-col gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isGeneratingPortrait}
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{avatarUrl ? 'Trocar Foto' : 'Carregar Foto'}</span>
                </button>

                {avatarUrl && (
                  <button
                    type="button"
                    disabled={isGeneratingPortrait}
                    onClick={handleRemoveAvatar}
                    title="Remover foto"
                    aria-label="Remover foto"
                    className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-zinc-400">
                  <Link2 className="h-3 w-3 text-zinc-500" />
                  <span>Ou URL da imagem</span>
                </label>
                <input
                  type="url"
                  value={externalUrlInput}
                  onChange={(e) => handleExternalUrlChange(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <p className="text-[10px] leading-tight text-zinc-500">
                JPG, PNG ou WEBP (otimizado para 400×400 JPEG).
              </p>

              {avatarError && (
                <p className="text-[11px] font-medium text-rose-400">{avatarError}</p>
              )}
            </div>
          </div>

          {/* Spacious Identity Fields */}
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Nome do Personagem
              </label>
              <input
                type="text"
                value={identity.characterName}
                onChange={(e) => onChangeIdentity('characterName', e.target.value)}
                placeholder="Ex: Lucas Vianna"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Nome do Jogador
              </label>
              <input
                type="text"
                value={identity.playerName}
                onChange={(e) => onChangeIdentity('playerName', e.target.value)}
                placeholder="Seu nome"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:col-span-2 lg:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">Sexo</label>
                <input
                  type="text"
                  value={identity.gender}
                  onChange={(e) => onChangeIdentity('gender', e.target.value)}
                  placeholder="M / F / Outro"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">Idade</label>
                <input
                  type="text"
                  value={identity.age}
                  onChange={(e) => onChangeIdentity('age', e.target.value)}
                  placeholder="Ex: 29"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Altura (cm)
                </label>
                <input
                  type="text"
                  value={identity.heightCm}
                  onChange={(e) => onChangeIdentity('heightCm', e.target.value)}
                  placeholder="178"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Peso (kg)
                </label>
                <input
                  type="text"
                  value={identity.weightKg}
                  onChange={(e) => onChangeIdentity('weightKg', e.target.value)}
                  placeholder="76"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wide Appearance & Lore Textareas */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-zinc-800 pb-3">
          <FileText className="h-5 w-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-zinc-100">
            Aparência Física & História / Lore
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-medium text-zinc-300">
                Aparência Física
              </label>

              <button
                type="button"
                disabled={isGeneratingPortrait}
                onClick={handleGenerateAiPortrait}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-200 shadow-sm transition hover:border-emerald-400/60 hover:from-emerald-500/25 hover:to-cyan-500/25 disabled:opacity-55 cursor-pointer disabled:cursor-not-allowed"
              >
                {isGeneratingPortrait ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-300" />
                    <span className="animate-pulse">Gerando retrato...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Gerar Retrato com I.A.</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              ref={appearanceTextareaRef}
              rows={7}
              value={identity.appearance}
              onChange={(e) => {
                if (portraitFeedback?.tone === 'warn') setPortraitFeedback(null);
                onChangeIdentity('appearance', e.target.value);
              }}
              placeholder="Traços marcantes, vestimenta habitual, cicatrizes, formações cristalinas, porte físico..."
              className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />

            {portraitFeedback && (
              <div
                className={`mt-2 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                  portraitFeedback.tone === 'err'
                    ? 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                    : portraitFeedback.tone === 'warn'
                      ? 'border-amber-500/40 bg-amber-950/35 text-amber-200'
                      : 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                }`}
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{portraitFeedback.text}</span>
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              História / Lore
            </label>
            <textarea
              rows={7}
              value={identity.lore}
              onChange={(e) => onChangeIdentity('lore', e.target.value)}
              placeholder="Antecedentes antes de 2030, motivação, facções com quem negocia ou evita, segredos e vínculos no cenário..."
              className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
