import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Plus, Power } from 'lucide-react';
import { audioManager } from '../audio/AudioManager';

interface BootScreenProps {
  onComplete: () => void;
}

export const BootScreen: React.FC<BootScreenProps> = ({ onComplete }) => {
  const [timeStr, setTimeStr] = useState('');
  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem('ps5_player_name') || 'Player';
    } catch {
      return 'Player';
    }
  });
  const [addingUser, setAddingUser] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [muted, setMuted] = useState(() => audioManager.getSettings().muted);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const update = () => {
      setTimeStr(
        new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })
      );
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Warm golden-white bokeh particles drifting across bottom (matching ps5launcher.live)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: canvas.height * (0.48 + Math.random() * 0.52),
      r: Math.random() * 3.8 + 0.9,
      vx: (Math.random() - 0.35) * 0.28,
      vy: -Math.random() * 0.25 - 0.05,
      alpha: Math.random() * 0.65 + 0.14,
      warm: Math.random() > 0.28,
    }));

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < h * 0.2) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(255, 206, 152, ${p.alpha})`
          : `rgba(226, 232, 240, ${p.alpha * 0.7})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (addingUser) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setAddingUser(false);
        }
        return;
      }
      if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        setShowOptions((v) => !v);
        return;
      }
      if (e.key === 'Escape' && showOptions) {
        e.preventDefault();
        setShowOptions(false);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ' || e.code === 'NumpadEnter' || e.code === 'Numpad5') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onComplete();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onComplete, addingUser, showOptions]);

  // Allow Gamepad Cross/A or Start/Options to enter lobby from BootScreen
  useEffect(() => {
    let rafId = 0;
    const prev: Record<number, boolean> = {};
    const poll = () => {
      if (typeof navigator.getGamepads === 'function') {
        const pad = Array.from(navigator.getGamepads() || []).find((p) => p && p.connected);
        if (pad) {
          const hit = (i: number) => {
            const p = !!pad.buttons[i]?.pressed;
            const w = !!prev[i];
            prev[i] = p;
            return p && !w;
          };
          if (hit(0) || hit(9)) {
            onComplete();
            return;
          }
        }
      }
      rafId = requestAnimationFrame(poll);
    };
    rafId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (cleaned) {
      setPlayerName(cleaned);
      try {
        localStorage.setItem('ps5_player_name', cleaned);
      } catch {}
    }
    setAddingUser(false);
    setDraftName('');
  };

  return (
    <motion.div
      data-testid="boot-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] } }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080b13] px-8 py-6 select-none overflow-hidden"
    >
      {/* Top-left warm radial light beam + bottom atmospheric haze */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 4% 0%, rgba(255, 219, 188, 0.24) 0%, rgba(120, 108, 128, 0.1) 28%, rgba(8, 11, 19, 0) 60%), radial-gradient(ellipse at 25% 100%, rgba(140, 148, 168, 0.18) 0%, transparent 55%)',
        }}
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      {/* Top-right clock */}
      <div className="relative z-10 flex justify-end">
        <span className="text-base sm:text-lg font-normal tabular-nums text-white/90">
          {timeStr}
        </span>
      </div>

      {/* Center Welcome Back User Switcher */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <h1 className="text-2xl sm:text-4xl font-light tracking-tight text-white">
          Welcome Back to PS Launcher Simulator
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-white/55">
          Who's using this controller?
        </p>

        <div className="mt-10 flex items-center gap-10 sm:gap-14">
          {/* Add / Switch User */}
          <button
            type="button"
            onClick={() => {
              setShowOptions(false);
              setAddingUser((v) => !v);
            }}
            className="flex flex-col items-center gap-3 opacity-80 hover:opacity-100 transition cursor-pointer focus:outline-none"
          >
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/15 border border-white/15 flex items-center justify-center backdrop-blur-md">
              <Plus className="w-8 h-8 text-white/90" />
            </div>
            <span className="text-sm text-white/75">Add User</span>
          </button>

          {/* Player Profile (Focused Concentric Blue PS5 Ring) */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              data-testid="btn-enter-lobby"
              onClick={onComplete}
              className="group flex flex-col items-center gap-2 cursor-pointer focus:outline-none"
            >
              <div className="relative flex flex-col items-center">
                <div className="flex flex-col items-center text-[10px] font-bold text-white/90 mb-2">
                  <span className="leading-none mb-0.5">1</span>
                  <Gamepad2 className="w-4 h-4" />
                </div>

                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1 ps5-focus-ring bg-[#162780] flex items-center justify-center group-hover:scale-[1.03] transition-transform">
                  <svg viewBox="0 0 120 120" className="w-full h-full">
                    <circle cx="60" cy="60" r="56" fill="#23379c" />
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="rgba(255,255,255,0.92)"
                      strokeWidth="5"
                      strokeDasharray="195 85"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="28"
                      fill="none"
                      stroke="rgba(255,255,255,0.85)"
                      strokeWidth="4.5"
                      strokeDasharray="115 65"
                      strokeDashoffset="40"
                      strokeLinecap="round"
                    />
                    <circle cx="60" cy="60" r="7" fill="#ffffff" />
                  </svg>
                </div>
              </div>
              <span className="mt-1 text-base font-medium text-white">{playerName}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAddingUser(false);
                setShowOptions((v) => !v);
              }}
              className="flex items-center gap-1.5 text-[11px] text-white/60 hover:text-white transition cursor-pointer"
            >
              <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/20 text-[9px] font-bold text-white/90">
                O
              </span>
              Options
            </button>
          </div>
        </div>

        {/* Inline Add User Form */}
        {addingUser && (
          <form
            onSubmit={handleSaveUser}
            className="mt-6 flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/15"
          >
            <input
              type="text"
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Enter profile name..."
              className="bg-transparent px-3 py-1 text-xs sm:text-sm text-white placeholder:text-white/45 focus:outline-none w-44"
            />
            <button
              type="submit"
              className="px-3.5 py-1 rounded-full bg-white text-[#04060e] text-xs font-bold hover:bg-blue-100 transition cursor-pointer"
            >
              Save
            </button>
          </form>
        )}

        {/* Inline Boot Options */}
        {showOptions && (
          <div className="mt-6 flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 text-xs text-white">
            <button
              type="button"
              onClick={() => {
                const next = !muted;
                audioManager.updateSettings({ muted: next });
                setMuted(next);
              }}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              {muted ? 'Unmute Audio' : 'Mute Audio'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowOptions(false);
                onComplete();
              }}
              className="px-3 py-1 rounded-full bg-white text-[#04060e] font-semibold hover:bg-blue-100 transition cursor-pointer"
            >
              Enter Lobby
            </button>
          </div>
        )}
      </div>

      {/* Bottom Power & Enter Select Hint */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="w-20" />
        <button
          type="button"
          aria-label="Power"
          onClick={onComplete}
          className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
        >
          <Power className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 text-xs text-white/80">
          <span className="px-2 py-0.5 rounded-full bg-white/90 text-[#111] text-[10px] font-bold">
            Enter
          </span>
          <span>Select</span>
        </div>
      </div>
    </motion.div>
  );
};
