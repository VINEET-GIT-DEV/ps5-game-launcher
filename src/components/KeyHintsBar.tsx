import React from 'react';
import { Gamepad2 } from 'lucide-react';

interface KeyHintsBarProps {
  onOpenQuickMenu: () => void;
  onOpenKeymap: () => void;
}

export const KeyHintsBar: React.FC<KeyHintsBarProps> = ({
  onOpenQuickMenu,
  onOpenKeymap,
}) => {
  return (
    <div className="pointer-events-none fixed bottom-4 right-5 z-30 hidden sm:flex flex-col items-end gap-2.5">
      {/* Floating Controller / Quick Menu Button */}
      <button
        type="button"
        aria-label="Open Quick Menu"
        onClick={onOpenQuickMenu}
        className="pointer-events-auto w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white/90 shadow-lg transition hover:scale-105 cursor-pointer"
      >
        <Gamepad2 className="w-5 h-5" />
      </button>

      {/* Frosted Key Hints Pill */}
      <div className="pointer-events-auto flex items-center gap-3.5 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-xl border border-white/12 text-[11px] text-white/80 shadow-xl">
        <span className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/20 text-[10px] font-semibold text-white">
            ← ↑ ↓ →
          </span>
          <span>Move</span>
        </span>

        <span className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/20 text-[10px] font-semibold text-white">
            Enter
          </span>
          <span>Select</span>
        </span>

        <span className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/20 text-[10px] font-semibold text-white">
            O
          </span>
          <span>Options</span>
        </span>

        <button
          type="button"
          onClick={onOpenQuickMenu}
          className="flex items-center gap-1.5 hover:text-white transition cursor-pointer"
        >
          <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/20 text-[10px] font-semibold text-white">
            Home
          </span>
          <span>Quick Menu</span>
        </button>

        <button
          type="button"
          onClick={onOpenKeymap}
          className="flex items-center gap-1.5 hover:text-white transition cursor-pointer"
        >
          <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/20 text-[10px] font-semibold text-white">
            ?
          </span>
          <span>All keys</span>
        </button>
      </div>
    </div>
  );
};
