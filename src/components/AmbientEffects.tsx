import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface ConfettiHandle {
  burst: (x: number, y: number, count: number) => void;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  r: number;
  vr: number;
  c: string;
  l: number;
}

const CONFETTI_COLORS = ['#ffc93c', '#ffe083', '#ffffff', '#e03131', '#ff9f1c'];

export const AmbientEffects = forwardRef<ConfettiHandle>(function AmbientEffects(
  _props,
  ref
) {
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<(x: number, y: number, count: number) => void>(() => {});

  useImperativeHandle(ref, () => ({
    burst: (x: number, y: number, count: number) => {
      burstRef.current(x, y, count);
    },
  }));

  // Floating ambient desktop gold particles (#pt)
  useEffect(() => {
    const cv = particleCanvasRef.current;
    if (!cv) return;
    if (
      !window.matchMedia('(min-width:900px)').matches ||
      window.matchMedia('(prefers-reduced-motion:reduce)').matches
    ) {
      return;
    }

    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let w = (cv.width = window.innerWidth);
    let h = (cv.height = window.innerHeight);

    const resize = () => {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
    };
    window.addEventListener('resize', resize, { passive: true });

    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.2 + 0.6,
      v: Math.random() * 0.45 + 0.15,
      d: Math.random() * 2 - 1,
      a: Math.random() * 0.5 + 0.2,
    }));

    let rafId = 0;
    const frame = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (const q of particles) {
          q.y -= q.v;
          q.x += Math.sin(q.y / 60) * 0.3 + q.d * 0.15;
          if (q.y < -5) {
            q.y = h + 5;
            q.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,201,60,${q.a})`;
          ctx.shadowColor = '#ffc93c';
          ctx.shadowBlur = 8;
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Confetti burst canvas (#cf)
  useEffect(() => {
    const cv = confettiCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let pieces: ConfettiPiece[] = [];
    let running = false;
    let rafId = 0;

    const resize = () => {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const frame = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      pieces = pieces.filter((p) => p.y < cv.height + 20 && p.l < 140);
      for (const p of pieces) {
        p.vy += 0.28;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        p.l += 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.globalAlpha = Math.min(1, (140 - p.l) / 40);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (pieces.length > 0) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        running = false;
        ctx.clearRect(0, 0, cv.width, cv.height);
      }
    };

    burstRef.current = (x: number, y: number, count: number) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = Math.random() * 9 + 4;
        pieces.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 6,
          w: Math.random() * 8 + 4,
          h: Math.random() * 5 + 3,
          r: Math.random() * 6,
          vr: Math.random() * 0.4 - 0.2,
          c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          l: 0,
        });
      }
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(frame);
      }
    };

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <canvas id="pt" ref={particleCanvasRef} aria-hidden="true" />
      <canvas id="cf" ref={confettiCanvasRef} aria-hidden="true" />
    </>
  );
});
