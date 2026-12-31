import React, { useEffect, useState } from 'react';
import { Compass, Gamepad2, LayoutGrid, ShoppingBag } from 'lucide-react';
import { LobbyItem } from '../data/lobbyData';

interface GameArtworkProps {
  item: LobbyItem;
  mode?: 'tile' | 'hero';
}

export const GameArtwork: React.FC<GameArtworkProps> = ({ item, mode = 'tile' }) => {
  const isHero = mode === 'hero';
  const [imgFailed, setImgFailed] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeSrc = isHero
    ? (!heroImgFailed && item.heroImage) || (!imgFailed && item.coverImage) || undefined
    : !imgFailed && item.coverImage
      ? item.coverImage
      : undefined;

  useEffect(() => {
    setImgFailed(false);
    setHeroImgFailed(false);
  }, [item.coverImage, item.heroImage]);

  if (item.kind === 'explore') {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-600/75 to-slate-800/90">
        <Compass className={isHero ? 'w-24 h-24 text-white/25' : 'w-7 h-7 sm:w-8 sm:h-8 text-white'} />
      </div>
    );
  }

  if (item.kind === 'store') {
    return (
      <div
        className="w-full h-full flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)' }}
      >
        <ShoppingBag className={isHero ? 'w-24 h-24 text-white/25' : 'w-7 h-7 sm:w-8 sm:h-8 text-white'} />
      </div>
    );
  }

  if (item.kind === 'library') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 bg-gradient-to-br from-slate-700/80 to-slate-900/95">
        <LayoutGrid className={isHero ? 'w-20 h-20 text-white/25' : 'w-6 h-6 sm:w-7 sm:h-7 text-white/90'} />
        {!isHero && <Gamepad2 className="w-3.5 h-3.5 text-white/70" />}
      </div>
    );
  }

  if (activeSrc) {
    return (
      <div
        className="relative w-full h-full overflow-hidden select-none"
        style={isHero ? undefined : { background: item.gradientBg }}
      >
        <img
          src={activeSrc}
          alt={item.title}
          loading={isHero ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onError={() => {
            if (isHero && !heroImgFailed && item.heroImage && activeSrc === item.heroImage) {
              setHeroImgFailed(true);
            } else {
              setImgFailed(true);
            }
          }}
          style={isHero ? { imageRendering: 'auto' } : undefined}
          className={`relative w-full h-full object-cover object-center opacity-100 ${
            isHero ? 'brightness-[1.03] contrast-[1.04]' : ''
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
      style={{ background: item.gradientBg }}
    >
      {/* Atmospheric radial highlight + diagonal light streak */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          background: `radial-gradient(circle at 25% 20%, ${item.accentColor}88 0%, transparent 58%), linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 42%, rgba(0,0,0,0.55) 100%)`,
        }}
      />
      {/* Subtle geometric grid texture */}
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)',
          backgroundSize: isHero ? '44px 44px' : '16px 16px',
        }}
      />

      {isHero ? (
        <div className="relative z-10 flex-1 flex items-center justify-end pr-16 opacity-15 pointer-events-none">
          <span className="text-[110px] font-black tracking-tighter text-white/40 uppercase">
            {item.genre}
          </span>
        </div>
      ) : (
        <div className="relative z-10 w-full h-full p-2.5 flex flex-col justify-between">
          <span className="self-start px-1.5 py-0.5 rounded bg-black/45 backdrop-blur-sm text-[8px] font-bold tracking-wider text-white/85 uppercase border border-white/15">
            {item.platformBadge}
          </span>
          <div>
            <p className="text-[11px] sm:text-xs font-bold leading-tight text-white line-clamp-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
              {item.title}
            </p>
            <p className="text-[9px] text-white/65 truncate mt-0.5">{item.genre}</p>
          </div>
        </div>
      )}
    </div>
  );
};
