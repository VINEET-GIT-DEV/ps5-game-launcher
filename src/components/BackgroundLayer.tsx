import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LobbyItem } from '../data/lobbyData';
import { GameArtwork } from './GameArtwork';

interface BackgroundLayerProps {
  activeItem: LobbyItem | null;
  showHeroImage: boolean;
  particlesEnabled: boolean;
}

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  activeItem,
  showHeroImage,
  particlesEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || showHeroImage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let t = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const bokeh = Array.from({ length: 72 }, () => ({
      x: Math.random() * canvas.width,
      y: canvas.height * (0.45 + Math.random() * 0.55),
      r: Math.random() * 3.4 + 0.8,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -Math.random() * 0.24 - 0.04,
      alpha: Math.random() * 0.55 + 0.12,
      gold: Math.random() > 0.35,
      blur: Math.random() > 0.5,
    }));

    const render = () => {
      t += 0.008;
      const w = canvas.width;
      const h = canvas.height;

      // Deep PS5 navy-to-indigo gradient
      const bgGrad = ctx.createRadialGradient(w * 0.55, h * 0.35, 60, w * 0.5, h * 0.5, w * 0.9);
      bgGrad.addColorStop(0, '#132146');
      bgGrad.addColorStop(0.55, '#091024');
      bgGrad.addColorStop(1, '#04060e');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Flowing translucent PS5 wave ribbons
      for (let band = 0; band < 3; band++) {
        ctx.beginPath();
        const baseY = h * (0.62 + band * 0.055);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= w; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.0032 + t + band * 1.1) * 32 +
            Math.cos(x * 0.0018 - t * 0.7 + band) * 18;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();

        const waveGrad = ctx.createLinearGradient(0, baseY - 40, w, h);
        waveGrad.addColorStop(0, `rgba(96, 165, 250, ${0.05 - band * 0.01})`);
        waveGrad.addColorStop(0.5, `rgba(129, 140, 248, ${0.07 - band * 0.015})`);
        waveGrad.addColorStop(1, 'rgba(15, 23, 42, 0.02)');
        ctx.fillStyle = waveGrad;
        ctx.fill();

        ctx.strokeStyle = `rgba(147, 197, 253, ${0.14 - band * 0.03})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Golden & white bokeh particles
      if (particlesEnabled) {
        for (const p of bokeh) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < h * 0.15) {
            p.y = h + 10;
            p.x = Math.random() * w;
          }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.gold
            ? `rgba(251, 191, 116, ${p.alpha})`
            : `rgba(219, 234, 254, ${p.alpha * 0.75})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else {
        cancelAnimationFrame(animId);
        animId = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [particlesEnabled, showHeroImage]);

  return (
    <div id="hero-bg" className="fixed inset-0 z-0 overflow-hidden bg-[#04060e] pointer-events-none">
      {/* Ambient PS5 wave & bokeh canvas */}
      <canvas id="bg-canvas" ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Game Hero Artwork Layer (matching ps5launcher.live heroDrift + 0.65s crossfade) */}
      <AnimatePresence mode="sync">
        {showHeroImage && activeItem && (
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, scale: 1.09, x: '0.6%' }}
            animate={{ opacity: 1, scale: 1, x: '0%' }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 1.15, ease: [0.16, 1, 0.3, 1] },
              x: { duration: 1.15, ease: [0.16, 1, 0.3, 1] },
            }}
            style={{ willChange: 'transform, opacity' }}
            className="absolute inset-0"
          >
            <div className="w-full h-full animate-ps5-zoom">
              <GameArtwork item={activeItem} mode="hero" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle neutral readability scrim on left edge (no colored gradient tint) */}
      {showHeroImage && activeItem && (
        <div
          data-testid="hero-scrim"
          className="hero-scrim absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.18) 38%, rgba(0,0,0,0) 68%)',
          }}
        />
      )}
    </div>
  );
};
