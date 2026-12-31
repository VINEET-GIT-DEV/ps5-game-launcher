import React, { useEffect, useState } from 'react';
import { Gamepad2, Search, Settings } from 'lucide-react';
import { TopTab } from '../data/lobbyData';

interface TopBarProps {
  activeTab: TopTab;
  onSelectTab: (tab: TopTab) => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

const TABS: Array<{ id: TopTab; label: string }> = [
  { id: 'games', label: 'Games' },
  { id: 'categories', label: 'Categories' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenSearch,
  onOpenSettings,
  onOpenProfile,
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [hasGamepad, setHasGamepad] = useState(false);

  useEffect(() => {
    const checkPads = () => {
      if (typeof navigator.getGamepads !== 'function') return;
      const connected = Array.from(navigator.getGamepads() || []).some((p) => p && p.connected);
      setHasGamepad(connected);
    };
    checkPads();
    window.addEventListener('gamepadconnected', checkPads);
    window.addEventListener('gamepaddisconnected', checkPads);
    return () => {
      window.removeEventListener('gamepadconnected', checkPads);
      window.removeEventListener('gamepaddisconnected', checkPads);
    };
  }, []);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })
      );
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header
      data-testid="top-bar"
      className="topbar relative z-20 flex items-center justify-between h-[70px] sm:h-[90px] px-6 sm:px-14"
    >
      {/* Left Navigation: Games | Categories */}
      <nav aria-label="Primary sections" className="tb-tabs flex items-center gap-6 sm:gap-8">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`tab-${tab.id}`}
              onClick={() => onSelectTab(tab.id)}
              className={`tb-tab py-1 text-lg sm:text-xl tracking-tight transition-colors cursor-pointer ${
                isActive ? 'text-white font-semibold' : 'text-white/45 font-medium hover:text-white/80'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Right Status Cluster: Search, Settings, Profile Avatar (P), Live Clock */}
      <div className="tb-right flex items-center gap-2 sm:gap-4 shrink-0">
        {hasGamepad && (
          <div
            data-testid="gamepad-indicator"
            title="Gamepad connected"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-medium"
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Controller</span>
          </div>
        )}

        <button
          type="button"
          data-testid="btn-search"
          aria-label="Search"
          title="Search"
          onClick={onOpenSearch}
          className="tb-icon p-2 rounded-full hover:bg-white/10 text-white/85 hover:text-white transition cursor-pointer"
        >
          <Search className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          type="button"
          data-testid="btn-settings"
          aria-label="Settings"
          title="Settings"
          onClick={onOpenSettings}
          className="tb-icon p-2 rounded-full hover:bg-white/10 text-white/85 hover:text-white transition cursor-pointer"
        >
          <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          type="button"
          data-testid="btn-profile"
          aria-label="Profile"
          title="Profile"
          onClick={onOpenProfile}
          className="tb-icon tb-profile relative p-0.5 rounded-full hover:ring-2 hover:ring-white/40 transition cursor-pointer"
        >
          <div className="avatar tb-avatar w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#162780] p-0.5 flex items-center justify-center shadow">
            <svg viewBox="0 0 120 120" className="w-full h-full">
              <circle cx="60" cy="60" r="56" fill="#23379c" />
              <circle
                cx="60"
                cy="60"
                r="42"
                fill="none"
                stroke="rgba(255,255,255,0.92)"
                strokeWidth="7"
                strokeDasharray="185 80"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="60"
                r="24"
                fill="none"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="6"
                strokeDasharray="100 55"
                strokeDashoffset="40"
                strokeLinecap="round"
              />
              <circle cx="60" cy="60" r="8" fill="#ffffff" />
            </svg>
          </div>
          <i className="tb-online absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#05070d]" />
        </button>

        <div
          data-testid="live-clock"
          className="tb-clock hidden sm:block ml-1 text-base sm:text-lg font-normal tabular-nums text-white/90"
        >
          {timeStr}
        </div>
      </div>
    </header>
  );
};
