import { useEffect, useId, useRef, useState } from 'react';

interface BrushTextProps {
  children: string;
  withRedAccent?: boolean;
  delayMs?: number;
}

export function BrushText({
  children,
  withRedAccent = true,
  delayMs = 0,
}: BrushTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [painted, setPainted] = useState(false);
  const gradId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !('IntersectionObserver' in window))
    ) {
      setPainted(true);
      return;
    }

    let timer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          if (delayMs > 0) {
            timer = window.setTimeout(() => setPainted(true), delayMs);
          } else {
            setPainted(true);
          }
          io.disconnect();
        }
      },
      { threshold: 0.35, rootMargin: '0px 0px -8% 0px' }
    );

    io.observe(el);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [delayMs]);

  return (
    <span ref={ref} className={`brush-wrap${painted ? ' painted' : ''}`}>
      <span className="brush-base">{children}</span>

      {/* Rough-edged poster-style yellow paint brush stroke that sweeps left-to-right */}
      <span className="brush-paint-layer" aria-hidden="true">
        <svg
          className="brush-svg"
          viewBox="0 0 320 68"
          preserveAspectRatio="none"
          focusable="false"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="8%">
              <stop offset="0%" stopColor="#ffe46b" />
              <stop offset="52%" stopColor="#ffc93c" />
              <stop offset="100%" stopColor="#f5b301" />
            </linearGradient>
          </defs>
          {/* Main jagged poster brush stroke */}
          <path
            d="M14,15 C68,9 158,6 306,10 L316,13 L308,21 L319,27 L310,36 L317,46 L305,53 C224,58 108,61 12,56 L3,52 L11,43 L2,36 L11,27 L5,20 Z"
            fill={`url(#${gradId})`}
          />
          {/* Subtle top bright highlight streak */}
          <path
            d="M28,16 C104,12 198,11 294,14"
            stroke="#fff4b8"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
          {/* Poster-inspired subtle red brush flick underline */}
          {withRedAccent && (
            <path
              d="M36,61 C118,56 212,55 288,59"
              stroke="#d62b2b"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.92"
            />
          )}
        </svg>
      </span>

      {/* Synced dark ink text layer clipped identically to the yellow brush sweep */}
      <span className="brush-ink-overlay" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
