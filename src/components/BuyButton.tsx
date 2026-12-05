import React, { useRef } from 'react';

export const CHECKOUT_URL =
  'https://superprofile.bio/vp/your-payment-page-title-here-688-765-553';

interface BuyButtonProps {
  className?: string;
  label?: string;
  onTriggerConfetti?: (x: number, y: number, count: number) => void;
  buttonRef?: React.RefObject<HTMLAnchorElement | null>;
}

let isNavigating = false;

if (typeof window !== 'undefined') {
  window.addEventListener('pageshow', () => {
    isNavigating = false;
  });
}

export function BuyButton({
  className = '',
  label = 'BUY NOW',
  onTriggerConfetti,
  buttonRef,
}: BuyButtonProps) {
  const internalRef = useRef<HTMLAnchorElement>(null);
  const resolvedRef = buttonRef ?? internalRef;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = resolvedRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height / 2;

    const ripple = document.createElement('span');
    ripple.className = 'rp';
    ripple.style.left = `${x - r.left}px`;
    ripple.style.top = `${y - r.top}px`;
    el.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 700);

    if (
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      isNavigating
    ) {
      return;
    }

    e.preventDefault();
    isNavigating = true;
    onTriggerConfetti?.(x, y, 80);
    const targetHref = el.href;
    window.setTimeout(() => {
      window.location.href = targetHref;
    }, 600);
  };

  return (
    <a
      ref={resolvedRef}
      className={`btn ${className}`.trim()}
      href={CHECKOUT_URL}
      onClick={handleClick}
    >
      <span>{label}</span>
      <span className="btn-arrow" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 10H15.5M15.5 10L10.75 5.25M15.5 10L10.75 14.75"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </a>
  );
}
