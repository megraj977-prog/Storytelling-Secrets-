import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AmbientEffects, ConfettiHandle } from './components/AmbientEffects';
import { BrushText } from './components/BrushText';
import { BuyButton } from './components/BuyButton';
import { GoldenCursorTrail } from './components/GoldenCursorTrail';
import { OfferMarquee } from './components/OfferMarquee';
import { PosterShowcase } from './components/PosterShowcase';
import { copyTextToClipboard } from './utils/clipboard';

const HERO_LEAD_WORDS = [
  { text: 'Make', delay: '0.10s', gold: false },
  { text: 'Your', delay: '0.22s', gold: false },
  { text: 'Stories', delay: '0.34s', gold: true },
  { text: 'Worth', delay: '0.46s', gold: false },
];

const PAIN_POINTS = [
  'Story kaise start karein, yeh samajh nahi aata.',
  'Baat achhi hoti hai, par log beech mein phone dekhne lagte hain.',
  'Roz ki simple baatein explain karte waqt boring lagti hain.',
  'Conversation mein awkward feel hota hai aur baat khatam ho jaati hai.',
  'Bolte waqt logon ka attention kho dete ho.',
];

const LEARN_CARDS = [
  {
    title: 'Powerful Story Beginnings',
    desc: 'Story aisi shuru karo ki log dhyan se sunein.',
  },
  {
    title: 'Create Curiosity',
    desc: 'Listeners ko jaanna ho ki aage kya hua.',
  },
  {
    title: 'Turn Boring Talks Into Interesting Stories',
    desc: 'Ordinary experiences ko bhi interesting banao.',
  },
  {
    title: 'Improve Attention & Engagement',
    desc: 'Attention pakdo aur conversation ko alive rakho.',
  },
  {
    title: 'Share Everyday Experiences Effectively',
    desc: 'Jo aapke saath hua, use clarity aur confidence se batao.',
  },
  {
    title: '7-Day Storytelling Challenge',
    desc: 'Roz ki chhoti practice, taaki seekha hua turant use ho.',
  },
];

const FAQS = [
  {
    q: 'What will I receive after purchasing?',
    a: 'Aapko do PDF ebooks milti hain: STORYTELLING SECRETS aur free bonus STOP BEING AWKWARD.',
  },
  {
    q: 'Is STORYTELLING SECRETS a physical book or digital ebook?',
    a: 'Yeh ek digital ebook (PDF) hai. Koi physical copy ship nahi hoti.',
  },
  {
    q: 'How will I receive my ebook?',
    a: 'Payment ke baad dono PDFs SuperProfile ke through digitally milti hain. Checkout par apna sahi email aur phone number daalna.',
  },
  {
    q: 'Is STOP BEING AWKWARD really free?',
    a: 'Haan. Yeh STORYTELLING SECRETS ke saath free bonus hai. Iske liye alag se payment nahi karni.',
  },
  {
    q: 'How do I apply coupon code MK20?',
    a: 'BUY NOW par click karo, checkout par coupon box mein MK20 daalo aur check karo ki price ₹99 dikh raha hai. ₹99 price sirf pehle 10 customers ke liye hai.',
  },
  {
    q: 'Can I read the ebook on my phone?',
    a: 'Haan. PDF phone, tablet aur computer, sab par kisi bhi PDF reader mein khulti hai.',
  },
  {
    q: 'Is the ebook written in Hindi or English?',
    a: 'Yeh conversational Hinglish mein likhi hai, yaani Hindi aur English ka mix, jaise hum asal mein baat karte hain.',
  },
];

// Reusable 3D tilt wrapper matching the original book hover behavior
function Tilt3D({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--ry', `${(x * 26).toFixed(2)}deg`);
    ref.current.style.setProperty('--rx', `${(-y * 18).toFixed(2)}deg`);
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty('--ry', '0deg');
    ref.current.style.setProperty('--rx', '0deg');
  };

  return (
    <div
      ref={ref}
      className={`tilt ${className}`.trim()}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </div>
  );
}

