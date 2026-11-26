"use client";

import { useEffect, useRef } from "react";

interface SpreadWordmarkProps {
  word?: string;
  scrollReactive?: boolean;
  className?: string;
}

export function SpreadWordmark({
  word = "SAMARSAFE",
  scrollReactive = false,
  className = "",
}: SpreadWordmarkProps) {
  const lettersRef = useRef<Array<HTMLSpanElement | null>>([]);
  const letters = Array.from(word);

  useEffect(() => {
    if (!scrollReactive) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      // Reversible scroll-bound spread across the first 700px of scroll
      const progress = Math.min(1, Math.max(0, window.scrollY / 700));
      const mid = (letters.length - 1) / 2;

      lettersRef.current.forEach((span, idx) => {
        if (!span) return;
        const offsetFromCenter = idx - mid;
        // Spreads outward horizontally and sinks vertically (>100px movement across 700px scroll)
        const tx = offsetFromCenter * progress * 34;
        const ty = progress * 124;
        const opacity = 1 - progress * 0.55;
        span.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        span.style.opacity = opacity.toFixed(3);
      });
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [scrollReactive, letters.length]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <div
        className="flex w-[103%] -ml-[1.5%] items-end justify-between font-serif font-medium leading-[0.86] tracking-[0.02em] text-[var(--ink)]"
        style={{
          fontSize: "clamp(44px, 11.8vw, 168px)",
          transform: "translateY(0.14em)",
        }}
      >
        {letters.map((char, index) => (
          <span
            key={`${char}-${index}`}
            ref={(el) => {
              lettersRef.current[index] = el;
            }}
            className="inline-block will-change-transform"
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}
