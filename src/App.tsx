import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { audioManager, AudioSettings } from './audio/AudioManager';
import {
  GAMES_CAROUSEL,
  IMPORTED_GAMES,
  LobbyItem,
  TopTab,
} from './data/lobbyData';
import { BootScreen } from './components/BootScreen';
import { BackgroundLayer } from './components/BackgroundLayer';
import { TopBar } from './components/TopBar';
import { GameCarousel } from './components/GameCarousel';
import { GameDetails } from './components/GameDetails';
import { KeyHintsBar } from './components/KeyHintsBar';
import {
  GameLaunchModal,
  KeymapModal,
  OptionsModal,
  ProfileModal,
  QuickMenuModal,
  SearchModal,
  SettingsModal,
} from './components/modals/LobbyModals';
import { useNavigation } from './hooks/useNavigation';
import { useUserProgress } from './hooks/useUserProgress';

const ExploreView = lazy(() =>
  import('./components/ExploreView').then((m) => ({ default: m.ExploreView }))
);
const LibraryView = lazy(() =>
  import('./components/LibraryView').then((m) => ({ default: m.LibraryView }))
);
const CategoriesView = lazy(() =>
  import('./components/CategoriesView').then((m) => ({ default: m.CategoriesView }))
);

type ActiveModal =
  | null
  | { type: 'launch'; item: LobbyItem }
  | { type: 'search' }
  | { type: 'settings' }
  | { type: 'profile' }
  | { type: 'options'; item: LobbyItem }
  | { type: 'quickMenu' }
  | { type: 'keymap' };

