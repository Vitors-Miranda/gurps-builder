import React, { useEffect, useState } from 'react';
import { Gem, Loader2, Sparkles, User } from 'lucide-react';
import type { CharacterCondition } from '../types/gurps';

interface PortraitAvatarProps {
  avatarUrl: string;
  alt: string;
  condition: CharacterCondition;
  size: 'sm' | 'md' | 'lg' | 'print';
  activeHighlight?: boolean;
  isLoading?: boolean;
  onImageError?: () => void;
}

const SIZE_CLASSES: Record<PortraitAvatarProps['size'], string> = {
  sm: 'h-[38px] w-[38px] rounded-lg',
  md: 'h-12 w-12 rounded-lg',
  lg: 'h-40 w-40 rounded-lg',
  print: 'h-24 w-24 rounded-lg print:rounded',
};

export const PortraitAvatar: React.FC<PortraitAvatarProps> = ({
  avatarUrl,
  alt,
  condition,
  size,
  activeHighlight = false,
  isLoading = false,
  onImageError,
}) => {
  const [failed, setFailed] = useState(false);
  const cleanUrl = avatarUrl.trim();

  useEffect(() => {
    setFailed(false);
  }, [cleanUrl]);

  const isLarge = size === 'lg';
  const isCompact = size === 'sm' || size === 'md';
  const isCasca = condition === 'Casca Lunar';
  const isCasulo = condition === 'Casulo';

  const frameBox = (
    <div
      className={`relative overflow-hidden bg-zinc-950 ${SIZE_CLASSES[size]} ${
        isCasulo
          ? 'border border-indigo-300/70 print:border-zinc-400 print:bg-white'
          : isCasca
            ? `border border-cyan-400 ring-2 ring-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.3)] print:border-zinc-400 print:ring-0 print:shadow-none print:bg-white`
            : `border shadow-inner print:border-zinc-400 print:ring-0 print:shadow-none print:bg-white ${
                activeHighlight
                  ? 'border-emerald-500 ring-1 ring-emerald-500/40'
                  : 'border-zinc-700/80'
              }`
      }`}
    >
      {/* Tactical / Crystalline Corner Brackets on large portrait */}
      {isLarge && (
        <>
          <span
            className={`pointer-events-none absolute left-1.5 top-1.5 z-20 h-2.5 w-2.5 border-l-2 border-t-2 ${
              isCasulo
                ? 'border-indigo-300'
                : isCasca
                  ? 'border-cyan-300'
                  : 'border-emerald-500/70'
            }`}
          />
          <span
            className={`pointer-events-none absolute right-1.5 top-1.5 z-20 h-2.5 w-2.5 border-r-2 border-t-2 ${
              isCasulo
                ? 'border-violet-300'
                : isCasca
                  ? 'border-cyan-300'
                  : 'border-emerald-500/70'
            }`}
          />
          <span
            className={`pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-2.5 w-2.5 border-b-2 border-l-2 ${
              isCasulo
                ? 'border-cyan-300'
                : isCasca
                  ? 'border-cyan-300'
                  : 'border-emerald-500/70'
            }`}
          />
          <span
            className={`pointer-events-none absolute bottom-1.5 right-1.5 z-20 h-2.5 w-2.5 border-b-2 border-r-2 ${
              isCasulo
                ? 'border-indigo-300'
                : isCasca
                  ? 'border-cyan-300'
                  : 'border-emerald-500/70'
            }`}
          />
        </>
      )}

      {/* Portrait Image or Placeholder */}
      {cleanUrl && !failed ? (
        <img
          src={cleanUrl}
          alt={alt}
          onError={() => {
            setFailed(true);
            onImageError?.();
          }}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-zinc-600">
          <User
            className={
              isLarge
                ? 'h-11 w-11 stroke-[1.5]'
                : size === 'md'
                  ? 'h-6 w-6'
                  : 'h-4 w-4'
            }
          />
          {isLarge && (
            <span className="font-mono text-[10px] uppercase tracking-widest">
              {failed ? 'URL inválida' : 'Sem Retrato'}
            </span>
          )}
        </div>
      )}

      {/* Translucent Edge Aura / Reflection Overlay */}
      {isCasca && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-cyan-500/20 via-transparent to-sky-400/20 shadow-[inset_0_0_14px_rgba(34,211,238,0.35)] print:hidden"
        />
      )}

      {isCasulo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-indigo-600/25 via-cyan-400/10 to-violet-500/25 shadow-[inset_0_0_18px_rgba(129,140,248,0.45)] print:hidden"
        />
      )}

      {/* AI Generation Loading Overlay */}
      {isLoading && isLarge && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-zinc-950/85 backdrop-blur-xs print:hidden">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
          <span className="px-2 text-center font-mono text-[10px] font-semibold text-emerald-200 animate-pulse">
            Gerando retrato...
          </span>
        </div>
      )}

      {/* Large / Print Corner Condition Badge */}
      {!isCompact && isCasca && (
        <div className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 inline-flex items-center gap-1 rounded border border-cyan-400/60 bg-zinc-950/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-300 shadow print:hidden">
          <Gem className="h-2.5 w-2.5 text-cyan-300" />
          {isLarge && <span>Casca</span>}
        </div>
      )}

      {!isCompact && isCasulo && (
        <div className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 inline-flex items-center gap-1 rounded border border-indigo-400/70 bg-zinc-950/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-indigo-200 shadow print:hidden">
          <Sparkles className="h-2.5 w-2.5 text-violet-300" />
          {isLarge && <span>Casulo</span>}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative shrink-0">
      {isCasulo ? (
        <div
          className={`rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-500 p-[2px] ring-2 ring-indigo-400/70 shadow-[0_0_22px_rgba(99,102,241,0.48)] print:bg-none print:p-0 print:ring-0 print:shadow-none ${
            activeHighlight ? 'ring-emerald-400' : ''
          }`}
        >
          {frameBox}
        </div>
      ) : (
        frameBox
      )}

      {/* Mini Crystal / Casulo Badge for compact avatars (Sidebar & Sticky Top Bar) */}
      {isCompact && isCasca && (
        <span
          title="Casca Lunar"
          className="pointer-events-none absolute -bottom-1 -right-1 z-30 flex h-4 w-4 items-center justify-center rounded-full border border-cyan-400 bg-zinc-950 text-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
        >
          <Gem className="h-2.5 w-2.5" />
        </span>
      )}

      {isCompact && isCasulo && (
        <span
          title="Casulo"
          className="pointer-events-none absolute -bottom-1 -right-1 z-30 flex h-4 w-4 items-center justify-center rounded-full border border-indigo-400 bg-zinc-950 text-violet-300 shadow-[0_0_10px_rgba(129,140,248,0.65)]"
        >
          <Sparkles className="h-2.5 w-2.5" />
        </span>
      )}
    </div>
  );
};