// Smooth height-animated FAQ item
function FaqItem({ q, a }: { q: string; a: string }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const contentRef = useRef<HTMLParagraphElement>(null);
  const animRef = useRef<Animation | null>(null);

  const handleToggleClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    const d = detailsRef.current;
    const p = contentRef.current;
    if (!d || !p) return;

    const h0 = d.offsetHeight;
    if (animRef.current) animRef.current.cancel();

    const opening = !d.classList.contains('op');
    let h1: number;

    if (opening) {
      d.open = true;
      d.classList.add('op');
      h1 = d.offsetHeight;
    } else {
      d.classList.remove('op');
      h1 =
        d.offsetHeight -
        p.offsetHeight -
        parseFloat(getComputedStyle(p).marginBottom || '0');
    }

    const anim = d.animate(
      { height: [`${h0}px`, `${h1}px`] },
      { duration: 320, easing: 'ease' }
    );
    animRef.current = anim;
    anim.onfinish = () => {
      animRef.current = null;
      if (!opening) d.open = false;
    };
  };

  return (
    <details ref={detailsRef} className="rv">
      <summary onClick={handleToggleClick}>{q}</summary>
      <p ref={contentRef}>{a}</p>
    </details>
  );
}

export default function App() {
  const confettiRef = useRef<ConfettiHandle>(null);
  const scrollProgressRef = useRef<HTMLDivElement>(null);
  const heroBtnRef = useRef<HTMLAnchorElement>(null);
  const offerRef = useRef<HTMLElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);

  const [barHidden, setBarHidden] = useState(true);
  const [offerIn, setOfferIn] = useState(false);
  const [strikeState, setStrikeState] = useState<'pre' | 'strike'>('pre');
  const [currentPrice, setCurrentPrice] = useState(499);
  const [specialPrice, setSpecialPrice] = useState(149);
  const [isFlipped, setIsFlipped] = useState(false);
  const [copiedSource, setCopiedSource] = useState<'bar' | 'offer' | null>(null);

  const userFlippedRef = useRef(false);
  const flipVisibleRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  const triggerConfetti = useCallback((x: number, y: number, count: number) => {
    confettiRef.current?.burst(x, y, count);
  }, []);

  const handleCopyCoupon = useCallback(async (source: 'bar' | 'offer') => {
    await copyTextToClipboard('MK20');
    setCopiedSource(source);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedSource(null);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Scroll progress bar (#sp)
  useEffect(() => {
    const sp = scrollProgressRef.current;
    if (!sp) return;
    let ticking = false;

    const update = () => {
      ticking = false;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0;
      sp.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Sticky bottom bar visibility based on Hero CTA position
  useEffect(() => {
    const hb = heroBtnRef.current;
    if (!hb || !('IntersectionObserver' in window)) {
      setBarHidden(false);
      return;
    }

    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setBarHidden(entry.isIntersecting || entry.boundingClientRect.top > 0);
    });
    io.observe(hb);
    return () => io.disconnect();
  }, []);

  // Scroll reveal for .rv elements using data-revealed so React className updates never reset visibility
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.rv'));
    els.forEach((el, idx) => {
      el.style.transitionDelay = `${(idx % 4) * 0.08}s`;
    });

    const reveal = (el: HTMLElement) => {
      el.dataset.revealed = 'true';
      window.setTimeout(() => {
        el.style.transitionDelay = '';
      }, 1100);
    };

    if (!('IntersectionObserver' in window)) {
      els.forEach(reveal);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -3% 0px' }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Offer section reveal + price strike + animated price countdown + confetti
  useEffect(() => {
    const off = offerRef.current;
    if (!off) return;

    if (!('IntersectionObserver' in window)) {
      setOfferIn(true);
      setStrikeState('strike');
      setCurrentPrice(149);
      setSpecialPrice(99);
      return;
    }

    const popObserver = new IntersectionObserver(
      (entries, observer) => {
        if (entries[0]?.isIntersecting) {
          setOfferIn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    popObserver.observe(off);

    let ran = false;
    let rafA = 0;
    let rafB = 0;
    let delayTimer = 0;

    const countValue = (
      from: number,
      to: number,
      duration: number,
      setter: (v: number) => void,
      onDone?: () => void
    ) => {
      let start: number | null = null;
      const step = (ts: number) => {
        if (start === null) start = ts;
        const p = Math.min(1, (ts - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setter(Math.round(from + (to - from) * eased));
        if (p < 1) {
          rafA = window.requestAnimationFrame(step);
        } else {
          onDone?.();
        }
      };
      rafA = window.requestAnimationFrame(step);
    };

    const priceObserver = new IntersectionObserver(
      (entries, observer) => {
        if (!entries[0]?.isIntersecting || ran) return;
        ran = true;
        observer.disconnect();
        setStrikeState('strike');

        delayTimer = window.setTimeout(() => {
          countValue(499, 149, 1300, setCurrentPrice, () => {
            let startB: number | null = null;
            const stepB = (ts: number) => {
              if (startB === null) startB = ts;
              const p = Math.min(1, (ts - startB) / 1000);
              const eased = 1 - Math.pow(1 - p, 3);
              setSpecialPrice(Math.round(149 + (99 - 149) * eased));
              if (p < 1) {
                rafB = window.requestAnimationFrame(stepB);
              } else {
                triggerConfetti(
                  window.innerWidth / 2,
                  window.innerHeight * 0.45,
                  110
                );
              }
            };
            rafB = window.requestAnimationFrame(stepB);
          });
        }, 650);
      },
      { threshold: 0.18 }
    );
    priceObserver.observe(off);

    return () => {
      popObserver.disconnect();
      priceObserver.disconnect();
      window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(rafA);
      window.cancelAnimationFrame(rafB);
    };
  }, [triggerConfetti]);

  // Flip card visibility & auto-flip interval
  useEffect(() => {
    const fl = flipRef.current;
    let io: IntersectionObserver | null = null;
    if (fl && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          flipVisibleRef.current = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.5 }
      );
      io.observe(fl);
    }

    const timer = window.setInterval(() => {
      if (flipVisibleRef.current && !userFlippedRef.current) {
        setIsFlipped((prev) => !prev);
      }
    }, 3200);

    return () => {
      io?.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const handleLearnCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const handleLearnCardLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.removeProperty('--mx');
    el.style.removeProperty('--my');
  };

  return (
    <>
      <AmbientEffects ref={confettiRef} />
      <GoldenCursorTrail />

      {/* Sticky Left-Sliding Marquee (PC hover pause + mobile press-and-hold pause) + Header */}
      <div className="top">
        <OfferMarquee />

        <header className="hd">
          <a className="logo" href="#">
            <svg viewBox="0 0 40 28" width="36" aria-hidden="true">
              <path
                d="M20 6C14 2 7 2 2 4v20c5-2 12-2 18 2 6-4 13-4 18-2V4c-5-2-12-2-18 2z"
                fill="none"
                stroke="#ffc93c"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path d="M20 6v20" stroke="#ffc93c" strokeWidth="2.6" />
            </svg>
            <span>
              STORYTELLING<b>Secrets</b>
            </span>
          </a>
          <BuyButton className="sm" onTriggerConfetti={triggerConfetti} />
        </header>

        <div id="sp" ref={scrollProgressRef} />
      </div>

      {/* Hero Section */}
      <section className="hero">
        <div className="w">
          <div className="t">
            <h1 className="hero-headline">
              {HERO_LEAD_WORDS.map((word) => (
                <React.Fragment key={word.text}>
                  <span
                    className={`wd${word.gold ? ' wd-gold' : ''}`}
                    style={{ '--d': word.delay } as React.CSSProperties}
                  >
                    {word.text}
                  </span>{' '}
                </React.Fragment>
              ))}
              <span
                className="wd wd-brush"
                style={{ '--d': '0.58s' } as React.CSSProperties}
              >
                <BrushText delayMs={820}>Listening To.</BrushText>
              </span>
            </h1>
            <p className="sub">
              Learn How to Make People Interested in Every Conversation.
            </p>
            <div className="chips">
              <span className="chip r">FREE BONUS: Stop Being Awkward</span>
              <span className="chip">₹499 → ₹149</span>
              <span className="chip">MK20 se ₹99</span>
            </div>
            <BuyButton
              buttonRef={heroBtnRef}
              onTriggerConfetti={triggerConfetti}
            />
          </div>

          <Tilt3D>
            <div className="books">
              <img
                className="a"
                src="/images/book-storytelling.webp"
                alt="Storytelling Secrets ebook 3D cover"
              />
              <span className="plus">+</span>
              <img
                className="b"
                src="/images/book-awkward.webp"
                alt="Stop Being Awkward free bonus ebook 3D cover"
              />
            </div>
          </Tilt3D>
        </div>
      </section>

      {/* Interactive Parallax + Book-Style 3D Hover Poster */}
      <PosterShowcase onTriggerConfetti={triggerConfetti} />

      {/* Pain Points Section */}
      <section className="alt">
        <div className="w">
          <h2 className="rv">
            Ever Feel Like People <BrushText>Lose Interest</BrushText> When You
            Talk?
          </h2>
          <ul className="pl">
            {PAIN_POINTS.map((point) => (
              <li key={point} className="rv">
                {point}
              </li>
            ))}
          </ul>
          <p
            className="rv"
            style={{
              textAlign: 'center',
              color: 'var(--mute)',
              marginTop: '22px',
            }}
          >
            Yeh talent nahi, skill hai. Sahi method se practice karo to better
            hoti hai.
          </p>
        </div>
      </section>

      {/* What You Will Learn */}
      <section>
        <div className="w">
          <h2 className="rv">
            <BrushText>What You Will Learn</BrushText>
          </h2>
          <div className="learn">
            {LEARN_CARDS.map((card) => (
              <div
                key={card.title}
                className="rv"
                onPointerMove={handleLearnCardMove}
                onPointerLeave={handleLearnCardLeave}
              >
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Storytelling Secrets Book Spotlight */}
      <section className="alt">
        <div className="w two">
          <Tilt3D className="tw">
            <img
              className="rv"
              src="/images/book-storytelling.webp"
              alt="Storytelling Secrets 3D ebook"
            />
          </Tilt3D>
          <div className="spotlight-body">
            <h2 className="rv spotlight-heading">
              <BrushText>STORYTELLING SECRETS</BrushText>
            </h2>
            <p className="rv spotlight-sub">
              How to Make People Interested in Every Conversation
            </p>
            <div className="spec rv">
              <span>28 pages</span>
              <span>10 chapters</span>
              <span>Hinglish</span>
              <span>PDF ebook</span>
            </div>
            <p className="rv" style={{ marginBottom: '20px' }}>
              Conversations ko engaging banane ke liye a practical guide. Simple
              chapters, daily life ke examples aur techniques jo aap agli
              baatcheet mein hi use kar sakte ho.
            </p>
            <BuyButton className="rv" onTriggerConfetti={triggerConfetti} />
          </div>
        </div>
      </section>

      {/* Free Bonus Book Spotlight */}
      <section>
        <div className="w two">
          <div className="spotlight-body">
            <span className="chip r rv">FREE BONUS</span>
            <h2 className="rv spotlight-heading spotlight-heading-spaced">
              And You Also Get a <BrushText>FREE Ebook!</BrushText>
            </h2>
            <p className="rv spotlight-sub">
              <b>STOP BEING AWKWARD</b>: How to Talk to Anyone, Make Friends &amp;
              Feel Confident Naturally
            </p>
            <ul className="ben">
              <li className="rv">Logon se naturally baat karna</li>
              <li className="rv">Naye friends banana</li>
              <li className="rv">Social situations mein comfortable feel karna</li>
              <li className="rv">Daily conversations mein confidence</li>
            </ul>
            <p className="rv">
              STORYTELLING SECRETS ke saath included. Iske liye alag se koi
              payment nahi.
            </p>
          </div>
          <Tilt3D className="tw bonus-book-col">
            <img
              className="rv"
              src="/images/book-awkward.webp"
              alt="Stop Being Awkward 3D ebook"
              style={{ animationDelay: '-3s' }}
            />
          </Tilt3D>
        </div>
      </section>

      {/* Flip Card Section */}
      <section className="flipsec">
        <div className="w cta">
          <h2 className="rv">
            Awkward se <BrushText>Confident tak</BrushText>
          </h2>
          <p
            className="rv"
            style={{
              color: 'var(--mute)',
              maxWidth: '560px',
              margin: '0 auto',
            }}
          >
            Free bonus ebook <b>Stop Being Awkward</b> ka idea yahi hai. Card ko
            tap ya click karke palat ke dekho.
          </p>
          <div className="rv flip-stage">
            <div
              ref={flipRef}
              className={`flip${isFlipped ? ' fl' : ''}`}
              tabIndex={0}
              role="button"
              aria-label="Flip card: awkward feeling versus confident feeling"
              aria-pressed={isFlipped}
              onClick={() => {
                userFlippedRef.current = true;
                setIsFlipped((prev) => !prev);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  userFlippedRef.current = true;
                  setIsFlipped((prev) => !prev);
                }
              }}
            >
              <div className="fi">
                <div className="ff">
                  <img src="/images/card-awkward.jpg" alt="Awkward feeling" />
                  <h3>Pehle: Awkward</h3>
                  <ul>
                    <li>Baat start karna mushkil</li>
                    <li>Beech mein chup ho jaana</li>
                    <li>Har word par overthinking</li>
                  </ul>
                  <small>Tap karke palto</small>
                </div>
                <div className="fb">
                  <img src="/images/card-confident.jpg" alt="Confident feeling" />
                  <h3>Goal: Confident</h3>
                  <ul>
                    <li>Naturally baat karna</li>
                    <li>Naye friends banana</li>
                    <li>Comfortable feel karna</li>
                  </ul>
                  <small>Free bonus ebook ka goal</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing & Offer Section */}
      <section
        ref={offerRef}
        className={`alt${offerIn ? ' in' : ''}`}
        id="offer"
      >
        <div className="w cta">
          <h2 className="rv">
            <BrushText>Pricing and Offer</BrushText>
          </h2>
          <div className="price">
            <div className={`pb x ${strikeState}`}>
              <small>Original Price</small>
              <b>₹499</b>
            </div>
            <div className="pb g">
              <small>Current Price</small>
              <b>₹{currentPrice}</b>
            </div>
            <button
              type="button"
              className="pb c"
              onClick={() => handleCopyCoupon('offer')}
              aria-label="Copy coupon code MK20"
            >
              <small>Coupon Code</small>
              <b>MK20</b>
              <span className="pb-copy-hint">
                {copiedSource === 'offer' ? 'Copied! ✓' : 'Tap to copy'}
              </span>
            </button>
            <div className="pb s">
              <small>Special Price</small>
              <b>₹{specialPrice}</b>
            </div>
          </div>
          <div id="cd" hidden />
          <p className="rv">
            <b>₹99 offer sirf pehle 10 customers ke liye hai.</b> Uske baad
            price ₹149 rahega.
          </p>
          <ol className="steps rv">
            <li>BUY NOW par click karo.</li>
            <li>Checkout par jao.</li>
            <li>Coupon code MK20 apply karo.</li>
            <li>Check karo ki final price ₹99 dikh raha hai.</li>
          </ol>
          <BuyButton className="rv" onTriggerConfetti={triggerConfetti} />
        </div>
      </section>

      {/* Final CTA Section */}
      <section>
        <div className="w cta">
          <h2 className="rv">
            Start Making Your Stories{' '}
            <BrushText>Worth Listening To.</BrushText>
          </h2>
          <div className="final-books">
            <Tilt3D className="tw">
              <img
                className="rv"
                src="/images/book-storytelling.webp"
                alt="Storytelling Secrets"
              />
            </Tilt3D>
            <Tilt3D className="tw">
              <img
                className="rv"
                src="/images/book-awkward.webp"
                alt="Stop Being Awkward"
                style={{ animationDelay: '-3s' }}
              />
            </Tilt3D>
          </div>
          <p className="rv" style={{ marginBottom: '22px' }}>
            ₹149 · MK20 lagao aur ₹99 (first 10 customers) · FREE bonus ebook
            included
          </p>
          <BuyButton className="rv" onTriggerConfetti={triggerConfetti} />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="alt">
        <div className="w" style={{ maxWidth: '720px' }}>
          <h2 className="rv">
            <BrushText withRedAccent={false}>FAQ</BrushText>
          </h2>
          {FAQS.map((item) => (
            <FaqItem key={item.q} q={item.q} a={item.a} />
          ))}
        </div>
      </section>

      <footer>Payments are processed on SuperProfile.</footer>

      {/* Sticky Bottom Bar with One-Tap MK20 Copy Button + BUY NOW */}
      <div className={`bar${barHidden ? ' hid' : ''}`}>
        <span className="bar-info">
          STORYTELLING SECRETS + FREE Bonus · ₹149
        </span>

        <button
          type="button"
          className={`copy-btn${copiedSource === 'bar' ? ' copied' : ''}`}
          onClick={() => handleCopyCoupon('bar')}
          aria-label="Copy coupon code MK20"
        >
          {copiedSource === 'bar' ? (
            <>
              <Check size={16} strokeWidth={2.75} aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={15} strokeWidth={2.4} aria-hidden="true" />
              <span>
                Code: <span className="copy-code">MK20</span>
              </span>
            </>
          )}
        </button>

        <span className="sr-only" aria-live="polite">
          {copiedSource ? 'Coupon code MK20 copied to clipboard' : ''}
        </span>

        <BuyButton onTriggerConfetti={triggerConfetti} />
      </div>
    </>
  );
}
