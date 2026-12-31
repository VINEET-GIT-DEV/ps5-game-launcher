import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { GAMES_CAROUSEL, LobbyItem } from '../data/lobbyData';
import { GameArtwork } from './GameArtwork';

interface LibraryViewProps {
  onLaunch: (item: LobbyItem) => void;
  onHover: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({ onLaunch, onHover }) => {
  const games = useMemo(() => GAMES_CAROUSEL.filter((item) => item.kind === 'game'), []);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('ALL');
  const [platform, setPlatform] = useState('ALL');

  const genres = useMemo(
    () => ['ALL', ...Array.from(new Set(games.map((g) => g.genre || 'Other'))).sort()],
    [games]
  );
  const platforms = useMemo(
    () => ['ALL', ...Array.from(new Set(games.map((g) => g.publisher || 'PC'))).sort()],
    [games]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      if (genre !== 'ALL' && g.genre !== genre) return false;
      if (platform !== 'ALL' && g.publisher !== platform) return false;
      if (q && !g.title.toLowerCase().includes(q) && !(g.publisher || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [games, query, genre, platform]);

  return (
    <motion.div
      data-testid="library-view"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="relative z-20 flex-1 overflow-y-auto no-scrollbar px-6 sm:px-11 pt-4 pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-baseline gap-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-white">Game Library</h2>
          <span className="text-xs sm:text-sm text-white/55">
            Showing {filtered.length} of {games.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter games..."
              className="pl-8 pr-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-white/50"
            />
          </div>

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-[#0e1526] border border-white/15 text-xs text-white focus:outline-none"
          >
            {platforms.map((p) => (
              <option key={p} value={p}>
                {p === 'ALL' ? 'All Platforms' : p}
              </option>
            ))}
          </select>

          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-[#0e1526] border border-white/15 text-xs text-white focus:outline-none"
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g === 'ALL' ? 'All Genres' : g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            data-nav-tile="true"
            onMouseEnter={onHover}
            onClick={() => onLaunch(item)}
            className="group relative aspect-square rounded-2xl overflow-hidden border border-white/15 hover:border-white/90 hover:ring-2 hover:ring-white/60 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:scale-[1.03] transition cursor-pointer text-left"
          >
            <GameArtwork item={item} mode="tile" />
            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
              <p className="text-xs font-medium text-white truncate">{item.title}</p>
              <p className="text-[10px] text-white/60 truncate">{item.publisher}</p>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
};
