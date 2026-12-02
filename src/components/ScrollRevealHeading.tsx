import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { splitHeadingWords } from '../utils/headingAnimation';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealHeadingProps {
  as?: 'h1' | 'h2' | 'h3';
  text: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  staggerSeconds?: number;
  start?: string;
}

export function ScrollRevealHeading({
  as = 'h2',
  text,
  id,
  className = '',
  style,
  testId,
  staggerSeconds = 0.055,
  start = 'top 88%',
}: ScrollRevealHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const words = useMemo(() => splitHeadingWords(text), [text]);

  useEffect(() => {
    const el = headingRef.current;
    if (!el || words.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const wordNodes = el.querySelectorAll<HTMLElement>('[data-gsap-word]');
    if (wordNodes.length === 0) return;

    if (prefersReducedMotion) {
      gsap.set(wordNodes, { yPercent: 0, opacity: 1, clearProps: 'transform,willChange' });
      return;
    }

    let hasRevealed = false;
    let rafId = 0;

    const ctx = gsap.context(() => {
      gsap.set(wordNodes, { yPercent: 115, opacity: 0 });

      const playReveal = () => {
        if (hasRevealed) return;
        hasRevealed = true;
        gsap.to(wordNodes, {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          stagger: staggerSeconds,
          clearProps: 'transform,willChange',
        });
      };

      const checkInViewNow = () => {
        const rect = el.getBoundingClientRect();
        const threshold = window.innerHeight * 0.96;
        return rect.top <= threshold && rect.bottom >= 0;
      };

      const st = ScrollTrigger.create({
        trigger: el,
        start,
        once: true,
        onEnter: (self) => {
          playReveal();
          self.kill();
        },
        onEnterBack: (self) => {
          playReveal();
          self.kill();
        },
        onRefresh: (self) => {
          if (self.progress > 0 || checkInViewNow()) {
            playReveal();
            self.kill();
          }
        },
      });

      if (st.progress > 0 || st.isActive || checkInViewNow()) {
        playReveal();
        st.kill();
      } else {
        rafId = window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          if (checkInViewNow()) {
            playReveal();
            st.kill();
          }
        });
      }
    }, el);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [words, staggerSeconds, start]);

  const Tag = as;

  return (
    <Tag
      ref={headingRef}
      id={id}
      data-testid={testId}
      data-gsap-heading="words"
      className={className}
      style={style}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom">
            <span data-gsap-word="true" className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
