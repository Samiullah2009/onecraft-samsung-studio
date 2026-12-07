import React, { useEffect, useRef } from 'react';

interface LiveWallpaperCanvasProps {
  preset: 'aurora' | 'starlight' | 'horizon' | 'ripple';
  speed: 'calm' | 'normal' | 'eco-paused';
  fpsCap: 60 | 30 | 15;
  touchPoint?: { x: number; y: number; id: number } | null;
}

export const LiveWallpaperCanvas: React.FC<LiveWallpaperCanvasProps> = ({
  preset,
  speed,
  fpsCap,
  touchPoint,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Array<{ x: number; y: number; age: number }>>([]);

  useEffect(() => {
    if (touchPoint) {
      ripplesRef.current.push({ x: touchPoint.x, y: touchPoint.y, age: 0 });
      if (ripplesRef.current.length > 4) ripplesRef.current.shift();
    }
  }, [touchPoint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Low internal buffer resolution keeps memory & battery draw near zero on 1GB RAM devices
    const W = 180;
    const H = 360;
    canvas.width = W;
    canvas.height = H;

    const stars = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 53) % 100) / 100 * W,
      y: ((i * 97) % 100) / 100 * H,
      r: (i % 3 === 0 ? 1.3 : 0.7),
      speed: 0.12 + (i % 5) * 0.05,
    }));

    let rafId = 0;
    let lastDraw = 0;
    let t = 0;
    const effectiveFps = speed === 'eco-paused' ? 1 : fpsCap;
    const frameInterval = 1000 / effectiveFps;
    const speedMult = speed === 'calm' ? 0.45 : speed === 'eco-paused' ? 0 : 1;

    const drawFrame = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      if (now - lastDraw >= frameInterval || lastDraw === 0) {
        lastDraw = now;
        t += 0.018 * speedMult;

        if (preset === 'starlight') {
          ctx.fillStyle = '#02040a';
          ctx.fillRect(0, 0, W, H);
          stars.forEach((s, idx) => {
            s.y -= s.speed * speedMult;
            if (s.y < 0) s.y = H;
            const alpha = 0.35 + 0.45 * Math.sin(t * 2 + idx);
            ctx.fillStyle = `rgba(219, 234, 254, ${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (preset === 'aurora') {
          const grad = ctx.createLinearGradient(0, 0, 0, H);
          grad.addColorStop(0, '#040814');
          grad.addColorStop(0.55, '#0b1736');
          grad.addColorStop(1, '#091124');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, W, H);

          for (let band = 0; band < 3; band++) {
            ctx.beginPath();
            const baseY = H * (0.48 + band * 0.13);
            ctx.moveTo(0, H);
            for (let x = 0; x <= W; x += 12) {
              const wave =
                Math.sin(x * 0.028 + t * (1 + band * 0.3) + band) * 18 +
                Math.cos(x * 0.015 - t * 0.6) * 10;
              ctx.lineTo(x, baseY + wave);
            }
            ctx.lineTo(W, H);
            ctx.closePath();
            ctx.fillStyle =
              band === 0
                ? 'rgba(37, 99, 235, 0.24)'
                : band === 1
                  ? 'rgba(14, 165, 233, 0.18)'
                  : 'rgba(16, 185, 129, 0.12)';
            ctx.fill();
          }
        } else if (preset === 'horizon') {
          const shift = Math.sin(t * 0.7) * 16;
          const grad = ctx.createLinearGradient(0, 0, 0, H);
          grad.addColorStop(0, '#0f172a');
          grad.addColorStop(0.45, '#1e293b');
          grad.addColorStop(0.76, '#92400e');
          grad.addColorStop(1, '#f59e0b');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, W, H);

          const glow = ctx.createRadialGradient(
            W * 0.5,
            H * 0.72 + shift * 0.4,
            8,
            W * 0.5,
            H * 0.72 + shift * 0.4,
            110
          );
          glow.addColorStop(0, 'rgba(253, 224, 71, 0.35)');
          glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, W, H);
        } else {
          // ripple
          const bg = ctx.createLinearGradient(0, 0, W, H);
          bg.addColorStop(0, '#071318');
          bg.addColorStop(1, '#0f292e');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          const ambientX = W * 0.5 + Math.sin(t * 0.8) * 24;
          const ambientY = H * 0.55 + Math.cos(t * 0.6) * 24;
          const rGrad = ctx.createRadialGradient(ambientX, ambientY, 4, ambientX, ambientY, 95);
          rGrad.addColorStop(0, 'rgba(20, 184, 166, 0.25)');
          rGrad.addColorStop(1, 'rgba(20, 184, 166, 0)');
          ctx.fillStyle = rGrad;
          ctx.fillRect(0, 0, W, H);

          ripplesRef.current = ripplesRef.current
            .map((rp) => ({ ...rp, age: rp.age + 0.045 }))
            .filter((rp) => rp.age < 1);

          ripplesRef.current.forEach((rp) => {
            const radius = 8 + rp.age * 90;
            const alpha = (1 - rp.age) * 0.55;
            ctx.strokeStyle = `rgba(94, 234, 212, ${alpha.toFixed(2)})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(rp.x * W, rp.y * H, radius, 0, Math.PI * 2);
            ctx.stroke();
          });
        }
      }

      if (speed !== 'eco-paused') {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [preset, speed, fpsCap]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full object-cover"
      aria-hidden="true"
    />
  );
};
