"use client";

export function HeroBackdropIllustration() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        {/* Flowing background contour waves in Navy (#13336E) & Cyan (#56CFE0) */}
        <path
          d="M-40 520 C 260 440, 480 610, 780 480 C 1060 360, 1240 460, 1480 340"
          stroke="#56CFE0"
          strokeOpacity="0.48"
          strokeWidth="1.5"
        />
        <path
          d="M-40 556 C 280 476, 500 640, 810 510 C 1090 392, 1260 492, 1480 378"
          stroke="#13336E"
          strokeOpacity="0.12"
          strokeWidth="1"
        />
        <path
          d="M-40 486 C 240 406, 460 578, 750 450 C 1030 330, 1220 426, 1480 302"
          stroke="#13336E"
          strokeOpacity="0.1"
          strokeWidth="1"
          strokeDasharray="4 7"
        />

        {/* Right-side architectural cryptographic compass rings framing the travelling seal */}
        <g transform="translate(1080, 310)">
          <circle
            r="260"
            stroke="#13336E"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
          <circle
            r="215"
            stroke="#56CFE0"
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeDasharray="6 8"
          />
          <circle
            r="168"
            stroke="#13336E"
            strokeOpacity="0.12"
            strokeWidth="0.9"
          />
          <line x1="-276" y1="0" x2="-244" y2="0" stroke="#56CFE0" strokeOpacity="0.7" strokeWidth="1.4" />
          <line x1="244" y1="0" x2="276" y2="0" stroke="#56CFE0" strokeOpacity="0.7" strokeWidth="1.4" />
          <line x1="0" y1="-276" x2="0" y2="-244" stroke="#56CFE0" strokeOpacity="0.7" strokeWidth="1.4" />
          <line x1="0" y1="244" x2="0" y2="276" stroke="#56CFE0" strokeOpacity="0.7" strokeWidth="1.4" />
          <line x1="-195" y1="-195" x2="195" y2="195" stroke="#13336E" strokeOpacity="0.06" strokeWidth="1" />
          <line x1="195" y1="-195" x2="-195" y2="195" stroke="#13336E" strokeOpacity="0.06" strokeWidth="1" />
          <circle cx="-152" cy="-152" r="4.2" fill="#FFFFFF" stroke="#56CFE0" strokeWidth="1.6" />
          <circle cx="215" cy="0" r="3.8" fill="#13336E" fillOpacity="0.7" />
          <path d="M0,-219 L4.5,-215 L0,-211 L-4.5,-215 Z" fill="#56CFE0" />
        </g>

        {/* Top-left registration corner */}
        <g transform="translate(56, 48)" stroke="#13336E" strokeOpacity="0.22" strokeWidth="1">
          <path d="M0 14 V0 H14" />
          <circle cx="26" cy="0" r="2.4" fill="#56CFE0" stroke="none" />
        </g>
      </svg>
    </div>
  );
}

interface SectionIllustrationProps {
  kind: "shield-layers" | "camouflage-veil" | "seal-crest";
}

