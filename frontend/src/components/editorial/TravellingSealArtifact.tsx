"use client";

import { useEffect, useRef } from "react";

interface Stop {
  p: number; // scroll progress 0..1
  x: number; // vw %
  y: number; // vh %
  rot: number; // deg
  scale: number;
  opacity: number;
}

// Keyframed path across Hero -> Argument -> Demonstration -> fade out before Material/Measurements
const STOPS: Stop[] = [
  { p: 0.0, x: 75, y: 46, rot: -5, scale: 1.0, opacity: 1.0 },
  { p: 0.16, x: 64, y: 58, rot: 4, scale: 0.92, opacity: 0.96 },
  { p: 0.34, x: 20, y: 52, rot: -7, scale: 0.84, opacity: 0.9 },
  { p: 0.54, x: 82, y: 50, rot: 5, scale: 0.78, opacity: 0.85 },
  { p: 0.68, x: 86, y: 40, rot: 9, scale: 0.72, opacity: 0.0 },
  { p: 1.0, x: 86, y: 40, rot: 9, scale: 0.72, opacity: 0.0 },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function TravellingSealArtifact() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      el.style.visibility = "hidden";
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      let segStart: Stop = STOPS[0]!;
      let segEnd: Stop = STOPS[STOPS.length - 1]!;
      for (let i = 0; i < STOPS.length - 1; i++) {
        const cur = STOPS[i]!;
        const next = STOPS[i + 1]!;
        if (progress >= cur.p && progress <= next.p) {
          segStart = cur;
          segEnd = next;
          break;
        }
      }

      const span = Math.max(0.0001, segEnd.p - segStart.p);
      const localT = easeInOutCubic((progress - segStart.p) / span);

      const x = lerp(segStart.x, segEnd.x, localT);
      const y = lerp(segStart.y, segEnd.y, localT);
      const rot = lerp(segStart.rot, segEnd.rot, localT);
      const scale = lerp(segStart.scale, segEnd.scale, localT);
      const opacity = lerp(segStart.opacity, segEnd.opacity, localT);

      el.style.transform = `translate3d(${x}vw, ${y}vh, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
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
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="travelling-artifact pointer-events-none fixed left-0 top-0 z-20 hidden select-none will-change-transform lg:block"
      style={{
        width: "clamp(250px, 24vw, 350px)",
        filter: "drop-shadow(0 24px 32px rgba(19, 51, 110, 0.16))",
      }}
    >
      {/* Archival Forensic Evidence Folio Cut-Out (60% White, 30% #13336E, 10% #56CFE0) */}
      <svg
        viewBox="0 0 340 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
      >
        {/* Back Folder Tab */}
        <path
          d="M16 24 H134 L152 44 H324 V404 H16 V24 Z"
          fill="#13336E"
        />

        {/* Main Crisp White Archival Sheet */}
        <rect
          x="10"
          y="44"
          width="314"
          height="366"
          fill="#FFFFFF"
          stroke="#13336E"
          strokeWidth="1.3"
        />

        {/* Cyan Accent Top Strip (10% accent) */}
        <rect x="10" y="44" width="314" height="4" fill="#56CFE0" />

        {/* Inner Registration Hairline Frame */}
        <rect
          x="24"
          y="58"
          width="286"
          height="338"
          stroke="#13336E"
          strokeOpacity="0.16"
          strokeWidth="0.9"
        />

        {/* Top Header Stamp */}
        <text
          x="38"
          y="82"
          fill="#13336E"
          fontFamily="var(--font-courier-prime), monospace"
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="1.6"
        >
          BERKAS BUKTI TERSEGEL
        </text>
        <text
          x="296"
          y="82"
          textAnchor="end"
          fill="#0E8FA3"
          fontFamily="var(--font-courier-prime), monospace"
          fontSize="9"
          fontWeight="700"
          letterSpacing="1"
        >
          NO. 0041
        </text>
        <line
          x1="38"
          y1="92"
          x2="296"
          y2="92"
          stroke="#13336E"
          strokeOpacity="0.18"
          strokeWidth="1"
        />

        {/* Folio Title */}
        <text
          x="38"
          y="122"
          fill="#13336E"
          fontFamily="var(--font-newsreader), Georgia, serif"
          fontSize="21"
          fontWeight="600"
        >
          Dossier EVD-2026
        </text>
        <text
          x="38"
          y="141"
          fill="#0E8FA3"
          fontFamily="var(--font-sans), sans-serif"
          fontSize="13"
          fontWeight="600"
        >
          Enkripsi AES-256 · Aman &amp; Terjaga
        </text>

        {/* Cryptographic Concentric Integrity Seal */}
        <g transform="translate(167, 232)">
          <circle
            r="64"
            stroke="#56CFE0"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
          <circle
            r="54"
            stroke="#13336E"
            strokeOpacity="0.32"
            strokeWidth="0.9"
          />
          <circle r="44" fill="#F3F8FC" stroke="#13336E" strokeWidth="1.5" />
          {/* Crosshairs */}
          <line x1="-72" y1="0" x2="-56" y2="0" stroke="#13336E" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="56" y1="0" x2="72" y2="0" stroke="#13336E" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="0" y1="-72" x2="0" y2="-56" stroke="#13336E" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="0" y1="56" x2="0" y2="72" stroke="#13336E" strokeOpacity="0.35" strokeWidth="1" />

          {/* Seal Center Emblem */}
          <text
            x="0"
            y="-10"
            textAnchor="middle"
            fill="#0E8FA3"
            fontFamily="var(--font-courier-prime), monospace"
            fontSize="9"
            fontWeight="700"
            letterSpacing="1.8"
          >
            SHA-256
          </text>
          <text
            x="0"
            y="8"
            textAnchor="middle"
            fill="#13336E"
            fontFamily="var(--font-newsreader), Georgia, serif"
            fontSize="16"
            fontWeight="600"
          >
            UTUH
          </text>
          <text
            x="0"
            y="24"
            textAnchor="middle"
            fill="#354F7D"
            fontFamily="var(--font-courier-prime), monospace"
            fontSize="8"
            letterSpacing="1.2"
          >
            TERSEGEL
          </text>
        </g>

        {/* Bottom Hash Ledger Lines */}
        <line
          x1="38"
          y1="322"
          x2="296"
          y2="322"
          stroke="#13336E"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <text
          x="38"
          y="339"
          fill="#647BA3"
          fontFamily="var(--font-courier-prime), monospace"
          fontSize="8"
          letterSpacing="1"
        >
          SEGEL KEASLIAN SHA-256
        </text>
        <text
          x="38"
          y="355"
          fill="#13336E"
          fontFamily="var(--font-courier-prime), monospace"
          fontSize="8.5"
          letterSpacing="0.5"
        >
          9f86d081884c7d659a2feaa0c55ad015
        </text>
        <text
          x="38"
          y="370"
          fill="#0E8FA3"
          fontFamily="var(--font-courier-prime), monospace"
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="0.5"
        >
          a3bf4f1b2b0b822cd15d6c15b0f00a08
        </text>
        <line
          x1="38"
          y1="382"
          x2="296"
          y2="382"
          stroke="#13336E"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
