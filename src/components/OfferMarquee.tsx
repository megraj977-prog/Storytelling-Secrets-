import React, { useEffect, useRef, useState } from 'react';

const SPEED_PX_PER_SEC = 72;

function MarqueeItems() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <span>🎁 FREE BONUS: Stop Being Awkward ebook</span>
          <span>
            Use Code <b>MK20</b> = Special Price ₹99
          </span>
          <span>₹499 → ₹149</span>
          <span>Only for the First 10 Customers!</span>
        </React.Fragment>
      ))}
    </>
  );
}

export function OfferMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const heldRef = useRef(false);
  const offsetRef = useRef(0);

  const [isPaused, setIsPaused] = useState(false);

  const syncPausedState = () => {
    setIsPaused(hoveredRef.current || heldRef.current);
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const track = trackRef.current;
      const firstGroup = firstGroupRef.current;

      if (track && firstGroup && !hoveredRef.current && !heldRef.current) {
        const groupWidth = firstGroup.offsetWidth;
        if (groupWidth > 0) {
          offsetRef.current += SPEED_PX_PER_SEC * dt;
          if (offsetRef.current >= groupWidth) {
            offsetRef.current -= groupWidth;
          }
          track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Global release listener so lifting a finger anywhere on screen always resumes scrolling
  useEffect(() => {
    const releaseHold = () => {
      if (!heldRef.current) return;
      heldRef.current = false;
      syncPausedState();
    };

    window.addEventListener('touchend', releaseHold, { passive: true });
    window.addEventListener('touchcancel', releaseHold, { passive: true });
    window.addEventListener('pointerup', releaseHold, { passive: true });
    window.addEventListener('pointercancel', releaseHold, { passive: true });
    window.addEventListener('blur', releaseHold);

    return () => {
      window.removeEventListener('touchend', releaseHold);
      window.removeEventListener('touchcancel', releaseHold);
      window.removeEventListener('pointerup', releaseHold);
      window.removeEventListener('pointercancel', releaseHold);
      window.removeEventListener('blur', releaseHold);
    };
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    hoveredRef.current = true;
    syncPausedState();
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    hoveredRef.current = false;
    syncPausedState();
  };

  const handleHoldStart = () => {
    heldRef.current = true;
    syncPausedState();
  };

  const handleHoldEnd = () => {
    heldRef.current = false;
    syncPausedState();
  };

  return (
    <div
      className={`mq${isPaused ? ' is-paused' : ''}`}
      aria-label="Offer: use coupon MK20 for price 99 rupees"
      title="Hover on PC or press & hold on phone to pause"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handleHoldStart}
      onPointerUp={handleHoldEnd}
      onPointerCancel={handleHoldEnd}
      onTouchStart={handleHoldStart}
      onTouchEnd={handleHoldEnd}
      onTouchCancel={handleHoldEnd}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="mqt" ref={trackRef}>
        <div className="g" ref={firstGroupRef}>
          <MarqueeItems />
        </div>
        <div className="g" aria-hidden="true">
          <MarqueeItems />
        </div>
      </div>
    </div>
  );
}
