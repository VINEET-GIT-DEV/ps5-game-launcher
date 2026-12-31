import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LobbyItem } from '../data/lobbyData';
import { GameTile } from './GameTile';

interface GameCarouselProps {
  items: LobbyItem[];
  focusedIndex: number;
  pinnedIds?: string[];
  onSelectIndex: (index: number) => void;
  onLaunch: (item: LobbyItem) => void;
  onHoverTile: () => void;
  onStep: (dir: -1 | 1) => void;
}

export const GameCarousel: React.FC<GameCarouselProps> = ({
  items,
  focusedIndex,
  pinnedIds = [],
  onSelectIndex,
  onLaunch,
  onHoverTile,
  onStep,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const container = trackRef.current;
    if (!container) return;
    const child = container.children[focusedIndex] as HTMLElement | undefined;
    if (!child) return;

    const containerRect = container.getBoundingClientRect();
    const targetLeft =
      child.offsetLeft - Math.max(24, containerRect.width * 0.08);
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [focusedIndex, items]);

  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) > 10 || Math.abs(e.deltaX) > 10) {
      const dir = e.deltaY + e.deltaX > 0 ? 1 : -1;
      onStep(dir);
    }
  };

  return (
    <div
      className="relative z-20 w-full mt-1"
      onWheel={handleWheel}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 40) {
          onStep(dx < 0 ? 1 : -1);
        }
        touchStartX.current = null;
      }}
    >
      <button
        type="button"
        aria-label="Previous item"
        onClick={() => onStep(-1)}
        className="hidden md:flex absolute left-2 lg:left-4 top-[42%] -translate-y-1/2 z-30 w-8 h-8 items-center justify-center rounded-full bg-black/40 hover:bg-black/75 text-white/75 hover:text-white transition cursor-pointer opacity-0 hover:opacity-100 focus:opacity-100"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div
        ref={trackRef}
        data-testid="game-carousel"
        className="flex items-start gap-2.5 sm:gap-3 px-5 sm:px-11 lg:px-14 pt-3 pb-4 overflow-x-auto no-scrollbar"
      >
        {items.map((item, idx) => (
          <GameTile
            key={item.id}
            item={item}
            isFocused={idx === focusedIndex}
            isPinned={pinnedIds.includes(item.id)}
            onFocus={() => onSelectIndex(idx)}
            onLaunch={() => onLaunch(item)}
            onHover={onHoverTile}
          />
        ))}
      </div>

      <button
        type="button"
        aria-label="Next item"
        onClick={() => onStep(1)}
        className="hidden md:flex absolute right-2 lg:right-4 top-[42%] -translate-y-1/2 z-30 w-8 h-8 items-center justify-center rounded-full bg-black/40 hover:bg-black/75 text-white/75 hover:text-white transition cursor-pointer opacity-0 hover:opacity-100 focus:opacity-100"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