export function SectionIllustration({ kind }: SectionIllustrationProps) {
  if (kind === "shield-layers") {
    return (
      <div aria-hidden="true" className="mt-8 w-full max-w-[340px] select-none">
        <svg
          viewBox="0 0 340 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
        >
          <path
            d="M4 118 C 72 86, 134 142, 212 104 C 266 78, 304 94, 336 74"
            stroke="#56CFE0"
            strokeOpacity="0.85"
            strokeWidth="1.6"
          />
          <path
            d="M4 132 C 80 100, 146 152, 224 116 C 276 92, 308 106, 336 90"
            stroke="#13336E"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <path
            d="M4 102 C 66 72, 126 126, 200 88 C 258 60, 298 76, 336 56"
            stroke="#13336E"
            strokeOpacity="0.18"
            strokeWidth="1"
            strokeDasharray="3 5"
          />

          <g transform="translate(112, 18)">
            <rect
              x="16"
              y="12"
              width="98"
              height="74"
              fill="#F3F8FC"
              stroke="#56CFE0"
              strokeWidth="1.2"
            />
            <rect
              x="0"
              y="0"
              width="98"
              height="74"
              fill="#FFFFFF"
              stroke="#13336E"
              strokeWidth="1.3"
            />
            <path
              d="M49 14 L69 22 V39 C69 51 59.5 60 49 64 C38.5 60 29 51 29 39 V22 L49 14 Z"
              fill="#EBF9FC"
              stroke="#13336E"
              strokeWidth="1.5"
            />
            <path
              d="M42 38 L47 43 L57 32"
              stroke="#13336E"
              strokeWidth="2"
              strokeLinecap="square"
            />
            <circle cx="8" cy="8" r="1.8" fill="#56CFE0" />
            <circle cx="90" cy="8" r="1.8" fill="#56CFE0" />
          </g>

          <circle cx="38" cy="107" r="3.6" fill="#FFFFFF" stroke="#13336E" strokeWidth="1.4" />
          <circle cx="294" cy="86" r="3.4" fill="#56CFE0" />
        </svg>
      </div>
    );
  }

  if (kind === "camouflage-veil") {
    return (
      <div aria-hidden="true" className="mt-8 w-full max-w-[340px] select-none">
        <svg
          viewBox="0 0 340 165"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
        >
          <path
            d="M8 124 C 84 150, 148 76, 224 114 C 272 138, 306 110, 334 96"
            stroke="#56CFE0"
            strokeOpacity="0.8"
            strokeWidth="1.5"
          />
          <path
            d="M8 136 C 86 160, 152 90, 228 126 C 276 148, 308 122, 334 110"
            stroke="#13336E"
            strokeOpacity="0.18"
            strokeWidth="1"
            strokeDasharray="4 5"
          />

          <rect
            x="104"
            y="34"
            width="138"
            height="86"
            fill="#13336E"
            stroke="#13336E"
            strokeWidth="1.2"
          />
          <line x1="120" y1="58" x2="222" y2="58" stroke="#56CFE0" strokeOpacity="0.7" strokeWidth="1.1" />
          <line x1="120" y1="74" x2="196" y2="74" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
          <circle cx="214" cy="96" r="11" stroke="#56CFE0" strokeWidth="1.4" />
          <circle cx="214" cy="96" r="3.2" fill="#56CFE0" />

          <g transform="translate(52, 16) rotate(-4)">
            <rect
              x="0"
              y="0"
              width="136"
              height="82"
              fill="#FFFFFF"
              stroke="#13336E"
              strokeWidth="1.2"
            />
            <line x1="14" y1="22" x2="122" y2="22" stroke="#13336E" strokeOpacity="0.24" strokeWidth="1" />
            <line x1="14" y1="38" x2="96" y2="38" stroke="#13336E" strokeOpacity="0.16" strokeWidth="1" />
            <line x1="14" y1="52" x2="112" y2="52" stroke="#13336E" strokeOpacity="0.16" strokeWidth="1" />
            <line x1="14" y1="66" x2="80" y2="66" stroke="#56CFE0" strokeWidth="1.6" />
          </g>

          <path
            d="M192 26 C 236 16, 266 36, 264 68"
            stroke="#56CFE0"
            strokeWidth="1.4"
            strokeDasharray="3 4"
          />
          <circle cx="264" cy="68" r="3.5" fill="#FFFFFF" stroke="#13336E" strokeWidth="1.4" />
        </svg>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="hidden select-none lg:block">
      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[190px] w-[190px]"
      >
        <g transform="translate(110, 110)">
          <circle r="94" stroke="#13336E" strokeOpacity="0.16" strokeWidth="1" />
          <circle
            r="80"
            stroke="#56CFE0"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <circle r="64" stroke="#13336E" strokeOpacity="0.25" strokeWidth="1" />
          <circle r="48" stroke="#13336E" strokeWidth="1.5" fill="#FFFFFF" />

          <rect
            x="-52"
            y="-52"
            width="104"
            height="104"
            transform="rotate(45)"
            stroke="#56CFE0"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          <rect
            x="-52"
            y="-52"
            width="104"
            height="104"
            transform="rotate(22.5)"
            stroke="#13336E"
            strokeOpacity="0.18"
            strokeWidth="0.9"
          />

          <path
            d="M-16 2 L-5 13 L18 -11"
            stroke="#13336E"
            strokeWidth="2.6"
            strokeLinecap="square"
          />

          <circle cx="0" cy="-94" r="3.4" fill="#56CFE0" />
          <circle cx="94" cy="0" r="3.2" fill="#FFFFFF" stroke="#13336E" strokeWidth="1.3" />
          <circle cx="0" cy="94" r="3.4" fill="#56CFE0" />
          <circle cx="-94" cy="0" r="3.2" fill="#FFFFFF" stroke="#13336E" strokeWidth="1.3" />
        </g>
      </svg>
    </div>
  );
}
