import React from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Clock,
  Download,
  Gamepad2,
  HardDrive,
  Heart,
  Image as ImageIcon,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { GAMES_COUNT, IMPORTED_GAMES, LobbyItem } from '../data/lobbyData';
import { GameArtwork } from './GameArtwork';

interface ExploreViewProps {
  recentIds: string[];
  favoritesCount: number;
  launches: Record<string, number>;
  onLaunch: (item: LobbyItem) => void;
  onOpenChangelog: () => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  recentIds,
  favoritesCount,
  launches,
  onLaunch,
  onOpenChangelog,
}) => {
  const totalLaunches = Object.values(launches).reduce((a, b) => a + b, 0);
  const recentGames = recentIds
    .map((id) => IMPORTED_GAMES.find((g) => g.id === id))
    .filter((g): g is LobbyItem => Boolean(g));
  const mostPlayed = recentGames[0] ?? null;

  return (
    <motion.div
      data-testid="explore-view"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      className="relative z-20 flex-1 overflow-y-auto no-scrollbar px-6 sm:px-11 pt-4 pb-8"
    >
      <h2 className="text-xl sm:text-2xl font-normal text-white/95 mb-4">
        Welcome back, Player
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 max-w-6xl">
        {/* Left Column */}
        <div className="md:col-span-4 flex flex-col gap-3.5">
          {/* Stats Card */}
          <div className="rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-4">
            <div className="flex items-center gap-4 text-xs text-white/85 mb-3">
              <span className="flex items-center gap-1.5 font-semibold" title="Total Games">
                <Gamepad2 className="w-3.5 h-3.5 text-amber-400" /> {GAMES_COUNT}
              </span>
              <span className="flex items-center gap-1.5 font-semibold" title="Total Launches">
                <Clock className="w-3.5 h-3.5 text-amber-300" /> {totalLaunches} plays
              </span>
              <span className="flex items-center gap-1.5 font-semibold" title="Captures">
                <Camera className="w-3.5 h-3.5 text-sky-300" /> 0
              </span>
              <span className="flex items-center gap-1.5 font-semibold" title="Favorites">
                <Heart className="w-3.5 h-3.5 text-rose-400" /> {favoritesCount}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/75 mb-2">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>{mostPlayed ? mostPlayed.title : 'No play time yet'}</span>
            </div>
            <p className="text-[11px] text-white/45 pt-2 border-t border-white/10">
              {mostPlayed ? `Most played (${launches[mostPlayed.id] ?? 1} launches)` : 'Most played'}
            </p>
          </div>

          {/* Controller Card */}
          <div className="rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-4 flex items-center gap-3.5">
            <div className="relative w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-white/75" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white/20 text-[9px] font-bold flex items-center justify-center">
                1
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-white">DualSense / Keyboard</p>
              <p className="text-xs text-white/50">Gamepad API & Keyboard Ready</p>
            </div>
          </div>

          {/* Storage Card */}
          <div className="rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-white flex items-center gap-1.5 mb-2">
                <HardDrive className="w-3.5 h-3.5 text-white/75" /> Cloud Browser Storage
              </p>
              <ul className="space-y-1 text-[11px] text-white/60">
                <li className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400" /> {GAMES_COUNT} Instant Games
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-400" /> 0 KB Local Cache
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> Zero Install Needed
                </li>
              </ul>
            </div>
            <div className="w-16 h-16 rounded-full border-4 border-blue-400/35 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-bold text-white">100%</span>
              <span className="text-[9px] text-white/50">Cloud</span>
            </div>
          </div>
        </div>

        {/* Center Recently Played / Captures Card */}
        <div className="md:col-span-4 rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-4 flex flex-col justify-between min-h-[220px]">
          {recentGames.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-white/85 flex items-center gap-1.5 mb-3">
                <Clock className="w-3.5 h-3.5 text-blue-300" /> Recently Played
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {recentGames.slice(0, 6).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onLaunch(g)}
                    className="group aspect-square rounded-xl overflow-hidden border border-white/15 hover:border-white transition cursor-pointer relative"
                    title={g.title}
                  >
                    <GameArtwork item={g} mode="tile" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 text-white/45">
              <ImageIcon className="w-8 h-8" />
              <p className="text-xs">Launch any game to see it here</p>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs font-medium text-white/85 pt-3">
            <Camera className="w-3.5 h-3.5 text-white/65" />
            <span>{recentGames.length > 0 ? `${recentGames.length} Recent Games` : 'Game Captures'}</span>
          </div>
        </div>

        {/* Right Column */}
        <div className="md:col-span-4 flex flex-col gap-3.5">
          <div className="rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-4 flex-1 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-white/75" /> Player Profile
              </p>
              <p className="text-xs text-white/60 mt-2">
                Your favorites, pinned titles, and play history are saved automatically in this browser.
              </p>
            </div>
            <p className="text-xs font-medium text-emerald-400 mt-3">● Local Save Active</p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={onOpenChangelog}
              className="rounded-xl bg-gradient-to-br from-blue-600/80 to-blue-800/80 border border-blue-400/30 p-3.5 text-left hover:brightness-110 transition cursor-pointer"
            >
              <p className="text-xs font-semibold text-white flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> What’s New
              </p>
              <p className="text-[11px] text-blue-100 mt-1">{GAMES_COUNT} Games Live</p>
              <p className="text-[10px] text-blue-200/80 mt-2">Open Settings</p>
            </button>

            <div className="rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-3.5 flex flex-col justify-between">
              <p className="text-xs font-semibold text-white flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> Downloads
              </p>
              <p className="text-[11px] text-white/45">Instant Web Play</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
