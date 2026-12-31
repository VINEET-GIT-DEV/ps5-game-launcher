import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, ExternalLink, Folder, Gamepad2, Info, MoreHorizontal } from 'lucide-react';
import { LobbyItem } from '../data/lobbyData';

interface GameDetailsProps {
  item: LobbyItem;
  deepMode: boolean;
  onToggleDeep: () => void;
  onLaunch: (item: LobbyItem) => void;
  onOpenOptions: (item: LobbyItem) => void;
}

export const GameDetails: React.FC<GameDetailsProps> = ({
  item,
  deepMode,
  onToggleDeep,
  onLaunch,
  onOpenOptions,
}) => {
  return (
    <div className="hub relative z-20 flex-1 flex flex-col justify-end sm:justify-center px-6 sm:px-14 lg:px-[131px] pb-14 sm:pb-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${item.id}-${deepMode ? 'deep' : 'lobby'}`}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-5xl"
        >
          <h1
            data-testid="hero-title"
            className="text-3xl sm:text-5xl lg:text-[60px] font-light tracking-tight leading-[1.05] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]"
          >
            {item.title}
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-white/75 max-w-xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
            {item.subtitle}
          </p>

          <div className="hub-actions mt-6 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              data-testid="btn-play"
              onClick={() => onLaunch(item)}
              className="ps5-hub-btn flex items-center justify-center gap-2 min-w-[200px] sm:min-w-[248px] h-12 sm:h-[54px] px-8 rounded-full font-medium text-base sm:text-[19px] shadow-lg cursor-pointer focus:outline-none"
            >
              <span>{item.ctaLabel}</span>
              {item.playLinks?.[0] && <ExternalLink className="w-4 h-4 opacity-80" />}
            </button>

            <button
              type="button"
              data-testid="btn-options"
              aria-label="Options"
              onClick={() => onOpenOptions(item)}
              className="ps5-hub-btn flex items-center justify-center w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-full cursor-pointer focus:outline-none"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {item.kind === 'game' && (
              <button
                type="button"
                data-testid="btn-deep-toggle"
                onClick={onToggleDeep}
                className="ml-1 flex items-center gap-1 px-3 py-2 rounded-full text-xs text-white/65 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                {deepMode ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                <span className="hidden sm:inline">{deepMode ? 'Back to Row' : 'Details'}</span>
              </button>
            )}
          </div>

          {/* Deep Game Hub */}
          {deepMode && item.kind === 'game' && (
            <motion.div
              data-testid="hub-deep-cards"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="hub-cards-track mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {/* Card 1: Play Links & Controls */}
              <div className="rounded-xl bg-black/50 backdrop-blur-xl border border-white/10 p-4 flex flex-col justify-between min-h-[148px]">
                <div>
                  <p className="text-xs font-semibold text-white/90 flex items-center gap-2">
                    <Gamepad2 className="w-3.5 h-3.5 text-white/70" /> Direct Play Links
                  </p>
                  <div className="mt-3 space-y-2">
                    {(item.playLinks ?? []).map((link, idx) => (
                      <a
                        key={idx}
                        href={link.u}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white transition"
                      >
                        <span className="truncate">{link.n}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      </a>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-white/50 mt-3">Controls: {item.controls ?? 'Keyboard'}</p>
              </div>

              {/* Card 2: About */}
              <div className="rounded-xl bg-black/50 backdrop-blur-xl border border-white/10 p-4 flex flex-col justify-between min-h-[148px]">
                <div>
                  <p className="text-xs font-semibold text-white/90 flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 text-white/70" /> About
                  </p>
                  <p className="mt-3 text-xs text-white/75 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <p className="text-[11px] text-white/50 mt-3">{item.studio ?? 'Community Port'}</p>
              </div>

              {/* Card 3: Game Details */}
              <div className="rounded-xl bg-black/50 backdrop-blur-xl border border-white/10 p-4 flex flex-col justify-between min-h-[148px]">
                <div>
                  <p className="text-xs font-semibold text-white/90 flex items-center gap-2">
                    <Folder className="w-3.5 h-3.5 text-white/70" /> Game Details
                  </p>
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white/50">Platform</span>
                      <span className="text-white/90">{item.publisher}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Genre</span>
                      <span className="text-white/90">{item.genre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Year</span>
                      <span className="text-white/90">{item.year}</span>
                    </div>
                  </div>
                </div>
                {item.directoryUrl && (
                  <a
                    href={item.directoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-blue-300 hover:underline mt-3 flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3 h-3" /> View on Ported 2 Browser
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