export const App: React.FC = () => {
  const [booting, setBooting] = useState(true);
  const [activeTab, setActiveTab] = useState<TopTab>('games');
  const [gamesIndex, setGamesIndex] = useState(2);
  const [searchFocusedId, setSearchFocusedId] = useState<string | null>(null);
  const [deepMode, setDeepMode] = useState(false);
  const [fullView, setFullView] = useState<'none' | 'library'>('none');
  const [modal, setModal] = useState<ActiveModal>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    audioManager.getSettings()
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    audioManager.play('notify');
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const {
    progress,
    toggleFavorite,
    togglePin,
    recordLaunch,
    toggleParticles,
  } = useUserProgress();

  // Curated PS5 Home row: Explore + Store + Pinned + Recent + Top 30 Popular + Game Library (all 332 live in Search, Categories & Library)
  const carouselItems = useMemo(() => {
    const picked = new Set<string>();
    const ordered: LobbyItem[] = [];
    const addById = (id: string) => {
      if (picked.has(id)) return;
      const found = IMPORTED_GAMES.find((g) => g.id === id);
      if (found) {
        picked.add(id);
        ordered.push(found);
      }
    };

    progress.pinned.forEach(addById);
    if (searchFocusedId) addById(searchFocusedId);
    progress.recentIds.slice(0, 4).forEach(addById);
    for (const g of IMPORTED_GAMES) {
      if (ordered.length >= 30) break;
      if (!picked.has(g.id)) {
        picked.add(g.id);
        ordered.push(g);
      }
    }

    return [
      GAMES_CAROUSEL[0],
      GAMES_CAROUSEL[1],
      ...ordered,
      GAMES_CAROUSEL[GAMES_CAROUSEL.length - 1],
    ];
  }, [progress.pinned, progress.recentIds, searchFocusedId]);

  useEffect(() => {
    const unlock = () => audioManager.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const activeItem = carouselItems[gamesIndex] ?? carouselItems[2];

  const handleBootComplete = useCallback(() => {
    setBooting((prev) => {
      if (prev) {
        audioManager.unlock();
        audioManager.play('openHome');
      }
      return false;
    });
  }, []);

  const handleSelectTab = useCallback((tab: TopTab) => {
    setFullView('none');
    setDeepMode(false);
    setActiveTab((prev) => {
      if (prev !== tab) audioManager.play('tab');
      return tab;
    });
  }, []);

  const moveGridFocus = useCallback((dx: -1 | 0 | 1, dy: -1 | 0 | 1) => {
    const tiles = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-tile="true"]')
    );
    if (tiles.length === 0) return;

    const activeEl = document.activeElement as HTMLElement | null;
    const currentIdx = activeEl ? tiles.indexOf(activeEl) : -1;
    if (currentIdx === -1) {
      tiles[0].focus();
      tiles[0].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      audioManager.play('move');
      return;
    }

    const rect = activeEl!.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let best: HTMLElement | null = null;
    let bestScore = Infinity;

    for (const candidate of tiles) {
      if (candidate === activeEl) continue;
      const cRect = candidate.getBoundingClientRect();
      const cx2 = cRect.left + cRect.width / 2;
      const cy2 = cRect.top + cRect.height / 2;

      if (dx !== 0) {
        const sameRow = Math.abs(cy2 - cy) < rect.height * 0.75;
        if (!sameRow) continue;
        if (dx === -1 && cx2 >= cx - 8) continue;
        if (dx === 1 && cx2 <= cx + 8) continue;
        const dist = Math.abs(cx2 - cx);
        if (dist < bestScore) {
          bestScore = dist;
          best = candidate;
        }
      } else if (dy !== 0) {
        if (dy === -1 && cy2 >= cy - 8) continue;
        if (dy === 1 && cy2 <= cy + 8) continue;
        const score = Math.abs(cy2 - cy) * 2 + Math.abs(cx2 - cx);
        if (score < bestScore) {
          bestScore = score;
          best = candidate;
        }
      }
    }

    if (!best && dx !== 0) {
      const fallbackIdx = currentIdx + dx;
      if (fallbackIdx >= 0 && fallbackIdx < tiles.length) {
        best = tiles[fallbackIdx];
      }
    }

    if (best) {
      best.focus();
      best.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      audioManager.play('move');
    } else {
      audioManager.play('boundary');
    }
  }, []);

  const handleMove = useCallback(
    (dir: -1 | 1) => {
      if (activeTab === 'categories' || fullView === 'library') {
        moveGridFocus(dir, 0);
        return;
      }
      if (activeTab !== 'games' || fullView !== 'none' || deepMode) return;
      const maxIdx = carouselItems.length - 1;
      const next = gamesIndex + dir;
      if (next < 0 || next > maxIdx) {
        audioManager.play('boundary');
        return;
      }
      audioManager.play('move');
      setGamesIndex(next);
    },
    [activeTab, fullView, deepMode, carouselItems.length, gamesIndex, moveGridFocus]
  );

  const handleMoveVertical = useCallback(
    (dir: -1 | 1) => {
      if (activeTab === 'categories' || fullView === 'library') {
        moveGridFocus(0, dir);
      }
    },
    [activeTab, fullView, moveGridFocus]
  );

  const handleLaunch = useCallback((item: LobbyItem) => {
    audioManager.play('confirm');
    if (item.kind === 'store' || item.kind === 'library') {
      setFullView('library');
      return;
    }
    if (item.kind === 'explore') {
      return;
    }
    setModal({ type: 'launch', item });
  }, []);

  const handleBack = useCallback(() => {
    if (modal) {
      audioManager.play('back');
      setModal(null);
      return;
    }
    if (deepMode) {
      audioManager.play('back');
      setDeepMode(false);
      return;
    }
    if (fullView !== 'none') {
      audioManager.play('back');
      setFullView('none');
      return;
    }
    if (activeTab !== 'games') {
      audioManager.play('back');
      setActiveTab('games');
    }
  }, [modal, deepMode, fullView, activeTab]);

  const handleSwitchTab = useCallback(
    (dir: -1 | 1) => {
      const tabs: TopTab[] = ['games', 'categories'];
      const idx = tabs.indexOf(activeTab);
      const nextIdx = (idx + dir + tabs.length) % tabs.length;
      handleSelectTab(tabs[nextIdx]);
    },
    [activeTab, handleSelectTab]
  );

  const handleUpdateAudio = useCallback((partial: Partial<AudioSettings>) => {
    audioManager.updateSettings(partial);
    setAudioSettings(audioManager.getSettings());
  }, []);

  useNavigation({
    enabled: !booting,
    hasModalOpen: modal !== null,
    onMove: handleMove,
    onMoveVertical: handleMoveVertical,
    onConfirm: () => {
      if (activeTab === 'categories' || fullView === 'library') {
        const activeEl = document.activeElement as HTMLElement | null;
        if (activeEl?.dataset.navTile === 'true') {
          activeEl.click();
        }
        return;
      }
      if (activeTab === 'games' && fullView === 'none') handleLaunch(activeItem);
    },
    onBack: handleBack,
    onOpenSearch: () => {
      audioManager.play('confirm');
      setModal({ type: 'search' });
    },
    onSwitchTab: handleSwitchTab,
    onOpenOptions: () => {
      audioManager.play('open');
      setModal({ type: 'options', item: activeItem });
    },
    onOpenQuickMenu: () => {
      audioManager.play('open');
      setModal({ type: 'quickMenu' });
    },
    onOpenKeymap: () => {
      audioManager.play('open');
      setModal({ type: 'keymap' });
    },
  });

  const showHeroImage =
    activeTab === 'games' &&
    fullView === 'none' &&
    activeItem.kind === 'game' &&
    !!activeItem.coverImage;

  return (
    <div id="app" className="relative w-full h-full flex flex-col justify-between overflow-hidden">
      <BackgroundLayer
        activeItem={activeItem}
        showHeroImage={showHeroImage}
        particlesEnabled={progress.particlesEnabled}
      />

      <AnimatePresence>
        {booting && <BootScreen onComplete={handleBootComplete} />}
      </AnimatePresence>

      {!deepMode && (
        <TopBar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenSearch={() => {
            audioManager.play('confirm');
            setModal({ type: 'search' });
          }}
          onOpenSettings={() => {
            audioManager.play('confirm');
            setModal({ type: 'settings' });
          }}
          onOpenProfile={() => {
            audioManager.play('confirm');
            setModal({ type: 'profile' });
          }}
        />
      )}

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col min-h-0">
        <Suspense fallback={<div className="flex-1" />}>
          {activeTab === 'categories' ? (
            <CategoriesView
              favorites={progress.favorites}
              onLaunch={handleLaunch}
              onHover={() => audioManager.play('hover')}
            />
          ) : fullView === 'library' ? (
            <LibraryView
              onLaunch={handleLaunch}
              onHover={() => audioManager.play('hover')}
            />
          ) : (
            <>
              {!deepMode && (
                <GameCarousel
                  items={carouselItems}
                  focusedIndex={gamesIndex}
                  pinnedIds={progress.pinned}
                  onSelectIndex={(idx) => {
                    if (idx !== gamesIndex) {
                      audioManager.play('move');
                      setGamesIndex(idx);
                    }
                  }}
                  onLaunch={handleLaunch}
                  onHoverTile={() => audioManager.play('hover')}
                  onStep={handleMove}
                />
              )}

              {activeItem.kind === 'explore' ? (
                <ExploreView
                  recentIds={progress.recentIds}
                  favoritesCount={progress.favorites.length}
                  launches={progress.launches}
                  onLaunch={handleLaunch}
                  onOpenChangelog={() => setModal({ type: 'settings' })}
                />
              ) : (
                <GameDetails
                  item={activeItem}
                  deepMode={deepMode}
                  onToggleDeep={() => {
                    audioManager.play('tab');
                    setDeepMode((d) => !d);
                  }}
                  onLaunch={handleLaunch}
                  onOpenOptions={(item) => {
                    audioManager.play('confirm');
                    setModal({ type: 'options', item });
                  }}
                />
              )}
            </>
          )}
        </Suspense>
      </main>

      {/* Bottom-right PS5 Key Hints Bar & Quick Menu button */}
      {!booting && !modal && (
        <KeyHintsBar
          onOpenQuickMenu={() => {
            audioManager.play('open');
            setModal({ type: 'quickMenu' });
          }}
          onOpenKeymap={() => {
            audioManager.play('open');
            setModal({ type: 'keymap' });
          }}
        />
      )}

      {/* PS5 Top-Right Toast Notification */}
      <AnimatePresence>
        {toast && (
          <div className="pointer-events-none fixed top-20 right-6 z-50 px-4 py-2 rounded-full bg-[#101626]/95 border border-white/15 text-xs font-medium text-white shadow-2xl backdrop-blur-xl">
            {toast}
          </div>
        )}
      </AnimatePresence>

      {/* Overlays & Modals */}
      <AnimatePresence>
        {modal?.type === 'launch' && (
          <GameLaunchModal
            item={modal.item}
            onRecordLaunch={recordLaunch}
            onClose={() => {
              audioManager.play('back');
              setModal(null);
            }}
          />
        )}
        {modal?.type === 'search' && (
          <SearchModal
            onClose={() => {
              audioManager.play('back');
              setModal(null);
            }}
            onSelectItem={(item) => {
              audioManager.play('confirm');
              setActiveTab('games');
              setFullView('none');
              setDeepMode(false);
              setSearchFocusedId(item.id);
              const existingIdx = carouselItems.findIndex((g) => g.id === item.id);
              if (existingIdx >= 0) {
                setGamesIndex(existingIdx);
              } else {
                setGamesIndex(2 + progress.pinned.length);
              }
              setModal(null);
            }}
          />
        )}
        {modal?.type === 'settings' && (
          <SettingsModal
            audioSettings={audioSettings}
            onUpdateAudio={handleUpdateAudio}
            particlesEnabled={progress.particlesEnabled}
            onToggleParticles={toggleParticles}
            onClose={() => {
              audioManager.play('back');
              setModal(null);
            }}
          />
        )}
        {modal?.type === 'profile' && (
          <ProfileModal
            onSwitchUser={() => {
              audioManager.play('back');
              setModal(null);
              setBooting(true);
            }}
            onClose={() => {
              audioManager.play('back');
              setModal(null);
            }}
          />
        )}
        {modal?.type === 'options' && (
          <OptionsModal
            item={modal.item}
            isFavorite={progress.favorites.includes(modal.item.id)}
            isPinned={progress.pinned.includes(modal.item.id)}
            onToggleFavorite={(id) => {
              const wasFav = progress.favorites.includes(id);
              toggleFavorite(id);
              showToast(wasFav ? 'Removed from Favorites' : 'Added to Favorites');
            }}
            onTogglePin={(id) => {
              const wasPinned = progress.pinned.includes(id);
              togglePin(id);
              showToast(wasPinned ? 'Unpinned from Front' : 'Pinned to Front');
            }}
            onClose={() => {
              audioManager.play('close');
              setModal(null);
            }}
          />
        )}
        {modal?.type === 'quickMenu' && (
          <QuickMenuModal
            audioSettings={audioSettings}
            onUpdateAudio={handleUpdateAudio}
            onOpenSearch={() => {
              audioManager.play('open');
              setModal({ type: 'search' });
            }}
            onOpenCategories={() => {
              audioManager.play('tab');
              setFullView('none');
              setDeepMode(false);
              setActiveTab('categories');
            }}
            onOpenLibrary={() => {
              audioManager.play('confirm');
              setActiveTab('games');
              setDeepMode(false);
              setFullView('library');
            }}
            onSwitchUser={() => {
              audioManager.play('back');
              setModal(null);
              setBooting(true);
            }}
            onClose={() => {
              audioManager.play('close');
              setModal(null);
            }}
          />
        )}
        {modal?.type === 'keymap' && (
          <KeymapModal
            onClose={() => {
              audioManager.play('close');
              setModal(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
