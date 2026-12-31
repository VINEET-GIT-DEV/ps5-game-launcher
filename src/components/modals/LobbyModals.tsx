import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Accessibility,
  Bell,
  Bluetooth,
  BookOpen,
  Camera,
  ChevronRight,
  Delete,
  ExternalLink,
  Gamepad2,
  HardDrive,
  Home,
  Info,
  LayoutGrid,
  Monitor,
  Play,
  Search,
  Settings as SettingsIcon,
  User,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { AudioSettings } from '../../audio/AudioManager';
import { GAMES_CAROUSEL, LobbyItem, SETTINGS_LIST } from '../../data/lobbyData';
import { GameArtwork } from '../GameArtwork';

/* ---------------- Game Launch Overlay ---------------- */
export const GameLaunchModal: React.FC<{
  item: LobbyItem;
  onRecordLaunch: (id: string) => void;
  onClose: () => void;
}> = ({ item, onRecordLaunch, onClose }) => {
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [embedSlowHint, setEmbedSlowHint] = useState(false);
  const primaryLink = item.playLinks?.[0];

  React.useEffect(() => {
    if (!playingUrl) {
      setIframeLoaded(false);
      setEmbedSlowHint(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setEmbedSlowHint((prev) => prev || !iframeLoaded);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [playingUrl, iframeLoaded]);

  const startPlay = (url: string) => {
    onRecordLaunch(item.id);
    setIframeLoaded(false);
    setEmbedSlowHint(false);
    setPlayingUrl(url);
  };

  if (playingUrl) {
    return (
      <motion.div
        data-testid="modal-player"
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex flex-col bg-black"
      >
        {/* Minimal floating top bar with Controls cheat-sheet & iframe-block fallback */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5 bg-[#070b18]/95 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-white/85">
              {item.platformBadge}
            </span>
            <span className="text-sm font-semibold text-white truncate">{item.title}</span>
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-white/65">
              <Gamepad2 className="w-3 h-3 text-blue-400" />
              {item.controls ?? 'Keyboard'}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={playingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onRecordLaunch(item.id)}
              title="Blank screen? Some sites block embedding—open directly in a new tab"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white transition"
            >
              <span>Blank? Open in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#04060e] text-xs font-bold hover:bg-blue-100 transition cursor-pointer"
            >
              <span>Exit Game (Esc)</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 w-full h-full bg-black">
          {!iframeLoaded && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-center px-6">
              <div className="w-8 h-8 rounded-full border-2 border-white/25 border-t-white animate-spin" />
              <p className="text-xs text-white/70">Loading {item.title}...</p>
              {embedSlowHint && (
                <div className="pointer-events-auto mt-1 rounded-xl bg-[#101626]/95 border border-white/15 px-4 py-3 max-w-md space-y-2.5 shadow-2xl">
                  <p className="text-xs text-white/80">
                    This host may block embedded frames or take longer to load.
                  </p>
                  <a
                    href={playingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#04060e] text-xs font-bold hover:bg-blue-100 transition"
                  >
                    <span>Open in New Tab</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          <iframe
            src={playingUrl}
            title={item.title}
            onLoad={() => setIframeLoaded(true)}
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups allow-popups-to-escape-sandbox"
            className="w-full h-full border-0 bg-black"
            allow="fullscreen; autoplay; gamepad; clipboard-write"
            allowFullScreen
          />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      data-testid="modal-launch"
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-md p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden border border-white/20 bg-[#080d1a]/92 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      >
        <div className="relative h-64 sm:h-72">
          <GameArtwork item={item} mode="hero" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-[#080d1a]/30 to-transparent" />
          <button
            type="button"
            aria-label="Close launch screen"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 -mt-10 relative">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/25 text-blue-300 border border-blue-400/30">
            Ready to Play
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">{item.title}</h2>
          <p className="mt-1 text-sm text-white/65">{item.subtitle}</p>

          {/* Direct Play Button */}
          {primaryLink && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="btn-direct-play"
                onClick={() => startPlay(primaryLink.u)}
                className="flex items-center gap-2.5 px-8 py-3 rounded-full bg-white text-[#04060e] text-sm sm:text-base font-bold shadow-[0_6px_28px_rgba(255,255,255,0.25)] hover:bg-blue-100 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play</span>
              </button>

              <a
                href={primaryLink.u}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onRecordLaunch(item.id)}
                className="flex items-center gap-2 px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-medium text-white transition"
              >
                <span>New Tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Alternate mirrors if any */}
          {(item.playLinks?.length ?? 0) > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {item.playLinks!.slice(1).map((link, idx) => (
                <button
                  key={idx}
                  type="button"
                  title={link.n}
                  onClick={() => startPlay(link.u)}
                  className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-xs text-white/80 transition cursor-pointer"
                >
                  Mirror {idx + 2}
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-white/60">
              <Gamepad2 className="w-4 h-4 text-blue-400" />
              <span>Controls: {item.controls ?? 'Keyboard'}</span>
            </div>
            <button
              type="button"
              data-testid="btn-return-lobby"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition cursor-pointer"
            >
              Return to Lobby (Esc)
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/* ---------------- Search Overlay + PS5 On-Screen Keyboard ---------------- */
const OSK_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '@'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '#'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', "'", '/'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '?', '!'],
];

export const SearchModal: React.FC<{
  onClose: () => void;
  onSelectItem: (item: LobbyItem) => void;
}> = ({ onClose, onSelectItem }) => {
  const [query, setQuery] = useState('');
  const games = GAMES_CAROUSEL.filter((x) => x.kind === 'game');
  const results = games.filter((x) =>
    x.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <motion.div
      data-testid="modal-search"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050814]/88 backdrop-blur-2xl px-6 sm:px-14 pt-6 pb-5"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-5xl mx-auto">
        {/* Top Search Pill */}
        <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-black/55 border border-white/40 shadow-xl">
          <Search className="w-5 h-5 text-white/75" />
          <input
            autoFocus
            type="text"
            data-testid="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your games"
            className="flex-1 bg-transparent text-white placeholder:text-white/45 text-base focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-full hover:bg-white/10 text-white/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Recently Played / Filtered Row */}
        <p className="mt-5 mb-3 text-xs font-medium text-white/65">
          {query ? `Results (${results.length})` : `All Games (${games.length})`}
        </p>
        <div className="flex items-start gap-3.5 overflow-x-auto no-scrollbar pb-2">
          {results.slice(0, 16).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="group shrink-0 w-24 sm:w-28 text-left cursor-pointer"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-white/20 group-hover:border-white transition">
                <GameArtwork item={item} mode="tile" />
              </div>
              <p className="mt-1.5 text-[11px] text-white/80 truncate">{item.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom-Center PS5 On-Screen Keyboard */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl mx-auto rounded-2xl bg-[#181b24]/95 border border-white/10 p-3 shadow-2xl"
      >
        <div className="space-y-1.5">
          {OSK_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-11 gap-1.5">
              {row.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setQuery((q) => q + key)}
                  className="h-8 sm:h-9 rounded-md bg-white/[0.06] hover:bg-white/20 text-xs sm:text-sm font-medium text-white/90 transition cursor-pointer"
                >
                  {key}
                </button>
              ))}
            </div>
          ))}
          <div className="grid grid-cols-6 gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setQuery((q) => q + ' ')}
              className="col-span-3 h-8 sm:h-9 rounded-md bg-white/[0.08] hover:bg-white/20 text-xs text-white/85 cursor-pointer"
            >
              Space
            </button>
            <button
              type="button"
              onClick={() => setQuery((q) => q.slice(0, -1))}
              className="col-span-1 h-8 sm:h-9 rounded-md bg-white/[0.08] hover:bg-white/20 flex items-center justify-center text-white/85 cursor-pointer"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (results[0]) onSelectItem(results[0]);
              }}
              className="col-span-2 h-8 sm:h-9 rounded-md bg-white/15 hover:bg-white/25 text-xs font-semibold text-white cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-right Hints */}
      <div className="flex justify-end gap-4 text-xs text-white/75">
        <span className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-semibold">Enter</span>
          Select
        </span>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 hover:text-white cursor-pointer"
        >
          <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-semibold">Esc</span>
          Close
        </button>
      </div>
    </motion.div>
  );
};

/* ---------------- Full-Screen PS5 Settings View (13 Items) ---------------- */
const SETTINGS_ICONS: Record<string, React.ReactNode> = {
  'User Guide': <BookOpen className="w-4 h-4" />,
  'Users and Accounts': <Users className="w-4 h-4" />,
  System: <SettingsIcon className="w-4 h-4" />,
  Storage: <HardDrive className="w-4 h-4" />,
  Sound: <Volume2 className="w-4 h-4" />,
  'Screen and Video': <Monitor className="w-4 h-4" />,
  Accessories: <Gamepad2 className="w-4 h-4" />,
  Bluetooth: <Bluetooth className="w-4 h-4" />,
  Library: <LayoutGrid className="w-4 h-4" />,
  'Home Screen': <Home className="w-4 h-4" />,
  Notifications: <Bell className="w-4 h-4" />,
  Captures: <Camera className="w-4 h-4" />,
  About: <Info className="w-4 h-4" />,
};

export const SettingsModal: React.FC<{
  audioSettings: AudioSettings;
  onUpdateAudio: (partial: Partial<AudioSettings>) => void;
  particlesEnabled: boolean;
  onToggleParticles: () => void;
  onClose: () => void;
}> = ({
  audioSettings,
  onUpdateAudio,
  particlesEnabled,
  onToggleParticles,
  onClose,
}) => {
  const [selected, setSelected] = useState<string>('Sound');

  return (
    <motion.div
      data-testid="modal-settings"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-[#060b1c]/90 backdrop-blur-2xl px-6 sm:px-14 py-8 overflow-y-auto"
    >
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto mb-6">
        <h2 className="text-2xl font-normal text-white">Settings</h2>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
        >
          <span>Esc</span>
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-5xl w-full mx-auto flex-1">
        {/* Left 13-item PS5 Settings List */}
        <div className="md:col-span-7 space-y-0.5">
          {SETTINGS_LIST.map((item) => {
            const active = selected === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setSelected(item)}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm transition cursor-pointer ${
                  active
                    ? 'bg-white/10 border border-white/30 text-white'
                    : 'text-white/75 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <span className="text-white/65">{SETTINGS_ICONS[item] ?? <Accessibility className="w-4 h-4" />}</span>
                  <span>{item}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-white/35" />
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        <div className="md:col-span-5 rounded-2xl bg-white/[0.05] border border-white/10 p-5 h-fit space-y-4">
          <h3 className="text-base font-semibold text-white">{selected}</h3>

          {selected === 'Sound' ? (
            <div className="space-y-4 text-sm text-white/85">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Mute All Audio</span>
                <input
                  type="checkbox"
                  checked={audioSettings.muted}
                  onChange={(e) => onUpdateAudio({ muted: e.target.checked })}
                  className="w-4 h-4 accent-blue-500"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Home Screen BGM</span>
                <input
                  type="checkbox"
                  checked={audioSettings.ambientEnabled}
                  onChange={(e) => onUpdateAudio({ ambientEnabled: e.target.checked })}
                  className="w-4 h-4 accent-blue-500"
                />
              </label>
              <div>
                <div className="flex justify-between text-xs text-white/65 mb-1">
                  <span>Master Volume</span>
                  <span>{Math.round(audioSettings.masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioSettings.masterVolume}
                  onChange={(e) => onUpdateAudio({ masterVolume: parseFloat(e.target.value) })}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>
          ) : selected === 'Home Screen' ? (
            <label className="flex items-center justify-between text-sm text-white/85 cursor-pointer">
              <span>Ambient Bokeh Particles</span>
              <input
                type="checkbox"
                checked={particlesEnabled}
                onChange={onToggleParticles}
                className="w-4 h-4 accent-blue-500"
              />
            </label>
          ) : (
            <p className="text-xs text-white/60 leading-relaxed">
              PS5 Game Launcher 2.0.0 — {selected} configuration is active and up to date.
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

/* ---------------- Profile Popover (Top-Right) ---------------- */
export const ProfileModal: React.FC<{
  onSwitchUser: () => void;
  onClose: () => void;
}> = ({ onSwitchUser, onClose }) => {
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
    onClose();
  };

  return (
    <motion.div
      data-testid="modal-profile"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.97 }}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-16 right-6 sm:right-12 w-56 rounded-xl bg-[#101626]/95 backdrop-blur-2xl border border-white/15 p-2 shadow-2xl"
      >
        <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center gap-2.5">
          <User className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-semibold text-white">Player</span>
        </div>

        {[
          { label: 'Profile', action: onClose },
          { label: 'Switch User', action: onSwitchUser },
          { label: 'Switch to Full Screen', action: toggleFullScreen },
          { label: 'Minimize Launcher', action: onClose },
          { label: 'Exit Launcher', action: onSwitchUser },
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={btn.action}
            className="w-full text-left px-3 py-2 rounded-lg text-xs text-white/85 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            {btn.label}
          </button>
        ))}
      </motion.div>
    </motion.div>
  );
};

/* ---------------- Game Options (...) Context Menu ---------------- */
export const OptionsModal: React.FC<{
  item: LobbyItem;
  isFavorite: boolean;
  isPinned: boolean;
  onToggleFavorite: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}> = ({ item, isFavorite, isPinned, onToggleFavorite, onTogglePin, onClose }) => {
  return (
    <motion.div
      data-testid="modal-options"
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: 8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 8 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs space-y-2"
      >
        <div className="rounded-xl bg-[#101626]/95 backdrop-blur-2xl border border-white/15 p-1.5 shadow-2xl">
          <div className="px-3.5 py-2 border-b border-white/10 mb-1">
            <p className="text-xs font-semibold text-white truncate">{item.title}</p>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg hover:bg-white/10 text-xs sm:text-sm text-white/90 text-left cursor-pointer"
          >
            <span>{isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}</span>
            <span className={isFavorite ? 'text-rose-400' : 'text-white/40'}>♥</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePin(item.id)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg hover:bg-white/10 text-xs sm:text-sm text-white/90 text-left cursor-pointer"
          >
            <span>{isPinned ? 'Unpin from Front' : 'Pin to Front'}</span>
            <span className={isPinned ? 'text-blue-400' : 'text-white/40'}>★</span>
          </button>

          {item.directoryUrl && (
            <a
              href={item.directoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg hover:bg-white/10 text-xs sm:text-sm text-white/90 text-left"
            >
              <span>View Directory Page</span>
              <ExternalLink className="w-3.5 h-3.5 text-white/50" />
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export const QuickMenuModal: React.FC<{
  audioSettings: AudioSettings;
  onUpdateAudio: (partial: Partial<AudioSettings>) => void;
  onOpenSearch: () => void;
  onOpenCategories: () => void;
  onOpenLibrary: () => void;
  onSwitchUser: () => void;
  onClose: () => void;
}> = ({
  audioSettings,
  onUpdateAudio,
  onOpenSearch,
  onOpenCategories,
  onOpenLibrary,
  onSwitchUser,
  onClose,
}) => {
  return (
    <motion.div
      data-testid="modal-quick-menu"
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-[#101626]/95 backdrop-blur-2xl border border-white/15 p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Control Center</h2>
            <p className="text-xs text-white/55">Quick Menu • PS5 Launcher</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-medium text-white text-left cursor-pointer"
          >
            Search ( / )
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCategories();
            }}
            className="px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-medium text-white text-left cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLibrary();
            }}
            className="px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-medium text-white text-left cursor-pointer"
          >
            Game Library
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchUser();
            }}
            className="px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-medium text-white text-left cursor-pointer"
          >
            Switch User
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateAudio({ muted: !audioSettings.muted })}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
            >
              {audioSettings.muted ? 'Unmute Audio' : 'Mute Audio'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateAudio({ ambientEnabled: !audioSettings.ambientEnabled })}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
            >
              {audioSettings.ambientEnabled ? 'BGM: On' : 'BGM: Off'}
            </button>
          </div>
          <span className="text-[11px] text-white/50">Press Home or Esc to close</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const KeymapModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const keys = [
    ['← ↑ ↓ → / WASD / Numpad 4·8·2·6', 'Navigate tiles, grids & open modals'],
    ['Enter / Space / Numpad 5', 'Select / Launch game or button'],
    ['O / Square (X)', 'Open Game Options (Favorite / Pin)'],
    ['/ / Triangle (Y)', 'Open Search across all 332 games'],
    ['Q / E / Numpad 7·9 / L1·R1', 'Switch between Games & Categories'],
    ['Home / PS Button', 'Open PS5 Control Center Quick Menu'],
    ['Esc / Backspace / Numpad 0 / Circle (B)', 'Back / Close modal'],
    ['? / Share', 'Toggle this controls guide'],
  ];

  return (
    <motion.div
      data-testid="modal-keymap"
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#101626]/95 backdrop-blur-2xl border border-white/15 p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Keyboard & Gamepad Controls</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {keys.map(([k, desc]) => (
            <div key={k} className="flex items-center justify-between gap-3 py-1.5 border-b border-white/5 text-xs">
              <span className="px-2 py-0.5 rounded bg-white/12 border border-white/15 font-mono text-[11px] text-white shrink-0">
                {k}
              </span>
              <span className="text-white/75 text-right">{desc}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};
