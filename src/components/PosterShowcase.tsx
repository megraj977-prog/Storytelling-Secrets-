import React, { useEffect, useRef, useState } from 'react';
import { BuyButton } from './BuyButton';

interface PosterShowcaseProps {
  onTriggerConfetti: (x: number, y: number, count: number) => void;
}

const SPARKS = [
  { left: '9%', top: '18%', size: 8, delay: '0s' },
  { left: '24%', top: '12%', size: 6, delay: '0.8s' },
  { left: '46%', top: '15%', size: 7, delay: '1.4s' },
  { left: '72%', top: '11%', size: 9, delay: '0.4s' },
  { left: '91%', top: '24%', size: 7, delay: '1.9s' },
  { left: '14%', top: '72%', size: 6, delay: '1.1s' },
  { left: '53%', top: '65%', size: 8, delay: '0.6s' },
  { left: '84%', top: '76%', size: 7, delay: '1.6s' },
];

export function PosterShowcase({ onTriggerConfetti }: PosterShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  // Track mouse offsets in a ref so scroll parallax & mouse parallax blend seamlessly
  const mouseShiftRef = useRef({ nx: 0, ny: 0 });
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const tiltEl = tiltRef.current;
    const sectionEl = sectionRef.current;
    if (!tiltEl || !sectionEl) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) return;

    let rafId = 0;

    const applyParallaxVars = () => {
      rafId = 0;
      const p = scrollProgressRef.current; // -1 (below) to +1 (above)
      const { nx, ny } = mouseShiftRef.current;
      const isMobile = window.innerWidth <= 760;

      // Three distinct speeds for layered depth inside the poster (gentler on mobile to keep full text uncropped)
      const bgY = p * (isMobile ? -8 : -22) + ny * -8;
      const bgX = nx * -8;

      const midY = p * (isMobile ? 22 : 38) + ny * 14;
      const midX = nx * 14;

      const fgY = p * (isMobile ? 38 : 64) + ny * 24;
      const fgX = nx * 22;

      tiltEl.style.setProperty('--px-bg', `${bgX.toFixed(1)}px`);
      tiltEl.style.setProperty('--py-bg', `${bgY.toFixed(1)}px`);
      tiltEl.style.setProperty('--px-mid', `${midX.toFixed(1)}px`);
      tiltEl.style.setProperty('--py-mid', `${midY.toFixed(1)}px`);
      tiltEl.style.setProperty('--px-fg', `${fgX.toFixed(1)}px`);
      tiltEl.style.setProperty('--py-fg', `${fgY.toFixed(1)}px`);
    };

    const updateScroll = () => {
      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const center = rect.top + rect.height * 0.5;
      const raw = (vh * 0.5 - center) / (vh * 0.75);
      scrollProgressRef.current = Math.max(-1, Math.min(1, raw));
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyParallaxVars);
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = tiltRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const rxRatio = (e.clientX - r.left) / r.width;
    const ryRatio = (e.clientY - r.top) / r.height;
    const nx = rxRatio - 0.5;
    const ny = ryRatio - 0.5;

    mouseShiftRef.current = { nx, ny };

    // Book-like 3D tilt angles matching hero/section books
    el.style.setProperty('--ry', `${(nx * 18).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-ny * 13).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(rxRatio * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(ryRatio * 100).toFixed(1)}%`);

    // Blend mouse parallax immediately with current scroll parallax
    const p = scrollProgressRef.current;
    el.style.setProperty('--px-bg', `${(nx * -8).toFixed(1)}px`);
    el.style.setProperty('--py-bg', `${(p * -30 + ny * -8).toFixed(1)}px`);
    el.style.setProperty('--px-mid', `${(nx * 14).toFixed(1)}px`);
    el.style.setProperty('--py-mid', `${(p * 38 + ny * 14).toFixed(1)}px`);
    el.style.setProperty('--px-fg', `${(nx * 22).toFixed(1)}px`);
    el.style.setProperty('--py-fg', `${(p * 66 + ny * 24).toFixed(1)}px`);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    setIsHovering(true);
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    mouseShiftRef.current = { nx: 0, ny: 0 };
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');

    const p = scrollProgressRef.current;
    el.style.setProperty('--px-bg', '0px');
    el.style.setProperty('--py-bg', `${(p * -30).toFixed(1)}px`);
    el.style.setProperty('--px-mid', '0px');
    el.style.setProperty('--py-mid', `${(p * 38).toFixed(1)}px`);
    el.style.setProperty('--px-fg', '0px');
    el.style.setProperty('--py-fg', `${(p * 66).toFixed(1)}px`);
  };

  return (
    <section ref={sectionRef} className="poster-wrap">
      <div className="poster-float-shell rv">
        <div
          ref={tiltRef}
          className={`poster-tilt${isHovering ? ' is-hovering' : ''}`}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className="poster-frame">
            {/* Layer 1: Base poster image shifting smoothly on scroll & mouse */}
            <picture className="poster-parallax-base">
              <source
                media="(max-width:700px)"
                srcSet="/images/poster-mobile.jpg"
              />
              <img
                className="poster"
                src="/images/poster-desktop.jpg"
                alt="Offer: Storytelling Secrets ₹499, now ₹149, coupon MK20 gives ₹99 for the first 10 customers, with free bonus ebook"
              />
            </picture>

            {/* Layer 2: Inner golden atmospheric light glow drifting at mid speed */}
            <div className="poster-parallax-glow" aria-hidden="true" />

            {/* Layer 3: Subtle floating golden sparkles moving fastest on scroll */}
            <div className="poster-parallax-sparks" aria-hidden="true">
              {SPARKS.map((sp, idx) => (
                <span
                  key={idx}
                  className="poster-spark"
                  style={{
                    left: sp.left,
                    top: sp.top,
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    animationDelay: sp.delay,
                  }}
                />
              ))}
            </div>

            {/* Specular cursor glare matching glossy book hover feel */}
            <div className="poster-glare" aria-hidden="true" />
          </div>
        </div>
      </div>

      <BuyButton className="rv" onTriggerConfetti={onTriggerConfetti} />
    </section>
  );
}
