import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Flame,
  Gamepad2,
  Heart,
  Search,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { IMPORTED_GAMES, LobbyItem } from '../data/lobbyData';
import { GameArtwork } from './GameArtwork';

type ShelfFilter = 'all' | 'hot' | 'trending' | 'new' | 'favorites';
type ControlsFilter = 'all' | 'gamepad' | 'touch';
type GroupMode = 'genre' | 'platformGroup' | 'platform' | 'flat';

const PLATFORM_GROUP_ORDER = [
  'Computers & browser',
  'Consoles',
  'Handhelds',
  'More systems',
];

interface CategoriesViewProps {
  favorites: string[];
  onLaunch: (item: LobbyItem) => void;
  onHover: () => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  favorites,
  onLaunch,
  onHover,
}) => {
  const [shelf, setShelf] = useState<ShelfFilter>('all');
  const [controlsFilter, setControlsFilter] = useState<ControlsFilter>('all');
  const [groupBy, setGroupBy] = useState<GroupMode>('genre');
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const favSet = useMemo(() => new Set(favorites), [favorites]);

  const counts = useMemo(
    () => ({
      all: IMPORTED_GAMES.length,
      hot: IMPORTED_GAMES.filter((g) => (g.hotRank ?? 0) > 0).length,
      trending: IMPORTED_GAMES.filter((g) => (g.trendingRank ?? 0) > 0).length,
      new: IMPORTED_GAMES.filter((g) => (g.newRank ?? 0) > 0).length,
      favorites: IMPORTED_GAMES.filter((g) => favSet.has(g.id)).length,
    }),
    [favSet]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = IMPORTED_GAMES.filter((g) => {
      if (shelf === 'hot' && !((g.hotRank ?? 0) > 0)) return false;
      if (shelf === 'trending' && !((g.trendingRank ?? 0) > 0)) return false;
      if (shelf === 'new' && !((g.newRank ?? 0) > 0)) return false;
      if (shelf === 'favorites' && !favSet.has(g.id)) return false;
      if (controlsFilter === 'gamepad' && !(g.controls || '').toLowerCase().includes('gamepad')) {
        return false;
      }
      if (controlsFilter === 'touch' && !(g.controls || '').toLowerCase().includes('touch')) {
        return false;
      }
      if (q) {
        const hay = `${g.title} ${g.publisher ?? ''} ${g.genre ?? ''} ${g.platformGroup ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (shelf === 'hot') return (a.hotRank || 999) - (b.hotRank || 999);
      if (shelf === 'trending') return (a.trendingRank || 999) - (b.trendingRank || 999);
      if (shelf === 'new') return (a.newRank || 999) - (b.newRank || 999);
      return (a.gameNumber || 999) - (b.gameNumber || 999);
    });
  }, [shelf, controlsFilter, query, favSet]);

  const groups = useMemo(() => {
    if (groupBy === 'flat') return [];
    const buckets: Record<string, LobbyItem[]> = {};
    for (const g of filtered) {
      const key =
        groupBy === 'genre'
          ? g.genre || 'Other'
          : groupBy === 'platformGroup'
          ? g.platformGroup || 'More systems'
          : g.publisher || 'PC';
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(g);
    }
    const entries = Object.entries(buckets);
    if (groupBy === 'platformGroup') {
      entries.sort((a, b) => {
        const ia = PLATFORM_GROUP_ORDER.indexOf(a[0]);
        const ib = PLATFORM_GROUP_ORDER.indexOf(b[0]);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    } else {
      entries.sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
    }
    return entries;
  }, [filtered, groupBy]);

  const jumpToCategory = (catName: string) => {
    const key = `${shelf}::${groupBy}::${catName}`;
    setCollapsed((prev) => ({ ...prev, [key]: false }));
    const id = `ps-cat-${catName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderTile = (item: LobbyItem) => {
    const rankLabel =
      shelf === 'hot' && item.hotRank
        ? `Hot #${item.hotRank}`
        : shelf === 'trending' && item.trendingRank
        ? `Trend #${item.trendingRank}`
        : shelf === 'new' && item.newRank
        ? `New #${item.newRank}`
        : item.hotRank
        ? `Hot #${item.hotRank}`
        : item.trendingRank
        ? `Trend #${item.trendingRank}`
        : item.newRank
        ? 'New'
        : null;

    return (
      <button
        key={item.id}
        type="button"
        data-nav-tile="true"
        onMouseEnter={onHover}
        onClick={() => onLaunch(item)}
        className="group relative shrink-0 w-[118px] sm:w-[136px] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:scale-[1.03] rounded-2xl transition-transform"
      >
        <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/15 group-hover:border-white group-hover:ring-2 group-hover:ring-white/80 group-hover:scale-[1.04] transition-all duration-200 shadow-lg">
          <GameArtwork item={item} mode="tile" />
          {rankLabel && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-black/75 backdrop-blur-md text-white border border-white/15">
              {rankLabel}
            </span>
          )}
          {favSet.has(item.id) && (
            <span className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-rose-400">
              <Heart className="w-3 h-3 fill-current" />
            </span>
          )}
        </div>
        <p className="mt-2 text-xs font-medium text-white/90 group-hover:text-white truncate">
          {item.title}
        </p>
        <p className="text-[10px] text-white/50 truncate">
          {item.publisher} • {item.genre}
        </p>
      </button>
    );
  };

  return (
    <motion.div
      data-testid="categories-view"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="relative z-20 flex-1 overflow-y-auto no-scrollbar px-6 sm:px-11 pt-3 pb-12"
    >
      {/* Top Shelf Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: 'All Games', count: counts.all, icon: null },
            { id: 'hot' as const, label: 'Hot Games', count: counts.hot, icon: <Flame className="w-3.5 h-3.5 text-orange-400" /> },
            { id: 'trending' as const, label: 'Trending', count: counts.trending, icon: <TrendingUp className="w-3.5 h-3.5 text-violet-400" /> },
            { id: 'new' as const, label: 'New Games', count: counts.new, icon: <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> },
            { id: 'favorites' as const, label: 'Favorites', count: counts.favorites, icon: <Heart className="w-3.5 h-3.5 text-rose-400" /> },
          ].map((s) => {
            const active = shelf === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`shelf-${s.id}`}
                onClick={() => {
                  setShelf(s.id);
                  if (s.id !== 'all') setGroupBy('flat');
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-white text-[#04060e] shadow-[0_0_20px_rgba(255,255,255,0.28)]'
                    : 'bg-white/[0.08] hover:bg-white/[0.15] text-white/85 border border-white/12'
                }`}
              >
                {s.icon}
                <span>{s.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-black/15 text-[#04060e]' : 'bg-white/10 text-white/75'
                  }`}
                >
                  {s.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories or games..."
            className="w-full pl-9 pr-3 py-2 rounded-full bg-white/[0.07] border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/50"
          />
        </div>
      </div>

      {/* Grouping Mode Tabs + Controls Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-white/[0.06] border border-white/10">
            {[
              { id: 'genre' as const, label: 'By Game Type' },
              { id: 'platformGroup' as const, label: 'By Platform Group' },
              { id: 'platform' as const, label: 'By System' },
              { id: 'flat' as const, label: 'All (Flat Grid)' },
            ].map((tab) => {
              const active = groupBy === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`group-${tab.id}`}
                  onClick={() => setGroupBy(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    active ? 'bg-white/20 text-white font-semibold' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.06] border border-white/10">
            <button
              type="button"
              onClick={() => setControlsFilter((c) => (c === 'gamepad' ? 'all' : 'gamepad'))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                controlsFilter === 'gamepad'
                  ? 'bg-blue-500/30 text-blue-200 border border-blue-400/40'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Gamepad</span>
            </button>
            <button
              type="button"
              onClick={() => setControlsFilter((c) => (c === 'touch' ? 'all' : 'touch'))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                controlsFilter === 'touch'
                  ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/40'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Touch</span>
            </button>
          </div>
        </div>

        <span className="text-xs text-white/55">
          Showing {filtered.length} {filtered.length === 1 ? 'game' : 'games'}
        </span>
      </div>

      {/* Quick-Jump Category Pills */}
      {groupBy !== 'flat' && groups.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-5">
          {groups.map(([catName, items]) => (
            <button
              key={catName}
              type="button"
              onClick={() => jumpToCategory(catName)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-white/[0.06] hover:bg-white/[0.15] border border-white/10 text-white/80 hover:text-white transition cursor-pointer"
            >
              <span>{catName}</span>
              <span className="text-[10px] text-white/50">{items.length}</span>
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-12 text-center">
          <p className="text-sm text-white/75">
            {shelf === 'favorites'
              ? 'No favorite games yet. Open any game’s Options (•••) to add it to Favorites.'
              : 'No games match your current filters.'}
          </p>
        </div>
      ) : groupBy === 'flat' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              data-nav-tile="true"
              onMouseEnter={onHover}
              onClick={() => onLaunch(item)}
              className="group relative aspect-square rounded-2xl overflow-hidden border border-white/15 hover:border-white hover:ring-2 hover:ring-white/80 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:scale-[1.03] transition cursor-pointer text-left"
            >
              <GameArtwork item={item} mode="tile" />
              {favSet.has(item.id) && (
                <span className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-rose-400">
                  <Heart className="w-3 h-3 fill-current" />
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
                <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                <p className="text-[10px] text-white/60 truncate">
                  {item.publisher} • {item.genre}
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map(([catName, items]) => {
            const key = `${shelf}::${groupBy}::${catName}`;
            const isCollapsed = !!collapsed[key];
            const id = `ps-cat-${catName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
            const hotCount = items.filter((g) => (g.hotRank ?? 0) > 0).length;

            return (
              <section
                key={catName}
                id={id}
                style={{ contentVisibility: 'auto', containIntrinsicSize: '260px' }}
                className="rounded-2xl bg-[#0d1222]/85 border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }))}
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/[0.04] transition cursor-pointer text-left"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-white/55" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/55" />
                    )}
                    <h2 className="text-base sm:text-lg font-bold text-white">{catName}</h2>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-white/85">
                      {items.length}
                    </span>
                    {hotCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-500/20 text-orange-300 border border-orange-400/25">
                        🔥 {hotCount} Hot
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-white/50">{isCollapsed ? 'Show' : 'Hide'}</span>
                </button>

                {!isCollapsed && (
                  <div className="flex items-start gap-4 px-5 pb-5 pt-1 overflow-x-auto no-scrollbar">
                    {items.map(renderTile)}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
