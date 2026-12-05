import { useEffect, useRef } from 'react';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  star: boolean;
  color: string;
  rot: number;
  vrot: number;
}

const GOLD_PALETTE = ['#fff7d1', '#ffe083', '#ffc93c', '#f5a623'];

export function GoldenCursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isDesktopPointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (!isDesktopPointer || reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles: SparkleParticle[] = [];
    let rafId = 0;
    let lastX = -999;
    let lastY = -999;

    const drawStar = (
      x: number,
      y: number,
      r: number,
      rot: number,
      alpha: number,
      color: string
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowColor = '#ffc93c';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        const midAngle = angle + Math.PI / 4;
        ctx.lineTo(Math.cos(midAngle) * (r * 0.28), Math.sin(midAngle) * (r * 0.28));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.97;
        p.rot += p.vrot;

        const t = p.life / p.maxLife;
        const alpha = (1 - t) * (1 - t) * 0.85;
        const currentSize = p.size * (1 - t * 0.45);

        if (p.star) {
          drawStar(p.x, p.y, currentSize * 1.9, p.rot, alpha, p.color);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = '#ffc93c';
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentSize, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const spawn = (x: number, y: number) => {
      const count = 2;
      for (let i = 0; i < count; i++) {
        if (particles.length > 48) particles.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 0.85 + 0.2;
        particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.2,
          size: Math.random() * 2.1 + 1.1,
          life: 0,
          maxLife: Math.floor(Math.random() * 18 + 24),
          star: Math.random() > 0.58,
          color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.12,
        });
      }

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (dx * dx + dy * dy < 36) return;
      lastX = e.clientX;
      lastY = e.clientY;
      spawn(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas id="cursor-trail" ref={canvasRef} aria-hidden="true" />;
}
