import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FileText,
  Link2,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import type { CharacterIdentity } from '../types/gurps';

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
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const [externalUrlInput, setExternalUrlInput] = useState(() =>
    avatarUrl && !avatarUrl.startsWith('data:') ? avatarUrl : ''
  );

  useEffect(() => {
    setImageLoadFailed(false);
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
    setExternalUrlInput('');
    onChangeAvatarUrl('');
  };

  return (
    <div className="space-y-6">
      {/* Top Card: Portrait + Basic Bio Fields */}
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

            <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-lg border border-zinc-700/80 bg-zinc-950 shadow-inner">
              <span className="pointer-events-none absolute left-1.5 top-1.5 z-10 h-2.5 w-2.5 border-l-2 border-t-2 border-emerald-500/70" />
              <span className="pointer-events-none absolute right-1.5 top-1.5 z-10 h-2.5 w-2.5 border-r-2 border-t-2 border-emerald-500/70" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 h-2.5 w-2.5 border-b-2 border-l-2 border-emerald-500/70" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 h-2.5 w-2.5 border-b-2 border-r-2 border-emerald-500/70" />

              {avatarUrl && !imageLoadFailed ? (
                <img
                  src={avatarUrl}
                  alt={identity.characterName.trim() || 'Retrato do personagem'}
                  onError={() => setImageLoadFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-zinc-600">
                  <User className="h-11 w-11 stroke-[1.5]" />
                  <span className="font-mono text-[10px] uppercase tracking-widest">
                    {imageLoadFailed ? 'URL inválida' : 'Sem Retrato'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex w-full flex-1 flex-col gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{avatarUrl ? 'Trocar Foto' : 'Carregar Foto'}</span>
                </button>

                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    title="Remover foto"
                    aria-label="Remover foto"
                    className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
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

      {/* Bottom Card: Wide Appearance & Lore Textareas */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-zinc-800 pb-3">
          <FileText className="h-5 w-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-zinc-100">
            Aparência Física & História / Lore
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Aparência Física
            </label>
            <textarea
              rows={7}
              value={identity.appearance}
              onChange={(e) => onChangeIdentity('appearance', e.target.value)}
              placeholder="Traços marcantes, vestimenta habitual, cicatrizes, porte físico, equipamentos visíveis..."
              className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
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
