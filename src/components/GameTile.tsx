import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { LobbyItem } from '../data/lobbyData';
import { GameArtwork } from './GameArtwork';

interface GameTileProps {
  item: LobbyItem;
  isFocused: boolean;
  isPinned?: boolean;
  onFocus: () => void;
  onLaunch: () => void;
  onHover: () => void;
}

export const GameTile: React.FC<GameTileProps> = ({
  item,
  isFocused,
  isPinned = false,
  onFocus,
  onLaunch,
  onHover,
}) => {
  return (
    <div
      className={`relative shrink-0 flex items-start transition-all duration-300 ${
        isFocused ? 'w-[112px] sm:w-[126px]' : 'w-[70px] sm:w-[79px]'
      }`}
    >
      <motion.button
        type="button"
        data-testid={`tile-${item.id}`}
        data-focused={isFocused ? 'true' : 'false'}
        onClick={() => {
          if (isFocused || item.kind === 'library' || item.kind === 'store') {
            onFocus();
            onLaunch();
          } else {
            onFocus();
          }
        }}
        onMouseEnter={() => {
          onHover();
          if (!isFocused) onFocus();
        }}
        whileTap={{ scale: 0.94 }}
        transition={{
          duration: 0.34,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ willChange: 'transform, opacity' }}
        className={`tile relative rounded-[16px] sm:rounded-[19px] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 shrink-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isFocused
            ? 'sel focused ps5-focus-ring z-20 w-[112px] h-[112px] sm:w-[126px] sm:h-[126px] opacity-100'
            : 'border border-white/15 hover:border-white/50 z-10 w-[70px] h-[70px] sm:w-[79px] sm:h-[79px] opacity-90'
        }`}
        aria-label={item.title}
      >
        <GameArtwork item={item} mode="tile" />
        {isPinned && (
          <span
            title="Pinned to front"
            className="absolute top-1.5 right-1.5 z-10 w-4 h-4 rounded-full bg-black/75 border border-amber-300/60 flex items-center justify-center shadow"
          >
            <Star className="w-2.5 h-2.5 text-amber-300 fill-amber-300" />
          </span>
        )}
      </motion.button>

      {/* Signature PS5 title + platform badge positioned to the right of focused tile, below adjacent unfocused tiles */}
      {isFocused && (
        <motion.div
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="tile-title pointer-events-none absolute left-[126px] sm:left-[144px] top-[84px] sm:top-[95px] flex items-center gap-2.5 max-w-[calc(100vw-155px)] sm:max-w-[540px] whitespace-nowrap z-30"
        >
          <span className="tt-name truncate text-sm sm:text-[22px] font-normal text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {item.title}
          </span>
          {item.kind === 'game' && (
            <span className="px-1.5 py-0.5 rounded bg-white/90 text-[#04060e] text-[10px] font-extrabold tracking-wider shadow">
              {item.platformBadge}
            </span>
          )}
        </motion.div>
      )}
    </div>
  );
};
